const fs = require("fs"),
  path = require("path"),
  { execFileSync } = require("child_process");
const [source, dest] = process.argv.slice(2);
const data = {};
fs.mkdirSync(dest, { recursive: true });
for (const [key, count] of Object.entries({
  seat: 31,
  pickup: 100,
  wake: 42,
})) {
  const metrics = [0, 1].map((v) =>
    JSON.parse(fs.readFileSync(path.join(source, key + v + ".json"))),
  );
  if (metrics[1].some((row) => row.error > 1e-6)) throw Error("Foot drift");
  data[key] = Array.from({ length: count }, (_, i) =>
    [0, 1].map((v) =>
      fs.readFileSync(path.join(source, key + v + "-" + i + ".webp"), "base64"),
    ),
  );
}
fs.writeFileSync(
  path.join(dest, "knees.html"),
  `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>小蓝 · 膝关节动作对比</title>
<style>
*{box-sizing:border-box}body{margin:4vh auto;width:min(95%,1010px);font:15px system-ui;color:#142e50;background:#f1f5fb}small,output{color:#586f91}h1{font-size:25px;margin:5px 0 8px}
header,footer,nav,section{display:flex;align-items:center;gap:9px;flex-wrap:wrap}header,footer{justify-content:space-between}button{border:1px solid #d4e1f0;border-radius:22px;font:inherit;padding:8px 16px;color:#2a476a;cursor:pointer;background:white}button[aria-pressed=true]{background:#1954b5;color:white}section{margin:14px 0;flex-wrap:nowrap}article{flex:1;min-width:0;border-radius:18px;background:white;padding:12px}b{display:block;margin:2px 4px 10px;font-weight:600}canvas{display:block;border-radius:12px;width:100%;margin:6px 0;background:#eaf1ff}input{accent-color:#1954b5;width:100%;margin:4px 0 16px}output{font-variant-numeric:tabular-nums}p{font-size:13px;color:#627796;line-height:1.7}
@media(max-width:650px){article{padding:5px;font-size:13px}button{padding:6px 10px;font-size:13px}section{gap:5px}}
</style>
<header><div><small>BOLT　 /　 动作试演</small><h1>膝盖怎么弯，脚底怎么落</h1></div><nav id="tabs"><button data-id="pickup">蹲下捡回</button><button data-id="seat">坐下与起身</button><button data-id="wake">睡醒起身</button></nav></header>
<section>${["原动作", "调整后"].map((s) => "<article><b>" + s + '</b><canvas width="480" height="360"></canvas><canvas width="480" height="220"></canvas></article>').join("")}</section>
<input id="bar" aria-label="逐帧" type="range" min="0" value="0" max="99"><footer><nav><button id="stop">暂停</button><button id="slow">半速</button><button id="step">下一帧</button><button id="focus">伸膝慢放</button></nav><output></output></footer>
<p>上排看全身重心，下排看膝盖和鞋底。两边使用相同的播放时长，拖动进度条可逐帧对照。<br>坐下和睡醒片段用原模型重新渲染，蹲下片段来自上一版探索演示。</p>
<script>
const data=${JSON.stringify(data)}, $=id=>document.getElementById(id),cs=[...document.querySelectorAll('canvas')].map(c=>c.getContext('2d'));
const tabs=[...document.querySelectorAll('[data-id]')];
let playing=true,slow=false,clip='pickup',frame=0,seq=[],cache=new Map(),last=0,shown='';
function play(v){playing=v;$('stop').textContent=v?'暂停':'继续'}
function rate(v){slow=v;$('slow').setAttribute('aria-pressed',v)}
function select(k){clip=k;frame=0;cache.clear();shown='';seq=data[k].map((_,i)=>i);
if(k==='seat')seq.push(...Array(8).fill(30),...seq.slice(0,30).reverse(),...Array(5).fill(0));
$('bar').max=seq.length-1;tabs.forEach(b=>b.setAttribute('aria-pressed',k===b.dataset.id));play(true)}
tabs.forEach(b=>b.onclick=()=>select(b.dataset.id));select(clip);
function load(i){if(!cache.has(i))cache.set(i,data[clip][i].map(url=>{const img=new Image();img.src='data:image/webp;base64,'+url;return img}));return cache.get(i)}
function draw(){
 const n=Math.floor(frame),i=seq[n],pair=load(i);
 for(let j=1;j<=4;j++)load(seq[(n+j)%seq.length]);
 if(!pair.every(a=>a.naturalWidth))return false;
 if(shown!==n){
 const pickup=clip==='pickup';
 pair.forEach((img,k)=>{
 cs[k*2].drawImage(img,pickup?125:75,10,500,375,0,0,480,360);
 cs[k*2+1].drawImage(img,pickup?220:158,223,336,154,0,0,480,220);
 });
 $('bar').value=n;document.querySelector('output').textContent='第 '+(n+1)+' / '+seq.length+' 帧';shown=n;
 if(cache.size>15)for(const key of cache.keys())if(![0,1,2,3,4].some(j=>key===seq[(n+j)%seq.length]))cache.delete(key);
 }
 return true;
}
function loop(t){let dt=Math.min(60,t-last);last=t;if(draw()&&playing)frame=(frame+dt*(clip==='seat'?19:24)*(slow?.0005:.001))%seq.length;requestAnimationFrame(loop)}
$('stop').onclick=()=>play(!playing);$('step').onclick=()=>{play(false);frame=(Math.floor(frame)+1)%seq.length};
$('slow').onclick=()=>rate(!slow);$('bar').oninput=e=>{play(false);frame=+e.target.value};
$('focus').onclick=()=>{frame=({pickup:64,seat:44,wake:15})[clip];rate(true);play(true)};
requestAnimationFrame(loop);
</script></html>`,
);
const frames = [];
for (const [key, indices, fps] of [
  [
    "seat",
    [
      ...Array.from({ length: 31 }, (_, i) => i),
      ...Array(6).fill(30),
      ...Array.from({ length: 30 }, (_, i) => 29 - i),
    ],
    19,
  ],
  ["pickup", Array.from({ length: 100 }, (_, i) => i), 24],
]) {
  for (const [j, i] of indices.entries())
    frames.push(
      "-frame",
      path.join(source, key + "1-" + i + ".webp"),
      "+" + (Math.round(((j + 1) * 1000) / fps) - Math.round((j * 1000) / fps)),
    );
}
for (const key of ["seat", "pickup"]) {
  const start = key === "seat" ? 0 : 67 * 3,
    end = key === "seat" ? 67 * 3 : frames.length;
  execFileSync("webpmux", [
    ...frames.slice(start, end),
    "-loop",
    "0",
    "-o",
    path.join(dest, key + ".webp"),
  ]);
}
