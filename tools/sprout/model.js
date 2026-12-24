// Carved wood, scalloped acorn cap and a two-colour cable-knit scarf.
root.name = "Sprout";
head.position.y = 1.67;
function grain() {
  const n = 256,
    data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = (TAU * x) / n,
        b = (TAU * y) / n;
      const v =
        217 +
        16 * cos(33 * a + 3 * sin(b * 2) + cos(a * 7)) +
        11 * sin(73 * a + 6 * sin(b)) +
        8 * cos(132 * a + sin(b * 7));
      const i = (y * n + x) * 4;
      data.set([v, v, v, 255], i);
    }
  const tex = new T.DataTexture(data, n, n);
  tex.needsUpdate = true;
  tex.magFilter = T.LinearFilter;
  return tex;
}
const map = grain(),
  wood = (color) =>
    mat(color, 0.07, 0.42, { map, bumpMap: map, bumpScale: 0.012 });
const bark = wood(0xa45b32),
  oak = wood(0xd7894d),
  maple = wood(0xffbd79),
  dark = wood(0x6b381a);
const wool = mat(0x787638, 0.01, 0.91),
  knit = mat(0xb4ae65, 0.01, 0.88),
  green = mat(0x879717, 0.04, 0.52),
  vein = mat(0xd3d853, 0.1, 0.45);
const warm = solid(0xfff4c0),
  pink = solid(0xff9460),
  ink = mat(0x261612, 0.02, 0.59);
const eyes = [],
  limbs = [],
  tails = [];
ball(head, maple, 0, 0, 0, 1.24, 1.03, 1.14);
const mask = group(head, 0, 0.015, 0.577);
ball(mask, oak, 0, 0, 0, 1.055, 0.786, 0.722);
ball(mask, ink, 0, 0, 0.042, 1.03, 0.76, 0.711);
function face(x, y) {
  return V(x, y, 0.068 + 0.711 * sqrt(1 - (x / 1.03) ** 2 - (y / 0.76) ** 2));
}
for (const side of [-1, 1]) {
  const eye = group(mask, ...face(side * 0.433, 0.017).toArray());
  eye.rotation.y = side * 0.31;
  ball(eye, warm, 0, 0, 0, 0.121, 0.188, 0.029);
  glow(eye, 0, 0, 0.018, 0.603, 0xff6f14, 0.95);
  const smile = line(
    mask,
    warm,
    points(24, (t) =>
      face(side * 0.433 + 0.419 * (t - 0.5), -0.023 + 0.123 * sin(pi * t)),
    ),
    0.035,
  );
  const lid = line(
    mask,
    warm,
    points(24, (t) =>
      face(side * 0.433 + 0.418 * (t - 0.5), -0.013 - 0.091 * sin(pi * t)),
    ),
    0.029,
  );
  eyes.push({ eye, smile, lid });
  for (let i = 0; i < 3; i++)
    line(
      mask,
      pink,
      points(3, (t) =>
        face(side * 0.64 + (i - 1) * 0.077 + 0.06 * t, -0.258 + 0.074 * t),
      ),
      0.016,
    );
}
const mouth = line(
  mask,
  solid(0x090403),
  points(14, (t) => face(0.145 * (t - 0.5), -0.043 - 0.035 * sin(t * pi))),
  0.018,
);
const laugh = group(mask, 0, -0.234, 0.765);
ball(laugh, solid(0x532010), 0, 0, 0, 0.172, 0.118, 0.023);
ball(laugh, pink, 0, -0.032, 0.018, 0.131, 0.079, 0.017);
ball(laugh, warm, 0, 0.047, 0.023, 0.153, 0.039, 0.013);
const snore = ring(mask, warm, 0, -0.189, 0.758, 0.047, 0.021);
const cap = group(head, 0, 0.414, 0);
cap.rotation.z = 0.137;
cap.rotation.x = -0.201;
ball(cap, dark, 0, 0.06, 0, 1.49, 0.914, 1.43);
round(cap, dark, -0.115, 1.404, 0.121, 0.96);
for (const [row, num] of [21, 18, 14, 9, 4].entries()) {
  const lat = 0.067 + 0.309 * row;
  for (let j = 0; j < num; j++) {
    const pivot = group(cap);
    pivot.rotation.y = (TAU * (j + 0.5 * (row % 2))) / num;
    const tile = group(pivot, 0, 0.061 + 0.912 * sin(lat), 1.398 * cos(lat));
    tile.rotation.x = -Math.atan(1.54 * Math.tan(lat));
    const width = (4.98 * cos(lat)) / num + 0.034;
    ball(tile, (row + j) % 3 === 0 ? oak : bark, 0, 0, 0, width, 0.27, 0.173);
    ball(tile, gold, 0, -0.179, 0.136, 0.028);
  }
}
const twig = group(cap, 0, 0.91, 0);
line(twig, dark, [V(0, 0, 0), V(-0.055, 0.32, 0), V(-0.22, 0.549, 0)], 0.083);
line(
  twig,
  bark,
  [V(-0.062, 0.273, 0), V(0.053, 0.458, 0), V(0.22, 0.564, 0)],
  0.061,
);
for (const s of [-1, 1]) {
  const leaf = group(twig, s * 0.184, 0.512, 0);
  leaf.rotation.z = s * 0.174;
  leaf.rotation.y = -0.348;
  leaf.scale.setScalar(s < 0 ? 1 : 0.68);
  const surface = (u, v) =>
    V(
      s * 1.32 * u,
      0.127 * sin(pi * u) + v * 0.399 * pow(sin(pi * u), 0.79),
      0.147 * (1 - abs(v)) * sin(pi * u),
    );
  const geom = new T.PlaneGeometry(1, 1, 22, 10);
  for (let i = 0; i < geom.attributes.position.count; i++)
    geom.attributes.position.setXYZ(
      i,
      ...surface((i % 23) / 22, Math.floor(i / 23) / 5 - 1).toArray(),
    );
  geom.computeVertexNormals();
  green.side = T.DoubleSide;
  mesh(leaf, geom, green);
  line(
    leaf,
    vein,
    points(24, (t) => surface(t, 0)),
    0.018,
  );
  for (const k of [-1, 1])
    for (const u of [0.16, 0.36, 0.56])
      line(
        leaf,
        vein,
        points(9, (t) => surface(u + 0.22 * t, k * t * 0.92)),
        0.009,
      );
}
ball(torso, bark, 0, 0.168, 0, 0.841, 0.843, 0.778);
ball(torso, maple, 0, 0.09, 0.252, 0.743, 0.713, 0.627);
const pendant = group(torso, 0, 0.22, 0.902);
ring(pendant, gold, 0, 0.216, 0, 0.068, 0.019);
ball(pendant, mat(0xffc759, 0.44, 0.26), 0, 0, 0, 0.191, 0.237, 0.05);
line(
  pendant,
  dark,
  [V(-0.037, 0.178, 0.038), V(0, 0, 0.052), V(0.046, -0.167, 0.038)],
  0.012,
);
for (const s of [-1, 1])
  line(pendant, dark, [V(0, -0.039, 0.053), V(s * 0.1, 0.076, 0.041)], 0.013);
const scarf = group(torso, 0, 0.866, 0);
for (const s of [-1, 1]) {
  const collar = group(scarf, 0, s * 0.116, 0);
  collar.rotation.z = 0.064 * s;
  round(collar, wool, 0, 1.003, 0.184);
  for (let i = 0; i < 38; i++) {
    const stitch = group(collar);
    stitch.rotation.y = (i * TAU) / 38;
    const loop = ball(stitch, knit, 0, 0, 1.127, 0.062, 0.165, 0.067);
    loop.rotation.z = s * 0.591;
  }
  const tail = group(scarf, -0.598, 0, -0.456);
  tails.push({ tail, s });
  for (let i = -2; i <= 2; i++) {
    line(
      tail,
      i % 2 ? wool : knit,
      points(24, (t) =>
        V(-0.508 * t, 0.108 * i - 0.109 * sin(TAU * t), -1.41 * t),
      ),
      0.066,
    );
    line(
      tail,
      knit,
      [
        V(-0.47, 0.108 * i, -1.41),
        V(-0.544, 0.094 * i, -1.563),
        V(-0.599, 0.116 * i, -1.746),
      ],
      0.041,
    );
  }
  const arm = group(torso, s * 0.825, 0.486, 0.096);
  ball(arm, dark, 0, 0, 0, 0.248);
  ball(arm, bark, 0, -0.424, 0, 0.267, 0.459, 0.289);
  round(arm, gold, -0.524, 0.265, 0.034);
  round(arm, dark, -0.604, 0.25, 0.043);
  ball(arm, oak, 0, -0.756, 0, 0.251, 0.259, 0.268);
  round(arm, gold, -0.765, 0.249, 0.026);
  const leg = group(root);
  ball(leg, dark, 0, 0, 0, 0.253);
  ball(leg, bark, 0, -0.343, 0, 0.265, 0.446, 0.267);
  round(leg, gold, -0.478, 0.249, 0.033);
  const ankle = group(leg, 0, -0.811, 0);
  ball(ankle, bark, 0, -0.059, 0.097, 0.378, 0.29, 0.463);
  const sole = group(ankle, 0, -0.223, 0.097);
  ball(sole, dark, 0, 0, 0, 0.395, 0.13, 0.479);
  round(sole, gold, 0.03, 0.382, 0.018, 1.211);
  limbs.push({ arm, leg, ankle, side: s });
}
