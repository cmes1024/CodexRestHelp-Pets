const T=THREE,{sin,cos,PI,sqrt,exp,abs,pow}=Math,tau=2*PI,V=(...p)=>new T.Vector3(...p);
let seed=7309;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);parent?.add(g);return g
}
const root=group(null,"Yaya"),head=group(root,"Walnut",0,2.54,0),cap=group(head,"Cupule",0,.34,0);
head.rotation.z=.067;cap.rotation.z=.048;
function tex(kind){
 const c=document.createElement("canvas");c.width=c.height=512;
 const g=c.getContext('2d'),a=g.createImageData(512,512);
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
  const u=i*tau/512,v=j*tau/512,r=rand()-.5;
  const d=2-2*cos(u-3)+.19*(2-2*cos(v-2));
  const w=u+.05*sin(2*v+3*sin(u))+.015*cos(5*v+7*u)+.23*sin(u-3)*exp(-d*4);
  const x=u*32,y=v*24+2.6*abs(sin(x/2));
  let h=kind==='knit'?184+37*cos(y)+23*cos(x)+10*cos(5*y+3*x)+39*r:
   kind==='hide'?212+45*r+12*sin(u*51+cos(v*83))*cos(v*47):
   210+13*cos(17*w+3*cos(3*w))+9*cos(36*w+sin(v*2))+7*cos(w*93+sin(7*v))+26*r-36*pow(.5+.5*cos(63*w+sin(v)),14)-26*exp(-d*18);
  const k=4*(i+512*j);a.data.set([h,h,h,255].map(n=>Math.min(n,255)),k)
 }
 g.putImageData(a,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
const wood=tex('grain'),knit=tex('knit'),hide=tex('hide');
function mat(color,map=null,roughness=.58,metalness=0,bumpScale=.012){
 return new T.MeshStandardMaterial({color,map,roughness,metalness,...(map?{bumpMap:map,bumpScale}:{}),side:T.DoubleSide})
}
const oak=mat(0xd58444,wood),sap=mat(0xffc480,wood),bark=mat(0x763b24,wood),dark=mat(0x3a201c,wood),
 leather=mat(0x713529,hide,.54),tan=mat(0xb05c32,hide),brass=mat(0xe5a349,hide,.34,.65),gold=mat(0xffcf71,null,.32,.52),
 thread=mat(0xf2cc85,hide),moss=mat(0x63834a,knit,.92,0,.032),sage=mat(0xa6b857,knit,.93,0,.03),pine=mat(0x406043,knit,.9),lime=mat(0xc8d967,hide);
const pts=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));
function mesh(p,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);o.castShadow=o.receiveShadow=true;return o
}
function oval(p,m,x,y,z,a,b,c,r=0){
 const o=mesh(p,new T.SphereGeometry(1,40,26),m,x,y,z);o.scale.set(a,b,c);o.rotation.z=r;return o
}
function cord(p,m,path,r,n=20,s=8){
 const curve=new T.CatmullRomCurve3(path.map(v=>Array.isArray(v)?V(...v):v));
 return mesh(p,new T.TubeGeometry(curve,n,r,s),m)
}
function surface(p,m,n,k,f,repeat=1){
 const pos=[],uv=[],idx=[];
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  let u=i/n,v=j/k;pos.push(...f(u,v).toArray());uv.push(u*repeat,v);
  const b=j*(n+1)+i,a=b-n-1;if(i*j)idx.push(a-1,a,b,b,b-1,a-1)
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 return mesh(p,g,m)
}
function form(p,m,prof,depth=1,warp=(q)=>q){
 const c=new T.CatmullRomCurve3(prof.map(([y,r,z=0,x=0])=>V(r,y,z)));
 return surface(p,m,80,prof.length*5,(u,v)=>{
  const a=tau*(u-.5),q=c.getPoint(v);
  return warp(V(sin(a)*q.x,q.y,q.z+depth*q.x*cos(a)),a,v)
 })
}
function ring(p,m,y,r,h,depth=1,z=0){
 return cord(p,m,pts(81,u=>V(r*sin(tau*u),y,z+r*depth*cos(tau*u))),h,88)
}
function stitch(p,m,f,n,r){
 for(let i=0;i<n;i++)cord(p,m,pts(4,t=>f((i+.66*t+.12)/n)),r,4,5)
}
// Tapered maple shell and inset smoked mask
form(head,oak,[[-.84,.01],[-.76,.58],[-.47,.93],[-.15,1.074],[.29,1.135],[.55,1.02],[.72,.02]],.84);
const mask=mat(0x271b1c,null,.285,.26);
function visor(u,v,d=0){
 const a=tau*u,x=.994*v*cos(a),y=.61*v*sin(a)+.006;
 return V(x,y,.38+.64*sqrt(Math.max(.01,1-.79*x*x-1.83*y*y))+d)
}
surface(head,mask,128,48,(u,v)=>visor(1-u,v));
for(const [v,r,m] of [[1,.054,dark],[.967,.014,brass]])cord(head,m,pts(100,u=>visor(u,v)),r,120);
mask.emissive.setHex(0x120e0d);
const glow=new T.MeshBasicMaterial({color:0xfff2b9}),blush=new T.MeshBasicMaterial({color:0xff9665});
for(const s of [-1,1]){
 const eye=oval(head,glow,.39*s,-.056,.984,.086,.149,.035);eye.rotation.y=.25*s;
 for(let j=0;j<3;j++){
  const x=.537+j*.057,y=-.196+.011*j;
  oval(head,blush,x*s,y,.394+.64*sqrt(1-.79*x*x-1.83*y*y),.013,.033,.008,-.42)
 }
}
cord(head,mat(0x0c070b),[[-.072,-.121,1.013],[0,-.149,1.009],[.072,-.121,1.013]],.018);
form(cap,bark,[[-.088,.001],[-.105,1.11],[-.062,1.286],[.04,1.32],[.36,1.23],[.69,.94],[.88,.54],[.95,.001]],.91);
ring(cap,dark,-.045,1.296,.047,.91);
ring(cap,brass,-.073,1.27,.012,.91);
// Each overlapping scale follows the crown curvature with a turned-up lip.
const shades=[0x914126,0xac5228,0xa14c28,0x823822,0xbb6030,0x9c4521].map(c=>mat(c,wood,.55));
for(const [row,num] of [18,17,15,12,8,5].entries()){
 for(let i=0;i<num;i++){
  const a=tau*(i+.45*(row%2))/num+.03*rand(),start=row*.228-.036+.069*rand(),len=.39+rand()*.063;
  const color=shades[Math.floor(rand()*shades.length)];
  function tile(u,v){
   const x=u*2-1,phi=start+len*v+.129*x*x*(1-v)+.014*x*sin(a*7),angle=a+x*PI/num*1.04;
   const raised=.021+.008*sin(17*x+3*v+4*a)*sin(PI*v)+.094*(1-x*x)*(1-v)+.012*cos(10*x)*(1-x*x)*(1-v);
   const r=(1.315+raised)*cos(phi);
   return V(r*sin(angle),(.973+raised)*sin(phi)+.028,r*.91*cos(angle))
  }
  surface(cap,color,22,14,tile);
  surface(cap,bark,22,4,(u,v)=>tile(u,0).multiplyScalar(1-.075*(1-v)).add(V(0,-.035*(1-v),0)));
  cord(cap,oak,pts(21,u=>tile(u,0)),.007,20,6);
  for(const h of [-1,1])cord(cap,bark,pts(12,t=>tile(.5+h*(.2-.14*t),.03+t*.42)),.005,12,5);
  if(!row && i%2===0){const q=tile(.5,.16);oval(cap,brass,...q.toArray(),.027,.027,.027)}
 }
}
form(cap,bark,[[.88,.26],[1,.22],[1.08,.136],[1.22,.092],[1.34,.069],[1.35,0]],1,(p)=>{p.x+=.16*sin((p.y-1)*5);return p});
for(const s of [-1,1]){
 const stem=group(cap,'Bud',.09,1.12,0);stem.rotation.y=s===1?.09:.24;
 const len=s===1?1.29:1.53;
 const leaf=mat(s===1?0xa3c832:0x83ac30,hide,.61);
 leaf.emissive.setHex(0x263400);
 function blade(u,v){
  const x=2*u-1,h=pow(Math.max(0,sin(v*PI)),.83),w=h*(.41+.009*sin(87*v))*x;
  return V(s*(.21+len*v),.2+.42*sin(v*PI*.99)+(s===1?.24:-.16)*v+w*.89,.12+.26*v+.105*h*(1-abs(x))+w*(.02+.48*sin(v*5))+.064*x*x*h)
 }
 cord(stem,bark,[[0,0,0],[s*.095,.14,.061],blade(.5,.04)],.047);
 surface(stem,leaf,38,90,(u,v)=>blade(s>0?1-u:u,v));
 cord(stem,lime,pts(32,v=>blade(.5,v)),.014,34);
 for(const sign of [-1,1])for(let i=0;i<7;i++){
  const v=.065+i*.115;
  cord(stem,lime,pts(9,t=>blade(.5+.46*t*sign,v+(.17-.09*v)*t)),.005,9,5)
 }
}

// Curved panels carved into a pear-shaped body
form(root,oak,[[.46,.04],[.54,.45],[.78,.69],[1.15,.77],[1.5,.67],[1.82,.51],[1.94,.02]],.86);
function bib(u,v){
 const a=u*tau,x=.511*v*cos(a),y=.52*v*sin(a);
 return V(x,1.086+y,.2+.486*sqrt(Math.max(.015,1-1.55*x*x-1.98*y*y)))
}
surface(root,sap,84,26,(u,v)=>bib(1-u,v));
cord(root,bark,pts(81,u=>bib(u,1)),.025,84);
cord(root,brass,pts(81,u=>bib(u,.963)),.009,84);
const pin=group(root,"Seed insignia",0,1.219,.667);
oval(pin,bark,0,0,0,.179,.208,.041);
oval(pin,brass,0,0,.018,.165,.197,.044);
oval(pin,pine,0,0,.032,.139,.171,.041);
cord(pin,gold,[[0,-.116,.068],[.01,-.016,.074],[-.046,.077,.074]],.012);
oval(pin,gold,.052,.042,.075,.034,.071,.013,-.73);
oval(pin,gold,-.053,.014,.075,.029,.061,.013,.92);
for(const s of [-1,1]){
 const boot=group(root,'Boot',s*.393,0,0);boot.rotation.y=s*.16;
 form(boot,bark,[[.23,.132],[.38,.201],[.53,.214],[.75,.25],[.83,.01]]);
 const shoe=[[.038,.24,.144],[.06,.338,.15],[.142,.347,.15],[.26,.34,.15],[.355,.298,.1],[.415,.245,.01],[.46,.214],[.455,.01]];
 form(boot,leather,shoe,1.34);
 form(boot,dark,[[0,.01,.153],[.012,.33,.153],[.036,.36,.153],[.102,.36,.153],[.116,.33,.153]],1.34);
 ring(boot,tan,.12,.35,.018,1.34,.15);
 stitch(boot,thread,t=>V(.349*sin(t*tau),.145,.15+.469*cos(t*tau)),38,.008);
 form(boot,tan,[[.36,.23],[.4,.295],[.51,.277],[.537,.228],[.5,.19]],1.08);
 ring(boot,brass,.508,.271,.014,1.08);
 for(const side of [-1,1]){
   for(let k=0;k<2;k++){
    const v=V(side*.161,.368-.069*k,.443+.105*k);
    oval(boot,brass,...v.toArray(),.038,.035,.035);
   }
   cord(boot,tan,pts(17,t=>V(side*(.161-.322*t),.373-.067*t+.055*sin(t*PI)+side*.011,.464+.105*t+.057*sin(PI*t))),.018);
  }
  ring(boot,dark,.398,.29,.012,1.06);
  stitch(boot,thread,t=>V(.297*sin(t*tau),.433,.317*cos(t*tau)),26,.006);
 const arm=group(root,'Arm',s*.643,1.49,.012);
 arm.rotation.z=s*.255;arm.rotation.x=s<0?-.34:-.18;
 form(arm,bark,[[-.69,.08,.156],[-.57,.16,.134],[-.32,.156,.045],[-.1,.209,.004],[.094,.194],[.172,.106],[.19,.001]]);
 form(arm,leather,[[-.16,.18],[-.111,.234],[.034,.244],[.156,.18],[.195,.025]],1.04);
 ring(arm,tan,-.108,.234,.017,1.04);
 ring(arm,brass,-.079,.236,.009,1.04);
 stitch(arm,thread,u=>V(.247*sin(u*tau),-.042,.259*cos(u*tau)),23,.006);
 oval(arm,brass,.214*s,.025,.121,.034,.034,.034);
 const wrist=group(arm,'Gauntlet',0,-.465,.106);wrist.rotation.x=-.32;
 form(wrist,oak,[[-.264,.125],[-.214,.186],[-.04,.214],[.09,.163],[.127,.124]]);
 ring(wrist,bark,.06,.182,.019);
 form(wrist,leather,[[-.236,.16],[-.196,.212],[-.118,.22],[-.088,.196]]);
 for(const y of [-.202,-.115])ring(wrist,brass,y,.212,.014);
 oval(wrist,brass,.21*s,-.156,0,.023,.046,.046);
 // One continuous mitten with a cupped palm, shallow finger valleys and inset thumb
 form(wrist,sap,[[-.545,.003,.045],[-.512,.094,.04],[-.432,.149,.02],[-.334,.177,.012],[-.23,.153],[-.191,.124]],1.15,(p,a,v)=>{
  p.x+=s*(-.085*(1-v)**3+.011*cos(10*a)*sin(v*PI));return p
 });
 oval(wrist,sap,-s*.091,-.336,.135,.075,.12,.073,-s*.32);
}
// Gathered scarf with ribbed borders and split trailing ends
for(let j=0;j<2;j++){
 function wrap(a,v){
  const b=tau*v,r=.874+.195*cos(b)+.023*sin(6*a+2*b)+.022*sin(3*a-2*b);
  return V(r*sin(a),1.721+j*.219+.159*sin(b)+(.07-j*.113)*sin(a)+.032*sin(a*2+1.3*j),(.945+.057*j)*r*cos(a))
 }
 surface(root,j?sage:moss,164,42,(u,v)=>wrap(tau*u,v),5);
 for(let i=0;i<94;i++){
  const a=i*tau/94;
  for(const sign of [-1,1])cord(root,j?lime:sage,pts(8,t=>wrap(a+.027*t*sign,(j?-1:1)*(.071*t-.031))),.009,7,5)
 }
 for(let k=0;k<2;k++){
  const f=t=>wrap(t*tau,k?.108:.898);
  cord(root,j?moss:pine,pts(140,f),.015,144);
  stitch(root,j?thread:sage,t=>wrap(t*tau,k?.086:.919),74,.009)
 }
}
for(const j of [0,1]){
 function cloth(u,t){
  const w=u*2-1;
  return V(-.46-(j?1.38:1.64)*t+.063*w*sin(t*7),1.89-.41*t-.21*sin(5*t)-j*.392*t+.146*w+.048*cos(8*t+w),-.51-.33*t+.32*t*t+.07*sin(7*t+1)+w*.057+.037*sin(5*w+4*t))
 }
 for(let k of [-1,1])surface(root,j?moss:sage,22,74,(u,t)=>cloth(k>0?1-u:u,t).add(V(0,0,k*.033)),.72);
 for(let u of [0,1]) cord(root,pine,pts(52,t=>cloth(u,t)),.035,56);
 for(let i=0;i<9;i++){
  const q=cloth(i/8,1);
  cord(root,i%3?moss:sage,pts(9,t=>q.clone().add(V(-(.16+.05*sin(17*i))*t,.036*sin(5*t+i)-.081*t*t,.035*sin(6*t+i)))),.018,10);
 }
 for(let t of [.895,.938,.995])cord(root,t===.995?pine:thread,pts(30,u=>cloth(u,t).add(V(0,0,.034))),.014,32)
}
// A small leather seed pouch on the back
const bag=group(root,"Seed pouch",0,1.12,-.555);bag.rotation.y=PI;
form(bag,leather,[[-.388,.01],[-.32,.405],[-.14,.521],[.214,.497],[.324,.378],[.35,.01]],.55);
form(bag,tan,[[.003,.44],[.063,.531],[.275,.508],[.346,.397],[.365,.01]],.61);
stitch(bag,thread,t=>V(.53*sin((t-.5)*PI),.08,.326*cos((t-.5)*PI)),21,.009);
oval(bag,bark,0,.013,.315,.081,.166,.029);
oval(bag,brass,0,-.033,.342,.045,.045,.017);

// Curved satchel suspension straps tucked beneath the collar
for(const side of [-1,1]){
 function strap(u,v){
  const x=side*(.32+.242*v+.054*(u*2-1));
  return V(x,1.33+.33*v,-.721+.41*v-.062*sin(PI*v)+.052*(u*2-1))
 }
 surface(root,leather,12,26,strap);
 for(const u of [0,1])cord(root,tan,pts(16,v=>strap(u,v)),.014);
 oval(bag,brass,side*.32,.24,.257,.039,.039,.029)
}
// A pressed woodland flower fastened to one scale
const posy=group(cap,"Wood anemone",1.126,.162,.788);
posy.rotation.y=.937;posy.rotation.x=-.26;
const ivory=mat(0xffedd2,hide),pollen=mat(0xffae20,hide);
for(const sign of [-1,1]){
 const leaf=oval(posy,moss,sign*.154,.065,.005,.068,.181,.037,-sign*1.07);
 cord(posy,sage,[[0,0,.038],[sign*.154,.065,.042],[sign*.28,.133,.03]],.006);
}
for(let i=0;i<7;i++){
 const a=tau*i/7;
 const petal=oval(posy,ivory,sin(a)*.086,cos(a)*.086,.064,.05,.089,.032,-a);
}
oval(posy,pollen,0,0,.091,.065,.065,.041);
for(let i=0;i<9;i++)oval(posy,gold,.045*sin(i*tau/9),.045*cos(i*tau/9),.119,.011,.011,.009);
