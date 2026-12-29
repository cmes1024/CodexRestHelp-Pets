const {chromium}=require('playwright'),sharp=require('sharp'),path=require('path');
const dir=path.resolve(__dirname,'../../dist/closeup');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const page=await b.newPage();
 page.on('pageerror',e=>console.error(e.message));
 await page.goto('file://'+dir+'/siesta.html');
 await page.evaluate(()=>{if(sceneIndex!==2||!loop)throw Error('preview');play(false)});
 const shots=[];
 for(const i of [156,174,214,157,176,211,169,179,186,0,94,245]){
 const {png,stats}=await page.evaluate(i=>{
 seek(i);
 if(i===156||i===174||i===214){
   camera.position.set(12,11,10);camera.lookAt(0,1.5,0);renderer.render(scene,camera);
   camera.position.set(0,3.4,18);camera.lookAt(0,2.56,0);
 }
 const c=document.createElement('canvas');c.width=420;c.height=228;
 const ctx=c.getContext('2d');ctx.fillStyle='#273932';ctx.fillRect(0,0,420,228);ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,460,1200,651,0,0,420,228);
 return {png:c.toDataURL(),stats:[root.position.y,...hands.map(h=>h.palm.position.distanceTo(at(h.socket,0,.137,0))),...hands[1].palm.position.toArray()].map(x=>x.toFixed(2)).join(' ')};
 },i);
 console.log(i,stats);
 shots.push({input:Buffer.from(png.split(',')[1],'base64'),left:shots.length%3*420,top:Math.floor(shots.length/3)*228});
 }
 await sharp({create:{width:1260,height:456,channels:3,background:'#222'}}).composite([0,1,2,3,4,5].map((k,i)=>({...shots[k],left:i%3*420,top:Math.floor(i/3)*228}))).png().toFile(dir+'/roll.png');
 const peaks=await page.evaluate(()=>{
 const old=[],peaks=[];
 const surfaces=['quilt','footDrop'].map(n=>stages.siesta.getObjectByName(n).geometry);
 const gaps=[1,1,1],worst=[];
 const v=V(),a=V(),b=V();
 for(let i=0;i<384;i++){
 drawStudy("siesta",i,null,null,true);
 const k=root.scale.x;
 const volumes=[[at(torso,0,.14,.025),.86*k,0]];
 for(const {s,boot} of hands){
   const hip=at(torso,s*.41,-.23,0);
   for(let m=0;m<=5;m++)volumes.push([hip.clone().lerp(boot.position,m/5),.27*k,1]);
   volumes.push([at(boot,0,-.118,.097),.49*k,2]);
 }
 for(const geo of surfaces){
   const pos=geo.attributes.position,idx=geo.index;
   for(let j=0;j<pos.count+idx.count/3;j++){
     if(j<pos.count)v.fromBufferAttribute(pos,j);
     else{
       const l=(j-pos.count)*3;
       v.fromBufferAttribute(pos,idx.getX(l)).add(a.fromBufferAttribute(pos,idx.getX(l+1))).add(b.fromBufferAttribute(pos,idx.getX(l+2))).multiplyScalar(1/3);
     }
     for(const [center,r,type] of volumes){
       const gap=v.distanceTo(center)-r;
       if(gap<gaps[type]){gaps[type]=gap;worst[type]=i}
     }
   }
 }
 const pts=hands.flatMap(h=>[h.elbow.position,h.palm.position]);
 pts.forEach((pt,k)=>{
 const d=old[k]?pt.distanceTo(old[k]):0;
 if(!peaks[k]||d>peaks[k].d)peaks[k]={i,d};
 old[k]=pt.clone();
 });
 }
 return {gaps,worst,peaks};
 });
 console.log(peaks);
 if(peaks.gaps.some(gap=>gap<=0))throw Error("Quilt clearance failed");
 await sharp({create:{width:1260,height:912,channels:3,background:'#222'}}).composite(shots).png().toFile(dir+'/wrap.png');
}finally{await b.close()}
})();
