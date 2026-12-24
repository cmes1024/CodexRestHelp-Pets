// Run from the repository root with Playwright and local Chrome available.
const fs = require("node:fs"),
  { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const walk = process.argv.includes("--walk");
    const page = await browser.newPage();
    for (const path of [
      "extension/pet-art.js",
      walk ? "tools/walk-frames.js" : "tools/companion-frames.js",
    ])
      await page.addScriptTag({ path });
    for (const [k, id] of [
      "pico",
      "orbit",
      "fenn",
      "owl",
      "draco",
      "tick",
      ...(walk ? ["sprout", "moxi"] : []),
    ].entries()) {
      if (["pico", "orbit", "sprout", "fenn"].includes(id)) continue; // Preserve legacy seed indices for other pets.
      await page.evaluate(
        async (src) => {
          globalThis.sprite = new Image();
          sprite.src = src;
          await sprite.decode();
        },
        "data:image/png;base64," +
          fs.readFileSync("extension/" + id + ".png").toString("base64"),
      );
      if (walk)
        await page.evaluate(
          async (src) => {
            globalThis.idle = new Image();
            idle.src = src;
            await idle.decode();
          },
          "data:image/webp;base64," +
            fs
              .readFileSync("extension/pet-motion-" + id + "-0.webp")
              .toString("base64"),
        );
      for (const a of walk ? [6] : [0, 1, 2, 3, 4, 5, 7, 8]) {
        const result = await page.evaluate(
          ([k, a, id]) => {
            const n = petMotion.counts[a],
              frame = document.createElement("canvas"),
              sheet = document.createElement("canvas");
            frame.width = frame.height = 240;
            sheet.width = 1920;
            sheet.height = 240 * Math.ceil(n / 8);
            const ctx = frame.getContext("2d"),
              g = sheet.getContext("2d");
            for (let i = 0; i < n; i++) {
              if (a === 6) {
                if (i < 24) drawStride(ctx, sprite, id, i / 24);
                else {
                  const f = (i - 24) / (n - 25);
                  const smooth = (x) =>
                    0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
                  // Change to the resting artwork at the bottom of the weight shift.
                  const blend = smooth((f - 0.425) / 0.15);
                  const rise = smooth((f - 0.46) / 0.54);
                  ctx.clearRect(0, 0, 240, 240);
                  if (blend < 1) drawStride(ctx, sprite, id, 0, f);
                  if (blend > 0) {
                    ctx.save();
                    ctx.globalCompositeOperation = "destination-out";
                    ctx.globalAlpha = blend;
                    ctx.fillRect(0, 0, 240, 240);
                    ctx.globalCompositeOperation = "lighter";
                    // Anchor the paws while the shoulders rise to their idle position.
                    const [lean, compression] = {
                      moxi: [-8, 0.15],
                      draco: [-7, 0.055],
                      fenn: [-4, 0.08],
                      pico: [-2, 0.045],
                      owl: [9, 0.01],
                      bolt: [8, 0.025],
                      sprout: [7, 0.005],
                      tick: [5, 0.025],
                      orbit: [8, 0.09],
                    }[id];
                    const h =
                      1 -
                      (1 - rise) * compression +
                      0.016 * Math.sin(rise * Math.PI);
                    const shear = (lean * (1 - rise)) / 120;
                    ctx.translate(0, 211);
                    ctx.transform(1, 0, -shear, h, 0, 0);
                    ctx.translate(0, -211);
                    ctx.drawImage(idle, 0, 0, 240, 240, 0, 0, 240, 240);
                    ctx.restore();
                  }
                }
              } else
                renderCompanion(
                  ctx,
                  sprite,
                  k,
                  a,
                  i / ([0, 4].includes(a) ? n : n - 1),
                );
              g.drawImage(frame, (i % 8) * 240, Math.floor(i / 8) * 240);
            }
            return sheet.toDataURL("image/webp", 0.91).split(",")[1];
          },
          [k, a, id],
        );
        fs.writeFileSync(
          "extension/pet-motion-" + id + "-" + a + ".webp",
          Buffer.from(result, "base64"),
        );
      }
      console.log(id);
    }
  } finally {
    await browser.close();
  }
})();
