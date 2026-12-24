// The last cell of each original pose sheet is a profile in mid-stride.
// Coordinates below are in half-resolution source pixels relative to that cell.
globalThis.drawStride = function (ctx, img, id, t, stop = 0) {
  // At rest the feet gather under the hips before the shoulders settle.
  const smooth = (x) =>
    0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, x)));
  const gather = smooth(stop / 0.48);
  const sit = smooth((stop - 0.12) / 0.52);
  const dip = Math.sin(Math.PI * smooth(stop / 0.82));
  const haunch = { draco: 18, fenn: 18, pico: 16 }[id] || 0;
  const pi = Math.PI,
    phase = t * 2 * pi,
    swing = Math.cos(phase) * (1 - gather),
    bob = 4 * Math.sin(phase) ** 2 - dip * 6;
  const [cx, ground, s, ink, metal, shine] = {
    bolt: [86, 298, 0.86, "#4e2d23", "#d6b497", "#fffef7"],
    sprout: [88, 300, 0.92, "#542710", "#ae5a24", "#ffce79"],
    moxi: [86, 283, 0.81, "#211527", "#745582", "#e3c4f0"],
    pico: [83, 280, 0.9, "#71503f", "#d6b799", "#fffffb"],
    orbit: [87, 263, 0.89, "#453454", "#6ea6e8", "#baf4ff"],
    fenn: [81, 274, 0.91, "#6d4a2d", "#dcc09b", "#fffdf6"],
    owl: [78, 261, 0.92, "#492815", "#ae702e", "#ffde8f"],
    draco: [86, 269, 0.9, "#281229", "#694771", "#dca9df"],
    tick: [87, 285, 0.93, "#351925", "#795065", "#ffc053"],
  }[id];
  const base = {
    bolt: 227,
    sprout: 227,
    moxi: 227,
    pico: 204,
    orbit: 201,
    fenn: 198,
    owl: 198,
    draco: 197,
    tick: 209,
  }[id];
  ctx.clearRect(0, 0, 240, 240);
  ctx.save();
  ctx.translate(120, base);
  // Only Moxi faces left in the source stride. The atlas must match idle:
  // Moxi and Draco face left there, so mirror Draco alone at export.

  ctx.scale(id === "draco" ? -s : s, s);
  ctx.translate(-cx, -ground);
  function cut(path, offset = 905) {
    ctx.save();
    ctx.clip(new Path2D(path));
    ctx.drawImage(img, -offset, 0, 1086, 362);
    ctx.restore();
  }
  function pivot(x, y, r, fn, dy = 0) {
    ctx.save();
    ctx.translate(x, y + dy);
    ctx.rotate(r);
    ctx.translate(-x, -y);
    fn();
    ctx.restore();
  }
  function joint(x, y, r) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.5, 0.1, x, y, r);
    for (const [f, c] of [
      [0, shine],
      [0.5, metal],
      [1, ink],
    ])
      g.addColorStop(f, c);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * pi);
    ctx.fill();
  }
  function bone(x, y, u, v, r) {
    const a = Math.atan2(v - y, u - x),
      dx = Math.sin(a) * r,
      dy = -Math.cos(a) * r;
    const g = ctx.createLinearGradient(x + dx, y + dy, x - dx, y - dy);
    for (const [f, c] of [
      [0, ink],
      [0.17, metal],
      [0.34, shine],
      [0.58, metal],
      [1, ink],
    ])
      g.addColorStop(f, c);
    ctx.lineCap = "round";
    ctx.strokeStyle = g;
    ctx.lineWidth = 2 * r;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  // Solve a two-link leg to a planted foot. The swing returns on a raised arc.
  function leg(x, y, foot, offset, bend, r, far = false) {
    const f = (t + offset) % 1,
      up = Math.max(0, (f - 0.5) * 2);
    const stride = globalThis.petMotion.strideFor(id) / s,
      lift = Math.sin(up * pi) ** 2;
    const advance = stride * (0.25 - f + up * up * (3 - 2 * up));
    const shift = smooth((stop - (far ? 0 : 0.075)) / 0.38);
    const planted = foot + advance;
    const target = x + (far ? -1 : 1) * 6;
    const u = planted + (target - planted) * shift,
      v =
        ground -
        (far ? 5 : 0) -
        r * 0.84 -
        lift * (r + 8) * (1 - shift) -
        9 * Math.sin(shift * pi);
    y -= bob;
    if (x - cx < 0) y += haunch * sit;
    const dx = u - x,
      dy = v - y,
      d = Math.hypot(dx, dy);
    const length = Math.hypot((ground - y - r * 0.84) * 0.51, stride * 0.13);
    const flex =
      bend *
      Math.min(14, Math.sqrt(Math.max(0, length * length - (d * d) / 4)));
    const knee = (x + u) / 2 + (dy / d) * flex,
      h = (y + v) / 2 - (dx / d) * flex;
    ctx.save();
    if (far) ctx.filter = "brightness(74%)";
    bone(x, y, knee, h, r * 1.06);
    bone(knee, h, u, v, r * 0.8);
    joint(knee, h, r * 0.81);
    joint(x, y, r * 1.01);
    const toe = {
      bolt: [66, 274, 42, 29],
      sprout: [78, 268, 38, 26],
      tick: [43, 248, 43, 34],

      pico: [108, 249, 29, 27],
      fenn: [124, 247, 32, 22],
      owl: [99, 245, 42, 24],
      draco: [53, 240, 30, 27],
    }[id];
    ctx.save();
    ctx.translate(u, v);
    ctx.rotate(0.28 * Math.sin(up * pi * 2));
    const w = r * (id === "owl" ? 3.35 : 2.65),
      height = r * 1.75;
    ctx.beginPath();
    ctx.ellipse(3, 0, w / 2, height / 2, 0, 0, 2 * pi);
    ctx.clip();
    ctx.drawImage(
      img,
      toe[0] * 2,
      toe[1] * 2,
      toe[2] * 2,
      toe[3] * 2,
      3 - w / 2,
      -height / 2,
      w,
      height,
    );
    ctx.restore();
    ctx.restore();
  }
  function body(fn) {
    ctx.save();
    const adjust =
      {
        draco: -9,
        fenn: -7,
        pico: -8,
        bolt: -4,
        sprout: -4,
        owl: -6,
      }[id] || 0;
    ctx.translate(adjust * sit, 0);
    pivot(
      cx,
      ground - 70,
      -haunch * 0.009 * sit,
      fn,
      -bob + haunch * 0.36 * sit,
    );
    ctx.restore();
  }
  if (id === "bolt") {
    leg(99, 224, 100, 0.5, 1, 15, true);
    body(() => {
      pivot(119, 202, 0.68 - 0.53 * swing, () =>
        cut("M113 204L131 195L138 184L161 185V221L127 229L116 221Z"),
      );
      cut("M63 189L112 187L119 209Q124 239 95 245L55 236Z");
      pivot(90, 180, 0.035 * swing, () =>
        cut("M22 52H169V183L118 192L67 184L21 174Z"),
      );
      pivot(68, 198, -1.19 + 0.59 * swing, () =>
        cut("M19 191L54 175L82 189L73 209L25 225H18Z"),
      );
    });
    leg(76, 232, 73, 0, 1, 15);
  }
  if (id === "sprout") {
    leg(110, 245, 110, 0.5, 1, 14, true);
    body(() => {
      cut("M67 211H131L135 257L92 265L57 250Z");
      pivot(141, 223, 0.94 - 0.56 * swing, () => cut("M141 205H174V246H141Z"));
      pivot(84, 200, 0.12 * swing, () => cut("M0 190L59 180L81 211L39 240H0Z"));
      pivot(99, 211, 0.045 * swing, () =>
        cut("M31 54H180V201L154 211L148 225L86 220L52 204Z"),
      );
      pivot(75, 222, -0.25 + 0.53 * swing, () =>
        cut("M55 204L82 204L99 243L61 251Z"),
      );
    });
    leg(80, 246, 79, 0, 1, 14);
  }
  if (id === "tick") {
    leg(108, 227, 107, 0.5, 1, 15, true);
    body(() => {
      pivot(123, 204, 0.88 - 0.59 * swing, () =>
        cut("M118 196L142 178L165 179L172 199L149 222L117 220Z"),
      );
      cut("M45 178H119L124 217L111 241L66 238L41 230Z");
      pivot(87, 174, 0.055 * swing, () =>
        cut("M20 58H150V168L124 180H48L16 172Z"),
      );
      pivot(57, 194, -1.04 + 0.6 * swing, () =>
        cut("M1 180L39 179L65 187L61 202L8 222H2Z"),
      );
    });
    leg(74, 234, 72, 0, 1, 15);
  }
  if (id === "moxi") drawCatWalk(ctx, img, t, stop, cut, pivot, smooth, s);
  if (id === "pico") {
    leg(55, 214, 61, 0.5, 1, 13, true);
    body(() => {
      cut("M2 171H115L133 189L112 226L61 239L17 218Z");
      pivot(107, 145, 0.034 * swing, () => {
        pivot(92, 100, 0.11 * Math.sin(phase) - 0.42 * sit, () =>
          cut("M-29 90L105 66L114 102L67 132L-29 166Z"),
        );
        cut("M73 95L106 80L157 82L175 180L98 169L73 160Z");
      });
      pivot(62, 207, 0.09 * swing, () =>
        cut("M24 186L70 168L95 197L64 239L19 216Z"),
      );
      pivot(100, 189, 1.09 - 0.54 * swing, () =>
        cut("M87 178L113 174L124 190H162V216H116L85 199Z"),
      );
    });
    leg(61, 221, 72, 0, 1, 14);
  }
  if (id === "fenn") {
    leg(50, 209, 49, 0.5, 1, 9, true);
    leg(112, 213, 117, 0.75, -1, 9, true);
    body(() => {
      pivot(47, 199, 0.16 * Math.sin(phase), () =>
        cut("M-18 113H55L70 185L39 218L-25 181Z"),
      );
      cut("M25 177L118 162L141 198L120 232L40 226Z");
      pivot(116, 182, 0.054 * swing, () =>
        cut("M56 90H170V177L137 191L76 175Z"),
      );
      pivot(114, 188, 0.065 * swing, () =>
        cut("M-10 190L17 154L57 150L120 184L128 202L105 216L50 198L-10 206Z"),
      );
    });
    leg(53, 218, 48, 0, 1, 11);
    leg(109, 218, 118, 0.25, -1, 10);
  }
  if (id === "owl") {
    leg(96, 213, 102, 0.5, 1, 10, true);
    body(() => {
      cut("M37 151H151L158 196L115 226L45 223Z");
      pivot(112, 168, 0.07 * swing, () =>
        cut("M31 79H177V161L131 184L74 169Z"),
      );
      pivot(78, 184, -0.37 + 0.19 * swing, () =>
        cut("M-27 167L42 155L98 172L100 193L58 215L-25 222Z"),
      );
    });
    leg(75, 221, 64, 0, 1, 10);
  }
  if (id === "draco") {
    leg(58, 200, 49, 0.5, 1, 10, true);
    leg(111, 202, 119, 0.75, -1, 10, true);
    body(() => {
      pivot(61, 206, 0.17 * Math.sin(phase) - 0.28 * sit, () =>
        cut("M-15 173L14 158L38 190L70 191L57 217H-14Z"),
      );
      cut("M39 175L112 145L147 168L131 209L103 222L43 217Z");
      pivot(118, 168, 0.04 * swing, () =>
        cut("M72 62H181V181L124 176L98 164L72 152Z"),
      );
      pivot(83, 149, 0.16 * swing + 0.23 * sit, () =>
        cut("M-17 112L76 120L117 138L114 179L85 192L65 177L-12 184Z"),
      );
    });
    leg(60, 203, 51, 0, 1, 11);
    leg(106, 204, 113, 0.25, -1, 10);
  }
  if (id === "orbit") {
    pivot(
      81,
      164,
      0.05 * swing,
      () => {
        cut(
          "M34 137L43 130L54 76H154L168 141L181 163V239L102 252L75 280L47 238L31 233L-18 218L-19 169L24 161Z",
        );
      },
      5 * swing,
    );
  }
  ctx.restore();
};

// Cat profile faces left. Sequence: near hind, near fore, far hind, far fore.
// A planted paw stays fixed in world space for 59% of its cycle.
function drawCatWalk(ctx, img, t, stop, cut, pivot, smooth, scale) {
  const TAU = 2 * Math.PI,
    wave = (q) => Math.sin(TAU * q),
    ease = (x) => smooth(x);
  const sit = ease((stop - 0.08) / 0.52),
    gather = ease(stop / 0.43),
    move = 1 - gather;
  const stride = globalThis.petMotion.strideFor("moxi") / scale;
  const load = (q) => 2.15 * Math.cos(2 * TAU * (q - 0.05)) * move;
  const hips = 204 + load(t) + 34 * sit,
    shoulders = 205 + load(t - 0.21) - 5 * sit;
  const rearX = 123 - 12 * sit,
    frontX = 49 + 15 * sit;
  function link(x, y, u, v, r, end, far) {
    const len = Math.hypot(u - x, v - y);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(v - y, u - x));
    const g = ctx.createLinearGradient(0, -r, 0, r);
    const shades = far
      ? ["#170f1d", "#473650", "#36273f", "#211827", "#110c17"]
      : ["#24192f", "#987ba6", "#644d75", "#392842", "#1c1122"];
    [0, 0.24, 0.45, 0.8, 1].forEach((k, i) => g.addColorStop(k, shades[i]));
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(len * 0.45, -r, len, -end);
    ctx.arc(len, 0, end, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, r);
    ctx.arc(0, 0, r, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "#21152a";
    ctx.stroke();
    if (!far && len > 22) {
      ctx.strokeStyle = "#c49dd7";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(2, -r * 0.53);
      ctx.lineTo(len * 0.56, -end * 0.58);
      ctx.stroke();
    }
    ctx.restore();
  }
  function paw(front, far) {
    const f = (t + (front ? 0.78 : 0) + (far ? 0.5 : 0)) % 1;
    const swing = Math.max(0, (f - 0.59) / 0.41),
      lift = Math.sin(Math.PI * swing) ** 2;
    const dx = stride * (f - 0.295 - swing * swing * (3 - 2 * swing));
    const closing = ease((stop - (far ? 0 : 0.075)) / 0.36);
    const rootX = front ? frontX : rearX,
      rootY = front ? shoulders : hips;
    const toeX =
      (front ? 45 : 124) +
      dx * (1 - closing) +
      (far ? -4 : 3) +
      (front ? 19 : -13) * closing;
    const toeY =
      274 -
      (far ? 6 : 0) -
      lift * (front ? 16 : 13) * (1 - closing) -
      7 * Math.sin(closing * Math.PI);
    const reach = toeX - rootX,
      flex = lift * (1 - closing);
    if (front) {
      // Elbow folds back, wrist curls before the paw reaches ahead.
      const elbowX = rootX + reach * 0.36 + 8 + 6 * flex,
        elbowY = rootY + 25 - 5 * flex;
      const wristX = toeX + 3 + flex * 8,
        wristY = toeY - 11;
      link(rootX, rootY, elbowX, elbowY, 11, 8, far);
      link(elbowX, elbowY, wristX, wristY, 8, 6, far);
      link(wristX, wristY, toeX, toeY, 6, 6, far);
    } else {
      // Stifle points forward, hock behind the paw.
      const kneeX = rootX + reach * 0.34 - 12 - 6 * flex,
        kneeY = rootY + 21 - 7 * flex - 9 * sit;
      const heelX = toeX + 11 + flex * 5 - reach * 0.19,
        heelY = toeY - 20 - 5 * flex + 7 * sit;
      link(rootX, rootY, kneeX, kneeY, 15, 10, far);
      link(kneeX, kneeY, heelX, heelY, 10, 6, far);
      link(heelX, heelY, toeX, toeY, 6, 6, far);
    }
    ctx.save();
    ctx.translate(toeX, toeY);
    ctx.rotate(-0.32 * wave(swing) * (1 - closing));
    if (far) ctx.filter = "brightness(66%)";
    ctx.beginPath();
    ctx.roundRect(-14, -10, 26, 19, [12, 8, 5, 6]);
    ctx.clip();
    ctx.drawImage(img, 106, 536, 54, 46, -14, -10, 26, 19);
    ctx.restore();
  }
  paw(false, true);
  paw(true, true);
  // Let the pelvis, spine and shoulders follow the supporting paws.
  pivot(
    rearX + 9,
    hips - 13,
    0.13 * wave(t - 0.14) * move + 0.25 * sit,
    () => cut("M112 182L118 101H179V180L133 198Z"),
    hips - 203,
  );
  ctx.save();
  ctx.translate(frontX, shoulders);
  ctx.rotate(Math.atan2(hips - shoulders, rearX - frontX));
  ctx.scale(Math.hypot(hips - shoulders, rearX - frontX) / 56, 1);
  ctx.translate(-56, -206);
  cut("M28 184L56 171L115 180L128 206L115 224Q85 236 53 219L25 202Z");
  ctx.restore();
  paw(false, false);
  ctx.save();
  ctx.translate(rearX, hips);
  ctx.rotate(-0.14 * wave(t) * move);
  ctx.beginPath();
  ctx.ellipse(0, 0, 19, 20, 0, 0, TAU);
  ctx.clip();
  ctx.drawImage(img, (905 + 99) * 2, 364, 72, 84, -19, -20, 38, 40);
  ctx.restore();
  paw(true, false);
  ctx.save();
  ctx.translate(frontX, shoulders);
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 15, 0, 0, TAU);
  ctx.clip();
  ctx.drawImage(img, (905 + 52) * 2, 396, 54, 56, -14, -15, 28, 30);
  ctx.restore();
  const nod = move * (1.7 * wave(2 * t - 0.2)) + 5 * Math.sin(Math.PI * sit);
  ctx.save();
  ctx.translate(frontX - 5, 181 + nod - 9 * sit);
  ctx.rotate(-0.06 + 0.025 * wave(2 * t) * move + 0.05 * sit);
  ctx.translate(-54, -183);
  cut("M-22 62H111L97 150L82 175L52 186L-21 181Z");
  ctx.restore();
}
