const {chromium}=require('playwright'),sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'../..'));
const out='dist/transitions';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 const shots=[];
 try{
 const page=await browser.newPage();
 await page.goto('file://'+path.resolve('dist/closeup/hd.html'));
 await page.evaluate(()=>play(false));
 await page.addScriptTag({path:'experiments/closeup/bookends.js'});
 for(const id of ['siesta','jam','turnip']){
 const png=await page.evaluate(id=>{
  startStudy(id);drawStudy(id,383,null,null,true);
  const c=document.createElement('canvas');c.width=16*160;c.height=7*160;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  for(let n=0;n<112;n++){
    bookend(id,n);
    g.drawImage(renderer.domElement,n%16*160,Math.floor(n/16)*160,160,160);
  }
  return c.toDataURL().split(',')[1];
 },id);
 const data=Buffer.from(png,'base64');
 fs.writeFileSync(out+'/'+id+'.png',data);
 for(const n of [0,14,26,39,40,49,60,74,84,90,99,111]){
   const input=await sharp(data).extract({left:n%16*160,top:Math.floor(n/16)*160,width:160,height:160}).png().toBuffer();
   shots.push({input,left:shots.length%6*160,top:Math.floor(shots.length/6)*160});
 }
 console.log(id);
 }
 await sharp({create:{width:960,height:960,channels:3,background:'#24372e'}}).composite(shots).png().toFile(out+'/check.png');
 }finally{await browser.close()}
})();
