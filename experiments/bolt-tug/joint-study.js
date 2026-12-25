// Apply after posing, before rendering. Both clips use their original hip
// and boot transforms. Only the linkage between those two points changes.
const covers = limbs.map(({ shin, side }) => {
  const cover = group(shin);
  // A rounded shell slides underneath the two porcelain cuffs. Leave the
  // dark seam and the blue pin visible through the whole movement.
  ball(cover, porcelain, 0, 0, 0, 0.344, 0.367, 0.344);
  const axle = group(cover, side * 0.336, 0, 0);
  axle.rotation.y = (side * pi) / 2;
  disk(axle, trim, 0, 0, 0, 0.136, 0.025);
  disk(axle, gold, 0, 0, 0.017, 0.122, 0.022);
  disk(axle, blue, 0, 0, 0.035, 0.09, 0.019);
  ring(axle, gold, 0, 0, 0.045, 0.091, 0.009);
  cover.visible = false;
  return cover;
});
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
  let error = 0,
    travel = 0;
  limbs.forEach(({ leg, shin, thigh, ankle, straight }, j) => {
    const before = ankle.getWorldPosition(V());
    const bend = soften(samples, index, j) / 2;
    const dy = -ankle.position.y,
      dz = -ankle.position.z;
    const length = Math.hypot(dy, dz) / (2 * cos(bend));
    travel = Math.max(travel, abs(length - halfLink));
    for (const obj of straight) obj.visible = false;
    thigh.visible = true;
    covers[j].visible = true;
    thigh.rotation.x = Math.atan2(dz, dy) - bend;
    shin.position.y = -length;
    shin.rotation.x = 2 * bend;
    const end = shin.localToWorld(V(0, -length, 0));
    error = Math.max(
      error,
      end.distanceTo(before),
      ankle.getWorldPosition(V()).distanceTo(before),
    );
  });
  return { error, travel, angles: limbs.map((l) => l.shin.rotation.x) };
}
