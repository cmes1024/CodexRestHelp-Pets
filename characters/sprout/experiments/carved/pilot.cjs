const fs = require("node:fs");
const {chromium} = require("playwright");
const sharp = require("sharp");
const assert = require("node:assert/strict");
process.chdir(__dirname);

const out = "../../dist/carved/pilot/";
fs.mkdirSync(out, {recursive: true});
const clips = {idle: 96, walk: 96, rest: 144, visit: 192};
const rig = require("./scene.cjs")();

async function render() {
  const browser = await chromium.launch({channel:"chrome", args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage({viewport:{width:336, height:336}});
    page.on("pageerror", error => console.error(error));
    await page.addScriptTag({content:"const exports={};\n" + fs.readFileSync(require.resolve("three"), "utf8") + "\nwindow.THREE=exports;"});
    await page.addScriptTag({content:rig});
    for (const [id, count] of Object.entries(clips)) {
      const tiles = [];
      const keys = [];
      for (let i = 0; i < count; i++) {
        if (process.argv.includes("--sample") && i % (count / 8)) continue;
        const url = await page.evaluate(args => { pose(...args); return canvas.toDataURL(); }, [id, i, count]);
        const raw = Buffer.from(url.split(",")[1], "base64");
        const tile = await sharp(raw).resize(112).png().toBuffer();
        tiles.push({input:tile, left:i%12*112, top:Math.floor(i/12)*112});
        if (i % (count / 8) === 0) {
          const input = await sharp(raw).resize(220).png().toBuffer();
          keys.push({input, left:keys.length%4*220, top:Math.floor(keys.length/4)*220});
        }
      }
      await sharp({create:{width:880,height:440,channels:3,background:"#284239"}})
        .composite(keys).png().toFile(out + id + ".png");
      if (tiles.length !== count) continue;
      const asset = out + id + ".webp";
      await sharp({create:{width:1344,height:112*count/12,channels:4,background:"#00000000"}})
        .composite(tiles).webp({quality:90,alphaQuality:100,effort:5}).toFile(asset);
      const {data,info} = await sharp(asset).ensureAlpha().raw().toBuffer({resolveWithObject:true});
      assert.equal(info.width, 1344);
      assert.equal(info.height, count/12*112);
      let border = 0;
      for (let i = 0; i < count; i++) {
        let area = 0;
        for (let y = 0; y < 112; y++) for (let x = 0; x < 112; x++) {
          const a = data[4*((tiles[i].top+y)*1344+tiles[i].left+x)+3];
          if (a > 100) area++;
          if (x*y === 0 || x === 111 || y === 111) border = Math.max(border, a);
        }
        assert.ok(area > 1400, id + " 空白帧 " + i);
      }
      console.log(id, count, fs.statSync(asset).size, "边缘最大透明通道值", border);
      assert.ok(border < 48, id + " 裁切");
    }
  } finally {
    await browser.close();
  }
}
render();
