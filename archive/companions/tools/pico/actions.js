globalThis.renderPet = function (action, i, n, c) {
  const t = i / ([0, 4].includes(action) ? n : n - 1),
    phase = TAU * t;
  const ease = (x) => 0.5 - 0.5 * cos(pi * Math.min(1, Math.max(0, x)));
  const bell = ease(t / 0.26) * ease((1 - t) / 0.3);
  const gait = action === 6 || action === "slow",
    crawl = action === "crawl";
  const walk = gait ? 1 - ease((i - 24) / 15) : 0,
    low = crawl ? 1 - ease((t - 0.79) / 0.21) : 0;
  const cycles = Math.min(i, 24) / 24 + 0.25,
    step = TAU * cycles,
    drag = TAU * Math.min(4, t / 0.21);
  const tired = action === "slow" ? walk : 0,
    breath = gait ? cos(step * 2) * walk + (1 - walk) : cos(phase);
  const scan = action === 1 ? bell : 0,
    cheer = action === 2 ? bell : 0,
    puff = action === 3 ? bell : 0;
  const nap = action === 4 ? 1 : action === 8 ? 1 - ease(t / 0.7) : 0;
  const wave = action === 5 ? bell : 0,
    look = action === 7 ? bell : 0;
  const jump = 0.32 * cheer * sin(pi * t) ** 2;
  const bow = nap * 0.56 + low * 0.91 + tired * 0.19 + puff * 0.18;
  const yaw = 0.54 + (petMotion.picoYaw - 0.54) * walk + 0.48 * low;
  root.rotation.y = yaw;
  root.position.y = jump;
  const bob = 0.048 * walk * sin(step) ** 2 + 0.027 * low * cos(2 * drag);
  torso.position.set(
    0.047 * walk * sin(step),
    1.168 +
      0.28 * walk +
      bob +
      0.021 * breath * (1 - walk) -
      0.39 * low -
      0.25 * nap,
    -0.29 + 0.23 * walk,
  );
  torso.rotation.x = -0.22 * (1 - walk - low) + 0.24 * nap + 0.19 * walk;
  head.position.set(
    0,
    1.85 - 0.209 * walk - bow - 0.14 * low,
    0.35 + 0.315 * walk + low * 0.69 + 0.31 * nap,
  );
  head.rotation.set(
    -torso.rotation.x +
      0.012 * breath +
      bow * 0.38 -
      0.14 * cheer +
      0.038 * walk * cos(2 * step),
    -0.15 - 0.35 * look + 0.46 * scan * sin(phase),
    0.16 * look +
      0.13 * wave +
      0.032 * walk * sin(step) +
      0.065 * puff * sin(4 * phase),
  );
  const settle = gait ? sin((pi * (i - 24)) / 15) * (i > 24 ? 1 : 0) : 0;
  for (const { s, ear, bridge } of ears) {
    bridge.rotation.x =
      -0.12 - 0.32 * walk - 0.33 * nap - 0.49 * low - 0.15 * cheer;
    ear.rotation.order = "ZXY";
    ear.rotation.z =
      s *
      (0.32 +
        0.062 * walk * sin(2 * step - 0.77 + s * 0.25) +
        0.029 * breath +
        0.135 * nap +
        0.26 * cheer +
        0.13 * settle +
        0.26 * low +
        0.16 * wave * (s < 0 ? 1 : 0) * sin(phase * 2));
    ear.rotation.x =
      0.08 +
      0.69 * walk +
      0.68 * low +
      0.16 * settle +
      0.09 * walk * cos(2 * step - 0.5);
    ear.rotation.y = 0.18 * s;
  }
  bag.rotation.x = 0.19 + 0.061 * walk * sin(2 * step - 0.84) + 0.097 * settle;
  bag.position.y = 0.16 + 0.031 * walk * cos(2 * step - 0.72) + 0.18 * low;
  tail.position.y = 0.08 + 0.095 * walk * cos(2 * step) + 0.029 * breath;
  stepLegs(legs, petMotion.picoStride, {
    cycles,
    walk,
    wave,
    phase,
    cheer,
    drag,
    low,
    nap,
    gait,
    i,
    bob,
  });
  for (const { s, eye, socket } of eyes) {
    const shut = Math.max(
      nap,
      puff * 0.9,
      action === 0 ? ease((0.032 - abs(t - 0.57)) / 0.026) : 0,
    );
    eye.scale.y = 1 - 0.92 * shut;
    socket.visible = cos(yaw + head.rotation.y + s * 0.56) > 0.26;
  }
  finishFrame(c, t, phase, scan, cheer, puff, nap, breath);
};
