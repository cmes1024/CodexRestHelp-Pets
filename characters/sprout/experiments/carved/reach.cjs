const fs = require("node:fs");
const encode = require("./encode-hd.cjs");
const {chromium} = require("playwright");
process.chdir(__dirname);
const out = "../../dist/carved/hd/";

// 手掌与指针、网页小物共享同一组投影坐标，前十六帧探手，后段屈肘捧回。
async function render() {
  const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage();
    await page.addScriptTag({content:"const exports={};\n"+fs.readFileSync(require.resolve("three"),"utf8")+"\nwindow.THREE=exports;"});
    await page.addScriptTag({content:require("./life-source.cjs")()});
    for (const id of ["paw","greet","roam"]) {
      const {data,tips} = await page.evaluate(id=>{
        renderer.setSize(480,480,false);
        const board=document.createElement("canvas"), tips=[];
        const count=id==="roam"?192:id==="paw"?80:36;
        board.width=1920;
        board.height=240*Math.ceil(count/8);
        const g=board.getContext("2d",{willReadFrequently:true});
        g.imageSmoothingQuality="high";
        for(let i=0;i<count;i++) {
          restore();
          suppress=true;
          pose("base",0,96);
          suppress=false;
          if(id==="roam") {
            pose("walk",i%96,96,i<96?1:-1);
          } else if(id==="greet") {
            // 点击只挥手，不压缩待机眨眼周期到短促的开场几帧。
            gesture(id,i,count);
            leaves.forEach(o=>o.rotation.z+=.065*Math.sin(i*Math.PI*4/35));
          } else {
            const side=i<40?0:1, sign=side?1:-1;
            const reach=smooth(Math.min(1,i%40/16));
            const pull=smooth(Math.max(0,(i%40-16)/23));
            const lean=sign*reach*(1-.74*pull);
            trunk.rotation.z=-.125*lean;
            trunk.rotation.y=.23*lean;
            head.rotation.y=.34*lean;
            head.rotation.z-=.14*lean;
            head.rotation.x+=.18*reach;
            arms[side].rotation.z+=sign*(1.19*reach-.88*pull);
            arms[side].rotation.x-=.38*reach+.76*pull;
            wrists[side].rotation.z+=sign*(.22*reach-.85*pull);
            wrists[side].rotation.x-=.63*pull;
            arms[1-side].rotation.z-=.19*lean;
            leaves.forEach(o=>o.rotation.z+=.13*lean);
          }
          renderer.render(scene,cam);
          if(id==="paw") {
            const point=wrists[i<40?0:1].localToWorld(V(0,-.395,.075)).project(cam);
            tips.push([Math.round(120*(1+point.x)),Math.round(120*(1-point.y))]);
          }
          const x=i%8*240,y=Math.floor(i/8)*240;
          g.drawImage(canvas,x,y,240,240);
          const pixels=g.getImageData(x,y,240,240).data;
          for(let n=0;n<240;n++) for(const k of [n,n*240,n*240+239,239*240+n])
            if(pixels[k*4+3]>70) throw Error(id+" 裁切 "+i);
        }
        return {data:board.toDataURL().split(",")[1],tips};
      },id);
      if(id==="paw") {
        console.log([16,39,56,79].map(i=>tips[i]));
        fs.writeFileSync(out+"tips.json",JSON.stringify(tips)+"\n");
      }
      const png = Buffer.from(data,"base64");
      fs.writeFileSync(out+id+".png",png);
      await encode(png,out+id+".webp");
    }
  } finally { await browser.close(); }
}
render();
