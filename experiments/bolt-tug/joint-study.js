// The original stride switches straight legs on before the torso has
// finished rising. Connect each hip to the real torso through the handoff,
// compensating in ankle space to preserve the sampled foot transform.
function joinStride(t) {
  const segment = walks.find(([a, , , d]) => t > a && t < d);
  if (!segment) return;
  const [a, b, c, d] = segment;
  const w = shape(t, a, b) * (1 - shape(t, c, d));
  for (const { leg, ankle } of limbs) {
    const dy = (torso.position.y - leg.position.y) * (1 - w);
    leg.position.y += dy;
    ankle.position.add(
      V(0, -dy, 0).applyQuaternion(leg.quaternion.clone().invert()),
    );
  }
}
function recordKnees() {
  return limbs.map(
    ({ ankle }) =>
      2 * Math.acos(Math.min(1, ankle.position.length() / (2 * halfLink))),
  );
}
function soften(samples, index, j) {
  // Filter the angle, not the foot position. A short symmetric kernel
  // has no phase delay, so playback in reverse gives the same pose.
  const radius = 4;
  let total = 0,
    sum = 0;
  for (let k = -radius; k <= radius; k++) {
    const w = 1 + cos((pi * k) / (radius + 1));
    sum += w * samples[Math.max(0, Math.min(samples.length - 1, index + k))][j];
    total += w;
  }
  return sum / total;
}
function fitKnees(samples, index) {
  const before = limbs.map(({ ankle }) => ankle.getWorldPosition(V()));
  fitBoltLegs(limbs.map((_, i) => soften(samples, index, i) / 2));
  let error = 0,
    travel = 0;
  limbs.forEach(({ shin, ankle }, j) => {
    const end = shin.localToWorld(V(0, shin.position.y, 0));
    travel = Math.max(travel, abs(-shin.position.y - halfLink));
    error = Math.max(
      error,
      end.distanceTo(before[j]),
      ankle.getWorldPosition(V()).distanceTo(before[j]),
    );
  });
  return { error, travel, angles: limbs.map((l) => l.shin.rotation.x) };
}
