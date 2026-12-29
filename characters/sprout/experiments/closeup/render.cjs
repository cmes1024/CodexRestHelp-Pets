const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
process.chdir(path.resolve(__dirname,'../..'));
const out='dist/closeup';
fs.mkdirSync(out,{recursive:true});
const pack=require('../../pet.json'),map=require('../../asset-map.json');
for(const pose of ['idle','sleep','move']){
 const id=pack.clips[pose].asset;
 assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(map[id])).digest('hex'),pack.assets[id].sha256);
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const ids=process.argv.slice(2);
  for(const id of ids.length?ids:['jam','turnip','siesta']){
   const page=await browser.newPage();
   page.on('pageerror',e=>console.error(e.message));
   await page.setContent('<canvas></canvas>');
   await page.addScriptTag({content:'(()=>{const exports={};'+fs.readFileSync(require.resolve('three'),'utf8')+';window.THREE=exports})();'});
   for(const path of ['tools/pet-art.js','tools/studio.js','tools/sprout/model.js','experiments/closeup/rig.js','experiments/closeup/'+id+'.js'])await page.addScriptTag({path});
   await page.evaluate(id=>{startStudy(id);if(id==='siesta'){camera.zoom=.935;camera.updateProjectionMatrix()}},id);
   const bad=[],max=[];
   for(let part=0;part<3;part++){
    const result=await page.evaluate(({id,part})=>{
     const cell=document.createElement('canvas'),sheet=document.createElement('canvas');
     cell.width=cell.height=240;sheet.width=3840;sheet.height=1920;
     const c=cell.getContext('2d',{willReadFrequently:true}),g=sheet.getContext('2d');
     const bad=[],max=[];
     for(let j=0;j<128;j++){
       const i=j+128*part;
       max.push([drawStudy(id,i,c),i]);
       const a=c.getImageData(0,0,240,240).data;
       for(let k=0;k<240;k++)if([k,k*240,239*240+k,k*240+239].some(n=>a[4*n+3]>70)){bad.push(i);break}
       g.drawImage(cell,j%16*240,Math.floor(j/16)*240);
     }
     return {data:sheet.toDataURL().split(',')[1],max,bad};
    },{id,part});
    bad.push(...result.bad);max.push(...result.max);
    const file=out+'/'+id+part;
    fs.writeFileSync(file+'.png',Buffer.from(result.data,'base64'));
    execFileSync('cwebp',['-quiet','-q','90',file+'.png','-o',file+'.webp']);
   }
   console.log(id,'edges',bad.length,bad[0],bad.at(-1),'reach',max.sort((a,b)=>b[0]-a[0]).slice(0,2));
   if(bad.length)process.exitCode=1;
   await page.close();
  }
 }finally{await browser.close()}
})();
