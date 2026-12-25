// Rendering only. Chrome plays the exported transparent sheets.
globalThis.renderPet = function (action, i, n, c) {
  const t = i / (action === 0 || action === 4 ? n : n - 1),
    phase = t * TAU;
  const ease = (x) => 0.5 - 0.5 * cos(pi * Math.min(1, Math.max(0, x)));
  const pulse = (l, r) => ease(t / l) * ease((1 - t) / r);
  const gait = action === 6 || action === "slow",
    crawl = action === "crawl";
  const settle = gait
    ? ease((i - 24) / 15)
    : crawl
      ? ease((t - 0.79) / 0.21)
      : 0;
  const active = gait || crawl ? 1 - settle : 0;
  const step = gait ? Math.min(24, i) / 24 + 0.25 : 0.25;
  const angle =
    pi / 6 + active * (crawl ? 0.43 : globalThis.petMotion.boltYaw - pi / 6);
  // The first 30 frames sit down. The remaining frames form an alert loop.
  const awake = action === "seated";
  const glance = awake ? (TAU * Math.max(0, i - 30)) / (n - 30) : 0;
  const breathe = cos(awake ? glance : phase);
  pose(gait ? active : 0, step, breathe, angle);
  const rest =
    action === 4 ? 1 : action === 8 ? 1 - ease((t - 0.035) / 0.25) : 0;
  const scan = action === 1 ? pulse(0.21, 0.19) : 0;
  const hello = action === 5 ? pulse(0.24, 0.28) : 0;
  const look = action === 7 ? pulse(0.32, 0.35) : 0;
  const puff = action === 3 ? pulse(0.15, 0.3) : 0;
  const wake =
    action === 8 ? ease((t - 0.11) / 0.13) * ease((0.42 - t) / 0.14) : 0;
  const cheer = action === 2 ? pulse(0.28, 0.36) : 0;
  const jump =
    action === 2
      ? 0.36 * sin(pi * Math.max(0, Math.min(1, (t - 0.18) / 0.56))) ** 2
      : 0;
  root.position.y = jump;
  head.rotation.y += scan * 0.49 * sin(phase) - 0.42 * look - 0.12 * hello;
  head.rotation.z +=
    0.21 * look + 0.12 * hello + 0.075 * puff * sin(phase * 4) + 0.08 * wake;
  head.rotation.x +=
    rest * (0.22 + 0.024 * breathe) -
    0.125 * cheer -
    0.15 * wake +
    0.18 * puff +
    0.065 * scan;
  ant.rotation.z = 0.2 * cheer * sin(phase * 3) + 0.12 * hello * sin(phase * 2);
  for (const { arm, side } of limbs) {
    arm.rotation.z +=
      side * (cheer * 1.73 + 0.28 * wake + 0.27 * puff + 0.55 * jump);
    if (side === -1) arm.rotation.z -= hello * (1.86 + 0.35 * sin(phase * 3));
    arm.rotation.x -= hello * 0.24 + 0.25 * cheer;
  }
  if (action === "slow")
    head.rotation.x += active * (0.18 + 0.045 * cos(4 * pi * step));
  if (crawl) {
    const q = TAU * Math.min(4, t / 0.21);
    const down = active;
    torso.position.y -= down * (0.74 + 0.025 * cos(2 * q));
    torso.position.z = down * -0.88;
    torso.rotation.x = down * 1.26;
    head.rotation.x -= down * 1.18;
    head.rotation.z += 0.06 * down * sin(q);
    for (const { arm, side, leg, ankle } of limbs) {
      leg.position.y -= down * 0.77;
      leg.position.z = -down * 0.82;
      leg.rotation.x = down * (1.565 + 0.04 * side * cos(q));
      ankle.rotation.x = -down * 0.52;
      arm.rotation.x = down * (-2.61 + 0.26 * side * sin(q));
      arm.rotation.z = side * (0.43 + down * 0.17);
    }
  }
  // Frame zero is the sleep loop seam. Reverse this trajectory to sit down.
  const nod = action === 4 ? sin(phase / 2) ** 8 : 0;
  const dim = rest * (0.49 - 0.33 * breathe);
  beacon.emissiveIntensity = 1 - dim;
  lightCore.material.opacity = 0.6 * (1 - dim);
  lightHalo.material.opacity = 0.4 * (1 - dim);
  yawn.visible = wake > 0.04;
  yawn.scale.set(0.84 * wake, 1.12 * wake, 1);
  const rising = action === 8,
    sitting = action === 4 || rising || awake;
  const f = awake ? Math.max(12, 41 - i) : rising ? t * 41 : 0;
  const ramp = (a, b) => ease((f - a) / (b - a));
  const arch = (a, b, d, e) => ramp(a, b) * (1 - ramp(d, e));
  if (sitting) {
    const seat = 1 - ramp(21, 36),
      turn = arch(10, 19, 21, 31),
      load = arch(15, 19, 23, 31);
    const lean = arch(14, 24, 25, 35),
      balance = arch(29, 35, 35, 41);
    const weight = arch(13, 20, 22, 31);
    torso.position.x = -0.092 * weight;
    torso.position.z = -1.003 * (1 - ramp(18, 34));
    torso.rotation.set(
      -0.08 * seat + 0.412 * lean - 0.048 * balance,
      0.35 * turn,
      0.225 * weight - 0.048 * balance,
      "YXZ",
    );
    // Pin the near hand in root space. Solve shoulder height from arm
    // reach, then rotate the arm back into the twisted torso's coordinates.
    const support = limbs.find((l) => l.side === -1).arm;
    const grip = V(0.082, -0.77, 0.103).multiply(support.scale);
    const anchor = V(-1.132, 0.153, -0.454);
    const shoulder = support.position.clone().applyQuaternion(torso.quaternion);
    const palm = anchor.clone().sub(shoulder);
    palm.x -= torso.position.x;
    palm.z -= torso.position.z;
    const supportedY =
      palm.y + sqrt(Math.max(0, grip.lengthSq() - palm.x ** 2 - palm.z ** 2));
    const base = 1.403 - 0.923 * (1 - ramp(18, 36));
    const carry = arch(16, 19, 23, 29);
    const hips = base * (1 - carry) + supportedY * carry;
    torso.position.y =
      hips +
      (1 - load) * (0.012 * breathe - 0.002 - 0.014 * rest * (1 - breathe));
    head.rotation.x +=
      0.12 * seat + 0.085 * nod - 0.22 * lean + 0.072 * balance;
    head.rotation.y -= 0.22 * arch(3, 9, 10, 15) + 0.13 * turn;
    head.rotation.z +=
      0.081 * rest - 0.18 * arch(5, 11, 12, 18) + 0.075 * turn + 0.09 * balance;
    ant.rotation.x += 0.22 * rest + 0.09 * nod - 0.16 * lean;
    ant.rotation.z = 0.19 * turn - 0.13 * balance;
    for (const { leg, ankle, arm, side, shin, thigh } of limbs) {
      if (f < 36) {
        // Keep both feet planted. The forward knee is the intersection
        // of equal-radius circles centered at the hip and ankle.
        const z = torso.position.z,
          dy = hips - 0.36;
        const bend = Math.acos(Math.min(1, Math.hypot(dy, z) / (2 * halfLink)));
        leg.position.set(side * 0.485, hips, z);
        leg.rotation.x = 0;
        thigh.rotation.x = Math.atan2(z, dy) - bend;
        shin.rotation.x = 2 * bend;
        ankle.position.set(0, -dy, -z);
        ankle.rotation.x = 0;
      }
      arm.rotation.x = -0.54 * seat - 0.94 * lean;
      arm.rotation.z =
        side * (0.43 + 0.098 * seat + 0.43 * lean + 0.14 * balance);
      if (side === -1 && load) {
        palm.y -= torso.position.y;
        palm.applyQuaternion(torso.quaternion.clone().invert());
        const aim = new T.Quaternion().setFromUnitVectors(
          grip.normalize(),
          palm.normalize(),
        );
        arm.quaternion.slerp(aim, load);
      }
    }
  }
  if (awake) {
    const attention = ease((i - 22) / 8);
    head.rotation.x -= 0.09 * attention + 0.048 * (1 - cos(glance));
    head.rotation.y += 0.25 * sin(glance) * sin(glance / 2) ** 2;
    head.rotation.z += 0.094 * attention + 0.081 * sin(glance);
    ant.rotation.z += 0.115 * sin(2 * glance);
  }
  for (const { eye, side } of eyes) {
    eye.visible =
      cos(angle + torso.rotation.y + head.rotation.y + side * 0.45) > 0.025;
    const blink = action === 0 ? ease((0.032 - abs(t - 0.57)) / 0.025) : 0;
    const shut = Math.max(
      rest,
      blink,
      awake ? ease((3 - abs(i - 59)) / 2.6) : 0,
      puff * 0.85,
      rising ? 0.9 * arch(30, 32, 32, 34) : 0,
    );
    eye.scale.y = 1 - shut * 0.84;
    eye.position.y = -0.145 * shut;
    eye.position.z = 0.028 * shut;
  }
  // Recover the original foot targets in hip space. An airborne foot
  // folds at the knee while the supporting foot keeps its contact point.
  if (gait) for(const {leg,ankle} of limbs){
    const stepUp=leg.position.y-1.043*cos(leg.rotation.x)-.36;
    const shift=Math.max(0,stepUp)*.78;
    leg.position.y-=shift;
    ankle.position.add(V(0,shift,0).applyQuaternion(leg.quaternion.clone().invert()));
  }
  fitBoltLegs();
  finishFrame(c, t, phase, scan, cheer, puff, rest, breathe, resolveBoltCell);
};
