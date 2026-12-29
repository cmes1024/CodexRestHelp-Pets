// Run after npm run cosmos. Verify every 30 fps frame, optionally export a reel.
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const out=path.resolve(__dirname,'../../dist/cosmos');
const reel=process.argv.includes('--reel');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage();
    const failures=[];
    page.on('pageerror',e=>failures.push(e.message));
    await page.goto(pathToFileURL(path.join(out,'index.html')).href);
    await page.addScriptTag({path:path.join(__dirname,'clearance.js')});
    const count=await page.evaluate(()=>{
      setPlay(false);
      renderer.setSize(576,320,false);
      return flights.length;
    });
    const files=[];
    for(let k=0;k<count;k++){
      const {id,images}=await page.evaluate(({k,reel})=>{
        choose(k);
        const id=flights[k][0], images=[];
        const cell=document.createElement('canvas');cell.width=576;cell.height=320;
        const ctx=cell.getContext('2d',{willReadFrequently:true});
        let idle;
        for(let i=0;i<=240;i++){
          fly(id,i/240);
          if(id==='moon'){
            const [lunar,belt]=moonClearance();
            if(lunar<.12||belt<.12)throw Error('绕月间距不足 '+i+' '+lunar+' '+belt);
          }
          ctx.clearRect(0,0,576,320);ctx.drawImage(renderer.domElement,0,0);
          const a=ctx.getImageData(0,0,576,320).data;
          for(let u=0;u<576;u++){
            if(a[4*u+3]>85||a[4*(319*576+u)+3]>85)throw Error(id+' 上下触边 '+i);
          }
          if(!i)idle=cell.toDataURL();
          if(i===240&&cell.toDataURL()!==idle)throw Error(id+' 首尾不合');
          if(reel&&i%2===0&&i>=36&&i<204){
            ctx.globalCompositeOperation='destination-over';
            const bg=ctx.createRadialGradient(288,158,15,288,158,340);
            bg.addColorStop(0,'#1d365c');bg.addColorStop(1,'#0c1226');
            ctx.fillStyle=bg;ctx.fillRect(0,0,576,320);
            ctx.globalCompositeOperation='source-over';
            images.push(cell.toDataURL().split(',')[1]);
          }
        }
        return {id,images};
      },{k,reel});
      console.log(id,'241 frames OK');
      for(const image of images){
        const file=path.join(out,'proof-'+files.length+'.png');
        fs.writeFileSync(file,Buffer.from(image,'base64'));files.push(file);
      }
    }
    if(failures.length)throw Error(failures.join('\n'));
    if(reel){
      execFileSync('img2webp',['-loop','0','-lossy','-q','87','-m','3','-d','67',...files,'-o',path.join(out,'flight.webp')]);
      for(const f of files)fs.unlinkSync(f);
    }
  }finally{await browser.close()}
})();
