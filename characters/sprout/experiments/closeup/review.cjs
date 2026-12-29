const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process'),{chromium}=require('playwright'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'../..'));
const out='dist/closeup/';
const names=['turnip','jam','siesta'],bundle={};
for(const name of names){
  for(const file of ['meadow/'+name,...[0,1,2].map(i=>'closeup/'+name+i)])
    bundle[file]='data:image/webp;base64,'+fs.readFileSync('dist/'+file+'.webp').toString('base64');
}
const html=fs.readFileSync(__dirname+'/index.html','utf8').replace('const bundle=null;',()=> 'const bundle='+JSON.stringify(bundle)+';');
fs.writeFileSync(out+'compare.html',html);
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(out,'compare.html')).href);
  for(let j=0;j<3;j++){
   await page.locator('nav button').nth(j).click();
   await page.waitForFunction(()=>!!pics);
   await page.click('#play');
   for(const f of [0,127,128,255,256,383]){
    assert(await page.evaluate(i=>{
     slider.value=i;slider.dispatchEvent(new Event('input'));
     return +slider.value===i&&ctx.every(g=>g.getImageData(0,0,240,240).data.some(x=>x>0));
    },f));
   }
   await page.click('#small');await page.click('#light');
   await page.selectOption('select','.5');await page.locator('aside button').first().click();
   await page.waitForFunction(()=>playing&&elapsed>100);
  }
  assert.deepEqual(errors,[]);console.log('Preview OK');
  const files=[];
  for(let part=0;part<3;part++){
   await page.evaluate(async part=>{
    globalThis.samples=await Promise.all(list.map(async ([name])=>{
      const img=new Image();img.src=bundle['closeup/'+name+part];await img.decode();return img;
    }));
   },part);
   for(let i=0;i<128;i++){
    const data=await page.evaluate(i=>{
      const c=document.createElement('canvas');c.width=600;c.height=200;
      const g=c.getContext('2d');g.fillStyle='#293933';g.fillRect(0,0,600,200);
      samples.forEach((img,j)=>g.drawImage(img,i%16*240,Math.floor(i/16)*240,240,240,200*j,0,200,200));
      return c.toDataURL().split(',')[1];
    },i);
    const file=out+'frame-'+(128*part+i)+'.png';fs.writeFileSync(file,Buffer.from(data,'base64'));files.push(file);
   }
  }
  execFileSync('img2webp',['-loop','0','-lossy','-q','88',...files.flatMap((f,i)=>['-d',i%3===0?'41':'42',f]),'-o',out+'study.webp']);
 }finally{await browser.close()}
})();
