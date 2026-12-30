const fs = require("node:fs");
const encode = require("./encode-hd.cjs");
const {chromium} = require("playwright");
const clips = require("./repertoire.cjs");
process.chdir(__dirname);
const out = "../../dist/carved/hd/";
fs.mkdirSync(out,{recursive:true});

// 保持原镜头的世界尺寸。按整行拆分图集，任一分片均低于单图解码上限。
async function render() {
  const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage();
    page.on("pageerror",e=>console.error(e.stack));
    await page.addScriptTag({content:"const exports={};\n" + fs.readFileSync(require.resolve("three"),"utf8") + "\nwindow.THREE=exports;"});
    await page.addScriptTag({content:require("./life-source.cjs")()});
    for (const [id,meta] of Object.entries(clips)) {
      if (!meta.cues && !["visit","rest"].includes(id)) continue;
      if (process.argv.length > 2 && !process.argv.slice(2).includes(id)) continue;
      const size = meta.cell * 2;
      const step = meta.close ? 128 : meta.cues ? 96 : meta.count;
      for (let start=0;start<meta.count;start+=step) {
        const frames = Math.min(step,meta.count-start);
        const name = out+id+"-"+start;
        const {data,border} = await page.evaluate(({id,meta,size,start,frames})=>{
          renderer.setSize(size*2,size*2,false);
          const board = document.createElement("canvas");
          board.width = size*meta.columns;
          board.height = size*Math.ceil(frames/meta.columns);
          const g = board.getContext("2d",{willReadFrequently:true});
          g.imageSmoothingQuality = "high";
          let border = 0;
          for (let j=0;j<frames;j++) {
            playLife(id,start+j,meta);
            const x = j%meta.columns*size, y = Math.floor(j/meta.columns)*size;
            g.drawImage(canvas,x,y,size,size);
            const pixels = g.getImageData(x,y,size,size).data;
            let area = 0;
            for (let k=3;k<pixels.length;k+=4) if (pixels[k]>100) area++;
            if (area<2000) throw Error(id+" 空帧 "+(start+j));
            for (let k=0;k<size;k++) {
              for (const n of [k,k*size,k*size+size-1,(size-1)*size+k])
                border=Math.max(border,pixels[n*4+3]);
            }
          }
          return {data:board.toDataURL().split(",")[1],border};
        },{id,meta,size,start,frames});
        const raw = Buffer.from(data,"base64");
        fs.writeFileSync(name+".png",raw);
        const bytes = await encode(raw,name+".webp");
        console.log(id,start,frames,bytes,border);
        if (border>70) process.exitCode=1;
      }
    }
  } finally { await browser.close(); }
}
render();
