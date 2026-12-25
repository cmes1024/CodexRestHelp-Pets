// Landmarks are measured in the first 181 x 362 cell of the original pose sheet.
globalThis.renderCompanion = function (ctx, im, k, a, t) {
  const pi = Math.PI,
    tau = 2 * pi,
    S = Math.sin,
    C = Math.cos;
  const soft = (x) => 0.5 - 0.5 * C(pi * Math.min(1, Math.max(0, x)));
  const pulse = (x, y, u, v) =>
    soft((t - x) / (y - x)) * soft((v - t) / (v - u));
  const w = S(t * tau),
    breath = (1 - C(t * tau)) / 2;
  const greet = a === 5 ? pulse(0, 0.24, 0.74, 1) : 0;
  const rest = a === 4 ? 1 : a === 8 ? 1 - pulse(0, 0.34, 0.65, 1) : 0;
  const sniff = a === 1 ? pulse(0, 0.2, 0.78, 1) : 0;
  const look = a === 7 ? pulse(0, 0.3, 0.68, 1) : 0;
  const puff = a === 3 ? pulse(0, 0.2, 0.64, 1) : 0;
  const jump = a === 2 ? Math.max(0, 1 - ((t - 0.415) / 0.22) ** 2) : 0;
  const cheer = a === 2 ? pulse(0.1, 0.26, 0.65, 0.94) : 0;
  const squash =
    a === 2
      ? pulse(0.04, 0.14, 0.15, 0.24) + 0.62 * pulse(0.54, 0.65, 0.68, 0.8)
      : 0;
  const nod = a === 8 ? pulse(0.32, 0.51, 0.59, 0.93) : 0;
  const blink =
    rest > 0.44 ||
    puff > 0.6 ||
    (a === 0 && ((t > 0.29 && t < 0.34) || (t > 0.8 && t < 0.84))) ||
    cheer > 0.56 ||
    nod > 0.47;
  const tilt =
    look * 13 +
    sniff * 10 * S(2 * pi * t) -
    greet * 6 +
    rest * 9 +
    nod * -11 +
    puff * 4 * S(t * tau * 5);
  const dy = 3 * breath + rest * 9 + squash * 8 - nod * 5,
    dx = sniff * 6 * S(t * tau) + puff * 2 * S(6 * t * tau);
  const wave = greet * (1 + 0.26 * S(3 * tau * t)) + cheer * 0.8 + nod * 0.7;
  const color = [
    "#49acff",
    "#51c4ff",
    "#e4a035",
    "#ffb951",
    "#be7bff",
    "#ffc351",
  ][k];
  function group(x, y, r, f, tx = 0, ty = 0) {
    ctx.save();
    ctx.translate(x + tx, y + ty);
    ctx.rotate((r * pi) / 180);
    ctx.translate(-x, -y);
    f();
    ctx.restore();
  }
  function part(d, x = 0, y = 0) {
    ctx.save();
    ctx.clip(new Path2D(d));
    ctx.drawImage(im, -x, -y, 1086, 362);
    ctx.restore();
  }
  function box(x, y, b, h, ox = 0, oy = 0) {
    part("M" + x + " " + y + "h" + b + "v" + h + "h-" + b + "Z", ox, oy);
  }
  function dot(x, y, r, c, ry = r) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, r, ry, 0, 0, tau);
    ctx.fill();
  }
  function glow(x, y, r, c) {
    let g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, "transparent");
    dot(x, y, r, g);
  }
  function joint(x, y, r) {
    let g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, 0, x, y, r);
    g.addColorStop(0, "#fff2cc");
    g.addColorStop(
      0.5,
      ["#dec391", "#cf843d", "#e5c598", "#a26d2c", "#70426f", "#754325"][k],
    );
    g.addColorStop(1, "#37212b");
    dot(x, y, r, g);
  }
  ctx.clearRect(0, 0, 240, 240);
  ctx.save();
  const z = 240 / (362 * 0.78),
    base = [276, 269, 270, 269, 268, 283][k];
  ctx.translate(120, (base - 36.2) * z - jump * 32);
  ctx.scale(z, z * (1 - 0.055 * squash));
  ctx.translate(-90.5, -base);
  if (k === 0) {
    // Messenger rabbit: ears hinge independently, paw lifts off the satchel.
    part("M8 202L64 197L93 165L146 174L145 286H8Z");
    group(
      113,
      165,
      tilt * 0.65,
      () => {
        group(143, 114, -wave * 18 + 5 * w - tilt * 0.6, () =>
          part("M137 101L150 104L181 142V234H157L148 164Z"),
        );
        group(84, 94, 6 * w + wave * 26 + sniff * 9 * S(t * tau * 3), () =>
          part("M2 78L80 62L99 79L77 97L49 178L24 199H3Z"),
        );
        part(
          "M62 136L76 101L83 71L101 66L123 110L139 86L149 115L152 165L135 176L97 171L64 153Z",
        );
        if (blink)
          part(
            "M82 129Q104 116 118 136L115 151H84ZM137 139L145 128L154 140V159H137Z",
            167,
            2,
          );
      },
      dx,
      dy,
    );
    if (greet) glow(78, 227, 13 * greet, color);
  }
  if (k === 1) {
    // Orbital companion: free flight, independently tracking visor and orbit lights.
    group(
      93,
      179,
      tilt * 0.38 + 3 * w,
      () => {
        part("M0 170L53 164L87 173L140 143H181V280H0Z");
        group(
          98,
          170,
          tilt * 0.45,
          () => {
            part("M24 82H163V163L137 178H42L24 150Z");
            if (blink) part("M80 124H148V158H80Z", 168, 1);
          },
          dx * 0.5,
          dy * 0.5,
        );
        const u = 2 * tau * t;
        if (!rest) {
          glow(98 + 74 * C(u), 193 + 29 * S(u) - 18 * C(u), 12, color);
          glow(98, 252, 13 + 6 * breath, color);
        }
      },
      dx * 0.4,
      7 * w + dy * 0.55 - wave * 9,
    );
  }
  if (k === 2) {
    // Fox: swishing tail, cape, and listening ears.
    group(76, 246, 5 * w + wave * 14 + look * 12, () =>
      part("M0 152H83L71 210L31 247L67 268H0Z"),
    );
    part("M40 227L87 177L140 175L169 214V278H35Z");
    group(120, 196, -4 * w + wave * 17, () =>
      part("M37 234L94 174L125 177L133 218L87 249H35Z"),
    );
    group(
      125,
      173,
      tilt * 0.76,
      () => {
        part("M63 81H180V170L154 185H88Z");
      },
      dx,
      dy,
    );
    if (wave) glow(141, 216, 14 * wave, color);
  }
  if (k === 3) {
    // Owl: two independent wings and a swivelling head.
    part("M68 180L97 161L135 178L141 237L154 275H55V246L79 221Z");
    group(132, 184, -wave * 47 - 3 * breath, () =>
      part("M130 167H170V248L147 245L131 212Z"),
    );
    group(78, 184, 4 * breath + wave * 56 + sniff * 8, () =>
      part("M0 162L71 160L96 178L92 208L62 241L32 270H0Z"),
    );
    group(
      99,
      165,
      tilt * 1.12,
      () => {
        part("M22 86H178V160L134 173L105 181L51 165Z");
        if (blink) part("M64 120H111V160H64ZM117 126H153V156H117Z", 164, 2);
      },
      dx,
      dy,
    );
  }
  if (k === 4) {
    // Dragon: fold the near and far wings at different speeds.
    group(46, 171, 5 * w + wave * 38, () => part("M1 153H48L41 209L1 239Z"));
    group(126, 168, -4 * w - wave * 39, () =>
      part("M118 136H180V224L162 205L144 210L130 203L106 191Z"),
    );
    part(
      "M17 239L43 206L46 161L90 151L120 190L135 227L152 205L170 214L177 238V277H18Z",
    );
    group(
      78,
      160,
      -tilt * 0.85,
      () => {
        part("M15 60H146L132 130L109 154L94 165H48L18 149Z");
        if (blink) part("M49 134L81 129L80 144L54 149Z", 169, 2);
      },
      -dx,
      dy,
    );
    if (cheer || puff) glow(32, 158, 15 * (cheer + puff), "#ec91ff");
  }
  if (k === 5) {
    // Clockwork: wind-up key, rocking bells and a hinged waving arm.
    group(148, 202, w * 8 + sniff * 25, () =>
      part("M146 170H181V225H154L146 203Z"),
    );
    part("M47 173H129L134 226L148 291H36L50 232Z");
    group(126, 185, -wave * 39, () =>
      part("M122 176H146L154 225L154 250H134Z"),
    );
    group(58, 185, 3 * breath + wave * 71, () => {
      joint(56, 188, 11);
      part("M5 180L54 177L56 195L43 224L44 252H3Z");
    });
    group(
      90,
      169,
      tilt * 0.82,
      () => {
        part("M23 58H156V160L134 176H36Z");
        if (blink) part("M62 129H125V156H62Z", 174, 0);
      },
      dx,
      dy,
    );
    glow(87, 208, 5 + 5 * breath, "#ffdc77");
  }
  ctx.restore();
  if (greet) {
    const x = k === 4 ? 35 : 199,
      y = 109 - 12 * S(3 * tau * t);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.26 * w);
    ctx.scale(greet, greet);
    glow(0, 0, 20, color);
    ctx.fillStyle = color;
    ctx.fill(new Path2D("M0 10C-24 -6 -7 -17 0 -8C7 -17 24 -6 0 10"));
    ctx.restore();
  }
  if (a === 1) {
    ctx.save();
    ctx.globalAlpha = sniff;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(120, 123, 95, t * tau * 2, t * tau * 2 + 1.7);
    ctx.stroke();
    glow(
      120 + 95 * C(t * tau * 2 + 1.7),
      123 + 95 * S(t * tau * 2 + 1.7),
      12,
      color,
    );
    ctx.restore();
  }
  if (a == 2)
    for (let j = 0; j < 16; j++) {
      let f = (t - 0.22 - (j % 4) * 0.06) / 0.52;
      if (f < 0 || f > 1) continue;
      let x = 120 + (104 + 10 * S(j)) * C(j * 2.4) * (0.58 + 0.42 * f),
        y = 120 + 95 * S(j * 2.4) * (0.58 + 0.42 * f) - 40 * f + 42 * f * f;
      ctx.save();
      ctx.globalAlpha = S(f * pi);
      ctx.translate(x, y);
      ctx.rotate(f * 4 + j);
      ctx.fillStyle = j % 2 ? color : "#ffc45c";
      ctx.fill(new Path2D("M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9"));
      ctx.restore();
    }
  if (a == 3 || a == 4)
    for (let j = 0; j < 3; j++) {
      let f = (t + j / 3) % 1;
      ctx.save();
      ctx.globalAlpha = S(f * pi) * (a == 3 ? puff : 0.8);
      if (a == 3) dot(183 + 11 * S(f * 7), 107 - 78 * f, 4 + 12 * f, "#9da4bb");
      else {
        ctx.font = "bold " + (13 + 17 * f) + "px system-ui";
        ctx.fillStyle = color;
        ctx.fillText("z", 182 + 10 * w, 87 - 65 * f);
      }
      ctx.restore();
    }
};
