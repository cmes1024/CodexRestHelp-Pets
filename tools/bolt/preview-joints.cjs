// Render the packaged atlases in their manifest order. No network or storage.
const fs = require("node:fs");
const root = "CodexPets-v2.24/pets/bolt/2.24.0/";
const m = JSON.parse(fs.readFileSync("dist/" + root + "pet.json"));
const names =
  "阅读 躺卧 翻滚 观察 工作 游戏 走神 锻炼 思考 打瞌睡 踢球 游泳 跳舞 抛接 维修 充电 吃饭 喝水".split(
    " ",
  );
const clips = {};
const seg = (name, start, end, fps = 24, columns = 8, size = 240) => ({
  asset: "clip-" + name,
  start,
  end,
  fps,
  columns,
  cell: [size, size],
});
const stand = seg("idle", 0, 14);
const back = (part) => ({ ...part, reverse: true });
const sit = m.activities[0].enter[0],
  lie = m.activities[1].enter[1];
clips["连续动作"] = [
  stand,
  seg("move", 0, 24, 48),
  seg("move", 0, 40, 48),
  stand,
  sit,
  lie,
  m.activities[1].loop,
  back(lie),
  back(sit),
  stand,
];
clips["睡醒起身"] = [seg("sleep", 0, 72, 19), seg("wake", 0, 42), stand];
m.activities.forEach((a, j) => {
  const list = [stand, ...a.enter, a.loop];
  if (a.incident) list.push(a.incident);
  if (a.id === "play") list.push(a.gestures[0].clip);
  clips[names[j]] = [...list, ...a.enter.map(back).reverse(), stand];
});
for (const [name, key, n] of [
  ["慢走", "slow", 40],
  ["爬行", "crawl", 40],
  ["打招呼", "greet", 36],
  ["庆祝", "celebrate", 48],
  ["寻找", "search", 48],
  ["反应", "react", 36],
  ["悬停", "hover", 30],
])
  clips[name] = [seg(key, 0, n), stand];
clips["站立小动作"] = [stand, ...m.standing, stand];
clips["近处探索"] = [seg("explore", 0, 205, 24, 16)];
clips["低处探索"] = [
  seg("low", 0, 72, 24, 16),
  seg("explore", 72, 144, 24, 16),
  seg("low", 72, 128, 24, 16),
  seg("explore", 200, 205, 24, 16),
];
clips["双手拉扯"] = [seg("pickup", 0, 336, 24, 16, 192)];
const files = Object.fromEntries(
  Object.entries(m.assets).map(([key, v]) => [key, root + v.path]),
);
fs.writeFileSync(
  "dist/bolt-2.24.html",
  `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>小蓝 2.24 · 动作衔接</title><style>
body{background:#f3f6fa;color:#1b3957;margin:4vh auto;width:min(94%,880px);font:15px system-ui}
header,footer,nav{display:flex;align-items:center;gap:9px;flex-wrap:wrap}h1{font-size:23px;margin:8px auto 10px 0}
canvas{display:block;width:100%;border-radius:18px}button,select{cursor:pointer;color:inherit;background:white;border:1px solid #dde4ec;padding:8px 14px;border-radius:20px;font:inherit}
.on{background:#225992;color:white}input{width:100%;margin:16px 0;accent-color:#225992}nav{margin:18px 0;gap:6px}small,p{color:#526f8b}output{margin-left:auto}
</style><header><h1>小蓝 2.24　动作衔接</h1><small>全身　 /　 膝盖与脚掌</small></header>
<canvas width=1440 height=690></canvas><input type=range min=0 value=0 aria-label="帧">
<footer><button id=toggle>暂停</button><button id=prev>上一帧</button><button id=next>下一帧</button><select id=rate><option value=1>原速</option><option value=.5>半速</option><option value=.25>四分之一速</option></select><output></output></footer>
<nav></nav><p>按素材帧回放，每项活动只播一轮。移动时固定镜头跟随小蓝，探索只显示身体动作。网页物件与随机行为由扩展运行时添加。</p>
<script>
const data=${JSON.stringify(clips)},files=${JSON.stringify(files)};
const c=document.querySelector('canvas'),g=c.getContext('2d'),bar=document.querySelector('input'),out=document.querySelector('output');
let bank={},frames=[],at=0,running=false,last=0,elapsed=0,serial=0;
function draw(){
 const [a,i]=frames[at],s=a.cell[0],x=i%a.columns*s,y=Math.floor(i/a.columns)*s;
 g.fillStyle='#e3ebf5';g.fillRect(0,0,810,690);g.fillStyle='white';g.fillRect(810,0,630,690);
 g.drawImage(bank[a.asset],x,y,s,s,60,0,690,690);g.drawImage(bank[a.asset],x+s*.21,y+s*.49,s*.58,s*.51,820,76,610,536);
 bar.value=at;out.value=a.asset.replace("clip-","")+"　"+(i+1)+" / "+a.end+"　"+(a.reverse?"反向":"正向");
}
function play(on){running=on;toggle.textContent=on?'暂停':'继续'}
async function show(name){
 const id=++serial;play(false);frames=[];out.value='正在读取图集';const loaded={};
 for(const b of document.querySelectorAll('nav button'))b.className=b.textContent===name?'on':'';
 await Promise.all([...new Set(data[name].map(a=>a.asset))].map(async k=>{const im=new Image();im.src=files[k];await im.decode();loaded[k]=im}));
 if(id!==serial)return;
 bank=loaded;
 for(const a of data[name])for(let i=a.start;i<a.end;i++)frames.push([a,a.reverse?a.end-1-i+a.start:i]);
 at=elapsed=0;bar.max=frames.length-1;draw();play(true)
}
function tick(t){if(running){elapsed+=Math.min(80,t-last)*Number(rate.value);let moved=false;while(elapsed>=1000/frames[at][0].fps){elapsed-=1000/frames[at][0].fps;at=(at+1)%frames.length;moved=true}if(moved)draw()}last=t;requestAnimationFrame(tick)}
function seek(n){if(!frames.length)return;play(false);at=(n+frames.length)%frames.length;elapsed=0;draw()}
bar.oninput=()=>seek(+bar.value);prev.onclick=()=>seek(at-1);next.onclick=()=>seek(at+1);toggle.onclick=()=>{if(frames.length)play(!running)};
for(const name of Object.keys(data)){const b=document.createElement('button');b.textContent=name;b.onclick=()=>show(name);document.querySelector('nav').append(b)}
window.loaded=show('连续动作');requestAnimationFrame(tick)
</script>`,
);
