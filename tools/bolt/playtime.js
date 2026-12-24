// Offline only. Sports start from the planted idle pose, meals from seated frame 30.
globalThis.createPlaytime = ({ ease, pulse }) => {
  const props = group(root);
  const white = mat(0xfff5da, 0.04, 0.6), mint = mat(0x09aba3);
  const coral = mat(0xff573b), sunny = mat(0xffb527), dark = mat(0x162438);
  const football = group(props);
  ball(football, white, 0, 0, 0, 0.41);
  // The twelve vertices of an icosahedron locate the pentagons.
  const phi = (1 + sqrt(5)) / 2;
  for (const i of [-1, 1]) for (const j of [-1, 1])
    for (const v of [V(0,i,j*phi), V(i,j*phi,0), V(j*phi,0,i)]) {
      v.normalize();
      const patch = mesh(football, new T.CircleGeometry(0.144, 5), dark);
      patch.position.copy(v).multiplyScalar(0.413);
      patch.quaternion.setFromUnitVectors(V(0,0,1), v);
    }
  const toy = group(props);
  ball(toy, coral, 0,0,0,0.29);
  ring(toy, sunny, 0,0,0,0.284,0.034);
  ring(toy, white, 0,0,0,0.284,0.022).rotation.y = pi/2;
  const cup = group(torso), bowl = group(torso), spoon = group(torso);
  const cylinder = (p, m, top, bottom, height, y) =>
    mesh(p, new T.CylinderGeometry(top,bottom,height,40),m,0,y,0);
  cylinder(cup,mint,0.37,0.29,0.78,0);
  cylinder(cup,white,0.4,0.4,0.09,0.41);
  cylinder(cup,sunny,0.394,0.394,0.06,0.34);
  line(cup,coral,[V(0,0.42,0),V(0,0.76,0),V(0,0.84,0.08),V(0,0.94,0.29)],0.047);
  ball(cup,white,0,0,0.34,0.145,0.15,0.03);
  ball(bowl,coral,0,0,0,0.61,0.34,0.53);
  cylinder(bowl,gold,0.32,0.31,0.095,-0.31);
  cylinder(bowl,white,0.61,0.61,0.08,0.12);
  ball(bowl,white,0,0.17,0,0.55,0.21,0.48);
  for(let n=0;n<16;n++){
    const a=n*2.4, r=0.44*sqrt(n/16);
    ball(bowl,[sunny,mint,white,coral][n%4],r*cos(a),0.36-0.55*r*r,r*sin(a),0.075);
  }
  line(spoon,gold,[V(-0.65,-0.11,0),V(-0.28,-0.05,0),V(0,0,0)],0.044);
  ball(spoon,chrome,0,0,0,0.21,0.066,0.14);
  const bite = ball(spoon,white,0,0.07,0,0.154,0.102,0.128);
  function aim(arm, point, amount) {
    const dir = point.clone().sub(arm.position);
    const length = Math.min(1.52, dir.length()/0.77);
    arm.scale.y += (length - arm.scale.y)*amount;
    arm.quaternion.slerp(new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir.normalize()),amount);
  }
  function blink(amount) {
    for (const {eye} of eyes) {
      eye.scale.y = 1-0.84*amount;
      eye.position.y = -0.145*amount;
    }
  }
  const mouth = group(head);
  mouth.position.copy(visor(0,-0.33,0.085));
  mouth.rotation.x = 0.28;
  ball(mouth,solid(0xffaa83),0,0,0,0.178,0.14,0.032);
  ball(mouth,solid(0x260f1d),0,0,0.014,0.158,0.118,0.036);
  ball(mouth,coral,0,-0.063,0.044,0.098,0.039,0.013);
  function meal(kind,t){
    const drink = kind === "cup" || kind === "sip";
    const prep = kind === "cup" || kind === "serve";
    const u = prep ? ease(t) : 1, f = prep ? 0 : t;
    const lift = pulse(f,0.1,0.39,0.63,0.94);
    const swallow = drink ? pulse(f,0.4,0.48,0.51,0.6) : pulse(f,0.6,0.69,0.73,0.82);
    const handle = prep ? ease(t*2.5) : 1;
    const dish = drink ? cup : bowl;
    dish.visible = handle > 0;
    dish.scale.setScalar(handle);
    head.rotation.x += 0.16*u - 0.21*lift + 0.06*swallow;
    head.rotation.y -= 0.21*u;
    ant.rotation.z += 0.14*sin(TAU*f)*lift;
    blink(pulse(f,0.41,0.49,0.58,0.71));
    if(drink){
      cup.position.set(-0.16*u,0.39+0.16*u+0.17*lift+0.07*swallow,0.8+0.21*u+0.12*lift);
      cup.rotation.x = -0.29*lift;
      for(const {arm,side} of limbs)
        aim(arm,cup.position.clone().add(V(side*0.4,0,0)),handle);
    } else {
      bowl.position.set(0.26*u,0.36+0.04*u+0.09*lift,0.82+0.25*u);
      aim(limbs[1].arm,bowl.position.clone().add(V(0.44,-0.08,-0.12)),handle);
      spoon.visible = handle > 0;
      spoon.scale.setScalar(handle);
      const scoop = pulse(f,0,0.09,0.14,0.29);
      // Target the moving lips in torso space, accounting for the spoon bowl.
      const open = pulse(f,0.26,0.37,0.53,0.64);
      mouth.visible = open > 0.04;
      mouth.scale.y = open;
      head.rotation.x += 0.14*lift + 0.025*swallow;
      head.rotation.y -= 0.09*lift;
      const contact = pulse(f,0.16,0.4,0.51,0.75);
      const take = ease((f-0.45)/0.085);
      spoon.rotation.z = 0.19+0.12*contact;
      spoon.rotation.y = -0.32*contact;
      const target = mouth.position.clone().applyQuaternion(head.quaternion)
        .add(head.position)
        .add(V(-0.035,0,0.055))
        .sub(V(0,0.07,0).applyQuaternion(spoon.quaternion));
      spoon.position.set(-0.3+0.25*scoop,0.91-0.19*scoop,1.17)
        .lerp(target,contact);
      spoon.position.z += 0.19*sin(pi*contact);
      const portion = ease((f-0.095)/0.065)*(1-take);
      bite.position.set(0,0.07,-0.11*take);
      bite.scale.set(0.154*portion,0.102*portion,0.128*portion);
      if (f >= 0.4 && f <= 0.45) {
        const food = bite.getWorldPosition(V());
        const lips = head.localToWorld(visor(0, -0.33, 0.085));
        if (food.distanceTo(lips) > 0.12 || !bite.visible || bite.scale.x < 0.08)
          throw Error("饭未送到嘴边，距离 " + food.distanceTo(lips).toFixed(3));
      }
      aim(limbs[0].arm,V(-0.54,-0.1,0).applyQuaternion(spoon.quaternion).add(spoon.position),handle);
    }
  }
  function swim(u,t){
    const phase = TAU*t, beat = sin(phase);
    // Pivot about the hips, so neither the antenna nor the feet cross the frame.
    root.rotation.set(1.34*u,pi/6+0.48*u,0,"YXZ");
    const hip = V(0,1.403,0).applyQuaternion(root.quaternion);
    root.position.set(-0.95*u,1.403+u*(1.07+0.12*beat),0).sub(hip);
    root.scale.setScalar(1-0.1*u);
    head.rotation.x -= 0.84*u;
    head.rotation.y -= 0.27*u;
    torso.rotation.z += 0.13*u*beat;
    ant.rotation.x -= 0.51*u;
    floorShadow.material.opacity *= 1-0.65*u;
    floorShadow.scale.x += 0.7*u;
    for(const {arm,leg,ankle,side} of limbs){
      const stroke = phase + (side<0 ? pi : 0);
      const dir = V(side*(0.45+0.32*cos(stroke)),sin(stroke),-cos(stroke)).normalize();
      arm.quaternion.slerp(new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir),u);
      leg.rotation.x += u*(0.17+side*0.42*sin(2*phase));
      ankle.rotation.x += u*(0.48+side*0.24*sin(2*phase-0.5));
    }
  }
  function sport(kind,t){
    if(kind==="dive" || kind==="swim") return swim(kind==="dive"?ease(t):1,kind==="dive"?0:t);
    const prep = ["ready","tune","catchBall"].includes(kind);
    const u = prep ? ease(t) : 1, f = prep ? 0 : t;
    const wave = sin(TAU*f);
    if(kind==="kick" || kind==="ready"){
      football.visible = u>0;
      const swing = pulse(f,0.09,0.24,0.265,0.46);
      const arc = Math.max(0,Math.min(1,(f-0.145)/0.735));
      const height = 4*arc*(1-arc);
      const balance = pulse(f,0,0.16,0.4,0.65);
      football.position.set(0.51,0.41+1.92*height,1.04+0.88*height+1.6*(1-u));
      football.rotation.x = -TAU*arc - 3*(1-u);
      football.scale.setScalar(prep ? ease(t*3) : 1);
      root.rotation.y += 0.38*u;
      torso.position.x -= 0.29*balance;
      head.rotation.x += 0.32*u-0.31*height;
      head.rotation.y += 0.16*u;
      limbs[1].leg.rotation.x -= 0.91*swing;
      limbs[1].ankle.rotation.x += 0.28*swing;
      for(const {arm,side} of limbs) arm.rotation.z += side*0.69*balance;
    } else if(kind==="dance" || kind==="tune"){
      torso.position.x += 0.21*wave;
      torso.rotation.z -= 0.16*wave;
      head.rotation.z += 0.34*wave;
      ant.rotation.z -= 0.29*wave;
      for(const {arm,side,leg,ankle} of limbs){
        arm.rotation.z += side*(0.95*u+0.87*side*wave);
        arm.rotation.x -= 0.42*u;
        const tap = Math.max(0,-side*wave);
        leg.rotation.x -= 0.44*tap;
        ankle.rotation.x += 0.21*tap;
      }
    } else {
      toy.visible = u>0;
      toy.scale.setScalar(u);
      // The renderer includes t=1. Finish the return arc at the starting hand.
      const arc = f < 0.5 ? 2*f : 2*f - 1;
      const h = 4*arc*(1-arc);
      toy.position.set((f<0.5?1:-1)*(2*arc-1)*0.94,2.15+1.26*h,1.29+0.44*h);
      toy.rotation.z = TAU*2*f;
      head.rotation.x += 0.21*u-0.32*h;
      head.rotation.y += 0.32*toy.position.x*u;
      for(const {arm,side} of limbs)
        aim(arm,V(side*0.94,0.46+0.24*h,1.14),u);
    }
  }
  return (activity,kind,t)=>{
    for(const o of [football,toy,cup,bowl,spoon,mouth]) o.visible=false;
    floorShadow.material.opacity=0.64;
    if(activity==="sport") sport(kind,t);
    if(activity==="meal") meal(kind,t);
  };
};
