// Run with Node, three@0.180.0, Playwright and Google Chrome.
const fs = require("node:fs"),
  path = require("node:path"),
  { chromium } = require("playwright");
const ext = path.resolve(__dirname, "../pet-assets");
module.exports = async function build(id, quiet = false) {
  const dir = path.join(__dirname, id);
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error(e.message));
    await page.setContent("<canvas></canvas>");
    await page.addScriptTag({
      content:
        "(()=>{const exports={};" +
        fs.readFileSync(require.resolve("three"), "utf8") +
        ";window.THREE=exports})();",
    });
    for (const p of [
      path.resolve(__dirname, "pet-art.js"),
      path.join(__dirname, "studio.js"),
      ...(["fenn", "pico"].includes(id)
        ? [path.join(__dirname, "quadruped.js")]
        : []),
      path.join(dir, "model.js"),
      path.join(dir, "actions.js"),
    ])
      await page.addScriptTag({ path: p });
    if (id === "fenn")
      await page.evaluate(
        (url) => loadFenn(url),
        "data:image/png;base64," +
          fs.readFileSync(path.join(dir, "original.png")).toString("base64"),
      );
    if (quiet) await page.addScriptTag({ path: path.join(dir, "quiet.js") });
    const actions = quiet ? ["rest", "observe"] : [0, 1, 2, 3, 4, 5, 6, 7, 8, "slow", "crawl"];
    // Bolt sleep, wake and seated frames are rendered with pickup in bolt-tug/release.cjs.
    for (const a of actions) {
      if(id==="bolt" && (a===4 || a===8)) continue;
      const data = await page.evaluate(({action, quiet}) => {
        const n = quiet ? 112 :
            action === "seated"
              ? petMotion.counts[0]
              : (petMotion.counts[action] ?? petMotion.counts[6]),
          c = document.createElement("canvas"),
          sheet = document.createElement("canvas");
        c.width = c.height = 240;
        sheet.width = 1920;
        sheet.height = 240 * Math.ceil(n / 8);
        const ctx = c.getContext("2d"),
          g = sheet.getContext("2d");
        for (let i = 0; i < n; i++) {
          if (quiet) renderQuiet(action, i, ctx);
          else renderPet(action, i, n, ctx);
          g.drawImage(c, (i % 8) * 240, Math.floor(i / 8) * 240);
        }
        return sheet.toDataURL("image/webp", window.fitBoltLegs ? 0.90 : 0.95).split(",")[1];
      }, {action:a, quiet});
      fs.writeFileSync(
        path.join(ext, "pet-motion-" + id + "-" + a + ".webp"),
        Buffer.from(data, "base64"),
      );
      console.log(a);
    }
    if (quiet) return;
    const still = await page.evaluate((petId) => {
      const c = document.createElement("canvas"),
        s = document.createElement("canvas");
      c.width = c.height = 240;
      s.width = 6 * 240;
      s.height = 308;
      const ctx = c.getContext("2d"),
        g = s.getContext("2d");
      let icon;
      const poses = ["orbit", "sprout", "fenn"].includes(petId)
        ? [0, 0, 5, 2, 4, 6]
        : [0, 7, 5, 2, 4, 6];
      for (const [j, a] of poses.entries()) {
        renderPet(
          a,
          j === 0
            ? 0
            : j === 1 && ["orbit", "sprout", "fenn"].includes(petId)
              ? 28
              : Math.floor(petMotion.counts[a] / 2),
          petMotion.counts[a],
          ctx,
        );
        if (!j) icon = c.toDataURL("image/webp", 0.96).split(",")[1];
        g.drawImage(c, j * 240, 31);
      }
      return [icon, s.toDataURL().split(",")[1]];
    }, id);
    for (const [i, name] of ["pet-" + id + "-icon.webp", id + ".png"].entries())
      fs.writeFileSync(path.join(ext, name), Buffer.from(still[i], "base64"));
  } finally {
    await browser.close();
  }
};
