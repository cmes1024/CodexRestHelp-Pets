globalThis.renderPet = function (action, i, n, c) {
  const t = i / ([0, 4].includes(action) ? n : n - 1),
    phase = t * TAU;
  const ease = (x) => 0.5 - 0.5 * cos(pi * Math.min(1, Math.max(0, x)));
  const pulse = ease(t / 0.26) * ease((1 - t) / 0.32);
  const flight = action === 6 || action === "slow" || action === "crawl";
  const thrust = flight ? 1 - ease((t - 0.48) / 0.36) : 0;
  const brake = flight ? ease((t - 0.56) / 0.22) * ease((1 - t) / 0.22) : 0;
  const fatigue =
    thrust * (action === "crawl" ? 1 : action === "slow" ? 0.52 : 0);
  const scan = action === 1 ? pulse : 0,
    cheer = action === 2 ? pulse : 0,
    puff = action === 3 ? pulse : 0;
  const nap = action === 4 ? 1 : action === 8 ? 1 - ease(t / 0.69) : 0;
  const wave = action === 5 ? pulse : 0,
    look = action === 7 ? pulse : 0;
  const hover = cos(phase * (flight ? 2 : 1));
  const lean = 0.285 * thrust - 0.117 * brake + 0.213 * nap + 0.125 * puff;
  root.position.y =
    2.08 +
    0.087 * hover +
    0.19 * cheer -
    0.39 * fatigue -
    0.32 * nap +
    0.09 * brake;
  torso.rotation.order = "YXZ";
  torso.rotation.set(
    lean,
    0.45 + 0.31 * thrust,
    0.042 * sin(phase) + 0.095 * wave,
  );
  head.rotation.set(
    -0.69 * lean + 0.28 * nap + 0.21 * fatigue - 0.085 * cheer,
    0.36 * scan * sin(phase) - 0.37 * look,
    0.144 * look - 0.114 * wave + 0.071 * puff * sin(4 * phase),
  );
  track.position.y = -0.23;
  track.rotation.set(
    0.245 + 0.076 * sin(phase) + 0.074 * nap,
    0,
    0.24 - 0.28 * thrust + 0.123 * brake + 0.066 * sin(phase),
  );
  satellites.rotation.y = phase * (action === 1 ? 1 : 0.5);
  plume.scale.y =
    0.82 +
    0.06 * cos(phase * 6) +
    0.093 * thrust -
    0.55 * fatigue -
    0.61 * nap -
    0.25 * brake;
  for (const { arm, hand, s } of arms) {
    const hello = s === -1 ? wave : 0;
    arm.rotation.order = "ZXY";
    arm.rotation.z =
      s *
      (0.412 +
        0.067 * sin(phase) +
        0.36 * thrust +
        1.52 * cheer +
        hello * (1.606 + 0.342 * sin(phase * 3)) -
        0.97 * nap);
    arm.rotation.x =
      -0.27 + 1.1 * thrust - 0.5 * cheer - 0.65 * nap - 0.03 * hello;
    hand.rotation.y = -s * 0.41 * hello;
  }
  // Smile independently during idle, without replacing the hover or blink.
  const happy =
    action === 0 ? ease((t - 0.15) / 0.07) * ease((0.42 - t) / 0.07) : cheer;
  laugh.visible = cheer > 0.22;
  laugh.scale.y = 0.26 + 0.74 * cheer;
  pout.visible = nap > 0.28;
  pout.scale.setScalar(0.82 + 0.16 * hover);
  smile.visible = !laugh.visible && !pout.visible;
  for (const { eye, arch, lid } of eyes) {
    const shut = Math.max(
      nap,
      puff * 0.7,
      action === 0 ? ease((0.035 - abs(t - 0.645)) / 0.026) : 0,
    );
    eye.scale.y = 1 - 0.904 * shut;
    arch.visible = happy > 0.48;
    lid.visible = nap > 0.35;
    eye.visible = !arch.visible && !lid.visible;
    eye.scale.y *= 1 - 0.75 * happy;
  }
  finishFrame(c, t, phase, scan, cheer, puff, nap, hover);
  if (cheer) celebration(c, t, cheer);
  if (action === 6 && thrust) trails(c, t, thrust);
};

// Keep accents inside the alpha bounds, separate from the orbiting satellites.
function celebration(c, t, strength) {
  c.save();
  c.translate(174, 56);
  c.scale(strength, strength);
  c.shadowColor = "#ffae19";
  c.shadowBlur = 7;
  c.strokeStyle = "#e38a05";
  c.lineWidth = 1.8;
  c.lineJoin = "round";
  for (let i = -1; i <= 1; i++) {
    c.save();
    c.rotate(0.78 + 0.54 * i);
    const length = (i === 0 ? 41 : 31) * (1 + 0.085 * sin(t * TAU * 3 + i));
    c.fillStyle = i === 0 ? "#ffdc41" : "#fff29c";
    c.beginPath();
    c.moveTo(-2, -11);
    c.lineTo(-6, -length);
    c.lineTo(6, -length);
    c.lineTo(2, -11);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  c.restore();
}
function trails(c, t, thrust) {
  c.save();
  c.globalCompositeOperation = "destination-over";
  c.shadowColor = "#307fff";
  c.shadowBlur = 6;
  for (const [i, y] of [65, 77, 87, 171, 183].entries()) {
    const f = (t * 4 + i * 0.37) % 1;
    const x = 27 - 21 * f,
      end = i < 3 ? 102 : 97;
    const g = c.createLinearGradient(x, y, end, y);
    g.addColorStop(0, "#135dff00");
    g.addColorStop(0.52, "#338bff");
    g.addColorStop(0.87, "#bdf6ff");
    g.addColorStop(1, "#3d94ff00");
    c.fillStyle = g;
    c.globalAlpha = thrust * (0.68 + 0.32 * sin(pi * f));
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(end, y - 3);
    c.lineTo(end, y + 4);
    c.closePath();
    c.fill();
  }
  c.restore();
}
