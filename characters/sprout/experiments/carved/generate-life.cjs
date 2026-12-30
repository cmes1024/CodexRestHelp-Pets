const fs = require("node:fs");
const sharp = require("sharp");
const {chromium} = require("playwright");
const clips = require("./repertoire.cjs");
process.chdir(__dirname);
const out = "../../dist/carved/life/";
fs.mkdirSync(out,{recursive:true});

async function generate() {
  const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage();
    page.on("pageerror",e=>console.error(e.stack));
    await page.addScriptTag({content:"const exports={};\n" + fs.readFileSync(require.resolve("three"),"utf8") + "\nwindow.THREE=exports;"});
    await page.addScriptTag({content:require("./life-source.cjs")()});
    const sample = process.argv.includes("--sample");
    const ids = process.argv.slice(2).filter(id=>clips[id]);
    for (const id of ids.length ? ids : Object.keys(clips)) {
      const meta = clips[id];
      // 认可过的四段直接引用原图集，避免二次采样造成纹理变化。
      const retained = {move:"walk", rest:"rest", idle:"idle", visit:"visit"}[id];
      if (!sample && retained) {
        fs.copyFileSync(out + "../pilot/" + retained + ".webp", out + id + ".webp");
        continue;
      }
      const {count,columns} = meta;
      const result = await page.evaluate(({id, meta, sample}) => {
        const {count,columns} = meta;
        const cell = document.createElement("canvas");
        const board = document.createElement("canvas");
        const size = meta.cell;
        renderer.setSize(size * 3, size * 3, false);
        const cols = sample ? 6 : columns;
        cell.width = cell.height = size;
        board.width = cols * size;
        board.height = (sample ? 1 : Math.ceil(count/columns)) * size;
        const ctx = cell.getContext("2d",{willReadFrequently:true});
        const sheet = board.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        const bad = [];
        for (let j=0; j<(sample ? 6 : count); j++) {
          const i = sample ? Math.round([.13,.28,.43,.55,.67,.82][j]*(count-1)) : j;
          playLife(id,i,meta);
          // 检查最终世界比例和像素密度，屈膝、躺下、跳跃都不应改变头部直径。
          const ratio = head.getWorldScale(V()).x * cam.zoom * canvas.width / 336 * 5.92 / (cam.right-cam.left);
          if (Math.abs(ratio - 1) > .00001) throw Error(id+" 第 "+i+" 帧相对待机比例 "+ratio);
          ctx.clearRect(0,0,size,size);
          ctx.drawImage(canvas,0,0,size,size);
          sheet.drawImage(cell,j%cols*size,Math.floor(j/cols)*size);
          const pixels = ctx.getImageData(0,0,size,size).data;
          let area = 0, border = 0;
          for (let n=0; n<size*size; n++) {
            const a = pixels[n*4+3];
            if (a>100) area++;
            if (n<size || n>=size*(size-1) || n%size===0 || n%size===size-1) border=Math.max(a,border);
          }
          if (area < 500 || border > 70) bad.push([i,area,border]);
        }
        return {data:board.toDataURL().split(",")[1],bad};
      }, {id,meta,sample});
      const data = Buffer.from(result.data,"base64");
      if (sample) {
        await sharp(data).flatten({background:"#364c43"}).png().toFile(out+id+".png");
      } else {
        await sharp(data).webp({quality:90,alphaQuality:100,effort:5}).toFile(out+id+".webp");
      }
      console.log(id, result.bad.length, JSON.stringify(result.bad.slice(0,3)));
      if (result.bad.length) process.exitCode=1;
    }
  } finally {
    await browser.close();
  }
}
generate();
