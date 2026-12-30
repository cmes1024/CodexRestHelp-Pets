const fs = require("node:fs");
const path = require("node:path");
const {chromium} = require("playwright");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const clips = require("./repertoire.cjs");
process.chdir(__dirname);
const out = "../../pet-assets/carved/";
fs.mkdirSync(out, {recursive:true});

async function render() {
  const {classicSlots,classicLayouts} = await import("../../../../../CodexRestHelp/extension/pet-clips.js");
  const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage();
    page.on("pageerror",e=>console.error(e.stack));
    await page.addScriptTag({content:"const exports={};\n" + fs.readFileSync(require.resolve("three"),"utf8") + "\nwindow.THREE=exports;"});
    await page.addScriptTag({content:require("./life-source.cjs")()});
    const portraits = {};
    for (const id of classicSlots("sprout")) {
      const {frames, columns} = classicLayouts[id] ?? classicLayouts.move;
      const {data,border} = await page.evaluate(({id,frames,columns,meta}) => {
        renderer.setSize(480,480,false);
        const board = document.createElement("canvas");
        board.width = 240 * columns;
        board.height = 240 * Math.ceil(frames/columns);
        const g = board.getContext("2d",{willReadFrequently:true});
        g.imageSmoothingQuality = "high";
        let border = 0;
        for (let i=0; i<frames; i++) {
          let t = i*(meta.count-1)/(frames-1);
          // 经典入场播放器循环前 24 帧，再用 16 帧收步。循环起点与收步起点的支撑脚相同。
          if (id==="move" || id==="slow") t = i<24 ? 34+i*18/24 : 70+(i-24)*25/15;
          playLife(id,t,meta);
          const x = i%columns*240, y = Math.floor(i/columns)*240;
          g.drawImage(canvas,x,y,240,240);
          const pixels = g.getImageData(x,y,240,240).data;
          for (let j=0;j<240;j++) {
            for (const n of [j,j*240,j*240+239,239*240+j]) border=Math.max(border,pixels[n*4+3]);
          }
        }
        return {data:board.toDataURL().split(",")[1],border};
      }, {id,frames,columns,meta:clips[id]});
      console.log(id,frames,border);
      assert.ok(border < 70, id + " 边缘被裁切");
      const raw = Buffer.from(data,"base64");
      await sharp(raw).webp({quality:90,alphaQuality:100,effort:5}).toFile(out+id+".webp");
      const frame = ["idle","sleep"].includes(id) ? 0 : Math.floor(frames/2);
      portraits[id] = await sharp(raw).extract({
        left:frame%columns*240,top:Math.floor(frame/columns)*240,width:240,height:240
      }).png().toBuffer();
    }
    await sharp(portraits.idle).webp({quality:90,alphaQuality:100}).toFile(out+"icon.webp");
    const poses = ["idle","search","celebrate","react","sleep","move"];
    await sharp({create:{width:1440,height:308,channels:4,background:"#00000000"}})
      .composite(poses.map((id,i)=>({input:portraits[id],left:240*i,top:31}))).png().toFile(out+"poses.png");
    for (const [id,meta] of Object.entries(clips)) {
      if (meta.cues || id==="rest" || id==="visit")
        fs.copyFileSync("../../dist/carved/life/"+id+".webp",out+id+".webp");
    }
  } finally {
    await browser.close();
  }
}
render();
