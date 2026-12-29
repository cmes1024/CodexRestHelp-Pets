// Shared with the corner rig's hull / orbital clearance check.
const pods=satellites.children.map(s=>s.children[0]),panels=[],dailyProps={};
globalThis.garden=(()=>{
  const stage=group(scene,0,2.56),bot=group(stage);
  bot.add(root);
  root.position.y=-.393;
  torso.rotation.order='YXZ';
  for(const {arm} of arms)arm.rotation.order='ZXY';
  const leaf=mat(0x55c939,.04),lime=mat(0xb5ed36),stem=mat(0x36944d),
    amber=mat(0xffae09,.15,.3,{emissive:0x5b2400}),pink=mat(0xff2868,.04),
    rose=mat(0xff80ae,.05),water=mat(0x009fff,.1,.12,{emissive:0x005aaa});
  const world=group(stage),planet=group(world,0,-1.66),plant=group(world,0,-1.15);
  ball(planet,mat(0x238aff),0,0,0,.67,.62,.67);
  ball(planet,leaf,0,.32,0,.62,.34,.62);
  for(let j=0;j<7;j++){
    const a=j*TAU/7;
    ball(planet,j%2?lime:leaf,.46*cos(a),.23+.13*sin(3*a),.46*sin(a),.18,.19,.2);
  }
  ball(plant,stem,0,.75,0,.066,.78,.066);
  const leaves=[-1,1].map(s=>ball(plant,s<0?leaf:lime,s*.32,.53+s*.12,0,.44,.19,.15));
  const bloom=group(plant,0,1.53),fan=group(bloom);
  for(let i=0;i<8;i++){
    const p=group(fan);
    p.rotation.z=i*pi/4;
    ball(p,i%2?rose:pink,0,.5,0,.255,.39,.17);
    ball(p,solid(0xffced9),0,.68,.144,.055,.08,.026);
  }
  ball(bloom,amber,0,0,.16,.41,.41,.26);
  const dots=[-1,1].map(s=>ball(bloom,onyx,s*.15,.03,.405,.043,.078,.035));
  const bee=group(stage);
  ball(bee,amber,0,0,0,.36,.259,.242);
  for(const x of [-.16,.063])ball(bee,trim,x,0,0,.083,x<0?.238:.265,.245);
  ball(bee,amber,.238,0,0,.206);
  ball(bee,onyx,.297,.021,.19,.055,.075,.04);
  const wings=[-1,1].map(s=>ball(bee,pearl,s*.093,.235,0,.105,.226,.073));
  const drops=Array.from({length:3},()=>{
    const d=group(stage);
    ball(d,water,0,0,0,.144,.2,.144);
    ball(d,pearl,-.047,.057,.13,.036);
    return d;
  });
  const seeds=Array.from({length:3},()=>{
    const seed=group(stage);
    ball(seed,amber,0,0,0,.16,.225,.145);
    ball(seed,pearl,-.055,.055,.132,.04);
    const chute=group(seed,0,.19);
    ball(chute,stem,0,.125,0,.024,.159,.024);
    for(let j=-2;j<=2;j++)ball(chute,pearl,.139*j,.39-.033*j*j,0,.086,.199,.075).rotation.z=-j*.61;
    return {seed,chute};
  });
  const dust=Array.from({length:9},()=>ball(stage,solid(0xffdb43),0,0,0,.06));
  function size(g,u){
    g.visible=u>.001;
    g.scale.setScalar(Math.max(.001,u));
  }
  function arc(o,a,b,t,h){
    o.position.lerpVectors(a,b,t);
    o.position.y+=4*h*t*(1-t);
  }
  return (i,c)=>{
    function ramp(a,b){
      const t=Math.max(0,Math.min(1,(i-a)/(b-a)));
      return t*t*(3-2*t);
    }
    const pulse=(a,b,d,e)=>ramp(a,b)-ramp(d,e);
    const live=pulse(0,21,470,495),phase=pulse(0,20,116,127)+pulse(128,139,235,247)
      +pulse(248,263,352,367)+pulse(368,380,470,495);
    const pour=pulse(36,46,66,79),peek=pulse(67,88,89,99),pop=pulse(89,96,104,125);
    const visit=pulse(148,173,205,231),shake=pulse(183,191,201,209),sneeze=pulse(200,205,207,220);
    const dance=pulse(248,270,352,367),turn=TAU*ramp(263,352);
    const dive=pulse(393,421,441,468),reach=pulse(11,20,31,39)+pour+peek+visit+dive;
    const flip=TAU*ramp(90,116),wave=pulse(458,466,475,490);
    const roll=.12*live+.36*peek-flip+.29*shake*sin(i*.95)-.45*sneeze
      -turn+.24*dance*sin(i*.35)-pi*dive+.15*wave*sin(i*.49);
    const x=live*(.99+.09*phase*sin(i*.15))-.49*peek-.13*pop
      +dance*(1.30*cos(turn)-.99)-.63*dive;
    const y=phase*.14*cos(i*.15)-.43*peek+.67*pop-.62*visit+.55*sneeze
      +1.49*sin(turn)*dance-.49*dive;
    bot.position.set(x,y,0);
    size(bot,1-.295*live-.225*dance-.06*pop-.085*dive);
    bot.rotation.z=roll;
    torso.rotation.set(0,.45-.82*live+.63*visit+.74*dance*ramp(270,296)-.74*dance*ramp(315,342),0);
    head.rotation.set(.26*pour+.33*peek-.41*visit+.37*sneeze-.24*dive,
      -.22*live+.44*visit,.15*live+.18*shake*sin(i*.9));
    track.position.y=-.23-.94*live;
    track.rotation.set(.245-.16*live,0,.24*(1-live));
    satellites.rotation.y=TAU*(ramp(0,127)+ramp(128,247)+ramp(248,367)+ramp(368,495));
    plume.scale.y=.88+.42*pop+.25*phase*sin(i*.35);
    floorShadow.material.opacity=.25-.17*live;
    floorShadow.position.x=x;
    for(const [j,{arm,hand}] of arms.entries()){
      const s=j?1:-1;
      const lift=j?wave*(.87+.13*sin(i*.8))+.88*visit:.86*reach;
      arm.rotation.set(-.27-.63*live,0,s*(.412+.31*live+1.08*lift+.9*pop+.64*dance+.56*shake*sin(i*.95)));
      // Release the magnetic cuffs and fan the bee away from either side.
      const fanOut=pulse(176+j*3,187+j*3,205,217);
      hand.position.set(0,-.828,0);
      if(fanOut){
        const target=bot.localToWorld(V(s*(1.97+.22*cos(i*.69)),1.57+.46*sin(i*.72+j*pi),.55));
        hand.position.lerp(arm.worldToLocal(target),fanOut);
      }
      hand.rotation.z=s*fanOut*(.7+.36*sin(i*.7));
    }
    const blink=pulse(29,31,32,34)+pulse(89,91,94,97)+sneeze+pulse(432,434,435,437);
    const joy=pulse(112,119,122,127)+pulse(290,302,319,333)+wave;
    for(const [j,{eye,arch,lid}] of eyes.entries()){
      const u=(j?1:-1)*.491-.09*live+.12*visit;
      eye.position.copy(point(u,.018+.18*visit-.12*pour));eye.rotation.y=u*.69;
      eye.scale.y=1-.91*blink;
      lid.visible=blink>.9;arch.visible=joy>.72;eye.visible=!lid.visible&&!arch.visible;
    }
    laugh.visible=joy>.72;pout.visible=pop+visit+dive>.55;smile.visible=!pout.visible&&!laugh.visible;
    // The roots and the robot orbit opposite sides of the same centre.
    world.position.set(-1.57+.11*phase*sin(i*.15)+dance*(1.57-1.30*cos(turn)),
      -.95*sin(turn)*dance+.49*dance,1.83);
    size(world,pulse(10,27,402,432)*(1-.34*dance));
    world.rotation.z=.08*phase*sin(i*.16)-.31*dance*sin(turn);
    planet.rotation.y=.33*sin(i*.13)*phase;
    const growth=ramp(57,91)+.47*pulse(87,95,96,111);
    size(plant,growth);
    plant.scale.x=plant.scale.z=Math.max(.001,ramp(57,84));
    plant.rotation.z=-.17*peek+.16*pop*sin(i*.52)+.08*visit;
    leaves.forEach((o,j)=>o.rotation.z=(j?1:-1)*(.49+1.01*(1-ramp(65,86))+.19*phase*sin(i*.28)));
    size(bloom,pulse(76,96,382,403));
    fan.rotation.z=.21*phase*sin(i*.14)+TAU*ramp(368,402);
    dots.forEach(o=>o.scale.y=.078-.067*sneeze);
    const palm=stage.worldToLocal(arms[0].hand.localToWorld(V(0,-.43,.18)));
    const soil=stage.worldToLocal(plant.localToWorld(V()));
    const flower=stage.worldToLocal(bloom.localToWorld(V(0,.28,.51)));
    // Contact along the vertical above the dome centre, even when looking up.
    const crown=stage.worldToLocal(head.localToWorld(V(0,.148,-.096)));
    crown.y+=1.31*bot.scale.y+.236;
    drops.forEach((o,j)=>{
      const t=ramp(40+8*j,55+8*j);
      size(o,Math.min(1,6*t,7*(1-t)));
      arc(o,palm,soil,t,.52);
      o.rotation.z=-.68+1.28*t;
    });
    size(bee,pulse(131,144,227,243));
    wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.52+.48*sin(i*2.6)));
    if(i<157)arc(bee,V(-2.34,1.97,2.6),flower,ramp(131,151),.39);
    else if(i<205)arc(bee,flower,crown,ramp(157,178),.87);
    else arc(bee,crown,V(-2.31,1.77,2.4),ramp(205,241),.71);
    bee.rotation.y=pi*ramp(201,213);
    bee.rotation.z=.18*sin(i*.5);
    dust.forEach((o,j)=>{
      const t=i<200?ramp(149,165):ramp(205,222);
      o.visible=t>0&&t<1;
      o.position.copy(i<200?flower:crown).add(V(cos(j*2.4)*t,sin(j*2.4)*t-.45*t*t,.52));
      o.scale.setScalar(.077*(1-t));
    });
    seeds.forEach(({seed,chute},j)=>{
      if(i<128){
        size(seed,j?0:pulse(5,14,37,42));
        size(chute,0);
        if(i<27)arc(seed,V(-2.26,1.94,2.4),palm,ramp(5,23),.37);
        else arc(seed,palm,soil,ramp(27,40),.66);
      }else{
        size(seed,pulse(378+j*4,389+j*4,j?410+j*7:455,j?426+j*7:466));
        size(chute,pulse(381,394,420,432));
        const target=j?V(j===1?-2.35:-.61,2.15,2.7):V(2.12,1.41,2.5);
        arc(seed,V(-1.57,.38,2.5),target,ramp(379+j*4,411+j*5),j?.1:1.02);
        if(!j)seed.position.lerp(palm,ramp(410,433));
        seed.rotation.z=.28*sin(i*.29);
      }
    });
    finishFrame(c,0,0,0,0,0,0,0);
  };
})();
