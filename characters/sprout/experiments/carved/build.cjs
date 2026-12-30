const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8'),out='../../dist/carved/',lib=require.resolve('three');
fs.mkdirSync(out,{recursive:true});
const engine='/*'+read(path.resolve(path.dirname(lib),'../LICENSE'))+'*/(()=>{const exports={};'+read(lib)+';window.THREE=exports})();';
fs.writeFileSync(out+'index.html',read('viewer.html').replace('/*lib*/',()=>engine.replaceAll('</script','<\\/script')).replace('/*model*/',()=>read('sculpt.js')+read('ao.js')));
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({viewport:{width:900,height:900}});
p.on('pageerror',e=>console.error(e));p.on('console',e=>{if(e.type()==='error')console.log(e.text())});
await p.goto(require('url').pathToFileURL(path.resolve(out,'index.html')).href);
console.log(await p.evaluate(()=>renderer.info.render));
await p.addStyleTag({content:'header,footer{display:none}'});
for(const [name,y,t,z,c] of [['hero',.32,.084,1.085,2.48],['rear',-2.55,.12,1.085,2.48],['front',0,.05,1.085,2.48],['profile',1.57,.09,1.085,2.48]]){
await p.evaluate(args=>view(...args),[y,t,z,c]);await p.screenshot({path:out+name+'.png'})
}
const exporter=read(path.resolve(path.dirname(lib),'../examples/jsm/exporters/GLTFExporter.js')).replace('import {','const {').replace("} from 'three';","}=THREE;").replace('export { GLTFExporter };','window.Exporter=GLTFExporter;');
await p.addScriptTag({content:'(()=>{'+exporter+'})();'});
await p.evaluate(async()=>{
 const binary=await new Exporter().parseAsync(root,{binary:true});
 window.bytes=new Uint8Array(binary);
});
const length=await p.evaluate(()=>bytes.length),chunks=[];
for(let start=0;start<length;start+=1024*1024){
 const data=await p.evaluate(offset=>{
  let text='';
  for(let i=offset;i<Math.min(bytes.length,offset+1048576);i+=32768)text+=String.fromCharCode(...bytes.subarray(i,i+32768));
  return btoa(text);
 },start);
 chunks.push(Buffer.from(data,'base64'))
}
const file=Buffer.concat(chunks);
if(file.readUInt32LE(8)!==file.length)throw Error("GLB length");
fs.writeFileSync(out+'Sprout.glb',file);
await p.evaluate(()=>view(.32,.085,1,2.48,64));
await p.screenshot({path:out+'corner.png',clip:{x:405,y:405,width:90,height:90}});
}finally{await b.close()}
})()
