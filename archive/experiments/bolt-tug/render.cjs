// Run in a local headless Chrome with Playwright and Three on NODE_PATH.
const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright");
const output = process.argv[2] || "/tmp/bolt-tug";
fs.mkdirSync(output, { recursive: true });
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage();
    p.on("pageerror", (e) => console.error(e.message));
    await p.setContent("<canvas></canvas>");
    await p.addScriptTag({
      content:
        "(()=>{const exports={};" +
        fs.readFileSync(require.resolve("three"), "utf8") +
        ";window.THREE=exports})();",
    });
    for (const file of [
      "../../../characters/bolt/tools/pet-art.js",
      "../../../characters/bolt/tools/studio.js",
      "../../../characters/bolt/tools/bolt/model.js",
      "motion.js",
      "stage.js",
    ])
      await p.addScriptTag({ path: path.resolve(__dirname, file) });
    const preview = [
      -1.29, 1.08, 1.66, 2.78, 3.16, 3.47, 4.05, 4.53, 4.84, 5.3, 6.24, 7.38,
      7.85, 8.58, 9.6, 10.25,
    ];
    const times = process.env.FULL
      ? Array.from({ length: 336 }, (_, i) => (i - 36) / 24)
      : preview;
    for (const name of (process.env.TOYS || "date").split(",")) {
      await p.evaluate((name) => setToy(name), name);
      const bounds = await p.evaluate(() => {
        const draw = renderer.render;
        renderer.render = () => {};
        const bad = [];
        for (let k = 0; k < 336; k++) {
          const a = act((k - 36) / 24);
          if (a.lock > 0.999 && a.handInfo.some((h) => h.err > 0.02))
            bad.push([k, Math.max(...a.handInfo.map((h) => h.err))]);
        }
        renderer.render = draw;
        return bad;
      }, name);
      console.log(name, "wrist drift", bounds);
      if (process.env.CHECK) continue;
      const folder = path.join(output, name);
      fs.mkdirSync(folder, { recursive: true });
      const stats = [];
      for (let j = 0; j < times.length; j += 12) {
        const result = await p.evaluate(
          (times) => {
            const tile = document.createElement("canvas");
            tile.width = 640;
            tile.height = 400;
            const ctx = tile.getContext("2d");
            const sheet = document.createElement("canvas");
            sheet.width = 4 * 640;
            sheet.height = 3 * 400;
            const g = sheet.getContext("2d");
            return {
              frames: times.map((t, k) => {
                const state = act(t);
                ctx.clearRect(0, 0, 640, 400);
                if (typeof stage === "function") stage(ctx, state, t);
                ctx.drawImage(renderer.domElement, 0, 0, 640, 400);
                if (typeof accents === "function") accents(ctx, state, t);
                g.drawImage(tile, (k % 4) * 640, Math.floor(k / 4) * 400);
                return {
                  ...state,
                  t,
                  data: tile.toDataURL("image/webp", 0.94).split(",")[1],
                };
              }),
              atlas: sheet.toDataURL("image/webp", 0.935).split(",")[1],
            };
          },
          times.slice(j, j + 12),
        );
        fs.writeFileSync(
          path.join(folder, "atlas" + j / 12 + ".webp"),
          Buffer.from(result.atlas, "base64"),
        );
        result.frames.forEach(({ data, ...m }, k) => {
          stats.push(m);
          fs.writeFileSync(
            path.join(folder, "frame" + (j + k) + ".webp"),
            Buffer.from(data, "base64"),
          );
        });
      }
      fs.writeFileSync(path.join(folder, "poses.json"), JSON.stringify(stats));
      const locked = stats
        .filter((m) => m.lock > 0.999)
        .flatMap((m) => m.handInfo);
      console.log(
        "frames",
        stats.length,
        "max wrist gap",
        Math.max(...locked.map((h) => h.err)),
        "arm limits",
        Math.min(...locked.map((h) => h.reach)),
        Math.max(...locked.map((h) => h.reach)),
        "top",
        Math.min(...stats.map((m) => m.tip[1])),
      );
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
