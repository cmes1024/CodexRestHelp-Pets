// Pixel scale is fixed by the production orthographic camera. The ground is y=0.
const stories={},fern=mat(0x54a444,.04,.61),lime=mat(0xb5ce43,.02,.54),
  rust=mat(0xe25532,.03,.48),berry=mat(0xd3324d,.06,.31),butter=mat(0xffb633,.04,.45),
  ivory=mat(0xffecbf,.03,.68),water=mat(0x47b9d5,.28,.14),indigo=mat(0x606ba2,.07,.47),
  velvet=mat(0xbc527b,.01,.62),soil=mat(0x473025,.03,.96);
const sun=mat(0xffba3c,.09,.34,{emissive:0x9c4807});
const clip01=x=>Math.min(1,Math.max(0,x));
function pose(o,x,y,z=1,k=1,angle=0){
  o.position.set(x,y,z);o.scale.setScalar(Math.max(.0001,k));o.visible=k>.001;o.rotation.z=angle;
  return o;
}
function anchor(o,...xyz){return o.localToWorld(V(...xyz))}
function strut(o,a,b,w=.035){
  o.position.lerpVectors(a,b,.5);
  o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
  o.scale.set(w,a.distanceTo(b),w);o.visible=w>.001;
}
function rod(parent,m){return mesh(parent,new T.CylinderGeometry(1,1,1,12),m)}
function block(p,m,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
function prop(p,m,x,y,z,w,h=w,d=w){const g=group(p);ball(g,m,x,y,z,w,h,d);return g}
function repeat(n,fn){return Array.from({length:n},(_,j)=>fn(j))}
function story(id,build){
  const set=group(scene);set.visible=false;
  stories[id]={set,play:build(set)};
}
function leaf(p,s=1){
  const o=twig.children[s<0?2:3].clone();
  p.add(o);o.rotation.set(0,0,0);return o;
}
function flower(p,m){
  const f=group(p);
  repeat(8,j=>{const a=group(f);a.rotation.z=j*pi/4;
    ball(a,m,0,.35,0,.178,.309,.11);ball(a,ivory,0,.48,.089,.04,.063,.025)});
  ball(f,butter,0,0,.09,.29,.29,.152);return f;
}
function nut(p){
  const o=group(p);
  ball(o,oak,0,0,0,.396,.478,.39);ball(o,dark,0,.25,0,.44,.26,.44);
  round(o,bark,.175,.415,.05);
  line(o,dark,[V(0,.41,0),V(.03,.55,0),V(.15,.65,0)],.058);return o;
}
function drop(p){
  const o=prop(p,water,0,0,0,.19,.23,.19);
  ball(o,pearl,-.058,.078,.159,.049);return o;
}
function basket(p){
  const o=group(p);
  shell(o,bark,[[0,.37],[.12,.54],[.56,.7],[.54,.63],[.18,.46],[.1,.33]]);
  for(let j=0;j<5;j++)round(o,j%2?oak:maple,.13+j*.102,.52+.04*j,.052);
  line(o,oak,points(20,t=>V(.67*cos(pi*t),.52+.72*sin(pi*t),-.1)),.061);
  return o;
}
function bird(p){
  const o=prop(p,butter,0,0,0,.45,.39,.35);
  ball(o,ivory,-.06,-.12,.13,.366,.266,.247);
  ball(o,butter,-.205,.264,0,.309);
  ball(o,ink,-.324,.31,.26,.055);
  ball(o,rust,-.522,.235,.02,.156,.074,.084);
  ball(o,oak,.418,.09,0,.252,.081,.137).rotation.z=.48;
  const wing=group(o,.004,.07,.31);
  ball(wing,oak,.19,0,0,.29,.143,.083);
  ball(wing,maple,.23,-.042,.05,.19,.061,.044);
  return {o,wing};
}
function scatter(p,n,m,radius=.09){
  const list=repeat(n,()=>prop(p,m,0,0,0,radius,.73*radius,radius));
  return (origin,q,width,height)=>{
    list.forEach((o,j)=>{
      const f=clip01(q*1.25-.24*(j%3)/2),h=4*f*(1-f);
      pose(o,origin.x+width*(j*2/(n-1)-1)*f,origin.y+h*height*(.7+.3*cos(j*4))-.2*f,origin.z+.12,
        Math.min(1,h*4),j+8*f);
    });
  };
}
function drawLife(id,i,c){
  const t=i*16/255;
  const u=(a,b)=>clip01((t-a)/(b-a));
  const r=(a,b)=>{const q=u(a,b);return q*q*(3-2*q)};
  const p=(a,b,d,e)=>r(a,b)-r(d,e);
  function key(...v){
    let x=v[1];
    for(let j=2;j<v.length;j+=2)x+=(v[j+1]-v[j-1])*r(v[j-2],v[j]);
    return x;
  }
  const arc=(a,b)=>4*u(a,b)*(1-u(a,b));
  const live=p(0,1.8,14.2,16),show=p(1.1,2.65,13.45,15.12);
  const sway=sin(2.4*t),beat=sin(5.7*t);
  function act({x=-.74,size=.75,seat=0,bend=0,lean=0,yaw=.19,nod=0,look=0,cock=0,
    left=.51,right=.54,front=.32,rear=.32,jump=0,travel=0,wind=0,
    joy=0,close=0,wow=0,kick=0,raise=0,flutter=0,tip=0}={}){
    const k=1+(size-1)*live;
    const walk=p(.21,1.72,14.28,15.79);
    const cx=x*walk+travel*live;
    const air=jump*live;
    const breathe=1+live*(cos(t*2.89)-1);
    const sit=seat*live,fold=bend*live;
    root.rotation.y=.32;
    root.scale.setScalar(k);root.position.set(cx,air+raise*live,0);
    torso.position.set(0,1.177+.021*breathe-.49*sit-.29*fold+tip*.082*live,-.19*sit);
    torso.rotation.set(live*(.36*fold-.15*sit+.074*sway*wind),live*yaw,live*lean,'YXZ');
    head.rotation.set(.022*breathe+live*(Math.min(.23,nod)-.26*fold),live*look,live*cock);
    twig.rotation.z=.047*breathe+live*(.24*wind*sin(5*t-.78)+.33*flutter*sin(8*t-1.76)-.44*lean);
    twig.rotation.x=live*(.13*sway+.27*fold);
    pendant.rotation.z=-lean*live*.63;
    for(const {s,tail} of tails){
      tail.rotation.x=-.56+.208*s+.063*breathe+live*(.21*wind+.1*sin(3*t-.82+s*.36)+.22*flutter*sin(7*t-2));
      tail.rotation.y=.467+.126*s+live*(-.16*wind-.18*sit-.13*lean-.29*fold-.33*abs(lean));
    }
    for(const {side:s,arm,leg,ankle} of limbs){
      // Shift each boot in turn. Set the ankle by the ground point, then solve the hip.
      const offset=x<0?s===-1?0:1:s===1?0:1;
      const step=p(.21+offset*.73,.99+offset*.73,14.28+(1-offset)*.73,15.06+(1-offset)*.73);
      const lift=4*step*(1-step);
      const dx=x*(step-walk)/k;
      const a=-1.42*sit-.71*fold-.53*air+(s===1?-kick:0)*live;
      const spread=s*(.26*sit+.23*air+.13*fold);
      const dy=.356+.811*cos(a)*cos(spread)+.22*lift+live*(s===1?.26*abs(kick):0)+.078*tip*live;
      leg.position.set(s*.439+dx*cos(.32),dy,dx*sin(.32)-.17*sit-.36*fold);
      leg.rotation.set(a,0,spread);
      ankle.quaternion.copy(leg.quaternion).invert();
      ankle.rotateX(.25*lift-.44*sit+.29*tip*live);
      arm.rotation.set(-.073-live*((s===1?front:rear)-.073),0,s*(.426+.037*breathe+live*((s===1?right:left)-.463)),'ZXY');
    }
    const blink=Math.max(p(3.43,3.55,3.61,3.75),p(12.63,12.74,12.81,12.95),close*live);
    for(const {eye,smile,lid} of eyes){
      smile.visible=joy*live>.62;lid.visible=!smile.visible&&blink>.82;
      eye.visible=!smile.visible&&!lid.visible;eye.scale.y=1-.93*blink;
    }
    laugh.visible=joy*live>.65;snore.visible=wow*live>.63;mouth.visible=!laugh.visible&&!snore.visible;
    floorShadow.position.x=cx;floorShadow.material.opacity=.64-.36*live-.21*air;
    floorShadow.scale.set(3.35*k,.435*k,1);
    const [L,R]=limbs.map(({arm})=>anchor(arm,0,-.79,.17));
    return {L,R,mid:L.clone().lerp(R,.5),capTop:anchor(cap,0,1,0),tip:anchor(twig,-1.4,.59,.31)};
  }
  for(const [name,s] of Object.entries(stories))s.set.visible=name===id;
  stories[id].play({act,t,u,r,p,key,arc,live,show,sway,beat});
  finishFrame(c,0,0,0,0,0,0,0);
}
