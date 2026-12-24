const fs = require("node:fs"),
  path = require("node:path"),
  { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage();
    await p.setContent("<canvas></canvas>");
    await p.addScriptTag({
      content:
        "(()=>{const exports={};" +
        fs.readFileSync(require.resolve("three"), "utf8") +
        ";window.THREE=exports})();",
    });
    for (const file of [
      "../../../CodexRestHelp/extension/pet-art.js",
      "../../tools/studio.js",
      "../../tools/bolt/model.js",
      "motion.js",
    ])
      await p.addScriptTag({ path: path.resolve(__dirname, file) });
    const { webp, tracks } = await p.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 16 * 240;
      canvas.height = 13 * 240;
      const ctx = canvas.getContext("2d"),
        tracks = [];
      for (let i = 0; i < 205; i++) {
        tracks.push(quotePose(i));
        ctx.drawImage(
          renderer.domElement,
          (i % 16) * 240,
          Math.floor(i / 16) * 240,
          240,
          240,
        );
      }
      return {
        webp: canvas.toDataURL("image/webp", 0.93).split(",")[1],
        tracks,
      };
    });
    fs.writeFileSync("bolt.webp", Buffer.from(webp, "base64"));
    fs.writeFileSync("tracks.json", JSON.stringify(tracks));
  } finally {
    await b.close();
  }
})();
