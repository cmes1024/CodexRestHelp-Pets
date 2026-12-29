// All props live in the same orthographic scene as the production mesh.
// Geometry is built once. A frame can be rendered independently of its neighbours.
const dailyProps={};
const mint=mat(0x51c771),leafGreen=mat(0x198749),pink=mat(0xff4264),
  honey=mat(0xffb225),cream=mat(0xfff1bc),ink=mat(0x202040),violet=mat(0x8654eb),
  coral=mat(0xed5833),oak=mat(0x974526),aqua=mat(0x20c4d1);
const clamp01=x=>Math.max(0,Math.min(1,x));
function scaleProp(o,k){
  o.visible=k>.001;
  o.scale.setScalar(Math.max(.001,k));
}
function box(p,m,x,y,z,w,h,d){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
function cup(p,m,x,y,z,top,bottom,h){return mesh(p,new T.CylinderGeometry(top,bottom,h,36),m,x,y,z)}
function twig(p,m,pts,r){return line(p,m,pts.map(a=>V(...a)),r)}
function badge(p,m,x,y,z,r){
  const edge=new T.Shape();
  for(let k=0;k<10;k++){
    const a=pi/2+k*pi/5,rad=k%2?r*.53:r;
    edge[k?'lineTo':'moveTo'](cos(a)*rad,sin(a)*rad);
  }
  edge.closePath();
  return mesh(p,new T.ExtrudeGeometry(edge,{depth:.065,bevelSegments:2,bevelSize:.022,bevelThickness:.018}),m,x,y,z);
}
function register(id,pose,build){
  const prop=group(root);
  prop.visible=false;
  dailyProps[id]={prop,pose,move:build(prop)};
}
function showDaily(id,ctx){
  for(const [key,{prop}] of Object.entries(dailyProps))prop.visible=key===id;
  const spec=dailyProps[id];
  if(!spec)return;
  const {prop,move}=spec;
  const show=ctx.pulse(9,32,173,198);
  scaleProp(prop,show);
  if(!prop.visible)return;
  const hands=arms.map(({hand})=>root.worldToLocal(hand.localToWorld(V(0,-.14,.14))));
  const mid=hands[0].clone().lerp(hands[1],.5);
  prop.position.set(0,0,.92*(1-show));
  move({...ctx,show,hands,mid});
}
const sidePose=(c)=>({left:1.12,leftPitch:.55,turn:-.59*c.nod,look:-.11*c.live,
  bow:.19*c.nod,drop:.06*c.hover,spin:.28*c.hover});
const heldPose=c=>({open:-.84,lift:.78,turn:-.12*c.nod,bow:.24*c.nod,up:-.09*c.live,drop:.06*c.hover});
register('bloom',c=>({...sidePose(c),bow:.08*c.nod-.14*c.surprise,
  roll:.22*c.surprise-.12*c.recover,cock:.17*c.hover,oh:c.surprise,joy:c.recover,
  right:.8*c.surprise}),p=>{
  const plant=group(p);
  cup(plant,coral,0,.19,0,.43,.31,.59);
  cup(plant,oak,0,.49,0,.41,.41,.06);round(plant,cream,.43,.43,.06);
  const stem=group(plant,0,.5,0);
  twig(stem,leafGreen,[[0,0,0],[-.08,.48,0],[0,1,0]],.05);
  for(const s of [-1,1])ball(stem,mint,.19*s,.37+s*.13,.04,.34,.14,.13).rotation.z=s*.64;
  const flower=group(stem,0,1.03,.14);
  for(let k=0;k<8;k++){
    const a=k*pi/4;
    ball(flower,pink,.29*cos(a),.29*sin(a),0,.29,.16,.12).rotation.z=a;
  }
  ball(flower,honey,0,0,.12,.235,.235,.14);
  const pollen=Array.from({length:5},()=>ball(p,honey,0,0,0,.092));
  return ({hands,hover,surprise,recover,second,pulse,rise,wave=0})=>{
    plant.position.copy(hands[0]);plant.position.x-=.24;plant.position.z+=.25;
    plant.rotation.z=.23*wave;
    plant.rotation.y=.89*wave;
    stem.rotation.z=.12*hover+.36*surprise-.17*recover+.24*wave;
    const centre=p.worldToLocal(flower.getWorldPosition(V()));
    pollen.forEach((dot,j)=>{
      const t=rise(54+j,68+j);
      dot.position.copy(centre).add(V((.6+.21*j)*t,(1.25-.24*j)*t,.31+.58*t));
      scaleProp(dot,second?.094*pulse(53+j,57+j,62+j,69+j):0);
    });
    flower.rotation.z=.28*hover-.44*surprise;
  };
});
register('butterfly',c=>({...sidePose(c),left:1.35,turn:-.78*c.nod+.29*c.surprise,
  bow:.06*c.nod-.24*c.surprise,look:-.12*c.live+.15*c.surprise,
  shut:c.pulse(113,119,127,134),roll:.14*c.hover-.2*c.surprise,joy:c.recover}),p=>{
  const bug=group(p);
  ball(bug,ink,0,0,0,.079,.3,.09);
  const wings=[-1,1].map(s=>{
    const wing=group(bug);
    ball(wing,violet,s*.23,.18,0,.245,.343,.069).rotation.z=-s*.54;
    ball(wing,pink,s*.19,-.15,0,.18,.22,.07);
    ball(wing,pearl,s*.31,.25,.07,.094);
    return wing;
  });
  return ({i,hands,hover,pulse,show,second,sweep=0})=>{
    const flight=pulse(92,117,125,155);
    bug.position.copy(hands[0]).add(V(-.16,.48,.12));
    bug.position.lerp(V(-1.78,2.01,1.97),flight);
    bug.position.y+=.83*sin(pi*flight)+1.6*(1-show);
    if(second){
      bug.position.lerp(hands[1].clone().add(V(.08,.48,.23)),sweep);
      bug.position.y+=1.16*sin(pi*sweep);bug.position.z+=1.72*sin(pi*sweep);
    }else bug.position.y+=.68*sweep;
    bug.scale.setScalar(1.17);
    bug.rotation.z=.31*hover-.4*flight;
    wings.forEach((w,j)=>w.rotation.y=(j?1:-1)*(.23+hover+.88*(flight+sweep)*sin(i*.77)));
  };
});
register('lotus',c=>({...sidePose(c),turn:-.19*c.nod+.53*c.surprise,
  bow:-.18*c.nod+.43*c.surprise,roll:.045*c.surprise,drop:.26*c.body+.09*c.surprise,
  oh:c.surprise,shut:c.pulse(119,123,130,134)}),p=>{
  const leaf=group(p);
  ball(leaf,mint,0,0,0,2.03,.28,1.12);
  for(let k=-3;k<=3;k++){
    const x=k*.52;
    twig(leaf,leafGreen,[[0,-.16,0],[x*.6,-.22,.52],[x,-.1,.98-.12*abs(k)]],.034);
  }
  const shaft=group(p);
  twig(shaft,leafGreen,[[0,0,0],[-.14,1.52,0],[.19,2.61,0],[1.66,3.02,0]],.063);
  const rain=Array.from({length:6},()=>ball(p,cyan,0,0,0,.052,.14,.052));
  const bead=ball(p,aqua,0,0,0,.14);
  return ({i,hands,hover,surprise,recover,pulse,rise,show})=>{
    shaft.position.copy(hands[0]);
    // Unfold overhead, with the crook kept behind the helmet.
    const extra=3.18*(1-show);
    shaft.position.z-=1.38;
    shaft.scale.y=1+extra/(show*3.02);
    leaf.position.copy(hands[0]).add(V(1.66,3.06+extra/show,-1.38));
    leaf.rotation.x=.16;
    leaf.rotation.z=-.048*hover-.135*surprise+.052*recover;
    rain.forEach((d,k)=>{
      const amt=pulse(44,50,75,82)+pulse(91,99,137,150);
      d.visible=amt>.05;
      d.position.set(k%2?2.31:-2.36,2.96-3.32*((i*.054+k/6)%1),.66);
      d.scale.y=.14*amt;
    });
    const t=rise(110,136);
    bead.position.set(1.93-.5*t,2.72-2.62*t*t,1.32);
    scaleProp(bead,pulse(100,110,129,136));bead.scale.multiplyScalar(.14);
  };
});
register('biscuit',c=>({...heldPose(c),bow:.27*c.nod-.44*c.surprise+.12*c.recover,
  roll:.12*c.surprise,oh:c.surprise,joy:c.recover,shut:c.recover,
  rightPitch:-.44*c.surprise}),p=>{
  const tin=group(p);
  cup(tin,violet,0,0,0,.64,.55,.72);
  round(tin,honey,.37,.64,.057);badge(tin,honey,0,0,.62,.25);
  const lid=group(tin,0,.38,-.56);
  cup(lid,pink,0,0,.56,.665,.665,.12);
  const cookie=badge(p,honey,0,0,0,.53);
  for(let k=0;k<3;k++)ball(cookie,oak,.11*cos(k*2.1),.11*sin(k*2.1),.09,.043);
  return ({mid,i,pulse,rise,a=0,b=0})=>{
    tin.position.set(0,mid.y,1.42);
    tin.rotation.z=.19*a-.22*b;
    lid.rotation.x=-1.18*pulse(21,38,170,183);
    const t=rise(91,132);
    cookie.position.set(1.49*sin(t*pi),.18+.84*t+.61*sin(t*pi),2.06-.24*t);
    cookie.rotation.z=3.77*t;
    // Let one biscuit escape the tin, then tip it back before eating.
    if(a||b){
      cookie.position.set(.65*b,.37+.66*a+.44*b,2.08);
      cookie.rotation.z=.83*a-.34*b;
    }
    scaleProp(cookie,pulse(90,101,121,132)+.67*a+.48*b);
  };
});
register('tea',c=>({...heldPose(c),bow:.08*c.nod-.3*c.surprise+.19*c.recover,
  roll:-.31*c.surprise+.18*c.recover,shut:c.recover,oh:c.surprise,joy:c.pulse(144,150,156,164),
  leftPitch:-.33*c.surprise,rightPitch:-.33*c.surprise}),p=>{
  const mug=group(p);
  cup(mug,cream,0,0,0,.5,.39,1.02);
  cup(mug,pink,0,.53,0,.55,.55,.13);
  cup(mug,aqua,.17,.85,0,.13,.13,.68);
  for(let j=0;j<7;j++)ball(mug,ink,.29*cos(j*2.4),-.34+.18*(j%2),.34,.096);
  const boba=ball(mug,ink,.17,.66,.14,.14);
  return ({mid,surprise,pulse,rise,b=0})=>{
    mug.position.set(-.13,mid.y+.03,1.48);
    mug.rotation.z=.07*surprise-.13*b;
    mug.rotation.x=-.33*b;
    boba.position.y=.63+.21*rise(95,103)+.33*rise(124,137);
    boba.visible=pulse(94,97,134,137)>.1;
  };
});
register('pancake',c=>({...sidePose(c),left:.43,turn:-.46*c.nod,
  bow:.28*c.nod-.65*c.surprise,roll:.19*c.recover-.12*c.surprise,oh:c.surprise,
  leftPitch:-.42*c.pulse(92,100,105,120)-.22*c.recover,joy:c.pulse(144,151,157,165)}),p=>{
  const pan=group(p);
  box(pan,oak,.76,0,0,.92,.15,.18);
  cup(pan,ink,0,0,0,.72,.55,.19);round(pan,gold,.09,.7,.04);
  const cake=group(pan);
  cup(cake,honey,0,0,0,.57,.57,.145);cup(cake,oak,0,.076,0,.5,.5,.014);
  return ({hands,i,hover,pulse,b=0,second})=>{
    pan.position.copy(hands[0]).add(V(-1.02,.08,.16));
    pan.rotation.x=.31+.1*hover+.27*b;
    const t=clamp01((i-101)/41);
    cake.position.set(-.25*sin(pi*t),.176+2.02*4*t*(1-t),.12);
    // Once free of the pan the pancake follows its own ballistic arc.
    const hop=clamp01((i-58)/19);
    const height=4*hop*(1-hop);
    cake.position.y+=height*(second?.98:.51);
    cake.rotation.x=TAU*t+.46*height;
    cake.rotation.z=.26*sin(TAU*hop);
    pan.rotation.z=.13*pulse(93,100,101,111)-.12*pulse(132,141,142,151);
  };
});
register('fish',c=>({...sidePose(c),left:.58,leftPitch:.32-.76*c.surprise,
  roll:-.06*c.surprise+.13*c.recover,bow:.37*c.nod-.5*c.surprise,
  turn:-.68*c.nod,oh:c.surprise,joy:c.recover}),p=>{
  const rod=group(p);
  twig(rod,oak,[[0,0,0],[-.54,.82,0],[-1.02,1.27,0]],.057);
  ball(rod,honey,-1.02,1.27,0,.089);
  const cord=cup(p,ink,0,0,0,.019,.019,1);
  const bob=group(p);
  ball(bob,pink,0,0,0,.118,.17,.118);
  const fish=group(bob,0,-.28,0);
  ball(fish,coral,0,0,0,.38,.24,.18);
  ball(fish,cream,0,-.09,.07,.28,.14,.11);
  for(const s of [-1,1])ball(fish,honey,.39,s*.11,0,.21,.105,.09).rotation.z=s*.58;
  ball(fish,ink,-.19,.05,.166,.059);
  return ({hands,i,hover,pulse,b=0,wave=0})=>{
    const pull=pulse(96,116,128,148);
    rod.position.copy(hands[0]);rod.position.z+=.19;rod.rotation.z=.11*pull;
    const tip=V(-1.02,1.27,0).applyQuaternion(rod.quaternion).add(rod.position);
    const length=tip.y+.53-.12*hover-1.22*pull-.59*b;
    cord.scale.y=length;cord.position.copy(tip);cord.position.y-=length/2;
    cord.rotation.z=.12*wave;
    cord.position.x+=sin(cord.rotation.z)*length/2;
    cord.position.y=tip.y-cos(cord.rotation.z)*length/2;
    bob.position.copy(tip);bob.position.y-=cos(cord.rotation.z)*length;
    bob.position.x+=sin(cord.rotation.z)*length;
    scaleProp(fish,1.34*pulse(99,108,132,144));
    fish.rotation.z=-.45+sin(i*.42)*.37;
  };
});
register('uke',c=>{
  const strum=c.surprise+.63*c.recover;
  const beat=sin(c.i*.52)*strum;
  return {...heldPose(c),left:.34,right:2.12,rightPitch:.05,
    leftPitch:.29*beat+.13*c.hover,roll:.16*beat-.1*c.hover,
    bow:.19*c.nod+.18*beat,turn:.26*c.nod,cock:.21*c.hover,
    shut:strum,joy:c.recover};
},p=>{
  const uke=group(p);
  for(const [x,w] of [[-.63,.75],[.13,.53]])ball(uke,honey,x,0,0,w,w*.91,.18);
  disk(uke,oak,-.35,0,.18,.275,.046);disk(uke,ink,-.35,0,.208,.206,.03);
  box(uke,oak,1,0,.08,1.43,.29,.18);box(uke,coral,1.78,0,.08,.42,.43,.23);
  box(uke,oak,-.97,0,.17,.12,.42,.13);
  for(const y of [-.09,0,.09])twig(uke,cream,[[-.97,y,.26],[.2,y,.26],[1.89,y,.23]],.013);
  for(let k=0;k<4;k++)ball(uke,gold,1.64+.22*(k%2),k<2?.25:-.25,.08,.085);
  const pick=ball(uke,pearl,-.72,0,.28,.12,.18,.055);
  return ({i,hover,surprise,recover,beat=0,wave=0})=>{
    uke.position.set(-.12,-.067,1.13);
    uke.rotation.z=.21+.05*hover+.18*wave;
    pick.position.y=.34*sin(i*.52)*(surprise+.63*recover)+.18*hover-.49*beat;
  };
});
register('comic',c=>({...heldPose(c),open:.04,bow:.31*c.nod-.42*c.surprise,
  turn:-.26*c.nod+.52*c.hover+.58*c.surprise,look:.11*(2*c.hover-c.nod),
  oh:c.surprise,roll:.16*c.surprise,joy:c.recover}),p=>{
  const book=group(p);
  box(book,aqua,0,0,.12,.14,1.2,.1);
  const covers=[-1,1].map(s=>{
    const half=group(book);
    box(half,cream,.55*s,0,0,1.1,1.14,.11);
    box(half,s===1?mint:aqua,.58*s,0,.085,1.16,1.21,.065);
    badge(half,honey,.6*s,.064,.126,.317);
    box(half,pearl,.6*s,-.38,.14,.64,.053,.02);
    return half;
  });
  const page=group(book);
  box(page,cream,.52,0,0,1.04,1.09,.036);
  for(const s of [-1,1]){
    box(page,pink,.48,.31,.03*s,.7,.11,.016);
    box(page,ink,.42,.11,.03*s,.57,.06,.016);
  }
  return ({mid,pulse,rise,a=0,b=0})=>{
    book.position.set(0,mid.y+.19,1.32);
    const opening=pulse(15,35,170,193)-.41*b;
    book.rotation.x=.27*a-.14*b;
    covers.forEach((half,k)=>half.rotation.y=(k?1:-1)*(1.43-1.1*opening));
    const turn=rise(94,133);
    page.rotation.y=.38+turn*(pi-.76);
    page.position.z=.02+1.12*sin(pi*turn);
    page.position.y=.74*sin(pi*turn);
    page.visible=turn>0&&turn<1;
  };
});
register('soap',c=>({...sidePose(c),left:.1,leftPitch:-.29,turn:-.29*c.nod,
  bow:.14*c.nod-.54*c.surprise,oh:c.pulse(90,100,109,119),
  up:.13*c.surprise,shut:c.pulse(132,135,141,146),roll:-.19*c.recover}),p=>{
  const wand=group(p);
  box(wand,coral,0,.31,0,.105,.71,.12);
  ring(wand,honey,0,.89,0,.275,.065);
  const bubble=group(p);
  ball(bubble,new T.MeshPhysicalMaterial({color:0x5ce6ff,transparent:true,opacity:.38,depthWrite:false}),0,0,0,1);
  ring(bubble,aqua,0,0,0,.97,.047);
  ball(bubble,pearl,-.38,.46,.78,.205,.11,.055).rotation.z=.49;
  ball(bubble,pink,.51,-.53,.69,.13,.066,.04);
  const drops=Array.from({length:7},()=>ball(p,aqua,0,0,0,.08));
  return ({hands,rise,hover,pulse,b=0,second})=>{
    wand.position.copy(hands[0]);wand.position.z+=.59;
    const t=pulse(104,135,140,148)+(second?.92:.42)*b;
    bubble.position.copy(wand.position).add(V(-.77*t,.89+.95*t,.32));
    scaleProp(bubble,(.22+.085*hover+(second?.41:.26)*b+.51*rise(92,118))*(1-rise(132,135))+.22*rise(150,166));
    drops.forEach((d,j)=>{
      const a=j*TAU/7,dist=.64+.32*rise(132,145);
      d.position.copy(bubble.position).add(V(cos(a)*dist,sin(a)*dist,0));
      scaleProp(d,.088*pulse(132,135,137,145));
    });
  };
});
register('mill',c=>({...sidePose(c),roll:-.35*c.surprise+.12*c.recover,turn:-.67*c.nod,
  bow:.07*c.nod-.15*c.hover,joy:c.recover,drop:.19*c.surprise,
  right:c.surprise*.81}),p=>{
  const stick=group(p);
  box(stick,oak,0,.68,0,.083,1.38,.09);
  const rotor=group(stick,0,1.33,.08);
  for(const [j,m] of [pink,honey,mint,violet].entries()){
    const folded=group(rotor);folded.rotation.z=j*pi/2;
    const shape=new T.Shape();
    shape.moveTo(0,0);shape.lineTo(.4,.71);shape.lineTo(-.31,.68);shape.closePath();
    mesh(folded,new T.ExtrudeGeometry(shape,{depth:.06,bevelEnabled:false}),m);
    ball(folded,m,.19,.26,.07,.127,.32,.13).rotation.z=-.55;
  }
  ball(rotor,cream,0,0,.15,.143);
  return ({hands,hover,surprise,recover,rise})=>{
    stick.position.copy(hands[0]);stick.position.x-=.105;stick.position.z+=.45;
    stick.rotation.z=.34+.06*surprise-.13*recover;
    rotor.rotation.z=TAU*(rise(40,87)%1)+TAU*2*(rise(93,156)%1);
  };
});
register('phones',c=>{
  const swing=.33*sin((c.i-89)*.21)*c.surprise-.29*c.recover;
  return {roll:swing+.11*c.hover,open:.52,lift:.32,
    left:swing*1.67+.48*c.hover,right:-swing*1.67-.36*c.hover,
    turn:-swing*.88,bow:.12*c.hover+abs(swing)*.76,cock:-.47*swing,
    shut:c.hover+c.surprise,joy:c.recover,drop:.08*c.hover+.14*abs(swing)};
},p=>{
  const band=group(p);
  twig(band,ink,points(24,t=>V(1.69*cos(t*pi),1.68*sin(t*pi)-.06,0)).map(v=>v.toArray()),.13);
  for(const s of [-1,1]){
    ball(band,ink,1.59*s,-.13,0,.35,.65,.66);
    ball(band,violet,1.79*s,-.13,.12,.285,.55,.54);
    ball(band,pink,1.85*s,-.13,.52,.14,.26,.14);
  }
  return ({show})=>{
    band.position.copy(root.worldToLocal(head.getWorldPosition(V())));
    band.quaternion.copy(torso.quaternion).multiply(head.quaternion);
    // The headband slides on from behind at full diameter.
    p.scale.setScalar(1);p.position.set(0,0,0);
    band.scale.set(show,show,show);
    band.position.z-=2.83*(1-show);
    band.scale.x*=1+.32*(1-show);
  };
});
