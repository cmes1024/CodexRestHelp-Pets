// Offline authoring: Three r180, Playwright and Chrome, like build.cjs.
const fs = require("node:fs"),
  path = require("node:path"),
  { chromium } = require("playwright");
const clips = {
  micro: { wipe: 64, tune: 64 },
  incident: { slip: 64, jolt: 64 },
  service: { tools: 24, repair: 40, connect: 24, charge: 40 },
  helper: { cover: 24, carry: 24 },
  paw: { standLeft: 40, standRight: 40, sitLeft: 40, sitRight: 40 },
  sport: { ready: 24, kick: 48, dive: 32, swim: 48, tune: 16, dance: 40, catchBall: 16, toss: 32 },
  meal: { serve: 24, eat: 56, cup: 24, sip: 48 },
  life: { boot: 32, work: 32, game: 32, dream: 64, exercise: 32, think: 32, doze: 32 },
  stand: { scratch: 32, survey: 40, reach: 32, toes: 32 },
  read: { open: 32, scan: 40, page: 24, look: 24, blink: 8 },
  rest: { lie: 40, breathe: 32, stretch: 32, blink: 8, roll: 48, settle: 24 },
};
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage();
    await p.setContent("<canvas></canvas>");
    await p.addScriptTag({
      content:
        "(()=>{const exports={};" +
        fs.readFileSync(require.resolve("three"), "utf8") +
        ";window.THREE=exports})();",
    });
    for (const file of [
      "../../../CodexRestHelp/extension/pet-art.js",
      "../studio.js",
      "model.js",
      "actions.js",
      "playtime.js",
      "leisure.js",
    ])
      await p.addScriptTag({ path: path.resolve(__dirname, file) });
    for (const [activity, parts] of Object.entries(clips)) {
      if (process.argv.includes("--micro") && !["micro","incident"].includes(activity)) continue;
      if (process.argv.includes("--service") && activity !== "service") continue;
      if (process.argv.includes("--helper") && activity !== "helper") continue;
      if (process.argv.includes("--meal") && activity !== "meal") continue;
      if (process.argv.includes("--sport") && activity !== "sport") continue;
      if (process.argv.includes("--paw") && activity !== "paw") continue;
      if (process.argv.includes("--playtime") && !["sport","meal"].includes(activity)) continue;
      if (process.argv.includes("--read") && activity !== "read") continue;
      if (process.argv.includes("--life") && activity !== "life") continue;
      if (process.argv.includes("--rest") && activity !== "rest") continue;
      if (process.argv.includes("--stand") && activity !== "stand") continue;
      const { data, preview, tips } = await p.evaluate(
        ({ activity, parts }) => {
          const n = Object.values(parts).reduce((a, b) => a + b, 0);
          const size = 240;
          const sheet = document.createElement("canvas"),
            sample = document.createElement("canvas");
          sheet.width = size * 8;
          sheet.height = size * Math.ceil(n / 8);
          sample.width = 8 * 128;
          sample.height = 128 * Object.keys(parts).length;
          const g = sheet.getContext("2d", { willReadFrequently: true }),
            h = sample.getContext("2d", { willReadFrequently: true });
          g.imageSmoothingQuality = h.imageSmoothingQuality = "high";
          h.fillStyle = "#bacbd6";
          h.fillRect(0, 0, sample.width, sample.height);
          // Resolve the 720px render explicitly. WebGL-to-canvas drawImage
          // can sample a single texel per pixel even at high smoothing.
          const src = document.createElement("canvas");
          src.width = src.height = 3 * size;
          const pixels = src.getContext("2d", { willReadFrequently: true });
          const cell = g.createImageData(size, size);
          function resolve(c) {
            pixels.clearRect(0, 0, src.width, src.height);
            pixels.drawImage(c, 0, 0);
            const rgba = pixels.getImageData(0, 0, src.width, src.height).data;
            for (let y = 0; y < size; y++)
              for (let x = 0; x < size; x++) {
                let r = 0,
                  b = 0,
                  v = 0,
                  a = 0;
                for (let dy = 0; dy < 3; dy++)
                  for (let dx = 0; dx < 3; dx++) {
                    const i = 4 * ((3 * y + dy) * src.width + 3 * x + dx),
                      w = rgba[i + 3];
                    r += rgba[i] * w;
                    v += rgba[i + 1] * w;
                    b += rgba[i + 2] * w;
                    a += w;
                  }
                const j = 4 * (y * size + x);
                cell.data[j] = r / (a || 1);
                cell.data[j + 1] = v / (a || 1);
                cell.data[j + 2] = b / (a || 1);
                cell.data[j + 3] = a / 9;
              }
            return cell;
          }
          const tips = [];
          let k = 0,
            j = 0;
          for (const [name, count] of Object.entries(parts)) {
            for (let i = 0; i < count; i++, k++) {
              const c = renderLeisure(activity, name, i / (count - 1));
              if (["service","micro","incident"].includes(activity))
                globalThis.checkServiceFrame(name, i + 1);
              if (activity === "paw") tips.push(globalThis.pawTip);
              g.putImageData(
                resolve(c),
                (k % 8) * size,
                Math.floor(k / 8) * size,
              );
              if (i % Math.ceil(count / 8) === 0)
                h.drawImage(
                  sheet,
                  (k % 8) * size,
                  Math.floor(k / 8) * size,
                  size,
                  size,
                  (i / Math.ceil(count / 8)) * 128,
                  j * 128,
                  128,
                  128,
                );
            }
            if (name === "toss") {
              // The last catch must match the first, including the head tracking the ball.
              const headPixels = frame => g.getImageData(
                frame % 8 * size + 36, Math.floor(frame / 8) * size + 10, 168, 92
              ).data;
              const first = headPixels(k - count), last = headPixels(k - 1);
              const delta = first.reduce((sum,v,i) => sum + Math.abs(v-last[i]),0) / first.length;
              if (delta > 2) throw Error("抛接球首尾头部不连续，像素平均差 " + delta.toFixed(2));
            }
            j++;
          }
          return {
            tips,
            data: sheet
              .toDataURL("image/webp", activity === "stand" ? 0.84 : 0.92)
              .split(",")[1],
            preview: sample.toDataURL().split(",")[1],
          };
        },
        { activity, parts },
      );
      const file = "bolt-" + activity;
      if (tips.length) fs.writeFileSync(path.resolve(__dirname,"../../pet-assets/bolt-paw.json"),JSON.stringify(tips));
      fs.writeFileSync(
        path.resolve(__dirname, "../../pet-assets", file + ".webp"),
        Buffer.from(data, "base64"),
      );
      fs.mkdirSync("dist", { recursive: true });
      fs.writeFileSync("dist/" + file + ".png", Buffer.from(preview, "base64"));
      console.log(file, Buffer.from(data, "base64").length);
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
