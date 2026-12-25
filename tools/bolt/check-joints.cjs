// Inspect the packaged frames after WebP compression, not the source renderer.
const { chromium } = require("playwright"),
  fs = require("node:fs"),
  path = require("node:path");
const dir = path.resolve("dist/CodexPets-v2.24/pets/bolt/2.24.1");
const pack = require(path.join(dir, "pet.json"));
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 1000, height: 850 } });
    const files = new Map(
      Object.values(pack.assets).map((a) => [
        "/" + a.path,
        path.join(dir, a.path),
      ]),
    );
    await p.route("https://bolt.invalid/**", (r) => {
      const key = new URL(r.request().url()).pathname;
      if (key === "/")
        return r.fulfill({ contentType: "text/html", body: "<!doctype html>" });
      return files.has(key) ? r.fulfill({ path: files.get(key) }) : r.abort();
    });
    await p.goto("https://bolt.invalid/");
    const result = await p.evaluate(async (m) => {
      const tile = document.createElement("canvas");
      tile.width = tile.height = 240;
      const ctx = tile.getContext("2d", { willReadFrequently: true }),
        cache = new Map();
      async function frame(asset, n) {
        if (!cache.has(asset)) {
          const im = new Image();
          im.src = m.assets[asset].path;
          await im.decode();
          cache.set(asset, im);
        }
        ctx.clearRect(0, 0, 240, 240);
        ctx.drawImage(
          cache.get(asset),
          (n % 8) * 240,
          Math.floor(n / 8) * 240,
          240,
          240,
          0,
          0,
          240,
          240,
        );
        return ctx.getImageData(0, 135, 240, 100).data;
      }
      const rows = [];
      async function seam(a, i, b, j) {
        const x = await frame(a, i),
          y = await frame(b, j);
        let sum = 0,
          area = 0;
        for (let k = 0; k < x.length; k += 4) {
          const u = x[k + 3] / 255,
            v = y[k + 3] / 255;
          area += Math.max(u, v);
          for (let c = 0; c < 3; c++)
            sum += Math.abs((x[k + c] - 245) * u - (y[k + c] - 245) * v);
        }
        if (area < 300) throw Error("Empty " + a + " " + b);
        rows.push([
          a + " " + i + " → " + b + " " + j,
          +(sum / area / 3).toFixed(2),
        ]);
      }
      for (const a of m.activities) {
        let prev = { asset: "clip-idle", end: 1 };
        for (const clip of [...a.enter, a.loop]) {
          await seam(prev.asset, prev.end - 1, clip.asset, clip.start);
          prev = clip;
        }
        await seam(a.loop.asset, a.loop.end - 1, a.loop.asset, a.loop.start);
        for (const g of [...a.gestures.map((v) => v.clip), a.incident].filter(
          Boolean,
        )) {
          await seam(a.loop.asset, a.loop.end - 1, g.asset, g.start);
          await seam(g.asset, g.end - 1, a.loop.asset, a.loop.start);
        }
      }
      for (const t of m.standing) {
        await seam("clip-idle", 0, t.asset, t.start);
        await seam(t.asset, t.end - 1, "clip-idle", 0);
      }
      for (const id of [
        "move",
        "slow",
        "crawl",
        "wake",
        "greet",
        "search",
        "celebrate",
        "react",
        "hover",
      ]) {
        await seam(
          "clip-" + id,
          {
            move: 39,
            slow: 39,
            crawl: 39,
            wake: 41,
            greet: 35,
            search: 47,
            celebrate: 47,
            react: 35,
            hover: 29,
          }[id],
          "clip-idle",
          0,
        );
      }
      await seam("clip-sleep", 0, "clip-wake", 0);
      return rows.sort((a, b) => b[1] - a[1]);
    }, pack);
    console.log(result.length, result.slice(0, 12));
    fs.writeFileSync("dist/bolt-seams.json", JSON.stringify(result, null, 2));
    // The locally measured 2.24 atlas stays below 6. A body or material jump at
    // the old doze boundary scored 25.82. Allow for WebP encoder variation.
    if (result[0][1] > 10) throw Error("请复核下半身衔接 " + result[0][0]);
  } finally {
    await b.close();
  }
})();
