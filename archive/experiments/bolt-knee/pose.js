// Use the production leg meshes, never a second copy of the prototype.
const lim = (x) => Math.min(1, Math.max(0, x)),
  rampK = (x, a, b) => 0.5 - 0.5 * cos(pi * lim((x - a) / (b - a)));
const scratchK = document.createElement("canvas").getContext("2d");
const strideK = 0.64,
  stepTime = 0.55;
function kneeFrame(t) {
  const R = (a, b) => rampK(t, a, b);
  const clock = lim((t - 1) / (6 * stepTime)) * 6;
  const travel =
    clock < 1
      ? clock * clock * 0.5
      : clock > 5
        ? 5 - 0.5 * (6 - clock) ** 2
        : clock - 0.5;
  const seat = R(5.95, 7.65) * (1 - R(14.45, 15.96));
  const stand = 1 - R(4.48, 5.89) + R(15.92, 17.42);
  const walking = R(0.62, 1.5) * (1 - R(3.77, 4.44));
  const resting = t >= 8.15 && t <= 14;
  root.position.set(0, 0, 0);
  root.scale.setScalar(1);
  root.rotation.set(0, 0, 0);
  for (const { leg, ankle, arm } of limbs) {
    leg.rotation.set(0, 0, 0);
    ankle.rotation.set(0, 0, 0);
    arm.rotation.set(0, 0, 0);
  }
  if (resting) {
    if (t < 10.35) renderLeisure("rest", "lie", (t - 8.15) / 2.2);
    else if (t < 12.05) renderLeisure("rest", "breathe", (t - 10.35) / 1.7);
    else renderLeisure("rest", "lie", (14 - t) / 1.95);
  } else {
    renderLeisure("rest", "lie", 0);
    if (seat < 1) renderPet(0, 0, 96, scratchK);
    const swing = sin(pi * clock),
      load = 1 - stand;
    const crouch = load * (1 - seat),
      breath = cos(t * 3.35);
    const sway = 0.075 * swing * walking;
    const seatedBend = Math.acos(Math.hypot(1.003, 0.12) / 1.043);
    const bend =
      0.095 * stand +
      0.804 * crouch +
      seatedBend * seat +
      0.022 * sin(t * 6) * crouch;
    const alpha = 0.255 * crouch + Math.atan2(1.003, 0.12) * seat;
    const reach = 1.043 * cos(bend);
    const hipZ = -reach * sin(alpha);
    const hipY =
      0.36 + reach * cos(alpha) - walking * (0.052 + 0.016 * cos(TAU * clock));
    torso.position.set(
      sway,
      hipY + 0.012 * breath * (1 - seat) + 0.012 * seat,
      hipZ,
    );
    torso.rotation.set(
      0.32 * crouch - 0.08 * seat + 0.052 * walking,
      -0.074 * swing,
      0.04 * swing * walking,
      "YXZ",
    );
    head.rotation.set(
      -0.2 * crouch + 0.044 * seat + 0.014 * breath * (1 - seat),
      0.16 * R(0.14, 0.82) * (1 - R(3.64, 4.4)),
      0.094 * seat + 0.04 * sway,
    );
    ant.rotation.set(
      0.016 * breath + 0.09 * sin(TAU * clock - 0.45) * walking + 0.08 * crouch,
      0,
      0.033 * swing,
    );
    for (const { eye } of eyes) {
      const blink = [0.56, 4.49, 7.85, 14.22, 17.55].reduce(
        (v, s) => Math.max(v, rampK(0.098 - abs(t - s), 0, 0.084)),
        0,
      );
      eye.scale.y = 1 - 0.87 * blink;
      eye.position.y = -0.145 * blink;
      eye.position.z = 0.028 * blink;
    }
    for (const { leg, ankle, arm, side } of limbs) {
      let pos = 0,
        lift = 0,
        toe = 0;
      for (let j = side === 1 ? 0 : 1; j < 6; j += 2) {
        const u = lim(clock - j),
          v = u * u * (3 - 2 * u);
        pos += (j === 0 || j === 5 ? 1 : 2) * v;
        lift += 0.115 * sin(pi * u) ** 2;
        toe += 0.11 * sin(TAU * u) * sin(pi * u) ** 2;
      }
      const z = (pos - travel) * strideK;
      leg.position.set(side * 0.485, hipY, hipZ);
      leg.rotation.set(0, 0, 0);
      ankle.position.set(0, 0.36 + lift - hipY, z - hipZ);
      ankle.rotation.x = toe;
      arm.rotation.x =
        -0.54 * seat -
        1.12 * crouch +
        side * 0.46 * sin(pi * (clock - 0.47)) * walking;
      arm.rotation.z = side * (0.43 + 0.13 * crouch + 0.025 * walking);
    }
  }
  let err = 0;
  limbs.forEach(({ thigh, shin, ankle }, i) => {
    const a = ankle.position,
      span = Math.hypot(a.y, a.z);
    const b = Math.acos(Math.min(1, span / (2 * halfLink)));
    thigh.visible = true;
    thigh.rotation.x = Math.atan2(-a.z, -a.y) - b;
    shin.position.y = -halfLink;
    shin.rotation.x = 2 * b;
    kneeCaps[i].rotation.x = -b;
    err = Math.max(err, Math.abs(span - 2 * halfLink * cos(b)));
  });
  if (err > 0.0001) throw Error("leg stretch " + t + " " + err);
  const yaw = 0.28 * (1 - R(6, 8.15) + R(14, 16));
  camera.position.set(-18 * sin(yaw), 3.6, 18 * cos(yaw));
  camera.lookAt(0, 2.56, 0);
  camera.updateMatrixWorld();
  const mid = limbs.map(({ shin }) =>
    shin.getWorldPosition(V()).project(camera),
  );
  return [
    travel * strideK,
    (mid[0].x + mid[1].x) / 2,
    (mid[0].y + mid[1].y) / 2,
    ...limbs.map((l) => l.shin.rotation.x),
  ];
}
