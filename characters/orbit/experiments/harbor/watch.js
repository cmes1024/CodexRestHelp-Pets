// E–Q have a forward-only final act. Each channel returns to idle independently.
const sun = group(scene);
sun.visible=false;
const sunlight = solid(0xffcf56);
disk(sun,sunlight,0,0,0,.34,.012);
glow(sun,0,0,0,1.48,0xffab33);
const buoy = satellites.children[0].children[0];
function watch(id,i,c) {
  const r=(a,b)=>.5-.5*cos(pi*Math.min(1,Math.max(0,(i-a)/(b-a))));
  const pulse=(a,b,d,e)=>r(a,b)*(1-r(d,e));
  const enter=pulse(4,27,166,191), lag=pulse(9,31,170,191);
  const live=pulse(1,12,178,191), show=pulse(8,27,165,185);
  const breathe=pulse(36,56,59,77), test=pulse(83,96,98,111);
  const error=pulse(113,124,131,144), fix=pulse(132,148,164,182);
  const late=pulse(143,158,166,185), blink=pulse(62,64,65,67);
  const route=pulse(1,14,16,23), look=pulse(24,34,44,55);
  const travel=r(132,162), flick=sin(i*.52)*(breathe+test+error+fix);
  let drop=.09+.045*breathe, yaw=-.48, pitch=.27, roll=0, lean=0, bank=0;
  let rimX=.39, rimZ=.02, spin=.08*breathe, gaze=0, up=-.085, squint=0;
  let thrust=0, jet=0, spread=.19, reach=-.56, wrist=0, offset=0, bright=0;
  let bodyYaw=.29, wave=0;
  switch(id){
    case 'explore': {
      const search=pulse(26,32,38,49);
      yaw=.29*route-1.44*look+.57*pulse(39,47,47,54);
      gaze=.15*route-.15*search+.14*pulse(39,44,45,52);
      pitch=.09*route+.25*look;
      lean=.18*route-.11*pulse(24,28,29,34);
      rimZ=.24-.23*route-.3*look; rimX=.245+.15*look;
      spin=look*(-3.33+3.14*r(35,50)); bright=look;
      jet=-.28*route+.32*pulse(24,28,29,34);
      thrust=.08*route; drop=.045*look;
      break;
    }
    case 'level':
      yaw=-1.09+.99*breathe+.66*test+1.2*pulse(120,137,145,158);
      gaze=-.13+.25*breathe+.27*pulse(116,133,144,151);
      rimX=.13; rimZ=.1-.1*test-.32*error-.1*fix+.035*pulse(145,149,149,154);
      jet=.16*error-.18*pulse(140,148,148,155);
      thrust=-.14*test+.12*pulse(142,148,148,155);
      roll=.08-.2*error; spread=.68; break;
    case 'detour':
      rimX=.31; spin=-1.39+.12*test+.95*r(114,126)+.92*r(140,157);
      bright=1; yaw=-.93+.62*test+.41*r(113,132)+.52*travel;
      gaze=.13*(test+travel)-.07; pitch=.33-.15*fix; break;
    case 'convoy':
      lean=.13*test+.19*pulse(113,120,135,145);
      yaw=.06-1.35*pulse(119,129,138,157);
      gaze=-.15*pulse(116,125,134,146)+.12*late;
      offset=-.41*fix; rimZ=.13-.26*fix; bank=.08*error;
      jet=-.14*error+.16*fix; spread=.28+.41*fix; break;
    case 'beacon':
      yaw=-1.04+.54*test+.89*pulse(114,126,127,142)+.37*fix;
      gaze=.1*test+.13*error-.06*fix; pitch=.32;
      rimX=.5; drop=.10; spread=.49; break;
    case 'dock':
      drop=.07+.085*test+.15*error+.10*fix; thrust=-.15*pulse(123,132,142,156);
      rimX=.34+.11*fix; rimZ=.05-.16*fix;
      yaw=-.18+.34*error-.32*fix; pitch=.36; roll=-.16*error;
      gaze=.13*error-.09*fix; break;
    case 'letter':
    case 'tide': {
      const sand=id==='tide';
      bodyYaw=.03; yaw=-.06; pitch=.31+.065*error;
      reach=-.88; spread=sand ? -.68 : -.42; rimX=.54;
      wrist=sand ? -.52*test-.32*error+pi*r(137,150)*pulse(112,120,184,190) : .2*test-.22*error+.07*fix;
      wave=sand ? .39*sin(wrist) : .24*test-.24*error+.12*fix;
      roll=.37*wave+.12*error; rimZ=-.42*wave+(sand ? .09 : .34*fix);
      gaze=.09*test-.09*error; up=-.095+.08*fix; break;
    }
    case 'eclipse':
      spin=-.03-.22*test-.37*error-.3*fix-.53*r(149,161);
      yaw=-.19-.62*late; roll=.32*fix+.1*late;
      pitch=.33; drop=.13-.12*test+.12*error;
      rimX=.24-.09*test+.08*error; squint=pulse(126,136,154,166);
      gaze=-.12*late; break;
    case 'shoal':
      yaw=-.91+.24*test+.24*error-.17*pulse(125,134,137,145)+.85*travel;
      rimX=.54; rimZ=.08+.08*error-.31*fix; roll=.22*error-.12*fix;
      gaze=.12*test-.12*pulse(125,132,133,142)+.13*late; break;
    case 'cloudglint':
      rimX=.56+.06*breathe-.14*error; rimZ=-.16+.17*fix;
      pitch=.21-.32*test-.46*error+.05*fix; yaw=-.78+.22*test;
      up=-.07+.21*test+.21*error; gaze=-.12+.24*travel; break;
    case 'hide':
      drop=.24-.05*breathe-.14*fix; offset=-.39*fix;
      yaw=-.63-.49*pulse(128,137,143,153)+.42*late; pitch=.13;
      reach=-.76; spread=-.32+1.66*late; roll=.22*fix;
      rimZ=.32*test-.34*error; spin=1.11*error-.44*late; bright=error;
      gaze=-.15*pulse(126,135,141,151); break;
    case 'float':
      bank=.17+.12*breathe-.49*test-.53*error+.32*pulse(127,136,137,147)-.17*fix;
      rimZ=-bank*.94; rimX=.26; pitch=.02; yaw=-.35+.22*test;
      roll=-.45*bank; spread=.48+.36*test+.82*fix; reach=-.38;
      wrist=.9*fix; jet=-bank; drop=.17-.1*fix; break;
    case 'meteor':
      pitch=-.19; yaw=-.37+.26*test-.29*error+.28*late; up=.139;
      gaze=-.11+.23*test+.24*error+.24*late;
      spread=-.38; reach=-.91; rimX=.31; break;
  }
  const flight=id==='explore';
  const body=flight ? route+look : enter, ringEase=flight ? 1 : lag;
  const face=flight ? 1 : pulse(3,19,172,191);
  const eyeEase=flight ? route+look : live;
  lights.visible=false;
  capLight.material.emissiveIntensity=bright*body;
  root.position.set(offset*body,2.167-drop*body,0);
  floorShadow.position.x=root.position.x;
  floorShadow.material.opacity=.25+.42*drop*body;
  plume.scale.y=.88+(thrust-1.5*drop)*body;
  plume.rotation.z=jet*body;
  torso.rotation.order='YXZ';
  torso.rotation.set(flight ? lean : lean*body,.45+(bodyYaw-.45)*body,bank*body);
  head.rotation.set(pitch*face,yaw*face,roll*face);
  track.position.y=-.23;
  track.rotation.set(.245+(rimX-.245)*ringEase,0,.24+(rimZ-.24)*ringEase);
  satellites.rotation.y=spin*ringEase;
  for(const {s,arm,hand} of arms){
    const grip=id==='letter'||id==='tide';
    const u=grip ? pulse(s<0?3:7,s<0?19:24,173,190) : body;
    arm.rotation.order='ZXY';
    arm.rotation.set(-.27+(reach+.27+s*wave)*u,0,s*(.412+(spread-.412)*u));
    hand.rotation.set(0,-s*.35*u,(grip?wrist:s*wrist)*u);
  }
  for(const [j,{eye,lid,arch}] of eyes.entries()){
    const x=(j?1:-1)*.491+gaze*eyeEase;
    eye.position.copy(point(x,.018+up*eyeEase));
    eye.rotation.y=x*.69;
    const shut=Math.max(blink,j?squint:0);
    eye.scale.y=1-.91*shut;
    arch.visible=false; lid.visible=shut>.94; eye.visible=!lid.visible;
  }
  laugh.visible=pout.visible=false; smile.visible=true;
  sun.visible=id==='eclipse'&&show>0;
  if(sun.visible){
    buoy.getWorldPosition(sun.position);
    sun.position.z-=.25;
    sun.position.x+=.34*(1-test-error-fix)-.09*test+.05*error+.64*r(149,161);
    sun.position.y+=.15-.1*test-.34*error-.148*fix;
    sun.scale.setScalar(show);
  }
  finishFrame(c,0,0,0,0,0,0,0);
  if(!flight && show>0) projection(c,{id,i,r,pulse,show,breathe,test,error,fix,late,travel,flick,wrist});
}
