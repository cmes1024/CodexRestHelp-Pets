// Standalone review player. Read the same atlas segments as the installed pack.
const fs = require("node:fs");
const path = require("node:path");
const root = process.argv[2];
const read = name => JSON.parse(fs.readFileSync(path.join(root,name)));
const entry = read("library.json").entries.find(e=>e.key==="codexrest/bolt");
const manifest = read(entry.manifest);
const segments = [...manifest.standing.slice(4), ...["repair","dream"].map(id=>
  manifest.activities.find(item=>item.id===id).incident)];
const images = {};
for (const {asset} of segments) {
  const file = path.join(root,path.dirname(entry.manifest),manifest.assets[asset].path);
  images[asset] ??= "data:image/webp;base64,"+fs.readFileSync(file).toString("base64");
}
fs.writeFileSync("dist/bolt-micro.html",`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>小蓝 · 动作预览</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f4f7fa;color:#1b304a;font:16px system-ui}
main{max-width:1000px;margin:6vh auto;padding:20px}h1{font-size:27px;margin:10px 0 26px}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:12px}
figure{margin:0;border-radius:18px;overflow:hidden;background:#d8e6f1;text-align:center}
canvas{width:100%;max-width:240px;display:block;margin:auto}figcaption{background:white;padding:16px;font-weight:600}
nav{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:24px}
button,select{font:inherit;padding:9px 14px;border:1px solid #cad6e0;border-radius:10px;background:white;color:inherit}
button:first-child{background:#145fa3;color:white}input{width:100%;margin:24px 0;accent-color:#145fa3}output{margin-left:auto;font-variant-numeric:tabular-nums}
</style><main><small>BOLT　 /　 ${entry.version}</small><h1>小蓝的日常小动作</h1>
<section></section><nav><button id="play">暂停</button><button id="prev">上一帧</button><button id="next">下一帧</button>
<select aria-label="速度"><option value=".25">¼ 倍速</option><option value=".5">½ 倍速</option><option value="1" selected>正常速度</option></select>
<output></output></nav><input aria-label="帧" type="range" min="0" max="63" value="0"></main>
<script type="module">
const segments=${JSON.stringify(segments)}, sources=${JSON.stringify(images)};
const $=q=>document.querySelector(q), images={};
for(const key of Object.keys(sources)){const img=new Image(); img.src=sources[key]; await img.decode(); images[key]=img}
const contexts=["擦面罩","天线回弹","接住螺丝刀","打盹惊醒"].map(name=>{
 const figure=document.createElement("figure");
 figure.innerHTML='<canvas width="240" height="240"></canvas><figcaption>'+name+'</figcaption>';
 $("section").append(figure); return figure.firstChild.getContext("2d");
});
let running=true, frame=0, last=performance.now();
function paint(){
 const index=Math.floor(frame);
 segments.forEach(({asset,start,columns},i)=>{
   const n=start+index,ctx=contexts[i];ctx.clearRect(0,0,240,240);
   ctx.drawImage(images[asset],n%columns*240,Math.floor(n/columns)*240,240,240,0,0,240,240);
 });
 $("input").value=index;$("output").value=(index+1)+" / 64";
}
function toggle(on){running=on;$("#play").textContent=on?"暂停":"播放"}
function seek(i){toggle(false);frame=(i+64)%64;paint()}
$("#play").onclick=()=>toggle(!running);
$("#prev").onclick=()=>seek(Math.floor(frame)-1);
$("#next").onclick=()=>seek(Math.floor(frame)+1);
$("input").oninput=e=>seek(+e.target.value);
function loop(now){
 if(running){frame=(frame+(now-last)*.024*+$("select").value)%64;paint()}
 last=now;requestAnimationFrame(loop)
}
paint();requestAnimationFrame(loop)
</script></html>`);
