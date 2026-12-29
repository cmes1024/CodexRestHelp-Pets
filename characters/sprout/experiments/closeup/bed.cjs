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
 for(const i of [0,85,133,151,156,170,183,192,219,245,278,379]){
 const {png,stats}=await page.evaluate(i=>{
 seek(i);
 const c=document.createElement('canvas');c.width=420;c.height=228;
 const ctx=c.getContext('2d');ctx.fillStyle='#273932';ctx.fillRect(0,0,420,228);ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,460,1200,651,0,0,420,228);
 return {png:c.toDataURL(),stats:[root.position.y,...hands.map(h=>h.palm.position.distanceTo(at(h.socket,0,.137,0))),...hands[1].palm.position.toArray()].map(x=>x.toFixed(2)).join(' ')};
 },i);
 console.log(i,stats);
 shots.push({input:Buffer.from(png.split(',')[1],'base64'),left:shots.length%3*420,top:Math.floor(shots.length/3)*228});
 }
 await sharp({create:{width:1260,height:228,channels:3,background:'#222'}}).composite([4,5,8].map((k,i)=>({...shots[k],left:i*420,top:0}))).png().toFile(dir+'/pull.png');
 const peaks=await page.evaluate(()=>{
 const old=[],peaks=[];
 for(let i=0;i<384;i++){
 drawStudy("siesta",i,null,null,true);
 const pts=hands.flatMap(h=>[h.elbow.position,h.palm.position]);
 pts.forEach((pt,k)=>{
 const d=old[k]?pt.distanceTo(old[k]):0;
 if(!peaks[k]||d>peaks[k].d)peaks[k]={i,d};
 old[k]=pt.clone();
 });
 }
 return peaks;
 });
 console.log(peaks);
 await sharp({create:{width:1260,height:912,channels:3,background:'#222'}}).composite(shots).png().toFile(dir+'/bed.png');
}finally{await b.close()}
})();
