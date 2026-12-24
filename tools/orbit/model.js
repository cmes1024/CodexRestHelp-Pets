root.name = "Orbit";
floorShadow.material.opacity = 0.25;
head.position.y = 1.51;
const canopy = mat(0x253059, 0.51, 0.105);
ball(head, canopy, 0, 0.19, -0.07, 1.43, 1.176, 1.35);
ball(head, porcelain, 0, -0.102, 0.112, 1.486, 1.18, 1.371);
const dome = new T.MeshPhysicalMaterial({
  color: 0xb9dfff,
  transparent: true,
  opacity: 0.145,
  roughness: 0.087,
  clearcoat: 1,
  depthWrite: false,
});
ball(head, dome, 0, 0.148, -0.096, 1.51, 1.31, 1.44);
const screen = group(head, 0, -0.102, 0.112);
function project(x, y) {
  return 1.371 * sqrt(Math.max(0.01, 1 - (x / 1.486) ** 2 - (y / 1.18) ** 2));
}
function facePoint(t, r, d = 0) {
  const sp = (a) => Math.sign(a) * pow(abs(a), 0.76);
  const x = 1.131 * r * sp(cos(t)),
    y = 0.74 * r * sp(sin(t)) - 0.013;
  return V(x, y, project(x, y) + d + 0.035 * (1 - r * r));
}
const geo = new T.BufferGeometry(),
  pos = [],
  idx = [];
for (let j = 0; j <= 24; j++)
  for (let i = 0; i < 128; i++) {
    const pt = facePoint((TAU * i) / 128, j / 24, 0.035);
    pos.push(...pt.toArray());
    if (j) {
      const a = (j - 1) * 128 + i,
        b = (j - 1) * 128 + ((i + 1) % 128);
      idx.push(a, a + 128, b, b, a + 128, b + 128);
    }
  }
geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
geo.setIndex(idx);
geo.computeVertexNormals();
mesh(screen, geo, glass);
for (const [r, m, w, d] of [
  [1.02, trim, 0.042, 0.016],
  [1, gold, 0.034, 0.049],
  [0.96, onyx, 0.016, 0.04],
])
  line(
    screen,
    m,
    Array.from({ length: 128 }, (_, i) => facePoint((i * TAU) / 128, r, d)),
    w,
    true,
  );
function point(x, y, d = 0.09) {
  return V(x, y, project(x, y) + d);
}
const eyes = [],
  arms = [];
for (const s of [-1, 1]) {
  const p = point(s * 0.491, 0.018);
  const eye = group(screen, ...p.toArray());
  eye.rotation.y = s * 0.34;
  ball(eye, deep, 0, 0, 0, 0.169, 0.244, 0.033);
  ball(eye, pearl, 0, 0, 0.023, 0.139, 0.206, 0.036);
  glow(eye, 0, 0, 0.042, 0.73, 0x397aff);
  const arch = group(screen);
  line(
    arch,
    pearl,
    points(22, (t) =>
      point(0.491 * s + 0.42 * (t - 0.5), 0.013 + 0.14 * sin(t * pi)),
    ),
    0.034,
  );

  const lid = group(screen);
  const curve = points(22, (t) =>
    point(0.491 * s + 0.44 * (t - 0.5), -0.015 - 0.093 * sin(pi * t), 0.112),
  );
  line(lid, deep, curve, 0.052);
  line(
    lid,
    pearl,
    curve.map((v) => v.clone().add(V(0, 0, 0.026))),
    0.033,
  );
  eyes.push({ eye, arch, lid });
  for (let i = 0; i < 3; i++)
    line(
      screen,
      blush,
      points(5, (t) =>
        point(s * (0.66 + 0.063 * i) + 0.046 * t, -0.26 + 0.084 * t),
      ),
      0.014,
    );
  const ear = group(head, s * 1.416, -0.16, 0.16);
  ear.rotation.y = (s * pi) / 2;
  disk(ear, trim, 0, 0, 0, 0.426, 0.18);
  ring(ear, gold, 0, 0, 0.104, 0.36, 0.051);
  disk(ear, shadowGold, 0, 0, 0.113, 0.316, 0.06);
  ball(ear, gold, 0, 0, 0.14, 0.295, 0.295, 0.086);
  disk(ear, trim, 0, 0, 0.222, 0.044, 0.008);
  const shoulder = group(torso, s * 0.796, 0.188, 0.06);
  ball(shoulder, trim, 0, 0, 0, 0.308);
  ball(shoulder, blue, s * 0.065, 0, 0.045, 0.286);
  const arm = group(shoulder, 0, -0.076, 0);
  ball(arm, porcelain, 0, -0.385, 0, 0.308, 0.501, 0.326);
  round(arm, gold, -0.574, 0.296, 0.032);
  round(arm, shadowGold, -0.656, 0.257, 0.04);
  const hand = group(arm, 0, -0.828, 0);
  ball(hand, trim, 0, 0, 0, 0.235);
  disk(hand, gold, 0, -0.01, 0.222, 0.16, 0.045);
  ball(hand, cyan, 0, -0.01, 0.25, 0.11, 0.11, 0.043);
  for (let j = -1; j <= 1; j++)
    ball(hand, porcelain, 0.148 * j, -0.18, 0.016, 0.099, 0.166, 0.135);
  ball(hand, porcelain, -s * 0.203, 0, 0.097, 0.106, 0.133, 0.115);
  arms.push({ s, arm, hand });
}
// A light stroke follows the same curved faceplate in every expression.
function mouthStroke(points, closed = false) {
  const shape = group(screen, 0, -0.13, 1.49);
  const curve = points.map(([x, y]) => point(x, y, 0.12).sub(shape.position));
  line(shape, deep, curve, 0.049, closed);
  line(
    shape,
    pearl,
    curve.map((v) => v.clone().add(V(0, 0, 0.026))),
    0.026,
    closed,
  );
  return shape;
}
const smile = group(screen);
line(
  smile,
  deep,
  points(18, (t) => point(0.21 * (2 * t - 1), -0.112 - 0.073 * sin(pi * t))),
  0.031,
);
line(
  smile,
  pearl,
  points(18, (t) =>
    point(0.21 * (2 * t - 1), -0.112 - 0.073 * sin(pi * t), 0.11),
  ),
  0.017,
);
const laugh = mouthStroke(
  [
    ...points(20, (t) => [-0.222 * cos(pi * t), -0.117 - 0.274 * sin(pi * t)]),
    [0.18, -0.092],
    [0, -0.112],
    [-0.18, -0.092],
  ],
  true,
);
const pout = mouthStroke(
  Array.from({ length: 32 }, (_, i) => [
    0.088 * cos((TAU * i) / 32),
    -0.196 + 0.098 * sin((TAU * i) / 32),
  ]),
  true,
);
const gem = group(head, 0, 0.843, 0.997);
gem.rotation.x = -0.78;
ring(gem, gold, 0, 0, 0, 0.176, 0.034);
ball(gem, blue, 0, 0, 0, 0.167, 0.167, 0.065);
ball(torso, porcelain, 0, -0.25, 0, 0.87, 1.027, 0.854);
round(torso, trim, -0.46, 0.858, 0.051);
round(torso, gold, -0.51, 0.845, 0.023);
const core = group(torso, 0, -0.061, 0.814);
ring(core, gold, 0, 0, 0, 0.267, 0.059);
disk(core, blue, 0, 0, 0.015, 0.215, 0.106);
ball(core, cyan, 0, 0, 0.086, 0.154, 0.154, 0.067);
ball(core, pearl, 0, 0, 0.15, 0.098, 0.098, 0.024);
glow(core, 0, 0, 0.19, 0.78, 0x168aff);
shell(torso, trim, [
  [-1.52, 0.456],
  [-1.35, 0.43],
  [-1.12, 0.49],
]);
round(torso, gold, -1.446, 0.444, 0.027);
round(torso, shadowGold, -1.24, 0.466, 0.032);
const plume = group(torso, 0, -1.475, 0);
for (const [r, h, m] of [
  [0.362, 0.818, cyan],
  [0.227, 0.679, pearl],
]) {
  const jet = mesh(plume, new T.ConeGeometry(r, h, 48), m, 0, -h / 2, 0);
  jet.rotation.x = pi;
  jet.position.z = r < 0.3 ? 0.142 : 0;
  jet.position.x = r < 0.3 ? -0.084 : 0;
}
glow(plume, 0, -0.341, 0.314, 1.53, 0x249aff);
const track = group(root);
const satellites = group(track);
round(track, blue, 0, 2.29, 0.113);
for (const radius of [2.156, 2.424]) round(track, gold, 0, radius, 0.038);
for (let j = 0; j < 4; j++) {
  const spoke = group(satellites);
  spoke.rotation.y = (TAU * j) / 4 + 0.44;
  const pod = group(spoke, 0, 0.093, 2.29);
  ball(pod, gold, 0, 0, 0, 0.235);
  if (j % 2 === 0) {
    ball(pod, blue, 0, 0.105, 0, 0.194);
    round(pod, gold, 0.094, 0.202, 0.023);
  }
}
