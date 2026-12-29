const {chromium}=require('playwright'),sharp=require('sharp'),path=require('path');
const dir=path.resolve(__dirname,'../../dist/closeup');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const shots=[],thumb=process.argv[2]==='thumb',extra=!!process.argv[2]&&!thumb,w=extra?210:350,cols=extra?5:3;
 for(const file of extra?['hd']:[thumb?'before-thumb':'before-hands','hd']){
 const page=await browser.newPage();
 await page.goto('file://'+dir+'/'+file+'.html');
 for(const [j,i] of extra?[0,1,2].flatMap(j=>[12,81,166,246,353].map(i=>[j,i])):thumb?[[0,82],[1,125],[2,94]]:[[0,0],[1,125],[2,95]]){
 const data=await page.evaluate(([j,i,w,extra,thumb])=>{
 zoom=1;dx=dy=0;camera.clearViewOffset();camera.zoom=1;camera.updateProjectionMatrix();
 openScene(j);play(false);seek(i);
 const center=hands[0].palm.position.clone().lerp(hands[0].elbow.position,.56);
 center.lerp(at(torso,-.66,.4,.3),extra?.36:.24);
 if(thumb)center.copy(hands[0].palm.position).lerp(hands[1].palm.position,j===2?.5:0);
 if(thumb&&j===2)center.y+=.19;
 const p=center.project(camera);zoom=thumb?(j===2?3.25:5.1):extra?1.87:3.12;dx=p.x*600*zoom;dy=-p.y*600*zoom;view();
 const c=document.createElement('canvas');c.width=c.height=w;
 const ctx=c.getContext('2d');ctx.fillStyle='#273932';ctx.fillRect(0,0,w,w);ctx.imageSmoothingQuality='high';ctx.drawImage(renderer.domElement,0,0,w,w);return c.toDataURL();
 },[j,i,w,extra,thumb]);
 shots.push({input:Buffer.from(data.split(',')[1],'base64'),left:shots.length%cols*w,top:Math.floor(shots.length/cols)*w});
 }
 await page.close();
 }
 await sharp({create:{width:w*cols,height:w*shots.length/cols,channels:3,background:'#222'}}).composite(shots).png().toFile(dir+(thumb?'/thumb.png':extra?'/angles.png':'/hands.png'));
 }finally{await browser.close()}
})();
