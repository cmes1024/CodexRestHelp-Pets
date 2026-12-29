const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'../..'));
const out='dist/life';
fs.mkdirSync(out,{recursive:true});
const pack=require('../../pet.json'), map=require('../../asset-map.json');
for(const pose of ['idle','sleep','move']){
  const asset=pack.clips[pose].asset;
  assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(map[asset])).digest('hex'),pack.assets[asset].sha256);
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage();
  page.on('pageerror',e=>console.error(e.message));
  await page.setContent('<canvas></canvas>');
  await page.addScriptTag({content:'(()=>{const exports={};'+fs.readFileSync(require.resolve('three'),'utf8')+';window.THREE=exports})();'});
  const dir='experiments/life/';
  for(const path of ['tools/pet-art.js','tools/studio.js','tools/orbit/model.js','experiments/corner/daily.js',
      dir+'rig.js',dir+'check.js',dir+'stories.js'])await page.addScriptTag({path});
  const ids=process.argv.slice(2);
  for(const id of ids.length?ids:await page.evaluate(()=>Object.keys(stories))){
    const {data,min,bad,seam}=await page.evaluate(id=>{
      const cell=document.createElement('canvas'),sheet=document.createElement('canvas');
      cell.width=cell.height=240;sheet.width=2400;sheet.height=7680;
      const c=cell.getContext('2d',{willReadFrequently:true}),g=sheet.getContext('2d');
      let min=Infinity,bad=[],idle;
      for(let i=0;i<320;i++){
        drawLife(id,i,c);
        if(!i)idle=cell.toDataURL();
        min=Math.min(min,clearance(id,i)[0]);
        const a=c.getImageData(0,0,240,240).data;
        for(let j=0;j<240;j++)if([j,j*240,239*240+j,j*240+239].some(n=>a[4*n+3]>70)){bad.push(i);break}
        g.drawImage(cell,i%10*240,Math.floor(i/10)*240);
      }
      return {data:sheet.toDataURL().split(',')[1],min,bad,seam:cell.toDataURL()===idle};
    },id);
    console.log(id,min,bad.length,bad.slice(0,6),bad.at(-1),seam);
    const file=out+'/'+id;
    fs.writeFileSync(file+'.png',Buffer.from(data,'base64'));
    if(!seam||min<.045||bad.length)process.exitCode=1;
    else execFileSync('cwebp',['-quiet','-q','89',file+'.png','-o',file+'.webp']);
  }
 }finally{await browser.close()}
})();
