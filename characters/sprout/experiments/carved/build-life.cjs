const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const clips = require("./repertoire.cjs");
process.chdir(__dirname);
const dir = "../../dist/carved/life/";
const lib = require.resolve("three");
const license = fs.readFileSync(path.resolve(lib, "../../LICENSE"), "utf8");
const scene = [
  "/*"+license+"*/",
  "const exports = {};",
  fs.readFileSync(lib,"utf8"),
  "const THREE = exports;",
  require("./life-source.cjs")()
].join("\n");
const html = fs.readFileSync("life.html","utf8")
  .replace("/*sheets*/",()=>JSON.stringify(clips))
  .replace("/*scene*/",()=>scene.replaceAll("</script","<\\/script"));
fs.writeFileSync(dir+"index.html", html);

async function contact() {
  const tiles = [];
  let count = 0;
  for (const [id, meta] of Object.entries(clips)) {
    count += meta.count;
    if (!meta.cues) continue;
    const frame = meta.cues[2].index;
    const input = await sharp(dir+id+".webp").extract({
      width:meta.cell, height:meta.cell, left:frame%16*meta.cell, top:Math.floor(frame/16)*meta.cell
    }).png().toBuffer();
    tiles.push({input, left:tiles.length%6*192+(192-meta.cell)/2, top:Math.floor(tiles.length/6)*192+192-meta.cell});
  }
  await sharp({create:{width:1152,height:576,channels:3,background:"#eae6d7"}})
    .composite(tiles).png().toFile(dir+"overview.png");
  console.log("总帧数", count);
}
contact();
