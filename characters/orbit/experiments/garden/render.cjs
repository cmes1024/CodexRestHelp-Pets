const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'../..'));
const out='dist/garden';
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
  for(const path of ['tools/pet-art.js','tools/studio.js','tools/orbit/model.js','experiments/garden/story.js','experiments/corner/check.js'])await page.addScriptTag({path});
  const files=[],edges=[],joins=[0,127,128,247,248,367,368,495];
  let min=Infinity;
  for(let start=0;start<496;start+=16){
    const batch=await page.evaluate(start=>{
      const cell=document.createElement('canvas');
      cell.width=cell.height=240;
      const c=cell.getContext('2d',{willReadFrequently:true});
      return Array.from({length:16},(_,k)=>{
        const i=start+k;
        garden(i,c);
        const a=c.getImageData(0,0,240,240).data;
        let edge=false;
        for(let j=0;j<240;j++)if([j,j*240,239*240+j,j*240+239].some(n=>a[4*n+3]>80))edge=true;
        return {data:cell.toDataURL().split(',')[1],edge,gap:clearance('garden',i)[0]};
      });
    },start);
    for(const {data,edge,gap} of batch){
      const i=files.length,file=out+'/'+i+'.png';
      fs.writeFileSync(file,Buffer.from(data,'base64'));
      files.push(file);
      if(edge)edges.push(i);
      min=Math.min(min,gap);
    }
  }
  console.log({min,edges});
  for(const i of joins.slice(1))
    assert(fs.readFileSync(files[i]).equals(fs.readFileSync(files[i===495?0:127])), 'join '+i);
  assert(!edges.length&&min>.045);
  execFileSync('img2webp',['-loop','0','-lossy','-q','88','-d','62',...files,'-o',out+'/garden.webp']);
 }finally{await browser.close()}
})();
