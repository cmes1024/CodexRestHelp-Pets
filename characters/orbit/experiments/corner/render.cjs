const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'../..'));
const out='dist/corner-motion';
fs.mkdirSync(out,{recursive:true});
const pack=require('../../pet.json'), map=require('../../asset-map.json');
for(const pose of ['idle','sleep','move']){
  const asset=pack.clips[pose].asset;
  assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(map[asset])).digest('hex'),pack.assets[asset].sha256);
}
const names={hat:'帽檐滑下来',glove:'手套打招呼',nap:'睡着翻了个身',toss:'两颗球轮着抛',solar:'晒晒太阳能板',flip:'倒立刹过头',
  bloom:'给小花挡风',butterfly:'手心停了只蝴蝶',lotus:'荷叶下躲雨',
  biscuit:'偷吃星星饼',tea:'珍珠卡住了',pancake:'松饼翻个面',
  fish:'钓到小金鱼',uke:'拨两下小琴',comic:'风替我翻书',
  soap:'吹个大泡泡',mill:'借点风玩风车',phones:'戴耳机摇摆'};
const segments=[[0,40,24],[40,136,12],[136,216,24],[216,256,24]];
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage();
  page.on('pageerror',e=>console.error(e.message));
  await page.setContent('<canvas></canvas>');
  await page.addScriptTag({content:'(()=>{const exports={};'+fs.readFileSync(require.resolve('three'),'utf8')+';window.THREE=exports})();'});
  for(const path of ['tools/pet-art.js','tools/studio.js','tools/orbit/model.js','experiments/corner/daily.js','experiments/corner/pose.js','experiments/corner/check.js'])await page.addScriptTag({path});
  for(const id in names){
    const file=out+'/'+id+'.webp';
    if(process.argv.length>2&&!process.argv.includes(id)&&fs.existsSync(file))continue;
    const {data,gaps,bad}=await page.evaluate(id=>{
      const sheet=document.createElement('canvas'),cell=document.createElement('canvas');
      sheet.width=1920;sheet.height=7680;cell.width=cell.height=240;
      const g=sheet.getContext('2d'),c=cell.getContext('2d',{willReadFrequently:true});
      const gaps=[Infinity,Infinity],bad=[];
      let anchor,idle;
      for(let i=0;i<256;i++){
        corner(id,i,c);
        if(i===0)idle=cell.toDataURL();
        if(i===255&&cell.toDataURL()!==idle)throw Error(id+' 未归位');
        if(i===39)anchor=cell.toDataURL();
        if([40,87,88,135,136,215,216].includes(i)&&anchor!==cell.toDataURL())throw Error(id+' 接点 '+i);
        const a=c.getImageData(0,0,240,240).data;
        for(let k=0;k<240;k++)if([k,k*240,239*240+k,k*240+239].some(j=>a[4*j+3]>80)){bad.push(i);break}
        clearance(id,i).forEach((v,j)=>gaps[j]=Math.min(v,gaps[j]));
        g.drawImage(cell,i%8*240,Math.floor(i/8)*240);
      }
      return {data:sheet.toDataURL().split(',')[1],gaps,bad};
    },id);
    console.log(id,gaps,'edge',bad.length,bad.slice(0,4));
    assert.equal(bad.length,0,id+' touches edge');
    assert(Math.min(...gaps)>.045,id+' clearance');
    fs.writeFileSync(file+'.png',Buffer.from(data,'base64'));
    execFileSync('cwebp',['-quiet','-q','90',file+'.png','-o',file]);
  }
  const index={names,segments,frames:256,columns:8,cell:240,idle:'../../'+map[pack.clips.idle.asset]};
  fs.writeFileSync(out+'/frames.json',JSON.stringify(index,null,2));
  fs.writeFileSync(out+'/index.html',fs.readFileSync(__dirname+'/index.html','utf8').replace('/*index*/',JSON.stringify(index)));
 }finally{await browser.close()}
})();
