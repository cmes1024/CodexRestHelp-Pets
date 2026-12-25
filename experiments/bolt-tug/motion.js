// Independent study using Bolt's actual shoulder, wrist, ankle and knee pivots.
// Stage coordinates are local to the direction of travel (+z towards the page).
const limit = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 0.5 - 0.5 * cos(pi * limit(x));
const mix = (a, b, w) => a + (b - a) * w;
const width = 640,
  height = 400;
camera.left = -5.12;
camera.right = 5.12;
camera.top = 3.2;
camera.bottom = -3.2;
camera.position.set(0.02, 4.05, 18);
camera.lookAt(0.02, 2.62, 0);
camera.updateProjectionMatrix();
camera.updateMatrixWorld();
renderer.setSize(960, 600, false);
root.rotation.y = -1.2;
const projectPoint = (p) => {
  const a = p.clone().project(camera);
  return [((a.x + 1) * width) / 2, ((1 - a.y) * height) / 2];
};
const star = group(root),
  outline = new T.Shape();
for (let n = 0; n < 10; n++) {
  const r = n % 2 ? 0.316 : 0.555,
    a = pi * 0.5 + (TAU * n) / 10;
  outline[n ? "lineTo" : "moveTo"](cos(a) * r, sin(a) * r);
}
outline.closePath();
const starGeo = new T.ExtrudeGeometry(outline, {
  depth: 0.087,
  bevelThickness: 0.029,
  bevelSize: 0.041,
  bevelSegments: 5,
});
const enamel = mat(0xffb31a, 0.27, 0.27, { emissive: 0x6b3300 });
const rim = mat(0xf18a11, 0.57, 0.27, { emissive: 0x301100 });
mesh(star, starGeo, [enamel, rim], 0, 0, -0.044);
const dropShadow = floorShadow.clone();
dropShadow.material = floorShadow.material.clone();
scene.add(dropShadow);
const watch = [];
for (const { side } of eyes) {
  const dot = group(head);
  const p = visor(side * 0.46, -0.14, 0.09);
  ball(dot, deep, p.x, p.y, p.z, 0.093, 0.157, 0.058);
  ball(dot, pearl, p.x, p.y, p.z + 0.018, 0.064, 0.132, 0.055);
  watch.push(dot);
}
const grip = V(0.29, 1.57, 1.065);
const shape = (t, a, b) => ease((t - a) / (b - a));
function keys(t, pairs) {
  for (let n = 1; n < pairs.length; n++) {
    const [a, x] = pairs[n - 1],
      [b, y] = pairs[n];
    if (t <= b) return mix(x, y, shape(t, a, b));
  }
  return pairs.at(-1)[1];
}
// Sample the production walk rig. Travel is linear within the stride;
// turn and settle outside it. Keep the prop in stage coordinates.
const walks = [
  // turn in, begin, end, settle, from, to
  [-1.46, -1.12, -0.2, 0.32, -1.6, 0],
  [5.51, 5.79, 6.28, 6.64, -1.59, -0.7],
  [8.67, 8.97, 9.42, 9.74, -0.7, 0],
  [10.8, 11.11, 12.0, 12.41, 0, -1.6],
];
function gaitAt(t) {
  const segment = walks.find(([a, , , d]) => t > a && t < d);
  if (!segment) return null;
  const [a, b, c, d, start, end] = segment;
  const weight = shape(t, a, b) * (1 - shape(t, c, d));
  const progress = limit((t - b) / (c - b));
  const cycles = Math.abs(end - start) > 1 ? 1 : 0.5;
  const step = 0.25 + cycles * progress;
  const stride = (end - start) / (cycles * petMotion.boltStride);
  const amp = weight * Math.min(1, Math.abs(stride) * 1.22);
  // Reverse the stride phase when backing away, not the head and arms alone.
  const phase = stride > 0 ? step : 2.5 - step;
  const yaw = root.rotation.y;
  for (const { arm } of limbs) arm.rotation.set(0, 0, 0);
  pose(amp, phase, cos(t * 3.9), -petMotion.boltYaw);
  root.rotation.y = yaw;
  const gait = {
    weight,
    z: mix(start, end, progress),
    bob: torso.position.clone(),
    trunk: torso.rotation.clone(),
    neck: head.rotation.clone(),
    antenna: ant.rotation.x,
    legs: limbs.map(({ leg, ankle, arm }) => {
      const dz = -sin(leg.rotation.x) * 1.043 * Math.abs(stride);
      const arc = -Math.asin(dz / 1.043);
      const lift = leg.position.y - 0.36 - 1.043 * cos(leg.rotation.x);
      return {
        arc,
        lift,
        ankle: ankle.rotation.x + leg.rotation.x - arc,
        swing: arm.quaternion.clone(),
      };
    }),
  };
  return gait;
}
// Only the recoil has custom foot contacts. Both boots on the ground
// between these steps; no independently timed march on approach or exit.
function feet(t, side) {
  let z = 0,
    up = 0;
  for (const [a, b, dist] of side === 1
    ? [
        [2.91, 3.3, -1.06],
        [3.69, 4, -0.53],
      ]
    : [[3.3, 3.69, -1.59]]) {
    const f = shape(t, a, b);
    z += dist * f;
    up += sin(pi * f) * 0.21;
  }
  if (t >= 6.28) z = -0.7;
  if (t >= 9.42) z = 0;
  if (t <= -1.12 || t >= 12) z = -1.6;
  return [z, up];
}
function body(t) {
  const gait = gaitAt(t),
    w = gait?.weight ?? 0;
  const ramp = (a, b) => shape(t, a, b),
    pulse = (a, b, c, d) => ramp(a, b) * (1 - ramp(c, d));
  const look =
    pulse(-1.23, -0.73, 2.83, 3.38) +
    pulse(4.27, 4.9, 7.35, 8.25) +
    pulse(9.45, 9.94, 10.54, 11.24);
  const reach = pulse(0.38, 1.12, 4.16, 4.48) + pulse(6.59, 7.31, 10.36, 11.02);
  const tryOne = pulse(1.18, 1.61, 1.69, 2.05);
  const strain = pulse(2.13, 2.79, 2.86, 3.09);
  const resist = tryOne * 0.58 + strain;
  const wobble = pulse(2.36, 2.62, 2.86, 3.02) * sin(60 * t);
  const snap = pulse(2.82, 3.13, 3.17, 3.54);
  const brace = pulse(3.13, 3.47, 3.48, 3.88);
  const flail = pulse(4.18, 4.52, 4.65, 5.35);
  const stoop = pulse(6.53, 7.29, 7.7, 8.36);
  const hug = pulse(8.23, 8.54, 8.74, 9.04);
  const proud = pulse(8.28, 8.62, 8.73, 9.06);
  const release = pulse(10, 10.18, 10.26, 10.46);
  const breath = sin(t * 3.9);
  const z = gait
    ? gait.z
    : keys(t, [
        [-1.46, -1.6],
        [0.32, 0],
        [0.5, -0.025],
        [1.1, 0.175],
        [1.64, 0.005],
        [2.04, 0.21],
        [2.82, -0.075],
        [3.06, -0.48],
        [3.3, -0.76],
        [3.63, -1.38],
        [3.96, -1.71],
        [4.26, -1.63],
        [4.64, -1.48],
        [5.25, -1.67],
        [5.51, -1.59],
        [6.64, -0.7],
        [7.38, -0.61],
        [8.67, -0.7],
        [9.74, 0],
        [10.16, 0.18],
        [10.31, 0.12],
        [10.47, 0.18],
        [10.8, 0],
        [12.41, -1.6],
      ]) +
      0.013 * wobble;
  const pitch =
    keys(t, [
      [0, 0],
      [0.54, 0.05],
      [1.08, 0.18],
      [1.65, 0.025],
      [2.09, 0.21],
      [2.81, -0.065],
      [3.13, -0.57],
      [3.49, 0.19],
      [3.81, -0.22],
      [4.08, 0.05],
      [4.29, 0],
      [4.58, 0.32],
      [4.93, 0.07],
      [5.24, 0.21],
      [5.71, 0.06],
      [6.64, 0.1],
      [7.35, 0.63],
      [7.55, 0.6],
      [8.43, -0.08],
      [9, 0.025],
      [9.9, 0.11],
      [10.19, 0.18],
      [10.32, 0.105],
      [10.49, 0.17],
      [11.18, 0],
    ]) +
    0.019 * wobble;
  const squat =
    0.095 * reach +
    0.13 * resist +
    0.07 * snap +
    0.25 * brace +
    0.13 * flail +
    0.42 * stoop +
    0.036 * release;
  let hips = 1.385 - squat + 0.011 * breath;
  const steps = limbs.map(({ side }) => feet(t, side));
  for (const [fz, up] of steps)
    hips = Math.min(
      hips,
      0.36 + up + sqrt(Math.max(0, 1.043 ** 2 - (z - fz) ** 2)),
    );
  if (gait) hips = mix(hips, gait.bob.y, w);
  const yaw = mix(
    0.42 + 0.15 * (1 - reach) + 0.08 * stoop + 0.18 * brace + 0.33 * proud,
    gait ? 1.2 - petMotion.boltYaw + gait.trunk.y : 0,
    w,
  );
  torso.position.set(gait?.bob.x ?? 0, hips, z);
  torso.rotation.set(
    pitch,
    yaw,
    0.14 * brace - 0.12 * flail + 0.075 * sin(9 * t) * snap,
    "YXZ",
  );
  head.rotation.set(
    0.06 +
      0.22 * look -
      0.38 * pitch +
      0.15 * stoop -
      0.22 * proud -
      0.24 * snap +
      0.075 * resist,
    0.52 -
      0.43 * look -
      0.26 * resist -
      0.27 * flail -
      0.24 * stoop +
      0.12 * proud,
    0.15 * pulse(0.23, 0.52, 0.58, 0.93) +
      0.17 * tryOne -
      0.09 * strain +
      0.26 * snap -
      0.22 * brace -
      0.19 * flail +
      0.21 * proud -
      0.12 * pulse(10.62, 10.96, 11, 11.34),
  );
  const vibration = (start, omega) =>
    t <= start ? 0 : sin((t - start) * omega) * Math.exp(-4 * (t - start));
  ant.rotation.x =
    0.016 * breath +
    0.23 * resist +
    0.51 * vibration(2.88, 21) +
    0.27 * vibration(4.25, 16) -
    0.17 * stoop;
  ant.rotation.z = -0.31 * vibration(3.26, 24) + 0.22 * vibration(8.22, 18);
  if (gait) {
    torso.rotation.x = mix(torso.rotation.x, gait.trunk.x, w);
    torso.rotation.z = mix(torso.rotation.z, gait.trunk.z, w);
    head.rotation.x = mix(head.rotation.x, gait.neck.x + 0.1 * look, w);
    head.rotation.y = mix(head.rotation.y, gait.neck.y, w);
    head.rotation.z = mix(head.rotation.z, gait.neck.z, w);
    ant.rotation.x = mix(ant.rotation.x, gait.antenna, w);
  }
  const surprised =
    pulse(2.88, 3.01, 3.67, 3.87) + pulse(4.16, 4.32, 5.54, 5.8);
  const blink =
    pulse(0.44, 0.51, 0.56, 0.65) +
    pulse(1.39, 1.57, 1.73, 1.87) +
    pulse(2.47, 2.68, 2.88, 2.99) +
    pulse(5.22, 5.3, 5.38, 5.46) +
    pulse(7.29, 7.37, 7.51, 7.68) +
    pulse(10.13, 10.21, 10.3, 10.4);
  eyes.forEach(({ eye }, i) => {
    eye.visible = surprised < 0.5;
    eye.scale.y = 1 - 0.91 * blink;
    watch[i].visible = !eye.visible;
    watch[i].scale.y = 1 - 0.8 * blink;
  });
  yawn.visible = surprised > 0.65;
  limbs.forEach(({ leg, ankle, straight, thigh, shin }, j) => {
    if (gait) {
      const g = gait.legs[j];
      thigh.visible = false;
      for (const part of straight) part.visible = true;
      leg.position.set(
        limbs[j].side * 0.485,
        0.36 + g.lift + 1.043 * cos(g.arc),
        z,
      );
      leg.rotation.set(g.arc, 0, 0);
      ankle.position.set(0, -1.043, 0);
      ankle.rotation.set(g.ankle, 0, 0);
      steps[j] = [z - 1.043 * sin(g.arc), g.lift];
      return;
    }
    const [fz, up] = steps[j],
      dy = hips - 0.36 - up,
      dz = z - fz;
    const bend = Math.acos(Math.min(1, Math.hypot(dy, dz) / 1.043));
    thigh.visible = true;
    for (const m of straight) m.visible = false;
    leg.position.set(limbs[j].side * 0.485, hips, z);
    leg.rotation.set(0, 0, 0);
    thigh.rotation.x = Math.atan2(dz, dy) - bend;
    shin.rotation.x = 2 * bend;
    ankle.position.set(0, -dy, -dz);
    ankle.rotation.x = 0;
  });
  return {
    z,
    gait,
    hips,
    reach,
    look,
    stoop,
    hug,
    yaw,
    snap,
    brace,
    flail,
    resist,
    wobble,
    proud,
    release,
    pitch,
    steps,
  };
}
function vibrationDrop(d) {
  return Math.exp(-5 * d) * sin(19 * d);
}
const snapTime = 2.88,
  slipTime = 4.23,
  liftTime = 7.43;
function prop(t, b) {
  const ramp = (a, c) => shape(t, a, c);
  const carry = V(0, 0.26 + 0.115 * b.hug, 0.81)
    .applyQuaternion(torso.quaternion)
    .add(torso.position);
  const s = grip.clone();
  let tilt = 0,
    turn = 0.44 + 0.76 * (1 - ramp(0.54, 1.05) + ramp(10.45, 10.99)),
    peel = 0;
  if (t < 3.21) {
    peel = t < snapTime ? b.resist : 1;
    s.z -= peel * 0.44;
    s.y += 0.043 * peel + 0.014 * b.wobble;
    tilt = 0.21 * peel + 0.024 * b.wobble;
    const loose = ramp(snapTime, 3.005);
    s.lerp(carry, loose);
    tilt *= 1 - loose;
    turn = mix(turn + 0.22 * peel, b.yaw, loose);
  } else if (t < slipTime) {
    s.copy(carry);
    turn = b.yaw;
    tilt = torso.rotation.z;
  } else if (t < liftTime) {
    const start = slipOrigin,
      land = 0.49,
      dt = t - slipTime;
    const fall = 0.61,
      second = 0.3,
      third = 0.15;
    const q = limit(dt / fall);
    s.copy(start);
    const v = 1.51,
      gravity = (2 * (start.y - land + v * fall)) / fall ** 2;
    s.y = start.y + v * fall * q - 0.5 * gravity * (fall * q) ** 2;
    if (dt > fall) {
      const ballTime = dt - fall,
        span = ballTime < second ? second : third;
      const phase = limit(
        (ballTime < second ? ballTime : ballTime - second) / span,
      );
      s.y = land + 0.5 * gravity * span ** 2 * phase * (1 - phase);
    }
    const travel = 1 - (1 - limit(dt / 1.17)) ** 1.68;
    s.z = mix(start.z, 0.22, travel);
    s.x = mix(start.x, 0.26, travel);
    tilt = TAU * (1 - (1 - limit(dt / 0.61)) ** 1.35);
    turn = mix(0.42, 0.92, q) - 0.39 * ramp(6.67, 7.31);
    const base = mode === "date" ? 0.419 : mode === "photo" ? 0.482 : 0.49;
    s.y += (base - 0.49) * q;
    if (dt > fall) tilt += 0.21 * vibrationDrop(dt - fall);
  } else if (t < 10.04) {
    const up = ramp(7.52, 8.32),
      put = ramp(9.71, 10.04);
    s.set(0.26, mode === "date" ? 0.419 : mode === "photo" ? 0.482 : 0.49, 0.22)
      .lerp(carry, up)
      .lerp(grip, put);
    turn = mix(mix(0.53, b.yaw, up), 0.44, put);
    tilt = 0.115 * b.hug;
  }
  star.position.copy(s);
  star.rotation.set(0, turn, tilt, "YXZ");
  return s;
}
body(slipTime);
const slipOrigin = V(0, 0.26, 0.81)
  .applyQuaternion(torso.quaternion)
  .add(torso.position);
function act(t) {
  const b = body(t),
    s = prop(t, b);
  const ramp = (a, c) => shape(t, a, c),
    peak = (a, c, d, e) => ramp(a, c) * (1 - ramp(d, e));
  const lock =
    peak(0.41, 1.06, slipTime, 4.54) + peak(6.59, 7.31, 10.44, 11.13);
  const handInfo = [];
  for (const { arm, side } of limbs) {
    const wave = sin(t * 4.67 + side * 0.38);
    arm.scale.set(1.04, 1.13, 1.04);
    const palm = V(-side * 0.082, -0.77, 0.103).multiply(arm.scale);
    const home = new T.Quaternion().setFromEuler(
      new T.Euler(
        -0.16 - 0.45 * b.flail,
        0,
        side *
          (0.44 +
            0.041 * wave +
            b.flail * (1.13 + side * 0.39) +
            0.23 * b.stoop),
      ),
    );
    if (b.gait)
      home.slerp(
        b.gait.legs[side === limbs[0].side ? 0 : 1].swing,
        b.gait.weight,
      );
    const grasp = mode === "date" ? 0.243 : 0.531;
    const padY =
      mode === "date" ? 0.285 : 0.028 + 0.146 * peak(6.8, 7.25, 7.92, 8.3);
    const aim = V(side * grasp, padY, 0.055)
      .applyQuaternion(star.quaternion)
      .add(s)
      .sub(torso.position)
      .applyQuaternion(torso.quaternion.clone().invert())
      .sub(arm.position);
    const reach = aim.length() / palm.length();
    const length =
      Math.sqrt(Math.max(0.1, aim.lengthSq() - palm.x ** 2 - palm.z ** 2)) /
      0.77;
    const desiredY = Math.min(1.47, Math.max(0.86, length));
    const toward = new T.Quaternion().setFromUnitVectors(
      V(palm.x, -0.77 * desiredY, palm.z).normalize(),
      aim.normalize(),
    );
    arm.quaternion.copy(home).slerp(toward, lock);
    // Telescope along the forearm only. The wrist pad sits on the star's tips.
    arm.scale.y = mix(1.13, desiredY, lock);
    const actual = V(-side * 0.082, -0.77, 0.103)
      .multiply(arm.scale)
      .applyQuaternion(arm.quaternion)
      .add(arm.position)
      .applyQuaternion(torso.quaternion)
      .add(torso.position);
    handInfo.push({
      reach,
      err: actual.distanceTo(
        V(side * grasp, padY, 0.055)
          .applyQuaternion(star.quaternion)
          .add(s),
      ),
    });
  }
  root.updateMatrixWorld(true);
  const feetAt = V(0, 0, b.z).applyQuaternion(root.quaternion);
  floorShadow.position.copy(feetAt);
  floorShadow.position.y = 0.015;
  const spot = V(s.x, 0, s.z).applyQuaternion(root.quaternion);
  dropShadow.position.copy(spot);
  dropShadow.position.y = 0.025;
  dropShadow.scale.set(1.46, 0.22, 1);
  dropShadow.material.opacity = 0.32 * Math.max(0, 1 - (s.y - 0.5) / 0.94);
  renderer.render(scene, camera);
  const at = (v) => projectPoint(v.clone().applyQuaternion(root.quaternion));
  return {
    s: at(s),
    start: at(grip),
    tip: projectPoint(ant.localToWorld(V(0.11, 0.68, 0.28))),
    lock,
    handInfo,
    hips: b.hips,
    feet: b.steps,
    ground: at(V(0, 0, 0))[1],
  };
}
globalThis.act = act;
