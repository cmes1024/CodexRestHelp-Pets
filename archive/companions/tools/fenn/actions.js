const ease = (x) => 0.5 - 0.5 * cos(pi * Math.max(0, Math.min(1, x)));
globalThis.renderPet = function (a, i, n, c) {
  const t = i / ([0, 4].includes(a) ? n : n - 1),
    phase = t * TAU;
  const pulse = (l, r) => ease(t / l) * ease((1 - t) / r);
  const lift = 1 - cos(phase);
  c.clearRect(0, 0, 240, 240);
  c.save();
  const shadow = c.createRadialGradient(0, 0, 1, 0, 0, 98);
  shadow.addColorStop(0, "#492d2380");
  shadow.addColorStop(1, "#492d2300");
  c.save();
  c.translate(120, 210);
  c.scale(1, 0.085);
  c.fillStyle = shadow;
  c.fillRect(-100, -100, 200, 200);
  c.restore();
  function seated(grin = false, dy = 0, tilt = 0) {
    poseSheet(
      c,
      grin ? "grin" : "rest",
      grin ? 508 : 187,
      537,
      0.533,
      tilt,
      0,
      dy,
    );
  }
  if (a === 6 || a === "slow" || a === "crawl") {
    // Gather the feet before switching to the front-facing seated drawing.
    const stop = a === "crawl" ? (t - 0.79) / 0.21 : (i - 24) / 15;
    const gather = ease(stop / 0.68),
      sit = ease((stop - 0.49) / 0.12);
    if (sit < 1) {
      c.globalAlpha = 1 - sit;
      travel(c, i, a, gather);
    }
    if (sit > 0) {
      c.globalAlpha = sit;
      if (sit < 1) c.globalCompositeOperation = "lighter";
      const dip = ease((stop - 0.44) / 0.18) * ease((1 - stop) / 0.38);
      seated(false, 4 * dip, -0.028 * dip);
    }
  } else if (a === 4 || a === 8) {
    if (a === 4 || t < 0.42)
      poseSheet(c, "nap", 1565, 537, 0.55, 0.008 * sin(phase), 0, -lift * 0.42);
    else
      seated(
        false,
        -3 * sin(((t - 0.42) / 0.58) * pi),
        -0.072 * sin(((t - 0.42) / 0.58) * TAU),
      );
    if (a === 4)
      for (let j = 0; j < 3; j++) {
        const q = (t + j / 3) % 1;
        c.fillStyle = "#9d6929";
        c.globalAlpha = sin(q * pi);
        c.font = "bold " + (10 + 13 * q) + "px Georgia";
        c.fillText("z", 183 + q * 17, 76 - 51 * q);
      }
  } else if (a === 2) {
    if (t < 0.15 || t > 0.83)
      seated(
        t > 0.83 && t < 0.94,
        3 * sin(t < 0.15 ? (t / 0.15) * pi : ((t - 0.83) / 0.17) * pi),
      );
    else {
      const q = (t - 0.15) / 0.68;
      poseSheet(
        c,
        "cheer",
        1189,
        536,
        0.463,
        0.053 * sin(q * TAU),
        0,
        -23 * sin(pi * q) ** 2,
      );
    }
  } else if (a === 5 && t > 0.15 && t < 0.83) {
    poseSheet(
      c,
      "wave",
      832,
      537,
      0.533,
      0.026 * sin(phase * 3),
      0,
      -1.8 * sin(phase) ** 2,
    );
  } else {
    const grin =
      a === 0
        ? t > 0.21 && t < 0.41
        : a === 3
          ? sin(phase * 3) > 0 && t < 0.92
          : a === 5 && t > 0.08 && t < 0.9;
    const angle =
      a === 7
        ? -0.073 * pulse(0.29, 0.39)
        : a === 1
          ? 0.035 * sin(phase)
          : 0.006 * sin(phase);
    seated(grin, -0.59 * lift + (a === 3 ? 1.34 * sin(phase * 4) : 0), angle);
    if (a === 1) {
      const glow = pulse(0.23, 0.24);
      c.globalAlpha = glow;
      c.strokeStyle = "#d9ad52";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(175, 162, 20, 2 * phase, 2 * phase + 2.4);
      c.stroke();
    }
  }
  c.restore();
};
