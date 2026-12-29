// Absolute poses, in the original 240px orthographic camera. Only this trial
// can unlatch a glove or lift a pod out of its socket.
const pivot=group(scene,0,2.56,0);
pivot.add(root);
const glove=arms[0].hand;
const pods=satellites.children.map(s=>s.children[0]);
const solar=mat(0x163a9f,.25,.35,{emissive:0x0b2366});
const grid=solid(0x81cfff);
const panels=[-1,1].map(()=>{
  const panel=group(root);
  function bar(m,x,y,z,w,h,d){mesh(panel,new T.BoxGeometry(w,h,d),m,x,y,z)}
  bar(gold,.4,0,0,.82,1.94,.098);
  bar(solar,.4,0,.055,.73,1.83,.03);
  for(let n=-2;n<=2;n++)bar(grid,.4,n*.31,.08,.72,.028,.012);
  bar(grid,.4,0,.08,.03,1.82,.012);
  return panel;
});
function corner(id,i,c){
  const rise=(a,b)=>.5-.5*cos(pi*Math.min(1,Math.max(0,(i-a)/(b-a))));
  const pulse=(a,b,d,e)=>rise(a,b)*(1-rise(d,e));
  const live=pulse(0,12,194,207),body=pulse(6,35,172,203),lag=pulse(11,39,168,198);
  const hover=pulse(41,63,64,86), surprise=pulse(91,112,125,151),recover=pulse(123,142,144,166);
  const nod=pulse(3,24,179,205);
  let roll=0,pitch=0,yaw=.45,hy=0,hx=0,hz=0,look=0,v=0;
  let drop=0,flame=.88,spin=0,level=-.23,tilt=.245,bank=.24;
  let spread=.412,reach=-.27,raise=0,detach=0,fold=0,smileMore=0,startle=0;
  let closed=pulse(68,70,71,74),peek=0;
  const daily=dailyProps[id];
  const ctx={i,rise,pulse,body,lag,hover,surprise,recover,nod,live};
  let right=0,leftPitch=0,rightPitch=0;
  if(daily){
    const p=daily.pose(ctx);
    yaw-=.45*nod;bank-=.24*live;tilt-=.18*live;level-=.97*live;
    roll=p.roll||0;hy=p.turn||0;hx=p.bow||0;hz=p.cock||0;
    look=p.look||0;v=p.up||0;drop=p.drop||0;
    flame-=1.15*drop;spin=p.spin||0;
    spread+=body*(p.open??-.08);reach-=body*(p.lift??.78);
    raise=(p.left||0)*body;right=(p.right||0)*body;
    leftPitch=(p.leftPitch||0)*body;rightPitch=(p.rightPitch||0)*body;
    startle=p.oh||0;smileMore=p.joy||0;closed=Math.max(closed,p.shut||0);
  }
  switch(id){
    case 'hat':{
      const slip=pulse(91,108,125,140),push=pulse(125,138,139,150);
      tilt-=.207*pulse(1,10,194,205);bank-=.24*pulse(1,10,194,205);
      level+=2.58*pulse(9,34,169,195)-.98*slip+.27*push+.045*hover;
      bank+=.093*lag+.195*slip-.14*push;
      spin=.55*body+.36*hover-.4*slip;drop=.145*body+.12*slip;
      yaw-=.51*body; hx=-.16*nod+.44*slip;hz=.27*slip-.21*push;
      look=-.14*slip;v=.12*live-.23*slip;
      spread+=.29*body+.12*push;startle=slip;smileMore=recover;
      flame-=.19*body-.21*push;break;
    }
    case 'glove':{
      const chase=pulse(94,114,127,149);
      yaw-=.56*body;hy=-.54*nod-.36*chase;hx=.21*body-.31*chase;
      raise=body;detach=pulse(91,115,127,153);
      look=-.14*live;v=-.08*body+.21*chase;
      bank-=.19*body;level-=.58*body;tilt-=.18*body;
      roll=.14*body-.22*chase;drop=.09*hover;
      startle=chase;smileMore=pulse(150,155,158,166);
      break;
    }
    case 'nap':{
      const rock=pulse(93,120,131,161);
      roll=-1.39*body-.09*hover-.68*rock+.16*pulse(144,156,157,166);
      closed=pulse(13,32,169,181);peek=pulse(114,120,130,138);
      yaw-=.64*body;hx=.17*nod;hz=.11*body;
      reach-=.89*body;spread-=.77*body;
      tilt-=.13*lag;bank-=.22*lag;drop=.16*body+.09*hover;
      flame-=.54*lag+.08*hover-.2*peek;spin=.4*hover+.61*rock;
      break;
    }
    case 'toss':{
      const follow=pulse(94,108,115,132),late=pulse(110,129,131,157);
      yaw-=.45*body;hy=.55*follow-.63*late+.26*hover;
      hx=.32*nod-.51*follow-.28*late;
      look=.15*follow-.15*late+.09*hover;v=-.12*nod+.21*(follow+late);
      spin=.345*lag;tilt-=.14*body;bank-=.24*body;
      spread+=.39*body;reach-=.36*body;drop=.07*hover+.13*recover;
      startle=late;smileMore=pulse(151,156,160,166);break;
    }
    case 'solar':{
      fold=pulse(22,39,168,184);
      const loss=pulse(92,106,120,135);
      const wobble=pulse(101,118,123,144)-.48*pulse(129,143,144,157);
      yaw-=.45*nod;hy=-.68*loss+.25*recover;
      spread+=1.18*pulse(6,23,184,203);
      level-=.99*pulse(1,12,195,206);tilt-=.2*live;bank-=.24*live;
      roll=-.065*hover+.42*wobble;hx=-.14*body+.37*loss;
      closed=pulse(24,38,90,101)+pulse(148,164,179,192);
      startle=loss;smileMore=0;flame-=.28*body-.23*recover;
      break;
    }
    case 'flip':{
      const brake=pulse(121,135,136,150)-.39*pulse(144,153,154,164);
      roll=pi*body+.12*hover+TAU*rise(95,136)+.61*brake;
      yaw-=.5*body;hy=.38*surprise-.42*recover;
      hx=-.13*nod;hz=.13*hover;spread+=.33*body-.45*surprise;
      reach-=.38*body;bank-=.21*lag;tilt-=.14*lag;
      spin=-.83*surprise;flame-=.34*body-.25*brake;
      startle=brake;closed+=pulse(100,111,116,127);
      break;
    }
  }
  pivot.rotation.z=roll>=TAU-1e-9?roll-TAU:roll;
  pivot.position.y=2.56-drop;
  root.position.y=-.393;
  torso.rotation.order='YXZ';torso.rotation.set(pitch,yaw,0);
  head.rotation.set(hx,hy,hz);
  track.position.y=level;track.rotation.set(tilt,0,bank);
  satellites.rotation.y=spin;
  plume.scale.y=flame;floorShadow.material.opacity=.25+.37*drop-.12*body;
  for(const [j,{arm,hand,s}] of arms.entries()){
    arm.rotation.order='ZXY';
    if(daily)arm.rotation.set(reach+(j?rightPitch:leftPitch),0,s*(spread+(j?right:raise)));
    else arm.rotation.set(reach-(j?0:.53*raise),0,s*(spread+(j?0:.87*raise)));
    hand.rotation.set(0,0,0);
    hand.scale.setScalar(1+.19*detach*(j===0));
    hand.position.set(0,-.828,0);

    if(!j&&detach){
      const destination=arm.worldToLocal(pivot.localToWorld(V(-2.31,1.43+.42*sin((i-112)*.37),.92)));
      hand.position.lerp(destination,detach);
      // Rotate the palm toward the reader while its socket is free.
      const facing=arm.getWorldQuaternion(new T.Quaternion()).invert()
        .multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),pi+.64*sin((i-112)*.58)));
      // Keep a single interpolation arc even as the hand waves past 180°.
      if(facing.z<0)facing.set(-facing.x,-facing.y,-facing.z,-facing.w);
      const angle=Math.acos(facing.w), weight=sin(angle*detach)/sin(angle);
      hand.quaternion.set(facing.x*weight,facing.y*weight,facing.z*weight,cos(angle*detach));
    }
    const panel=panels[j];
    const u=fold*(j?1:1-.92*pulse(92,106,120,135));
    panel.visible=u>.001;
    panel.scale.set(s*Math.max(.001,u),Math.max(.001,u),1);
    if(panel.visible){
      panel.position.copy(root.worldToLocal(hand.localToWorld(V(0,-.28,.024))));
      panel.rotation.z=s*.09*(1-u);
    }
  }
  for(const [j,pod] of pods.entries()){
    pod.position.set(0,.093,2.29);
    if(id==='toss'&&(j===0||j===3)){
      const start=j===0?90:105,t=Math.max(0,Math.min(1,(i-start)/49));
      const high=4*t*(1-t);
      if(high>0){
        const home=track.worldToLocal(pod.getWorldPosition(V()));
        home.y+=high*(j===0?2.83:2.29);
        home.x+=(j===0?1:-1)*.61*high;
        home.z+=.61*high;
        pod.position.copy(pod.parent.worldToLocal(track.localToWorld(home)));
      }
    }
  }
  for(const [j,{eye,arch,lid}] of eyes.entries()){
    const x=(j?1:-1)*.491+look;
    eye.position.copy(point(x,.018+v));eye.rotation.y=x*.69;
    const shut=closed-(j ? .77*peek : 0);
    eye.scale.y=Math.max(.09,1-.91*shut);
    lid.visible=shut>.94;arch.visible=smileMore>.7;
    eye.visible=!lid.visible&&!arch.visible;
  }
  laugh.visible=smileMore>.7;pout.visible=startle>.56;
  smile.visible=!laugh.visible&&!pout.visible;
  showDaily(id,ctx);
  // Match both ends of each sleeping loop to the same point in the Z trail.
  const sleep=id==='nap' ? pulse(22,39,168,187) : 0;
  const phase=i<40 || i>=168 ? 0 : i<88 ? (i-40)/47 : (i-88)/79;
  finishFrame(c,phase%1,0,0,0,0,sleep,hover);
}
