// 保留静态样模的局部坐标。鞋底独立支撑，上身围绕骨盆摆动。
const boots = root.children.filter(o => o.name === "Boot");
const arms = root.children.filter(o => o.name === "Arm");
const leaves = cap.children.filter(o => o.name === "Bud");
const eyes = head.children.filter(o => o.material === glow);
const trunk = group(root, "躯干", 0, .62, 0);
for (const part of [...root.children]) {
  if (part !== trunk && !boots.includes(part)) trunk.attach(part);
}
const lids = eyes.map(eye => {
  const arc = cord(head, glow, pts(17, t => {
    const x = .27 * (t - .5);
    return V(x, -.05 * sin(PI * t), -.03 * x * x);
  }), .021);
  arc.position.copy(eye.position);
  arc.rotation.y = eye.rotation.y;
  return arc;
});

// 先合并不需要单独控制的细节，再把眼睛和眼睑放回原位。
head.remove(...eyes, ...lids);
batch(trunk);
head.add(...eyes, ...lids);
// 靴口以下保持刚性，短腿上端跟随髋部，避免整条腿随鞋子平移。
const shins = boots.map(boot => {
  const shin = boot.children[0];
  boot.remove(shin);
  batch(boot);
  boot.add(shin);
  const pos = shin.geometry.attributes.position;
  return {pos, base:pos.array.slice()};
});
const tails = trunk.children.filter(o => o.isMesh &&
  [sage, moss, pine, thread].includes(o.material)).map(o => ({
    pos: o.geometry.attributes.position,
    base: o.geometry.attributes.position.array.slice(),
  }));

// 翅面各自绕胸节转动。停下时足尖始终跟着手掌的局部坐标。
const butterfly = group(scene, "蓝蝶");
const blue = mat(0x40dcf9, null, .38, .12);
blue.emissive.setHex(0x00587d);
const ink = mat(0x152842);
const wings = [-1, 1].map(s => {
  const wing = group(butterfly, "翅");
  for (const j of [0, 1]) {
    const x = s * (j ? .128 : .177);
    const z = j ? -.089 : .063;
    const radius = j ? .122 : .181;
    const edge = oval(wing, ink, x, 0, z, radius, .018, .132);
    const panel = oval(wing, blue, x * .94, 0, z, radius * .83, .023, .102);
    edge.rotation.y = panel.rotation.y = s * (j ? .53 : -.55);
    oval(wing, glow, x * 1.39, .021, z + (j ? -.03 : .04), .022, .009, .019);
  }
  cord(butterfly, ink, [[0, 0, .1], [s * .04, .073, .168], [s * .081, .08, .191]], .007);
  cord(butterfly, ink, [[0, 0, 0], [s * .037, -.033, .024], [s * .04, -.065, .066]], .007);
  return wing;
});
oval(butterfly, ink, 0, 0, 0, .039, .043, .164);
const smooth = x => {
  const t = Math.max(0, Math.min(x, 1));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

function pose(id, frame, count, direction = 1) {
  const time = frame / 24;
  const cycle = frame / (count - 1);
  const wave = tau * cycle;
  const ramp = (a, b) => smooth((time - a) / (b - a));
  const beat = (a, b, c, d) => ramp(a, b) - ramp(c, d);
  const sleep = id === "rest" ? beat(.42, 1.77, 4.18, 5.37) : 0;
  const nod = id === "rest" ? beat(.13, .45, .5, .9) + beat(4.3, 4.57, 4.62, 5.16) : 0;
  const visit = id === "visit";
  const watch = visit ? beat(.28, 1.1, 6.4, 7.78) : 0;
  const reach = visit ? beat(1.27, 2.64, 5.48, 6.8) : 0;
  const launch = visit ? beat(4.72, 5.07, 5.13, 5.65) : 0;
  const gaze = visit ? beat(.46, 1.32, 1.48, 2.57) + beat(5.01, 5.98, 6.37, 7.33) : 0;
  const walk = id === "walk";
  const gait = walkPose(walk ? frame : 0, direction);
  const step = gait.weight;
  const lift = .055 * Math.abs(step) - .029 * gait.moving;
  const look = id === "idle" ? beat(.54, 1.32, 2, 3.4) : 0;
  const breathe = walk ? 0 : sin(wave * (visit ? 3 : 2));
  trunk.position.set(.097 * step + .06 * reach, .62 + .029 * breathe - .088 * sleep + lift, 0);
  trunk.rotation.set(.035 * sleep + .046 * gait.moving, -.072 * gait.stride + .13 * watch, -.06 * reach - .024 * step);
  head.rotation.set(.195 * sleep - .08 * nod + .1 * watch - .29 * gaze - .07 * look,
    .16 * watch - .31 * look + .039 * gait.stride, .067 - .19 * sleep + .087 * look + .091 * gaze);
  cap.rotation.z = .048 + .023 * breathe + .021 * gait.follow;
  leaves.forEach((leaf, i) => {
    leaf.rotation.z = (i ? -1 : 1) * (.052 * breathe + .27 * sleep) + .078 * gait.follow - .19 * launch;
    leaf.rotation.x = .12 * breathe + .087 * gait.follow;
  });
  const closed = Math.max(sleep, beat(.18, .26, .31, .4),
    visit ? beat(3.84, 3.94, 4.06, 4.18) : 0);
  eyes.forEach((eye, i) => {
    eye.scale.y = .149 * (1 - closed) + .027 * gaze;
    eye.visible = closed < .83;
    lids[i].visible = !eye.visible;
  });
  arms.forEach((arm, i) => {
    const s = i ? 1 : -1;
    arm.rotation.z = s * (.255 + .032 * breathe + (i ? reach * 1.26 + .16 * launch : .19 * reach));
    arm.rotation.x = (i ? -.18 : -.34) - s * .32 * gait.stride - .28 * sleep;
    arm.getObjectByName("Gauntlet").rotation.x = -.32 - .1 * Math.max(0, s * gait.stride);
    arm.getObjectByName("Gauntlet").rotation.z = i ? .43 * reach + .17 * launch : 0;
  });
  root.rotation.y = gait.angle;
  boots.forEach((boot, i) => {
    const foot = gait.feet[i];
    boot.position.set(foot.x, foot.y, foot.z);
    boot.rotation.set(foot.pitch, foot.yaw, 0, "YXZ");
    const hip = boot.worldToLocal(trunk.localToWorld(V(i ? .393 : -.393, .21, 0)));
    const {pos, base} = shins[i];
    for (let j = 0; j < pos.count; j++) {
      const y = base[j * 3 + 1];
      const t = walk ? smooth((y - .49) / .34) : 0;
      const bend = .045 * foot.load * sin(PI * t);
      pos.setXYZ(j, base[j * 3] + t * hip.x, y + t * (hip.y - .83),
        base[j * 3 + 2] + t * hip.z + bend);
    }
    pos.needsUpdate = true;
  });
  for (const {pos, base} of tails) {
    for (let i = 0; i < pos.count; i++) {
      const x = base[3 * i];
      const weight = smooth((-x - .96) / 1.23);
      if (!weight) continue;
      const flow = wave * 2 + .32 * gait.follow;
      pos.setY(i, base[3 * i + 1] + weight * (.115 * sin(flow + x * 2) - .32 * sleep));
      pos.setZ(i, base[3 * i + 2] + weight * .1 * cos(flow + x));
    }
    pos.needsUpdate = true;
  }
  butterfly.visible = visit && time > .12 && time < 7;
  if (butterfly.visible) {
    const hand = arms[1].getObjectByName("Gauntlet");
    const land = beat(2.03, 2.96, 5.06, 5.89);
    const away = ramp(5, 6.9);
    const tip = hand.localToWorld(V(.163, -.37, .055));
    tip.y += .065;
    const flight = V(1.91 + .32 * cos(time * 3.8) - .45 * away,
      3.42 + .32 * sin(time * 4.2) - .87 * ramp(1.27, 2.72) + 1.75 * away, 1.29 + .18 * sin(3 * time));
    butterfly.position.lerpVectors(flight, tip, land);
    butterfly.scale.setScalar(beat(.12, .76, 6.24, 7));
    butterfly.rotation.y = -.39 + (1 - land) * sin(time * 4);
    wings.forEach((wing, i) => {
      wing.rotation.z = (i ? 1 : -1) * mix(.41 + .82 * sin(time * 29), .68 + .45 * sin(time * 5), land);
    });
  }
  const angle = -.27;
  cam.position.set(12 * sin(angle), 3.37, 12 * cos(angle));
  cam.lookAt(0, 2.48, 0);
  renderer.render(scene, cam);
  return gait.travel;
}
