const flights=[
  ['wing','解锁四翼','腰环分成四段，弧翼接力展开。压低机头，横滚一次再反推刹停。'],
  ['gate','穿过自己的星门','先把环留在原地，退到远处蓄力。收手翻身穿过环心，再回头把环套回来。'],
  ['moon','借月亮甩个弯','从月背掠过，借引力从另一侧弹出来。回头看看追上来的尾光。'],
  ['catch','给流星装个笼子','四段磁轨往外张开，接住乱跑的星核。星核猛拽一下，星环差点跟着飞走。'],
  ['sail','用极光晒翅膀','逐片张开太阳帆，借一阵风翻到另一面。收帆前抖掉粘住的星屑。'],
  ['guard','挡住碎星风暴','向前顶起弧形护盾，连挡五颗陨石。最后一颗撞得它向后翻了半圈。'],
  ['dunk','失重灌篮','把光环架成篮筐，托着星核升空，空翻扣下去。接住弹回来的球。'],
  ['sleep','把夜空拉上拉链','关小推进器，抱起手，把弧翼合成一枚保护舱。漂着打个盹，再伸个懒腰。']
];
function pathAt(id,t){
  const r=(a,b)=>ease((t-a)/(b-a));
  const u=r(0,.3)*(1-r(.7,1));
  if(id==='moon'){
    const a=TAU*r(.18,.84);
    // Clear the centre before the moon appears, and keep the full orbit
    // until its last crater has receded. The near pass needs extra depth.
    const orbit=r(0,.21)*(1-r(.82,1));
    return V(-4.92*cos(a)*orbit,(.57*sin(a)+.09)*orbit,-5.04*sin(a)*orbit);
  }
  if(id==='wing'){
    const x=-2.04*r(.16,.38)+4.02*r(.395,.655)-1.98*r(.7,.94);
    return V(x,.28*r(.06,.29)-.86*r(.29,.43)+1.04*r(.43,.64)-.46*r(.64,.93),-4.2*u+1.1*r(.46,.66)*(1-r(.69,.92)));
  }
  if(id==='gate')return V(0,0,-7*r(.16,.4)+10*r(.41,.655)-3*r(.71,.94));
  if(id==='dunk')return V(-3.65*r(.05,.29)+3.31*r(.32,.52)+.34*r(.69,.95),-.67*r(.05,.29)+2.05*r(.28,.47)-2.55*r(.49,.66)+1.17*r(.69,.95),-2*u);
  return V();
}
const tipCache=new Map();
function fly(id,t,sample=false){
  const r=(a,b)=>ease((t-a)/(b-a));
  const beat=(a,b,c,d)=>r(a,b)*(1-r(c,d));
  const open=beat(.04,.27,.75,.96), action=beat(.23,.4,.65,.81);
  const float=sin(t*TAU*2)*open, pos=pathAt(id,t);
  const p={tilt:.245,spin:0,bank:.24,center:V(0,-.59,0),expand:0,wings:0,sail:0,sweep:.38,power:0};
  let pitch=0,yaw=.45,roll=0,headY=0,headX=0,spread=.412,elbow=-.27,jet=.88;
  let blink=beat(.068,.085,.092,.11),joy=0,focus=0;
  let impact=0,pointOfImpact=V(),tail=0,fieldSize=0,net=0,starSize=0;
  let target=V(),magnet=0,shieldAt=V(),moonSize=0,orbitTilt=0;
  switch(id){
    case 'wing': {
      p.wings=beat(.105,.308,.735,.92);
      p.expand=.42*beat(.04,.13,.21,.3);
      p.sweep=.15+.29*beat(.28,.405,.62,.74);
      p.power=beat(.11,.32,.69,.9);
      p.sail=.64*beat(.26,.38,.66,.76);
      const burn=beat(.31,.42,.59,.72);
      roll=.32*beat(.18,.31,.32,.395)-.72*burn+.42*beat(.625,.69,.7,.79);
      pitch=.3*burn; yaw+=.43*burn;
      orbitTilt=TAU*r(.408,.642);
      spread+=.69*open-.84*burn; elbow-=.61*burn;
      headY=.31*beat(.1,.23,.32,.42)-.46*beat(.57,.66,.71,.83);
      jet+=1.62*burn; tail=burn; joy=beat(.66,.72,.79,.85);
      break;
    }
    case 'gate': {
      const free=beat(.09,.32,.73,.933);
      p.center.y+=.59*free;
      p.expand=.84*free; p.tilt+=1.326*free;p.bank*=1-free;
      p.spin=TAU*2*r(.14,.9);p.power=free;
      pitch=TAU*r(.349,.62); yaw-=.45*open;
      spread+=1.19*open-1.71*beat(.31,.388,.59,.67);
      elbow-=.99*action; headX=.38*beat(.22,.34,.48,.6);
      jet+=.87*beat(.29,.39,.49,.55)-.65*beat(.5,.58,.66,.74);
      fieldSize=3.03*free;impact=beat(.5,.568,.57,.715);
      joy=beat(.59,.67,.78,.88);blink+=beat(.36,.42,.47,.51);
      break;
    }
    case 'moon': {
      moonSize=1.15*beat(.16,.307,.715,.86);
      const a=TAU*r(.18,.84);
      roll=-.74*open+.92*sin(a)*open;
      yaw+=a; pitch=.28*action;
      // The hull already banks with the trajectory. Keep the spinning
      // track near the waist in hull space, below the visor and ears.
      p.bank-=.19*open; p.spin=2*a; p.tilt-=.12*open;
      p.power=open; jet+=.44*action;
      headY=-.65*beat(.61,.72,.78,.91);
      spread+=.21*open;tail=open;joy=beat(.61,.72,.8,.9);
      break;
    }
    case 'catch': {
      pos.x=-2.49*open+1.18*beat(.49,.565,.57,.73);
      pos.y=.36*float+.56*beat(.46,.57,.59,.73);
      const grab=beat(.15,.36,.69,.918);
      target.set(3.28*open+1.64*beat(.14,.2,.23,.37)+1.24*beat(.47,.54,.56,.65),.81*float+.2*open,0);
      p.center.lerp(target.clone().sub(pos),grab);
      p.expand=.73*beat(.09,.21,.27,.39)-.68*beat(.395,.48,.64,.74);
      p.spin=TAU*r(.19,.8);
      p.tilt+=.84*grab; p.bank-=.67*grab; p.power=grab;
      starSize=beat(.12,.24,.7,.84);magnet=beat(.33,.43,.65,.756);
      yaw+=.56*open; roll=-.38*open+.76*beat(.503,.61,.62,.76);
      elbow-=1.42*open;spread-=.54*open;
      headY=.34*open;jet+=.69*magnet;
      impact=beat(.41,.46,.47,.58);pointOfImpact.copy(target);
      break;
    }
    case 'sail': {
      p.wings=beat(.07,.286,.77,.94);
      p.sail=beat(.245,.397,.705,.825);
      p.sweep=.19+.12*float+.16*beat(.61,.66,.67,.718);
      p.power=open;pos.z=-4.8*open;pos.y=.55*float;
      roll=.28*float; yaw+=TAU*r(.382,.633)-.46*open;
      spread+=1.02*open; elbow-=.55*open;
      headX=-.28*open;blink+=beat(.325,.37,.53,.59);
      impact=beat(.65,.69,.7,.84);jet-=.32*action;joy=beat(.6,.67,.74,.83);
      break;
    }
    case 'guard': {
      const kick=beat(.595,.657,.666,.76);
      pos.x=-2.1*open-.74*kick;pos.z=-1.32*open;
      shieldAt.set(1.05*open-.54*kick,0,0);
      net=beat(.14,.295,.66,.814);
      p.center.lerp(shieldAt.clone().sub(pos),net);
      p.tilt+=1.17*net;p.bank-=.2*net;p.spin=TAU*r(.12,.84);p.power=net;
      yaw+=.54*open;roll=-.38*open+2.53*kick;
      elbow-=1.34*open;spread+=.31*open;jet+=.42*open;
      blink+=kick;headY=.28*open;
      for(let j=0;j<5;j++)focus+=beat(.22+j*.09,.24+j*.09,.25+j*.09,.3+j*.09);
      break;
    }
    case 'dunk': {
      const court=beat(.05,.28,.73,.94);
      const basket=V(3.14,.08,-.35);
      p.center.lerp(basket.clone().sub(pos),court);
      p.tilt+=.18*court; p.bank*=1-court; p.power=court;
      const shoot=r(.457,.565);
      target.set(pos.x+1.86,.17+pos.y+1.39*r(.22,.428),pos.z+1);
      target.lerp(V(3.14,-2.38,-.35),shoot);
      target.y+=.98*sin(shoot*pi);
      target.lerp(pos.clone().add(V(1.36,0,1)),r(.59,.767));
      starSize=beat(.115,.235,.784,.904);
      roll=-TAU*r(.34,.563)+.39*beat(.21,.31,.33,.39);
      yaw+=.47*open; jet+=.76*beat(.24,.34,.383,.442)-.54*beat(.46,.5,.61,.714);
      spread+=1.56*beat(.22,.42,.52,.69);headX=-.38*open+.81*beat(.484,.55,.66,.77);
      impact=beat(.51,.545,.55,.66);pointOfImpact.copy(basket);joy=lateSmile(t);
      break;
    }
    case 'sleep': {
      const curl=beat(.109,.35,.69,.91);
      p.center.y+=.59*curl; p.expand=.38*curl;
      p.tilt+=1.31*curl;p.spin=TAU*r(.15,.87);p.power=.68*curl;
      fieldSize=2.63*curl; net=.98*curl;
      spread-=.99*curl;spread+=1.44*beat(.76,.84,.86,.946);
      elbow-=.84*curl; headX=.25*curl;
      roll=1.34*curl+.15*float; pitch=-.21*curl;
      blink+=beat(.156,.25,.717,.79);jet-=.78*curl;
      pos.y=.43*float;joy=beat(.808,.846,.88,.942);
      break;
    }
  }
  // Body rotates about the pressure hull. Detached rails keep their own axes.
  craft.position.copy(pos); craft.rotation.set(0,0,0);
  root.position.set(0,-.36,0);
  const rot=q(pitch,yaw,roll);
  if(orbitTilt)rot.multiply(q(0,orbitTilt,0));
  root.quaternion.copy(rot);
  root.position.applyQuaternion(rot);
  if(['wing','moon','sail'].includes(id)){
    craft.quaternion.copy(rot).multiply(q(0,-.45*(1-open),0));
    root.quaternion.copy(q(0,.45*(1-open),0));root.position.set(0,-.36,0);

  }
  if(id==='gate')p.center.z=-pos.z;
  poseRails(p);
  if(sample){
    return rails.map(({frame},j)=>{
      const side=j<2?1:-1, upper=j===0||j===3?1:-1;
      return frame.localToWorld(V(side*upper*chord,-.67,0));
    });
  }
  const ribbon=id==='wing'||id==='sail';
  for(const {strip} of trails)strip.visible=ribbon&&p.wings>.93;
  if(ribbon&&p.wings>.93){
    if(!tipCache.has(id)){
      tipCache.set(id,Array.from({length:241},(_,k)=>fly(id,k/240,true)));
      return fly(id,t);
    }
    const tips=tipCache.get(id);
    trails.forEach(({strip,xyz},j)=>{
      strip.material.opacity=(p.wings-.93)*8;
      for(let k=0;k<=20;k++){
        const u=Math.max(0,t*240-k*.82), a=Math.floor(u);
        const v=tips[a][j].clone().lerp(tips[Math.min(240,a+1)][j],u-a);
        const w=.09*(1-k/20);
        xyz.setXYZ(k*2,v.x,v.y-w,v.z);xyz.setXYZ(k*2+1,v.x,v.y+w,v.z);
      }
      xyz.needsUpdate=true;
    });
  }
  torso.rotation.set(0,0,0);
  head.rotation.set(headX,headY,0);
  for(const {s,arm,hand} of arms){
    arm.rotation.order='ZXY';
    arm.rotation.set(elbow,0,s*spread);
    hand.rotation.y=-s*.51*open;
  }
  for(const [j,{eye,lid,arch}] of eyes.entries()){
    const x=(j?1:-1)*.491+.12*headY;
    eye.position.copy(point(x,.018));
    eye.scale.y=Math.max(.09,1-blink-.43*focus);
    arch.visible=joy>.76;lid.visible=blink>.88;eye.visible=!arch.visible&&!lid.visible;
  }
  laugh.visible=joy>.76;pout.visible=focus>.65;smile.visible=!laugh.visible&&!pout.visible;
  plume.scale.y=jet; engine.material.opacity=.33*p.power;
  floorShadow.position.set(pos.x,-3.07,0);floorShadow.material.opacity=.3*(1-open);
  rimLight.position.copy(pos).add(V(-2,0,2));rimLight.intensity=4*p.power;
  sizeOf(launch,moonSize);moon.rotation.y=t*3;
  sizeOf(star,starSize);star.position.copy(target);star.rotation.set(t*7,t*11,t*4);
  sizeOf(field,fieldSize);
  rings.forEach((o,j)=>o.rotation.set(.19*sin(t*12+j),j*.38*cos(t*9+j),t*6));
  sizeOf(shield,net);shield.position.copy(shieldAt);shield.rotation.set(t*2,t*3,0);
  for(const [j,b] of beams.entries()){
    b.carrier.visible=magnet>.03;
    if(b.carrier.visible)b.aim(rails[j].frame.getWorldPosition(V()),target);
  }
  for(const [j,o] of rocks.entries()){
    const hit=.24+.09*j,delta=t-hit;
    const s=j%2?-1:1;
    sizeOf(o,id==='guard'?beat(hit-.125,hit-.08,hit+.045,hit+.095):0);
    o.position.set(3.42+abs(delta)*41,s*(.64+delta*(delta<0?-5:29)),.34);
    o.rotation.set(0,delta*6,delta>0?s*2.56:s*-.13);
    if(id==='guard'&&abs(delta)<.049){
      impact=1-abs(delta)/.049;pointOfImpact.set(3.3,s*.64,.5);
    }
  }
  flare.position.copy(pointOfImpact);flare.material.opacity=impact*.96;
  sparks.forEach((o,j)=>{
    const a=j*2.4, d=(1-impact)*(1+j%6*.38)+.35;
    o.position.copy(pointOfImpact).add(V(cos(a)*d,sin(a)*d,sin(j)*.6));
    sizeOf(o,.095*impact);o.scale.x*=2.5;o.rotation.z=a;
  });
  trace.forEach((o,j)=>{
    const f=(j+1)/trace.length;
    o.position.copy(pathAt(id,Math.max(0,t-.103*f)));
    sizeOf(o,tail*.136*(1-f));
  });
  renderer.render(scene,lens);
}
function lateSmile(t){return ease((t-.68)/.06)*(1-ease((t-.82)/.07))}
