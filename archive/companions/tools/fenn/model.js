globalThis.loadFenn = async (url) => {
  const sheet = new Image();
  sheet.src = url;
  await sheet.decode();
  if (sheet.naturalWidth !== 2172 || sheet.naturalHeight !== 724)
    throw Error("Unexpected Fenn sheet");
  globalThis.fennSheet = sheet;
};
// Keep the shared footfall solver, with no meshes or metal fittings.
const legs = [-1, 1].flatMap((s) =>
  [false, true].map((front) => ({
    s,
    front,
    upper: new T.Object3D(),
    lower: new T.Object3D(),
    paw: new T.Object3D(),
  })),
);
function gild(c, path, x, y) {
  const p = new Path2D(path);
  c.strokeStyle = "#744419";
  c.lineWidth = 1.38;
  c.stroke(p);
  c.strokeStyle = "#efbd59";
  c.lineWidth = 0.58;
  c.stroke(p);
  c.beginPath();
  c.arc(x, y, 1.46, 0, TAU);
  c.fillStyle = "#77451f";
  c.fill();
  c.beginPath();
  c.arc(x + 0.22, y - 0.34, 0.87, 0, TAU);
  c.fillStyle = "#ffd577";
  c.fill();
}
function ivory(c, p, g) {
  c.fillStyle = g;
  c.fill(p);
  c.lineWidth = 0.86;
  c.strokeStyle = "#64412f";
  c.stroke(p);
}
function drawFennLeg(c, leg) {
  const { front, upper, lower, paw, s } = leg;
  const project = ({ position: { x, y, z } }) => [
    120 + 40 * (x * cos(petMotion.fennYaw) + z * sin(petMotion.fennYaw)),
    208 - 40 * (y - 0.22) - 3 * s,
  ];
  const [hx, hip] = project(upper),
    hy = hip - (front ? 1 : 9),
    [kx, ky] = project(lower),
    [px, py] = project(paw);
  const dx = px - hx,
    dy = py - 7 - hy,
    len = Math.hypot(dx, dy);
  const bend = Math.max(
    -15,
    Math.min(18, (((kx - hx) * dy - (ky - hy) * dx) / len) * 0.68),
  );
  const w = front ? 15 : 22,
    b = bend,
    m = len * 0.48;
  c.save();
  c.translate(hx, hy);
  c.rotate(-Math.atan2(dx, dy));
  // A single unbroken silhouette from shoulder or haunch to the toes.
  const shape = new Path2D(
    `M${-w} 0 Q${-w * 0.93} -16 0 -16 Q${w} -16 ${w} 0 C${w} ${m} ${b + 10} ${m} 9 ${len + 2} Q0 ${len + 9} -9 ${len + 2} C${b - 9} ${m} ${-w} ${m} ${-w} 0Z`,
  );
  const g = c.createLinearGradient(-w, 0, w, 0);
  ["#90705d", "#d8c1b4", "#f3e5e1", "#fff9ed", "#c9ac99"].forEach((v, i) =>
    g.addColorStop(i / 4, v),
  );
  ivory(c, shape, g);
  c.clip(shape);
  const shade = c.createLinearGradient(0, -10, 0, len);
  shade.addColorStop(0, "#321e0dba");
  shade.addColorStop(0.39, "#39200912");
  shade.addColorStop(0.78, "#f3eafb20");
  shade.addColorStop(1, "#6d3e2455");
  c.fillStyle = shade;
  c.fillRect(-45, -22, 90, len + 40);
  gild(
    c,
    `M${front ? -22 : 24} 1 Q${b * 0.6} ${m * 0.53} ${b * 0.54} ${m} Q${b * 0.53} ${m * 1.39} ${front ? 17 : -17} ${len - 3}`,
    b * 0.54,
    m,
  );
  c.restore();
  // Use the painted toes and ankle from the seated master, pivoting at the paw.
  c.save();
  c.translate(px, py);
  c.rotate(paw.rotation.x);
  c.scale(0.64, 0.59);
  c.translate(-263, -536);
  drawPart(c, "toes");
  c.restore();
}
function paintStride(c, low, settle, bob) {
  c.save();
  c.translate(-12 * settle, 0);
  for (const leg of legs) if (leg.s === 1) drawFennLeg(c, leg);
  c.save();
  c.translate(116, 143 + 29 * low - 40 * bob + 7 * settle);
  const g = c.createLinearGradient(0, -10, 0, 27);
  g.addColorStop(0, "#372913");
  g.addColorStop(0.56, "#dcc5b3");
  g.addColorStop(0.82, "#ebdcd7");
  g.addColorStop(1, "#896852");
  const p = new Path2D("M-51 -9 C-48 34 44 41 51 -8 Q0 -41 -51 -9Z");
  ivory(c, p, g);
  c.clip(p);
  gild(c, "M-19 -2 Q-14 13 4 15 T28 30", 4, 15);
  c.restore();
  for (const leg of legs) if (leg.s === -1) drawFennLeg(c, leg);
  c.restore();
}
const cuts = {
  toes: "M249 518 Q269 496 289 516 Q293 529 285 534 Q265 539 256 533 Q248 531 249 518Z",
  rest: "M6 162H354V553H6Z",
  grin: "M356 164H668V553H356Z",
  wave: "M668 164H1016V553H668Z",
  cheer: "M1017 134H1368V550H1017Z",
  nap: "M1373 275H1759V551H1373Z",
  run: "M1766 197H2160V550H1766Z",
  // Upper body through the lower edge of the cloak, excluding airborne feet.
  cloak:
    "M1766 193H2165V403L2083 401L2057 403L2037 429L2014 441L1975 436L1929 422L1886 414L1848 414L1800 411L1766 392Z",
  watch: "M1981 422L2047 417L2040 437Q2027 476 1992 467Q1973 457 1981 422Z",
};
const masks = Object.fromEntries(
  Object.entries(cuts).map(([k, v]) => [k, new Path2D(v)]),
);
function drawPart(c, key) {
  c.save();
  c.clip(masks[key]);
  c.drawImage(fennSheet, 0, 0);
  c.restore();
}
function poseSheet(c, key, x, y, scale, angle = 0, dx = 0, dy = 0) {
  c.save();
  c.translate(120 + dx, 211 + dy);
  c.rotate(angle);
  c.scale(scale, scale);
  c.translate(-x, -y);
  drawPart(c, key);
  c.restore();
}
function travel(c, i, pace, settle) {
  const crawl = pace === "crawl",
    slow = pace === "slow";
  const t = i / 39,
    walk = crawl ? 0 : 1 - settle,
    low = crawl ? 1 - settle : 0;
  const cycles = Math.min(24, i) / 24 + 0.25,
    step = TAU * cycles,
    drag = TAU * Math.min(4, t / 0.21);
  const bob = 0.069 * walk * sin(step) ** 2 + 0.033 * low * cos(2 * drag);
  stepLegs(legs, petMotion.fennStride, {
    cycles,
    walk,
    wave: 0,
    phase: 0,
    cheer: 0,
    drag,
    low,
    nap: 0,
    gait: !crawl,
    i: crawl || i <= 24 ? i : Math.min(39, 24 + (i - 24) * 1.6),
    bob,
  });
  paintStride(c, low, settle, bob);
  const tilt =
    -0.145 * settle +
    (slow ? 0.102 : 0.0) * walk +
    0.117 * low +
    0.018 * walk * cos(step * 2) +
    0.019 * low * sin(drag);
  const h = 149 - 40 * bob + 23 * low + 6 * settle;
  c.save();
  c.translate(117 - 12 * settle, h);
  c.rotate(tilt);
  c.scale(0.561, 0.561);
  c.translate(-1951, -421);
  drawPart(c, "cloak");
  c.translate(2014, 424);
  c.rotate(-tilt + 0.109 * walk * sin(step - 0.45) + 0.072 * low * sin(drag));
  c.translate(-2014, -424);
  drawPart(c, "watch");
  c.restore();
}
