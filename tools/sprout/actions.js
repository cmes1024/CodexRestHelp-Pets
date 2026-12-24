globalThis.renderPet = function (action, i, n, c) {
  const t = i / ([0, 4].includes(action) ? n : n - 1),
    phase = t * TAU;
  const ease = (x) => 0.5 - 0.5 * cos(pi * Math.min(1, Math.max(0, x)));
  const pulse = ease(t / 0.245) * ease((1 - t) / 0.29);
  const gait = action === 6 || action === "slow",
    crawl = action === "crawl";
  const moving = gait ? 1 - ease((i - 24) / 15) : 0,
    low = crawl ? 1 - ease((t - 0.79) / 0.21) : 0;
  const cycles = Math.min(i, 24) / 24 + 0.25,
    step = cycles * TAU,
    drag = TAU * Math.min(4, t / 0.21);
  const tired = action === "slow" ? moving : 0;
  const breath = gait ? cos(step * 2) * moving + 1 - moving : cos(phase);
  const scan = action === 1 ? pulse : 0,
    cheer = action === 2 ? pulse : 0,
    puff = action === 3 ? pulse : 0;
  const nap = action === 4 ? 1 : action === 8 ? 1 - ease(t / 0.71) : 0;
  const hello = action === 5 ? pulse : 0,
    look = action === 7 ? pulse : 0;
  const happy =
    action === 0 ? ease((t - 0.15) / 0.07) * ease((0.42 - t) / 0.07) : cheer;
  const jump = 0.224 * cheer * sin(pi * t) ** 2;
  const sway = sin(step) * moving,
    bounce = 0.079 * cos(step) ** 2 * moving;
  root.rotation.y = 0.32 + (petMotion.sproutYaw - 0.32) * moving + 0.61 * low;
  root.position.y = jump;
  torso.position.set(
    0.076 * sway,
    1.177 - bounce + 0.021 * breath - 0.257 * low - 0.063 * nap,
    -0.826 * low,
  );
  torso.rotation.set(
    0.078 * moving + 1.246 * low + 0.039 * nap,
    -0.074 * moving * cos(step),
    -0.049 * sway,
  );
  head.rotation.set(
    -0.059 * moving -
      1.135 * low +
      0.122 * nap +
      0.132 * tired +
      0.158 * puff +
      0.083 * scan -
      0.079 * cheer +
      0.022 * breath,
    0.36 * scan * sin(phase) - 0.295 * look - 0.355 * moving - 0.12 * low,
    0.068 * sway + 0.17 * look - 0.113 * hello + 0.047 * puff * sin(phase * 4),
  );
  twig.rotation.z =
    0.047 * breath +
    0.124 * moving * sin(step - 0.62) +
    0.17 * cheer * sin(phase * 3) +
    0.098 * hello * sin(phase * 2);
  twig.rotation.x = 0.161 * moving * cos(step * 2 - 0.89) + 0.116 * nap;
  pendant.rotation.z = 0.125 * sway + 0.12 * hello;
  for (const { s, tail } of tails) {
    tail.rotation.x =
      -0.56 +
      0.208 * s +
      0.063 * breath +
      0.468 * moving +
      0.093 * moving * sin(step * 2 - 0.84 + s * 0.51) +
      0.247 * cheer -
      0.366 * low;
    tail.rotation.y = 0.467 + 0.126 * s - 0.19 * moving;
  }
  for (const { side, leg, arm, ankle } of limbs) {
    const u = (cycles + (side === 1 ? 0.5 : 0)) % 1,
      f = Math.max(0, 2 * u - 1),
      lift = sin(pi * f) ** 2;
    const z =
      petMotion.sproutStride * (0.25 - u + f * f * (3 - 2 * f)) * moving;
    const arc = Math.asin(z / 0.811);
    leg.position.set(
      side * 0.439,
      0.356 + 0.19 * lift * moving + 0.811 * cos(arc) - 0.633 * low,
      -0.889 * low,
    );
    leg.rotation.x =
      -arc + low * (1.536 + 0.067 * side * cos(drag)) - 0.84 * cheer;
    leg.rotation.z = side * 0.28 * cheer;
    ankle.rotation.x =
      arc + 0.162 * moving * sin(TAU * f) * lift - 0.92 * low + 0.224 * cheer;
    arm.position.y = 0.486 + 0.506 * low;
    arm.position.z =
      0.096 +
      0.43 * low +
      0.397 * hello +
      0.247 * cheer +
      0.195 * nap +
      0.08 * moving;
    arm.position.x =
      side * (0.825 + 0.101 * hello + 0.074 * cheer + 0.201 * low);
    arm.rotation.z =
      side *
      (0.426 +
        0.037 * breath +
        1.563 * cheer -
        0.88 * nap -
        0.139 * low +
        (side === -1 ? hello * (1.98 + 0.32 * sin(phase * 3)) : 0));
    arm.rotation.x =
      -0.073 -
      0.617 * side * moving * cos(step) -
      0.173 * cheer -
      1.145 * nap +
      low * (-2.28 + 0.128 * side * sin(drag));
  }
  for (const { eye, smile, lid } of eyes) {
    const blink = action === 0 ? ease((0.034 - abs(t - 0.69)) / 0.026) : 0;
    eye.scale.y =
      1 - Math.max(blink * 0.927, happy * 0.8, nap * 0.85, puff * 0.77);
    smile.visible = happy > 0.48;
    lid.visible = nap > 0.41;
    eye.visible = !smile.visible && !lid.visible;
  }
  laugh.visible = cheer > 0.23;
  laugh.scale.y = 0.29 + 0.71 * cheer;
  snore.visible = nap > 0.29;
  snore.scale.setScalar(0.95 + 0.167 * breath);
  mouth.visible = !snore.visible;
  finishFrame(c, t, phase, scan, cheer, puff, nap, breath);
};
