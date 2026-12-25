const fs = require("fs"),
  path = require("path"),
  { chromium } = require("playwright");
const dest = path.resolve(__dirname, "../../../dist/knee-preview");
fs.mkdirSync(dest, { recursive: true });
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage();
    p.on("pageerror", (e) => console.log(e.message));
    await p.setContent("<canvas></canvas>");
    await p.addScriptTag({
      content:
        "(()=>{const exports={};" +
        fs.readFileSync(require.resolve("three"), "utf8") +
        ";window.THREE=exports})();",
    });
    for (const f of [
      "../../../characters/bolt/tools/pet-art.js",
      "../../../characters/bolt/tools/studio.js",
      "../../../characters/bolt/tools/bolt/model.js",
      "../../../characters/bolt/tools/bolt/actions.js",
      "../../../characters/bolt/tools/bolt/playtime.js",
      "../../../characters/bolt/tools/bolt/leisure.js",
      "pose.js",
    ]) {
      if (f.endsWith("leisure.js"))
        await p.evaluate(() => {
          window.paintK = renderer.render.bind(renderer);
          renderer.render = () => {};
          renderer.setSize(440, 440, false);
        });
      await p.addScriptTag({ path: path.resolve(__dirname, f) });
    }
    const stats = await p.evaluate(() => {
      let rows = [];
      for (let i = 0; i <= 432; i++) rows.push(kneeFrame(i / 24));
      return rows;
    });
    fs.writeFileSync(dest + "/poses.json", JSON.stringify(stats));
    for (let i of process.argv.includes("--sample")
      ? [0, 34, 50, 97, 136, 157, 184, 220, 263, 336, 382, 418]
      : stats.map((_, i) => i)) {
      const data = await p.evaluate((i) => {
        kneeFrame(i / 24);
        paintK(scene, camera);
        return renderer.domElement.toDataURL("image/webp", 0.93).split(",")[1];
      }, i);
      fs.writeFileSync(dest + "/" + i + ".webp", Buffer.from(data, "base64"));
      if (i % 48 === 0) console.log(i);
    }
  } finally {
    await b.close();
  }
})();
