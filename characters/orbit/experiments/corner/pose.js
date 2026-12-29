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
function corner(id,frame,c){
  const cycle=frame>=40&&frame<136,second=frame>=88&&frame<136;
  const i=frame>=88?frame-48:frame;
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
  // The two halves have different objectives. Rotate the entire flying rig
  // about its centre, so the held objects keep their wrist anchors.
  let drift=0,heading=0,climb=0;
  if(cycle){
    const a=pulse(40,51,54,65),b=pulse(55,68,72,87),sweep=pulse(41,58,64,85);
    const late=pulse(46,61,69,86), beat=pulse(41,48,49,57)+pulse(57,64,65,73)+pulse(73,78,79,86);
    const turn=second?-1:1;
    const wave=a-b;
    Object.assign(ctx,{a,b,sweep,late,beat,wave,second});
    switch(id){
      case 'bloom':
        if(!second){
          // Present the pot, turn sideways to inspect the other side of the petals.
          heading=-.83*sweep;raise+=.74*a+.32*b;leftPitch-=.49*late;
          hy+=.39*sweep;hx-=.36*a;hz=-.32*b;right+=1.25*late;
          drift=.3*sweep;roll=-.22*a+.17*b;climb=.22*a-.29*b;
        }else{
          // Lean in, inhale, sneeze and catch the pot.
          const sniff=pulse(41,54,59,64),sneeze=pulse(59,64,66,76);
          heading=-.23*sniff;roll=.17*sniff-.42*sneeze+.13*b;
          drift=.035*sniff+.18*sneeze;raise+=.36*sniff+.48*sneeze;
          leftPitch-=.44*sniff;right+=1.59*sneeze;
          hx+=.32*sniff-.46*sneeze;closed+=sniff;startle=sneeze;smileMore=pulse(70,75,79,86);
          climb=-.24*sniff-.08*sneeze;
        }
        break;
      case 'butterfly':
        heading=second?.45*sweep:-.55*a;raise+=.43*a-.41*b;right+=second?1.61*late:.74*b;
        hy+=second?1.45*late:.48*b;hx-=.42*sweep;roll+=.24*wave*turn;
        drift=-.05*wave;climb=-.27*a+.16*b;break;
      case 'lotus':
        // Duck under one edge of the umbrella and reach out beyond the other.
        roll+=.095*wave;heading=turn*.53*sweep;drift=.04*turn*wave;
        right+=second?1.52*late:.84*a;hy+=second?1.05*late:-.51*a;
        hx+=.42*b;closed+=a;climb=-.22*b;break;
      case 'biscuit':
        heading=.43*turn*sweep;roll=turn*(.22*a-.18*b);
        hx+=.33*a-.51*b;hz=.28*wave;climb=-.29*a+.18*b;
        leftPitch-=.32*b;rightPitch-=.32*b;smileMore=b;break;
      case 'tea':
        heading=turn*.65*sweep;roll=turn*(.16*a-.29*b);hx+=.21*a-.52*b;
        leftPitch-=.47*b;rightPitch-=.47*b;closed+=b;climb=-.26*a+.17*b;break;
      case 'pancake':
        heading=second?.21*sweep:-.42*late;hy+=.37*a;hx+=.22*a-.51*b;roll+=.17*wave;
        leftPitch+=.17*a-.66*b;right+=1.07*b;drift=.23*sweep;climb=.12*b-.21*a;break;
      case 'fish':
        heading=second?.35*a:-.4*late;hx+=.31*a-.53*b;roll+=.18*a-.28*b;
        leftPitch-=second?.38*beat+.45*b:.37*a+.92*b;right+=.98*b;drift=.2*sweep;climb=-.21*a+.12*b;break;
      case 'uke':
        heading=.55*turn*late;roll+=.2*wave;hx+=.31*beat;hy-=.71*a;
        leftPitch+=.37*beat;climb=-.16*beat;closed+=b;break;
      case 'comic':
        heading=.66*turn*sweep;roll=turn*(.22*a-.22*b);
        hy+=.38*turn*wave;hx+=.21*a-.49*b;climb=-.25*a+.17*b;
        leftPitch-=.28*late;rightPitch-=.28*late;startle=second?b:0;break;
      case 'soap':
        heading=second?.29*sweep:-.51*a;raise+=.62*b;right+=1.08*b;
        hx-=.37*late;roll=.24*a-.3*b;startle=a;drift=.24*b;climb=-.23*a+.16*b;break;
      case 'mill':
        heading=second?-.82*late:-.52*sweep;roll=.11*a-.32*b;right+=1.18*b;
        raise+=.39*b;hy+=.49*b;climb=-.3*a+.12*b;drift=.32*a+.13*b;break;
      case 'phones':
        heading=.81*turn*wave;roll+=.31*turn*wave;raise+=1.23*a;right+=1.23*b;
        hx+=.29*beat;climb=.11*sweep-.3*beat;drift=-.07*wave;break;
      case 'hat':
        heading=.74*sweep*turn;roll=.19*wave*turn;bank+=.12*wave;
        spread+=.91*b;hy-=.68*turn*late;hx+=.37*a;spin+=1.21*turn*late;climb=-.36*a-.08*b;break;
      case 'glove':
        heading=second?.48*sweep:-.63*a;raise+=second?.78*beat:1.16*b;hy+=.67*late;right+=1.06*a;
        roll+=.21*wave;climb=-.22*a+.16*b;hx-=.36*b;break;
      case 'nap':
        roll+=.14*wave*turn;heading=.2*turn*late;climb=-.15*a+.13*b;spin+=.37*wave;break;
      case 'toss':
        hy+=.58*turn*wave;roll=.18*wave;hx-=.49*sweep;
        spread+=.73*beat;climb=-.17*beat;break;
      case 'solar':
        heading=.82*turn*sweep;roll+=.24*wave;hy-=.44*wave;
        climb=-.24*a+.13*b;spin+=.91*sweep;break;
      case 'flip':
        heading=turn*1.31*sweep;roll+=turn*(.53*a-.42*b);spread+=.54*a;
        drift=.28*wave;climb=-.23*b+.19*a;break;
    }
    if(daily)spin+=.66*wave;
    if(id!=='nap')flame+=.36*climb;
  }
  pivot.rotation.y=heading;
  pivot.position.x=drift;
  floorShadow.position.x=drift;
  drop-=climb;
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
    const u=fold*(j?1:1-.92*pulse(92,106,120,135))*(cycle&&j===Number(second)?1-.42*ctx.a:1);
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
      const start=cycle?(j===0?41:57):(j===0?90:105);
      const t=Math.max(0,Math.min(1,(i-start)/(cycle?28:49)));
      const high=4*t*(1-t);
      if(high>0){
        const home=track.worldToLocal(pod.getWorldPosition(V()));
        home.y+=high*(cycle?(second?1.75:1.29):j===0?2.83:2.29);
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
