function makeLegs(pads) {
  const legs = [];
  for (const s of [-1, 1])
    for (const front of [true, false]) {
      const upper = group(root),
        lower = group(root),
        paw = group(root);
      const w = front ? 0.244 : 0.375;
      ball(upper, porcelain, 0, -0.42, 0, w, 0.56, w * 1.09);
      round(upper, gold, -0.56, w * 0.99, 0.032, 1.1);
      ball(lower, trim, 0, 0, 0, 0.193);
      ball(lower, porcelain, 0, -0.389, 0, 0.217, 0.481, 0.221);
      round(lower, gold, -0.67, 0.192, 0.033);
      ball(paw, porcelain, 0, 0, 0.074, 0.279, 0.202, 0.372);
      for (const j of [-1, 0, 1])
        ball(
          paw,
          porcelain,
          0.15 * j,
          -0.052,
          0.321 - 0.042 * abs(j),
          0.125,
          0.145,
          0.171,
        );
      ball(paw, pads, 0, -0.18, 0.095, 0.144, 0.039, 0.152);
      for (let j = -1; j <= 1; j++)
        ball(
          paw,
          pads,
          0.136 * j,
          -0.186,
          0.317 - abs(j) * 0.039,
          0.056,
          0.027,
          0.059,
        );
      legs.push({ s, front, upper, lower, paw });
    }
  return legs;
}
// Solve the two equal-length links in the sagittal plane.
function placeLeg({ upper, lower, paw, front, s }, hipY, hipZ, y, z, pitch) {
  const x = s * (front ? 0.425 : 0.529),
    dy = hipY - y,
    dz = z - hipZ;
  const center = -Math.atan2(dz, dy),
    bend = Math.acos(Math.min(1, Math.hypot(dy, dz) / 1.72)) * (front ? 1 : -1);
  upper.position.set(x, hipY, hipZ);
  upper.rotation.x = center + bend;
  lower.position.set(
    x,
    hipY - 0.86 * cos(center + bend),
    hipZ - 0.86 * sin(center + bend),
  );
  lower.rotation.x = center - bend;
  paw.position.set(x, y, z);
  paw.rotation.x = pitch;
}

function stepLegs(
  legs,
  stride,
  { cycles, walk, wave, phase, cheer, drag, low, nap, gait, i, bob },
) {
  const ease = (x) => 0.5 - 0.5 * cos(pi * Math.min(1, Math.max(0, x)));
  // Four-beat walk: stagger the hind contacts and overlap support phases.
  for (const leg of legs) {
    const { front, s } = leg;
    const u = (cycles + (s === 1 ? 0.5 : 0) + (front ? 0 : 0.285)) % 1,
      f = Math.max(0, (u - 0.56) / 0.44),
      lift = sin(pi * f) ** 2;
    const reach = stride * (0.28 - u + f * f * (3 - 2 * f)) * walk;
    const greet = front
      ? (s === -1 ? wave * (1 + 0.11 * sin(phase * 3)) : 0) + cheer * 0.89
      : 0;
    const push = (front ? 1 : -1) * s * sin(drag) * low;
    const hipY = front
      ? 1.79 - 0.094 * walk - 0.84 * low - 0.42 * nap
      : 1.025 + 0.612 * walk + 0.03 * low;
    const hipZ = front ? 0.44 + 0.432 * walk : -0.864 - 0.14 * walk;
    // Gather the paws separately as the hindquarters settle.
    const gather = gait
      ? ease((i - 24 - (front ? 0 : 4) - (s === 1 ? 0 : 2)) / 9)
      : 0;
    const y =
      0.22 +
      0.113 * sin(pi * gather) +
      0.255 * lift * walk +
      0.09 * Math.max(0, push) +
      1.31 * greet;
    const movingZ =
      (front
        ? 0.65 + 0.362 * walk + 0.67 * low
        : -0.445 - 0.611 * walk - 1.08 * low) +
      reach +
      0.31 * push +
      0.84 * greet +
      0.29 * nap;
    const z =
      movingZ + (front ? 0.362 : -0.611) * (gait ? 1 - gather - walk : 0);
    placeLeg(
      leg,
      hipY + bob,
      hipZ,
      y,
      z,
      0.29 * lift * walk * sin(TAU * f) - 1.43 * greet,
    );
  }
}
