const {chromium}=require('playwright'),sharp=require('sharp'),path=require('path');
const dir=path.resolve(__dirname,'../../dist/closeup');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const page=await b.newPage();
 page.on('pageerror',e=>console.error(e.message));
 const shots=[];
 for(const file of ['before-scarf','hd']){
 await page.goto('file://'+dir+'/'+file+'.html');
 for(const [j,i] of [[1,136],[0,118],[0,227],[2,58]]){
 const png=await page.evaluate(([j,i])=>{
 openScene(j);play(false);seek(i);
 const p=at(scarf,-.84,0,-.49).add(V(-.51,-.59,0)).project(camera);zoom=2.5;dx=p.x*600*zoom;dy=-p.y*600*zoom;view();
 const c=document.createElement('canvas');c.width=300;c.height=300;
 const ctx=c.getContext('2d');ctx.fillStyle='#273932';ctx.fillRect(0,0,300,300);ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,0,300,300);
 zoom=1;dx=dy=0;view();return c.toDataURL();
 },[j,i]);
 shots.push({input:Buffer.from(png.split(',')[1],'base64'),left:shots.length%4*300,top:Math.floor(shots.length/4)*300});
 }
 }
 console.log(await page.evaluate(()=>{
 const stats={};
 for(const [id] of list){
 startStudy(id);drawStudy(id,383,null,null,true);
 let max=0,peak=0,minY=9,minX=9;
 const history=scarfFrames[id];
 history.forEach((pair,i)=>pair.forEach((chain,j)=>{
 const end=chain[scarfSteps],speed=i?end.distanceTo(history[i-1][j][scarfSteps]):0;
 if(speed>max){max=speed;peak=i}
 minY=Math.min(minY,end.y);minX=Math.min(minX,end.x);
 if(!Number.isFinite(speed))throw Error('invalid scarf pose');
 }));
 stats[id]={minX,minY,max,peak};
 }
 return stats;
 }));
 await sharp({create:{width:1200,height:600,channels:3,background:'#222'}}).composite(shots).png().toFile(dir+'/scarf.png');
 }finally{await b.close()}
})();
