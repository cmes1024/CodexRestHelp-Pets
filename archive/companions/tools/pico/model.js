// Pico faces +Z. Each leg has a movable elbow/hock and a planted paw.
root.name = "Pico";
const navy = mat(0x142b61, 0.26, 0.48),
  leather = mat(0x213f85, 0.15, 0.54),
  stitch = mat(0xffbd59, 0.45, 0.34);
const ears = [],
  eyes = [];
head.scale.setScalar(1.075);
ball(head, porcelain, 0, 0, 0, 1.16, 0.93, 1.02);
ball(head, porcelain, 0, -0.32, 0.63, 0.69, 0.47, 0.52);
ball(head, shadowGold, 0, -0.27, 1.153, 0.098, 0.055, 0.055);
for (const side of [-1, 1]) {
  const s = side;
  line(
    head,
    onyx,
    [V(0, -0.3, 1.15), V(0, -0.395, 1.148), V(0.12 * s, -0.46, 1.126)],
    0.016,
  );
  const socket = group(head, 0.64 * s, 0.042, 0.761);
  socket.rotation.y = 0.56 * s;
  ball(socket, gold, 0, 0, 0, 0.401, 0.37, 0.105);
  ball(socket, glass, 0, 0, 0.017, 0.39, 0.35, 0.103);
  const eye = group(socket);
  ball(eye, deep, 0, 0, 0.116, 0.158, 0.217, 0.037);
  ball(eye, pearl, 0, 0, 0.138, 0.112, 0.17, 0.03);
  glow(eye, 0, 0, 0.14, 0.69, 0x278aff, 0.97);
  eyes.push({ s, eye, socket });
  const hinge = group(head, 1.1 * s, -0.05, 0.01);
  hinge.rotation.y = (s * pi) / 2;
  disk(hinge, trim, 0, 0, 0, 0.31, 0.15);
  ring(hinge, gold, 0, 0, 0.086, 0.247, 0.048);
  disk(hinge, navy, 0, 0, 0.09, 0.201, 0.051);
  ring(hinge, shadowGold, 0, 0, 0.12, 0.149, 0.018);
  for (let i = 0; i < 2; i++)
    ball(
      head,
      gold,
      s * (0.74 + i * 0.085),
      -0.35 + i * 0.065,
      0.695 - i * 0.06,
      0.036,
    );
  // Folded ceramic ear with an inset blue panel and stitched cross.
  const bridge = group(head, 0.51 * s, 0.69, -0.12);
  line(
    bridge,
    porcelain,
    [V(0, 0, 0), V(s * 0.29, 0.828, 0), V(s * 0.715, 0.82, 0)],
    0.148,
  );
  ball(bridge, trim, s * 0.56, 0.71, 0, 0.265);
  ball(bridge, gold, s * 0.56, 0.71, 0.11, 0.207);
  disk(bridge, navy, s * 0.56, 0.71, 0.293, 0.105, 0.032);
  const ear = group(bridge, s * 0.68, 0.82, 0);
  ball(ear, porcelain, 0, -1.13, 0, 0.438, 1.34, 0.225);
  ball(ear, gold, 0, -1.19, 0.065, 0.397, 1.226, 0.199);
  ball(ear, leather, 0, -1.19, 0.088, 0.37, 1.187, 0.19);
  ball(ear, porcelain, 0, -0.348, 0.124, 0.397, 0.663, 0.189);
  for (const k of [-1, 1]) {
    line(
      ear,
      stitch,
      [V(k * 0.084, -2.094, 0.213), V(-k * 0.084, -1.91, 0.244)],
      0.019,
    );
    ball(ear, gold, k * 0.24, -0.69, 0.238, 0.037);
  }
  ears.push({ s, ear, bridge });
}
ball(torso, porcelain, 0, 0, 0, 0.81, 0.88, 1.015);
ball(torso, porcelain, 0, 0.46, 0.412, 0.736, 0.788, 0.74);
const tail = group(torso, 0, -0.03, -1.07);
ball(tail, porcelain, 0, 0, 0, 0.445);
round(tail, gold, 0, 0.445, 0.018);
const strapPoints = [
  V(-0.91, 0.24, -0.24),
  V(-0.798, 0.45, 0.34),
  V(-0.57, 0.71, 0.92),
  V(-0.155, 0.93, 1.015),
  V(0.34, 1.08, 0.787),
  V(0.46, 1.08, 0.22),
  V(0.49, 0.67, -0.66),
  V(0, 0.31, -1.05),
  V(-0.91, 0.24, -0.24),
];
line(torso, navy, strapPoints, 0.113);
for (const edge of [-1, 1])
  line(
    torso,
    gold,
    strapPoints.map((p) => V(p.x - 0.04 * edge, p.y + 0.084 * edge, p.z)),
    0.018,
  );
ball(torso, gold, -0.23, 0.89, 1.126, 0.086);
const bag = group(torso, -0.857, 0.16, -0.27);
bag.rotation.y = -pi / 2;
function panel(parent, m, w, h, d, r, z) {
  const shape = new T.Shape(),
    x = w / 2,
    y = h / 2;
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.quadraticCurveTo(x, -y, x, -y + r);
  shape.lineTo(x, y - r);
  shape.quadraticCurveTo(x, y, x - r, y);
  shape.lineTo(-x + r, y);
  shape.quadraticCurveTo(-x, y, -x, y - r);
  shape.lineTo(-x, -y + r);
  shape.quadraticCurveTo(-x, -y, -x + r, -y);
  mesh(
    parent,
    new T.ExtrudeGeometry(shape, {
      depth: d,
      bevelThickness: 0.031,
      bevelSize: 0.029,
      bevelSegments: 4,
    }),
    m,
    0,
    0,
    z,
  );
}
panel(bag, navy, 1.01, 0.787, 0.262, 0.147, -0.12);
const flap = group(bag, 0, 0.166, 0);
panel(flap, gold, 0.991, 0.49, 0.032, 0.132, 0.152);
panel(flap, leather, 0.963, 0.446, 0.051, 0.123, 0.19);
panel(bag, shadowGold, 0.201, 0.321, 0.04, 0.067, 0.243);
panel(bag, gold, 0.169, 0.262, 0.02, 0.055, 0.303);
panel(bag, navy, 0.093, 0.14, 0.02, 0.037, 0.339);
for (const x of [-0.385, 0.385]) ball(bag, gold, x, 0.043, 0.262, 0.032);
const legs = makeLegs(navy);
