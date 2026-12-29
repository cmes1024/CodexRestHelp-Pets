const {chromium}=require('playwright'),sharp=require('sharp'),path=require('path');
const dir=path.resolve(__dirname,'../../dist/closeup');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const page=await b.newPage();
 await page.goto('file://'+dir+'/jam.html');
 await page.evaluate(()=>{if(sceneIndex!==1||!loop)throw Error('preview');play(false)});
 const shots=[];
 for(const i of [1,32,56,75,96,102,114,140,171,263,282,300]){
 const png=await page.evaluate(i=>{
 zoom=1;dx=dy=0;view();seek(i);
 const spoon=stages.jam.getObjectByName('spoon');
 const center=at(spoon,0,0,0).project(camera);zoom=2.82;dx=center.x*600*zoom;dy=-center.y*600*zoom;view();
 const c=document.createElement('canvas');c.width=380;c.height=200;
 const ctx=c.getContext('2d');ctx.fillStyle='#273932';ctx.fillRect(0,0,380,200);ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,284,1200,632,0,0,380,200);
 return c.toDataURL();
 },i);
 shots.push({input:Buffer.from(png.split(',')[1],'base64'),left:shots.length%3*380,top:Math.floor(shots.length/3)*200});
 }
 await sharp({create:{width:1140,height:800,channels:3,background:'#222'}}).composite(shots).png().toFile(dir+'/spoon.png');
 const stats=await page.evaluate(()=>{
 const spoon=stages.jam.getObjectByName('spoon'),bowl=stages.jam.getObjectByName('bowl');
 const fruit=bowl.children.filter(o=>o.name==='raspberry');
 const gaps=[9,9],worst=[],v=V(),matrix=new T.Matrix4();
 for(let i=0;i<384;i++){
 drawStudy('jam',i,null,null,true);
 bowl.updateWorldMatrix(true,true);spoon.updateWorldMatrix(true,true);
 const inv=bowl.matrixWorld.clone().invert();
 spoon.traverseVisible(m=>{
 if(!m.isMesh)return;
 matrix.multiplyMatrices(inv,m.matrixWorld);
 const pos=m.geometry.attributes.position;
 for(let j=0;j<pos.count;j++){
 v.fromBufferAttribute(pos,j).applyMatrix4(matrix);
 if(v.y>1.25)continue;
 const rim=Math.hypot(Math.hypot(v.x,v.z)-.924,v.y-.77)-.047;
 if(rim<gaps[0]){gaps[0]=rim;worst[0]=i}
 for(const f of fruit){
 const d=Math.sqrt((v.x-f.position.x)**2+(v.y-f.position.y-.08)**2+(v.z-f.position.z)**2)-.178;
 if(d<gaps[1]){gaps[1]=d;worst[1]=i}
 }
 }
 });
 }
 return {gaps,worst};
 });
 console.log(stats);
 if(stats.gaps.some(d=>d<=0))throw Error('spoon clearance failed');
 await sharp({create:{width:1140,height:200,channels:3,background:'#222'}}).composite([2,5,7].map((k,i)=>({...shots[k],top:0,left:i*380}))).png().toFile(dir+'/scoop.png');
}finally{await b.close()}
})();
