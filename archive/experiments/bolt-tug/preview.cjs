const fs = require("fs"),
  path = require("path"),
  { execFileSync } = require("child_process");
const [dir, out] = process.argv.slice(2);
const atlases = {};
for (const id of ["photo", "date", "star"]) {
  const f = (name) => path.join(dir, id, name + ".webp");
  const stats = JSON.parse(fs.readFileSync(path.join(dir, id, "poses.json")));
  if (
    stats.length !== 336 ||
    stats.some((m) => m.lock > 0.999 && m.handInfo.some((h) => h.err > 0.016))
  )
    throw Error("Check contact " + id);
  const args = [];
  const stamp = (i) => Math.round((i * 1000) / 24);
  for (let k = 0; k < 336; k++)
    args.push("-frame", f("frame" + k), "+" + (stamp(k + 1) - stamp(k)));
  execFileSync("webpmux", [
    ...args,
    "-loop",
    "0",
    "-o",
    path.join(out, "bolt-" + id + ".webp"),
  ]);
  atlases[id] = Array.from({ length: 28 }, (_, i) =>
    fs.readFileSync(f("atlas" + i), "base64"),
  );
}
fs.writeFileSync(
  path.join(out, "bolt-tug.html"),
  `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>小蓝 · 哎呀，掉了！</title><style>
*{box-sizing:border-box}body{margin:0;background:#f5f7fb;color:#152e50;font:15px system-ui,"PingFang SC",sans-serif}main{width:min(94%,690px);margin:4vh auto}header,nav,footer,.controls{display:flex;align-items:center;justify-content:space-between;gap:7px;flex-wrap:wrap}h1{font-size:27px;letter-spacing:-.5px;margin:6px 0 12px}small{color:#6b7c95;font-size:12px;letter-spacing:1.6px;font-weight:600}button{background:white;border:1px solid #dae3f1;color:#29456a;border-radius:22px;padding:8px 15px;cursor:pointer;font:inherit}button:hover{border-color:#739adc}button[aria-pressed=true],#pause{background:#1f57bd;color:white;border-color:#1f57bd}article{padding:12px 12px 16px;background:white;border-radius:24px;box-shadow:0 10px 42px #2546790e;border:1px solid #e5ebf5;margin:12px 0 18px}canvas{display:block;border-radius:15px;width:100%}input{width:100%;margin:18px 0;accent-color:#2864cf;cursor:ew-resize}footer{padding:0 4px}output{color:#5c708d;font-size:13px;font-variant-numeric:tabular-nums}#jumps{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}#jumps button{border-radius:14px;padding:12px 2px;font-size:14px}#jumps .active{background:#e8efff;border-color:#9ab6ee;color:#174da8}p{color:#586e8d;font-size:13px;line-height:1.8}@media(max-width:550px){button{padding:7px 10px}main{margin-top:16px}}
</style>
<main><header><div><small>BOLT　/　动作试演</small><h1>哎呀，掉了！</h1></div><nav id="tabs"><button data-id="photo">照片</button><button data-id="date">日期数字</button><button data-id="star">收藏星标</button></nav></header>
<article><canvas width="640" height="400" aria-label="小蓝从网页卡片取下道具，失手后捡起并送回"></canvas>
<input id="seek" type="range" aria-label="动画进度" min="0" max="335" value="0">
<footer><div class="controls"><button id="pause">暂停</button><button id="slow" aria-pressed="false">半速</button><button id="replay">重播</button></div><output id="clock"></output></footer></article>
<nav id="jumps"><button data-frame="45">双手拉扯</button><button data-frame="101">踉跄后退</button><button data-frame="130">失手掉落</button><button data-frame="194">蹲下捡回</button></nav>
<p>切换道具可对照同一刻的动作。拖动进度条逐帧看，空格暂停或继续。<br>独立三维动画演示，使用模拟网页，不读取当前浏览内容。</p></main>
<script>
const data=${JSON.stringify(atlases)};
const $=id=>document.getElementById(id),g=document.querySelector("canvas").getContext('2d'),cache=new Map();
const tabs=[...document.querySelectorAll('[data-id]')],jumps=[...document.querySelectorAll('[data-frame]')];
let id='photo',frame=0,playing=true,slow=false,last=0,lastDraw="";
function atlas(j){
 const key=id+j;
 if(!cache.has(key)){const img=new Image;img.src='data:image/webp;base64,'+data[id][j];cache.set(key,img)}
 return cache.get(key);
}
function draw(){
 const i=Math.floor(frame),j=Math.floor(i/12),key=id+'-'+i;
 const img=atlas(j);atlas((j+1)%28);
 if(!img.naturalWidth)return false;
 if(lastDraw===key)return true;
 g.drawImage(img,(i%4)*640,Math.floor(i%12/4)*400,640,400,0,0,640,400);
 lastDraw=key;$('seek').value=i;
 $('clock').textContent=(i/24).toFixed(1)+' / 14.0 s';
 const active=i<45||i>247? -1 : jumps.findLastIndex(b=>i>=+b.dataset.frame);
 jumps.forEach((b,k)=>b.classList.toggle('active',k===active));
 for(const k of cache.keys())if(k!==id+j&&k!==id+((j+1)%28))cache.delete(k);
 return true;
}
function setPlaying(value){playing=value;$('pause').textContent=value?'暂停':'继续'}
function select(k){id=k;tabs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id));draw()}
function jump(n){frame=n;setPlaying(true);draw()}
function loop(now){const delta=Math.min(70,now-last);last=now;if(draw()&&playing)frame=(frame+delta*(slow?.012:.024))%336;requestAnimationFrame(loop)}
tabs.forEach(b=>b.onclick=()=>select(b.dataset.id));jumps.forEach(b=>b.onclick=()=>jump(+b.dataset.frame));
$('pause').onclick=()=>setPlaying(!playing);$('replay').onclick=()=>jump(0);
$('slow').onclick=()=>{$('slow').setAttribute('aria-pressed',slow=!slow)};
$('seek').oninput=e=>{setPlaying(false);frame=+e.target.value;draw()};
document.onkeydown=e=>{if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();setPlaying(!playing)}};
select(id);requestAnimationFrame(loop);
</script></html>`,
);
