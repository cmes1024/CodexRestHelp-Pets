const $=s=>document.querySelector(s);
const timeline=$('input');
let current=0,frame=0,playing=true,automatic=true,speed=1,stamp=performance.now();
const buttons=flights.map(([id,name],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<b>0'+(i+1)+'</b>'+name;
  $('nav').append(b);b.onclick=()=>choose(i);
  return b;
});
for(let j=0;j<104;j++){
  const s=document.createElement('i');
  s.style.cssText='width:'+(1+j%3*.4)+'px;aspect-ratio:1;left:'+((j*67.18)%100)+'%;top:'+((j*j*3.32)%100)+'%;opacity:'+(j%9+1)/17;
  $('section').prepend(s);
}
function drawFlight(){
  fly(flights[current][0],frame/240);
  timeline.value=Math.round(frame);
  $('#stamp').textContent=(frame/30).toFixed(2)+' / 8 s';
}
function choose(n){
  current=n;frame=0;
  const [id,name,note]=flights[n];
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
  $('h2').textContent=name;$('p').textContent=note;
  history.replaceState(null,'','#'+id);
  drawFlight();stamp=performance.now();
}
function setPlay(on){playing=on;$('#play').textContent=on?'暂停':'播放'}
function scrub(f){setPlay(false);frame=Math.min(240,Math.max(0,f));drawFlight()}
timeline.oninput=()=>scrub(Number(timeline.value));
$('#play').onclick=()=>setPlay(!playing);
$('#again').onclick=()=>{choose(current);setPlay(true)};
$('#auto').onclick=()=>$('#auto').setAttribute('aria-pressed',automatic=!automatic);
$('#rate').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;$('#rate').textContent=speed+'×'};
$('#day').onclick=()=>$('#day').textContent=$('section').classList.toggle('light')?'深色':'浅色';
$('#size').onclick=()=>{
  const corner=$('section').classList.toggle('corner');
  $('#size').textContent=corner?'返回试飞':'页角 64 px';
  $('#day').disabled=corner;
};
document.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight',' '].includes(e.key)){
    e.preventDefault();
    if(e.key===' ')setPlay(!playing);else scrub(Math.round(frame)+(e.key==='ArrowRight'?1:-1));
  }
};
function tickFlight(now){
  const dt=Math.min(110,Math.max(0,now-stamp));stamp=now;
  if(playing&&!document.hidden){
    frame+=dt*.03*speed;
    if(frame>240)choose(automatic?(current+1)%flights.length:current);
    else drawFlight();
  }
  requestAnimationFrame(tickFlight);
}
choose(Math.max(0,flights.findIndex(([id])=>id===location.hash.slice(1))));
requestAnimationFrame(tickFlight);
