// Offline Chrome benchmark. Measure live decoded pixels, not process RSS.
const {chromium} = require("playwright");
const fs=require("node:fs"), path=require("node:path");
const root=path.resolve(process.argv[2]);
const file=path.join(root,require(path.join(root,"library.json")).entries.find(e=>e.key==="codexrest/bolt").manifest);
const m=require(file);
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try {
  const p=await browser.newPage();
  await p.route("https://local.invalid/**",r=>{
    const key=new URL(r.request().url()).pathname.slice(1);
    return key ? r.fulfill({path:path.join(path.dirname(file),m.assets[key].path)}) : r.fulfill({contentType:"text/html",body:"<canvas></canvas>"});
  });
  await p.goto("https://local.invalid/");
  // Count every gesture and incident. In standing mode report the larger
  // of the two alternate sheets when the one-ahead loader is enabled.
  const report=await p.evaluate(async m=>{
    const ctx=document.querySelector("canvas").getContext("2d");
    const results={};
    for(const id of ["work","game","dream","exercise","think","nap","kick","swim","dance","toss","drink","eat","repair","charge","read","rest","stand"]){
      const action=m.activities.find(a=>a.id===id);
      const clips=action ? [...action.enter,action.loop,...action.gestures.map(g=>g.clip),action.incident].filter(Boolean)
        : [m.clips.idle,...(m.assets.dream ? [m.standing.reduce((a,b)=>a.frames>b.frames?a:b)] : m.standing)];
      let live=0,peak=0,total=0;
      const loaded=[];
      for(const asset of new Set(clips.map(c=>c.asset))){
        const data=await (await fetch("/"+asset)).blob();
        const start=performance.now();
        const bitmap=await createImageBitmap(data);
        ctx.drawImage(bitmap,0,0,240,240,0,0,240,240);
        total+=performance.now()-start;
        loaded.push(bitmap);
        live+=bitmap.width*bitmap.height*4;
        peak=Math.max(peak,live);
      }
      for(const image of loaded){live-=image.width*image.height*4;image.close()}
      results[id]={MiB:+(peak/1048576).toFixed(2),ms:+total.toFixed(1),live};
    }
    return results;
  },m);
  console.log(JSON.stringify(report,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
