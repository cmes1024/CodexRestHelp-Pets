// All distances are in world units. Time is in seconds. The camera never moves.
const pivot=group(scene,0,2.56),stage=group(scene,0,2.56);
pivot.add(root);
root.position.y=-.393;
torso.rotation.order='YXZ';
arms.forEach(({arm})=>arm.rotation.order='ZXY');
const glove=arms[0].hand,panels=[],pods=satellites.children.map(s=>s.children[0]);
const stories={};
function story(id,build){
  const set=group(stage);
  set.visible=false;
  // Reuse the original sculpted parts, with independent world-space motion.
  const parts=[...(dailyProps[id]?.prop.children||[])];
  for(const part of parts)set.add(part);
  stories[id]={set,play:build(set,...parts)};
}
function place(o,x,y,z=2.1,k=1,roll=0){
  o.position.set(x,y,z);
  scaleProp(o,k);
  o.rotation.z=roll;
  return o;
}
function local(o,x=0,y=0,z=0){return stage.worldToLocal(o.localToWorld(V(x,y,z)))}
function span(o,a,b,width){
  o.position.lerpVectors(a,b,.5);
  o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
  o.scale.set(width,a.distanceTo(b),width);
}
function drawLife(id,i,c){
  const t=20*i/319;
  const u=(a,b)=>clamp01((t-a)/(b-a));
  const r=(a,b)=>{const q=u(a,b);return q*q*(3-2*q)};
  const p=(a,b,d,e)=>r(a,b)-r(d,e);
  function key(...pairs){
    let n=pairs[1];
    for(let j=2;j<pairs.length;j+=2)n+=(pairs[j+1]-pairs[j-1])*r(pairs[j-2],pairs[j]);
    return n;
  }
  const on=p(0,2,18,20),show=p(1,2.8,17.2,19);
  const bob=sin(t*2.1),beat=sin(t*4.2);
  const view=({x=0,y=0,size=.68,roll=0,yaw=0,nod=0,look=0,tilt=0,
    l=.76,h=.76,reach=-.86,level=-1.21,bank=0,spin=0,jet=0,
    shut=0,oh=0,joy=0,drift=.105}={})=>{
    const k=1+on*(size-1);
    pivot.scale.setScalar(k);
    pivot.position.set(x*on,2.56+on*(y+drift*bob),0);
    pivot.rotation.z=roll*on;
    torso.rotation.set(0,.45+on*(yaw-.45),0);
    head.rotation.set(nod*on,look*on,tilt*on);
    track.position.y=-.23+(level+.23)*on;
    track.rotation.set(.245-.175*on,0,.24+(bank-.24)*on);
    satellites.rotation.y=spin*on;
    plume.scale.y=Math.max(.12,.88+on*(jet+.09*beat));
    floorShadow.position.x=x*on;
    floorShadow.scale.set(3.35*k,.435*k,1);
    floorShadow.material.opacity=.25-on*(.09+.065*y);
    for(const [j,{s,arm,hand}] of arms.entries()){
      arm.rotation.set(-.27+on*(reach+.27),0,s*(.412+on*((j?h:l)-.412)));
      hand.rotation.set(0,0,0);hand.scale.setScalar(1);hand.position.set(0,-.828,0);
    }
    for(const [j,{eye,lid,arch}] of eyes.entries()){
      const a=(j?1:-1)*.491+.14*look*on;
      eye.position.copy(point(a,.018-.24*nod*on));eye.rotation.y=.69*a;
      const blink=on*Math.max(shut,p(4,4.12,4.18,4.31),p(15,15.12,15.2,15.34));
      eye.scale.y=1-.91*blink;arch.visible=joy*on>.68;lid.visible=!arch.visible&&blink>.89;
      eye.visible=!arch.visible&&!lid.visible;
    }
    laugh.visible=joy*on>.68;pout.visible=!laugh.visible&&oh*on>.57;
    smile.visible=!laugh.visible&&!pout.visible;
    return arms.map(({hand})=>local(hand,0,-.24,.18));
  };
  for(const pod of pods){pod.position.set(0,.093,2.29);pod.scale.setScalar(1)}
  for(const [name,{set}] of Object.entries(stories))set.visible=id===name;
  stories[id].play({t,u,r,p,key,on,show,bob,beat,view});
  if(c)finishFrame(c,0,0,0,0,0,0,0);
}
// Subtle surface relief in object UVs. No screen-space noise or frame-to-frame shimmer.
function surface(color,roughness,pattern,depth){
  const pixels=new Uint8Array(128*128*4);
  let state=121;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    state=(1664525*state+1013904223)>>>0;
    const value=pattern(x,y,state/4294967296);
    pixels.set([value,value,value,255],(128*y+x)*4);
  }
  const map=new T.DataTexture(pixels,128,128);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  return mat(color,.035,roughness,{map,bumpMap:map,bumpScale:depth});
}
const woodGrain=surface(0xb46934,.51,(x,y,n)=>211+22*sin(y*.84+sin(x*.17)+2*sin(y*.24))+19*n,.025);
const linen=surface(0x93b5dc,.91,(x,y,n)=>211+16*sin(x*pi/2)+16*cos(y*pi/2)+11*n,.024);
const toasted=surface(0xef9839,.78,(x,y,n)=>184+44*n+21*sin(x*.33)*sin(y*.18),.04);
