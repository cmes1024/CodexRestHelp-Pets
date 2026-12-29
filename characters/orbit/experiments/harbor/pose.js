// All transforms are absolute so the director can scrub in either direction.
const capLight = satellites.children[0].children[0].children[1];
capLight.material = blue.clone();
capLight.material.emissive.setHex(0x009fff);
const lights = group(root);
const ice = solid(0xbafaff), rim = solid(0x167fff);
const stars = [-1,0,1].map(() => {
  const star = group(lights);
  ball(star,rim,0,0,0,.102);
  ball(star,ice,0,0,.052,.075);
  glow(star,0,0,.08,.54,0x37bdff);
  return star;
});
const lines = Array.from({length:6}, () =>
  new T.Mesh(new T.CylinderGeometry(.042,.042,1,12),ice));
lights.add(...lines);
function connectStar(index,a,b,length) {
  const line = lines[index], delta = b.clone().sub(a).multiplyScalar(length);
  line.visible = length > .001;
  if (!line.visible) return;
  line.position.copy(a).addScaledVector(delta,.5);
  line.scale.y = delta.length();
  line.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());
}
function harbor(action,i,c) {
  const ramp = (a,b) => .5-.5*cos(pi*Math.max(0,Math.min(1,(i-a)/(b-a))));
  const beat = (a,b,d,e) => ramp(a,b)*(1-ramp(d,e));
  const rest = action==='drift', boat = action==='skiff', chase = !rest && !boat;
  const settle = ramp(4,26), follow = ramp(9,31);
  const breath = beat(32,56,56,79), test = beat(80,96,96,111);
  const slip = beat(116,130,134,146), correct = beat(140,147,147,153);
  const bank = rest ? .23*slip-.075*correct+.032*beat(146,151,151,158) : 0;
  const turn = chase ? beat(86,99,99,111) : 0;
  const wrong = chase ? beat(112,124,140,145) : 0;
  const back = chase ? beat(140,143,147,156) : 0;
  const tilt = boat ? beat(125,136,138,151) : 0;
  capLight.material.emissiveIntensity = chase ? 1.25*settle : 0;
  const drop = (rest ? .26:.115)*settle+.058*breath+(rest ? .06*slip:0);
  root.position.y = 2.167-drop;
  floorShadow.material.opacity = .25+.42*drop;
  plume.scale.y = .88-1.5*drop+.1*beat(35,42,42,52)+(rest ? .23*correct:0);
  torso.rotation.order='YXZ';
  torso.rotation.set(.06*settle,.45-.23*turn-.26*(chase?beat(147,151,151,159):0),.12*bank);
  track.position.y=-.23;
  track.rotation.set(.245+(boat ? .33:rest ? -.16:-.025)*follow+.043*breath,0,
    .24-(rest ? .24:.33)*follow+bank+(boat ? .14*test:.04*breath));
  // Right tangent, occultation, then left limb. Both blue caps keep their phase.
  const orbit = .76*ramp(112,119)+1.99*ramp(119,131)+.68*ramp(131,136)+1.08*ramp(136,143)
    +(TAU-4.51)*ramp(143,159);
  satellites.rotation.y = chase ? -.18*follow+.1*breath-1.57*test+(i===159?0:orbit) : .11*breath;
  head.rotation.set((rest ? .16:.33)*settle-.1*correct,
    (boat ? -.75:rest ? -.18:-.23)*ramp(3,19)-.69*turn+.14*breath*(boat?1:0)+
    (chase ? .45*beat(116,124,143,148)-.91*beat(143,147,148,157):0),
    .34*tilt+.38*bank-.09*turn);
  for(const {arm,hand,s} of arms) {
    arm.rotation.order='ZXY';
    arm.rotation.set(-.27-(boat && s<0 ? .72:.24)*settle,0,s*(.412-(boat && s<0 ? .91:.21)*settle));
    hand.rotation.y=0;
  }
  for(const [j,{eye,arch,lid}] of eyes.entries()) {
    const x = (j?1:-1)*.491+.139*(wrong-back-turn+.31*breath-(boat ? .65:0)*ramp(0,8));
    eye.position.copy(point(x,.018-.078*ramp(0,8)));
    eye.rotation.y=x*.69;
    const shut = rest ? ramp(12,24)*(1-(j ? .49*test:0)-beat(130,136,145,157)) :
      beat(62,64,64,67);
    eye.scale.y=1-.91*shut;
    arch.visible=false;
    lid.visible=shut>.94;
    eye.visible=!lid.visible;
  }
  laugh.visible=pout.visible=false;
  smile.visible=true;
  lights.visible=boat;
  if(boat) {
    const [a,b,d]=stars.map((star,j)=>{
      const u=ramp(4+j*5,19+j*5);
      star.scale.setScalar(u);
      return star.position.lerpVectors(V(.36,-.05,1.12),
        V(-1.04+(j-1)*(.69-.14*breath),-.32-(j===1 ? .27:0),2.73),u);
    });
    const hull=test+beat(112,118,153,159);
    const cap=V(b.x-.32,a.y+.78,a.z), keel=V(b.x,a.y-.79,a.z);
    connectStar(0,a,b,hull);
    connectStar(1,d,b,hull);
    connectStar(2,a,keel,beat(118,124,136,141));
    connectStar(3,keel,d,beat(124,130,136,141));
    connectStar(4,b,cap,beat(141,146,153,158));
    connectStar(5,cap,b.clone().add(V(.28,.12,0)),beat(145,149,153,158));
  }
  finishFrame(c,0,0,0,0,0,0,0);
}
