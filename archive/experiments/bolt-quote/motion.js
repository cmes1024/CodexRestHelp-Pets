// Coordinates are camera projections from the same rig as the exported frames.
globalThis.quotePose = function (i, low = false) {
  const f = i / 24,
    ease = (x) => 0.5 - 0.5 * cos(pi * Math.max(0, Math.min(1, x)));
  const ramp = (a, b) => ease((f - a) / (b - a)),
    hold = (a, b, c, d) => ramp(a, b) * (1 - ramp(c, d));
  const look = hold(0.1, 0.68, 2.35, 2.94) + hold(5.87, 6.49, 7.32, 7.95);
  const reaching = hold(1.27, 1.84, 2.42, 3.14) + hold(6.17, 6.9, 7.14, 7.86);
  const grip = hold(1.7, 2, 3.96, 4.46) + hold(5.52, 5.99, 7.12, 7.61);
  const show = hold(3.15, 4.05, 5.64, 6.44),
    tilt = hold(4.01, 4.56, 4.65, 5.22) - 0.78 * hold(4.72, 5.26, 5.45, 5.94);
  const crouch =
    hold(0.81, 1.25, 1.25, 1.61) +
    hold(2.41, 2.68, 2.71, 3.08) +
    hold(5.96, 6.23, 6.23, 6.5) +
    hold(7.29, 7.59, 7.59, 8.01);
  const yank = hold(1.94, 2.28, 2.3, 2.61);
  const breath = cos((TAU * f) / 4);
  pose(
    0,
    0.25,
    breath,
    pi / 6 - 0.86 * look - 0.47 * show - 0.6 * grip * (1 - look),
  );
  const hip = 0.57 * crouch;
  torso.position.y -= 1.043 * (1 - cos(hip));
  torso.position.z = -1.043 * sin(hip);
  torso.rotation.x = 0.28 * crouch - 0.135 * yank;
  head.rotation.x +=
    -0.52 * look + 0.1 * grip - 0.09 * show + 0.12 * yank - 0.16 * crouch;
  head.rotation.z =
    0.29 * tilt - 0.128 * look + 0.105 * hold(0.56, 0.9, 0.94, 1.3);
  head.rotation.y = -0.24 * look - 0.16 * grip + 0.17 * tilt;
  ant.rotation.z = -0.15 * sin(8 * f) * show + 0.27 * yank;
  for (const { arm, leg, ankle, side } of limbs) {
    leg.position.y -= 1.043 * (1 - cos(hip));
    leg.position.z = -1.043 * sin(hip);
    leg.rotation.x = -hip;
    ankle.rotation.x = hip;
    arm.rotation.z =
      side *
      (0.43 +
        0.29 * crouch +
        (side === -1
          ? 1.66 * reaching + 0.47 * grip - 0.24 * yank
          : 0.48 * reaching + 0.38 * show));
    arm.rotation.x =
      side === -1
        ? -0.9 * grip * (1 - reaching) - 0.19 * reaching
        : 0.32 * look - 0.53 * show;
  }
  for (const { eye } of eyes)
    eye.scale.y =
      1 -
      0.91 *
        (hold(0.74, 0.82, 0.84, 0.92) +
          hold(2.55, 2.67, 2.7, 2.86) +
          hold(7.46, 7.56, 7.6, 7.73));
  if (low) {
    const down = hold(0.08, 0.7, 2.28, 2.98) + hold(6, 6.6, 7.65, 8.32);
    const bend = hold(1.05, 1.91, 2.02, 2.84) + hold(6.28, 6.96, 7.09, 7.95);
    const knee = 1.13 * bend;
    root.rotation.y -= 0.36 * down - 0.49 * bend;
    torso.position.y = 1.401 + 0.012 * breath - 1.043 * (1 - cos(knee));
    torso.position.z = -1.043 * sin(knee);
    torso.rotation.x = 0.52 * bend;
    torso.rotation.z = 0.36 * bend;
    head.rotation.x += 0.9 * look - 0.32 * bend + 0.16 * crouch - 0.12 * yank;
    head.rotation.z += 0.08 * down - 0.24 * bend;
    for (const { arm, leg, ankle, side } of limbs) {
      leg.position.y = 0.36 + 1.043 * cos(knee);
      leg.position.z = -1.043 * sin(knee);
      leg.rotation.x = -knee;
      ankle.rotation.x = knee;
      if (side === -1) {
        arm.rotation.z +=
          -0.84 * bend +
          down * (1.66 * reaching + 0.47 * grip - 0.24 * yank + 0.29 * crouch);
        arm.rotation.x = -0.9 * grip * (1 - reaching) - 1.34 * bend;
      }
    }
  }
  // Keep both soles and the hand projection fixed as the knee folds.
  const flex = .095 + .29 * (low ? hold(1.05,1.91,2.02,2.84)+hold(6.28,6.96,7.09,7.95) : crouch);
  fitBoltLegs([flex,flex]);
  renderer.render(scene, camera);
  function at(parent, v) {
    const p = parent.localToWorld(v).project(camera);
    return [+(120 * (1 + p.x)).toFixed(2), +(120 * (1 - p.y)).toFixed(2)];
  }
  return [
    at(limbs.find((l) => l.side === -1).arm, V(0.082, -0.77, 0.103)),
    ...[-1, 1].map((s) => at(head, visor(s * 0.485, -0.155, 0.1))),
  ];
};
