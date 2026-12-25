root.name = "Bolt";
// Seamless ovoid dome, slightly flattened at the chin.
ball(head, porcelain, 0, 0, 0, 1.34, 1.035, 1.17);
function project(x, y) {
  return 1.17 * sqrt(Math.max(0.01, 1 - (x / 1.34) ** 2 - (y / 1.035) ** 2));
}
function facePoint(t, r, d = 0) {
  const sp = (a) => Math.sign(a) * pow(abs(a), 0.76);
  const x = 1.002 * r * sp(cos(t)),
    y = 0.588 * r * sp(sin(t)) - 0.135;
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
mesh(head, geo, glass);
for (const [r, m, w, d] of [
  [1.02, trim, 0.042, 0.016],
  [1, gold, 0.034, 0.049],
  [0.96, onyx, 0.016, 0.04],
])
  line(
    head,
    m,
    Array.from({ length: 128 }, (_, i) => facePoint((i * TAU) / 128, r, d)),
    w,
    true,
  );
function visor(x, y, d = 0.08) {
  return V(x, y, project(x, y) + d);
}
const eyes = [];
for (const side of [-1, 1]) {
  const eye = group(head);
  eyes.push({ eye, side });
  const arch = points(20, (q) =>
    visor(
      side * 0.485 + 0.196 * (q * 2 - 1),
      -0.22 + 0.19 * sin(q * pi) ** 0.76,
      0.063,
    ),
  );
  line(eye, deep, arch, 0.043);
  line(
    eye,
    pearl,
    arch.map((v) => v.clone().add(V(0, 0, 0.024))),
    0.028,
  );
  for (const p of [arch[0], arch.at(-1)])
    ball(eye, pearl, p.x, p.y, p.z + 0.024, 0.028);
  for (let j = 0; j < 4; j++) {
    const p = arch[j * 6 + 1];
    glow(eye, p.x, p.y, p.z + 0.07, 0.39, 0x156dff, 0.54);
  }
  for (let j = 0; j < 3; j++)
    line(
      head,
      blush,
      points(3, (t) =>
        visor(
          side * 0.685 + (j - 1) * 0.058 + 0.037 * t,
          -0.414 + 0.058 * t,
          0.069,
        ),
      ),
      0.011,
    );
  const ear = group(head, side * 1.207, -0.06, 0);
  ear.rotation.y = (side * pi) / 2;
  disk(ear, trim, 0, 0, 0, 0.552, 0.095);
  ring(ear, gold, 0, 0, 0.054, 0.511, 0.019);
  ball(ear, porcelain, 0, 0, 0.091, 0.503, 0.505, 0.232);
  disk(ear, shadowGold, 0, 0, 0.291, 0.308, 0.029);
  ring(ear, chrome, 0, 0, 0.31, 0.293, 0.014);
  disk(ear, blue, 0, 0, 0.321, 0.259, 0.05);
  ring(ear, trim, 0, 0, 0.344, 0.23, 0.022);
  ball(ear, cyan, 0, 0, 0.35, 0.186, 0.19, 0.066);
  glow(ear, 0, 0, 0.416, 0.46, 0x00bfff);
  ring(ear, solid(0x78dfff), 0, 0, 0.395, 0.119, 0.008);
  line(
    head,
    blue,
    points(40, (t) => {
      let x = side * (0.31 + 0.13 * t),
        z = -0.5 + 1.2 * t;
      return V(x, 1.035 * sqrt(1 - (x / 1.34) ** 2 - (z / 1.17) ** 2), z);
    }),
    0.012,
  );
  line(
    head,
    shadowGold,
    points(10, (t) => {
      let x = side * (0.44 + 0.087 * t),
        z = 0.7 + 0.197 * t;
      return V(x, 1.035 * sqrt(1 - (x / 1.34) ** 2 - (z / 1.17) ** 2), z);
    }),
    0.007,
  );
  for (const z of [0.7, 0.897]) {
    const x = side * (z > 0.8 ? 0.527 : 0.44);
    ball(
      head,
      blue,
      x,
      1.035 * sqrt(1 - (x / 1.34) ** 2 - (z / 1.17) ** 2),
      z,
      0.032,
    );
  }
}
line(
  head,
  solid(0x02020a),
  points(10, (t) =>
    visor(0.16 * (t - 0.5), -0.307 - 0.035 * sin(t * pi), 0.085),
  ),
  0.015,
);
line(
  head,
  blue,
  points(16, (t) => {
    const x = 0.88 * (t - 0.5);
    return V(x, 1.035 * sqrt(1 - (x / 1.34) ** 2 - (0.7 / 1.17) ** 2), 0.7);
  }),
  0.014,
);
const ant = group(head, 0, 1, 0.02);
round(ant, trim, 0.03, 0.105, 0.024);
round(ant, blue, 0.05, 0.1, 0.018);
line(
  ant,
  blue,
  [
    V(0, 0, 0),
    V(0.018, 0.24, 0.04),
    V(0.064, 0.46, 0.151),
    V(0.11, 0.65, 0.267),
  ],
  0.045,
);
const beacon = cyan.clone();
ball(ant, beacon, 0.11, 0.68, 0.28, 0.216);
const lightCore = glow(ant, 0.11, 0.68, 0.435, 0.57, 0x008bff, 0.6);
const lightHalo = glow(ant, 0.11, 0.68, 0.28, 0.92, 0x288dff, 0.4);
ball(ant, pearl, 0.16, 0.746, 0.465, 0.029);
// Body, power core and gold panel lines.
shell(
  torso,
  porcelain,
  [
    [-0.45, 0.01],
    [-0.42, 0.21],
    [-0.24, 0.431],
    [0.04, 0.593],
    [0.38, 0.697],
    [0.64, 0.61],
    [0.83, 0.39],
    [0.84, 0.015],
  ],
  0.86,
);
round(torso, trim, 0.85, 0.305, 0.081);
round(torso, gold, 0.91, 0.33, 0.025);
const core = group(torso, 0, 0.37, 0.57);
core.rotation.x = -0.1;
disk(core, trim, 0, 0, 0, 0.256, 0.077);
ring(core, gold, 0, 0, 0.046, 0.239, 0.027);
disk(core, blue, 0, 0, 0.064, 0.204, 0.05);
ring(core, solid(0x9cefff), 0, 0, 0.098, 0.164, 0.012);
ball(core, cyan, 0, 0, 0.093, 0.142, 0.142, 0.053);
glow(core, 0, 0, 0.156, 0.46, 0x00daff);
ball(core, pearl, 0, 0, 0.15, 0.054);
line(
  torso,
  shadowGold,
  [V(0, 0.12, 0.57), V(0, -0.07, 0.467), V(0, -0.32, 0.31)],
  0.009,
);
// Rear surfaces are inferred from the shell and trim on the front.
const rear = group(torso, 0, 0.36, -0.57);
rear.rotation.y = pi;
disk(rear, trim, 0, 0, 0, 0.21, 0.064);
ring(rear, gold, 0, 0, 0.036, 0.197, 0.012);
for (const y of [-0.075, 0, 0.075])
  line(
    rear,
    chrome,
    [V(-0.118, y, 0.038), V(0, y, 0.038), V(0.118, y, 0.038)],
    0.009,
  );
line(
  head,
  shadowGold,
  points(36, (t) => {
    const x = 1.21 * (2 * t - 1),
      y = -0.32;
    return V(x, y, -project(x, y));
  }),
  0.008,
);
const limbs = [];
for (const side of [-1, 1]) {
  line(
    torso,
    shadowGold,
    [
      V(side * 0.25, 0.345, 0.557),
      V(side * 0.39, 0.343, 0.493),
      V(side * 0.6, 0.28, 0.312),
    ],
    0.009,
  );
  ball(torso, gold, side * 0.35, 0.34, 0.502, 0.032);
  const arm = group(torso, side * 0.664, 0.531, 0);
  arm.rotation.z = side * 0.47;
  arm.scale.set(1.04, 1.13, 1.04);
  arm.name = side > 0 ? "Arm.R" : "Arm.L";
  ball(arm, trim, 0, 0, 0, 0.228);
  round(arm, gold, -0.109, 0.201, 0.03);
  const hinge = group(arm, side * 0.202, 0, 0);
  hinge.rotation.y = (side * pi) / 2;
  disk(hinge, gold, 0, 0, 0, 0.145, 0.04);
  disk(hinge, blue, 0, 0, 0.025, 0.106, 0.038);
  shell(arm, porcelain, [
    [-0.861, 0.025],
    [-0.81, 0.166],
    [-0.649, 0.252],
    [-0.326, 0.232],
    [-0.226, 0.195],
    [-0.164, 0.068],
  ]);
  round(arm, trim, -0.66, 0.237, 0.026);
  round(arm, gold, -0.65, 0.241, 0.015);
  ball(arm, trim, -side * 0.082, -0.77, 0.103, 0.124, 0.139, 0.139).name =
    "Hand";
  const badge = group(arm, side * 0.19, -0.59, 0.147);
  badge.rotation.y = side * 0.9;
  disk(badge, gold, 0, 0, 0, 0.091, 0.022);
  disk(badge, blue, 0, 0, 0.017, 0.068, 0.012);
  ring(badge, gold, 0, 0, 0.025, 0.076, 0.013);
  const leg = group(root, side * 0.485, 0, 0);
  leg.name = side > 0 ? "Hip.R" : "Hip.L";
  const ankle = group(leg, 0, -1.043, 0);
  ankle.name = side > 0 ? "Foot.R" : "Foot.L";
  ball(ankle, trim, 0, -0.052, 0.163, 0.351, 0.269, 0.397);
  ball(ankle, porcelain, 0, -0.083, 0.184, 0.345, 0.272, 0.412);
  const sole = group(ankle, 0, -0.265, 0.138);
  shell(
    sole,
    trim,
    [
      [-0.095, 0.01],
      [-0.09, 0.303],
      [-0.064, 0.36],
      [-0.006, 0.37],
      [0.026, 0.35],
      [0.035, 0.31],
    ],
    1.35,
  );
  round(sole, gold, -0.012, 0.369, 0.012, 1.35);
  limbs.push({ leg, ankle, arm, side });
}
// One articulated leg for every Bolt atlas. Foot placement belongs to the
// action. The front shield bisects the two cuffs and never swaps meshes.
const halfLink = 1.043 / 2;
const kneeCaps = limbs.map((limb) => {
  const { leg, side } = limb;
  const thigh = (limb.thigh = group(leg));
  const shin = (limb.shin = group(thigh, 0, -halfLink, 0));
  ball(thigh, trim, 0, 0, 0, 0.314, 0.18, 0.314);
  shell(
    thigh,
    porcelain,
    [
      [-0.497, 0.226],
      [-0.436, 0.333],
      [-0.397, 0.351],
      [-0.225, 0.348],
      [-0.108, 0.319],
      [-0.063, 0.19],
    ],
    1.015,
  );
  round(thigh, gold, -0.11, 0.314, 0.013);
  shell(
    shin,
    porcelain,
    [
      [-0.591, 0.13],
      [-0.52, 0.37],
      [-0.429, 0.398],
      [-0.242, 0.38],
      [-0.102, 0.355],
      [-0.067, 0.31],
    ],
    1.014,
  );
  round(shin, trim, -0.493, 0.393, 0.02);
  round(shin, gold, -0.465, 0.393, 0.012);
  // Recessed graphite core, ceramic front shield and lateral bearing.
  const cap = group(shin);
  ball(cap, mat(0x494953, 0.45, 0.43), 0, 0, 0, 0.324, 0.29, 0.31);
  const hood = mesh(
    cap,
    new T.SphereGeometry(1, 48, 24, 0.16, pi - 0.32, 0.28, pi - 0.56),
    porcelain,
  );
  hood.scale.set(0.321, 0.25, 0.335);
  const hub = group(cap, side * 0.31, 0, 0);
  hub.rotation.y = (side * pi) / 2;
  disk(hub, trim, 0, 0, 0, 0.144, 0.043);
  disk(hub, gold, 0, 0, 0.026, 0.126, 0.025);
  disk(hub, blue, 0, 0, 0.047, 0.091, 0.022);
  ring(hub, gold, 0, 0, 0.056, 0.094, 0.009);
  return cap;
});
function fitBoltLegs(angles) {
  limbs.forEach(({ thigh, shin, ankle }, i) => {
    const dy = -ankle.position.y,
      dz = -ankle.position.z;
    const span = Math.hypot(dy, dz);
    const bend = angles?.[i] ?? Math.acos(Math.min(1, span / (2 * halfLink)));
    // Retain the slight bend from the standing pose. The small adjustment
    // in linkage length is hidden inside the cuffs, not applied to the boot.
    const b = Math.max(0.095, bend);
    const length = span / (2 * cos(b));
    thigh.rotation.x = Math.atan2(dz, dy) - b;
    shin.position.y = -length;
    shin.rotation.x = 2 * b;
    kneeCaps[i].rotation.x = -b;
    if (
      !Number.isFinite(length) ||
      !thigh.visible ||
      !shin.visible ||
      Math.abs(ankle.position.x) > 1e-6
    )
      throw Error("Invalid Bolt linkage");
  });
}
function pose(motion, cycles, breath, angle) {
  const smooth = (t) => 0.5 - 0.5 * cos(pi * Math.max(0, Math.min(1, t)));
  const phase = TAU * cycles;
  root.rotation.y = angle;
  const sideShift = 0.062 * sin(phase) * motion;
  const y = 1.401 - 0.099 * cos(phase) ** 2 * motion;
  torso.position.set(sideShift, y + 0.012 * breath, 0);
  torso.rotation.set(
    0.048 * motion,
    -0.062 * motion * cos(phase),
    -0.028 * motion * sin(phase),
    "XYZ",
  );
  head.rotation.set(
    -0.044 * motion + 0.014 * breath,
    0.078 * motion * cos(phase),
    0.042 * motion * sin(phase),
  );
  ant.rotation.x = 0.056 * motion * sin(phase - 0.6) + 0.016 * breath;
  for (const { leg, ankle, arm, side } of limbs) {
    const u = (cycles + (side === 1 ? 0.5 : 0)) % 1,
      f = Math.max(0, (u - 0.5) * 2),
      lift = sin(f * pi) ** 2;
    const z =
      globalThis.petMotion.boltStride * (0.25 - u + f * f * (3 - 2 * f));
    const arc = Math.asin(z / 1.043);
    const rise = 0.156 * lift * motion;
    leg.position.set(side * 0.485, 0.36 + rise + 1.043 * cos(arc), 0);
    leg.rotation.x = -arc;
    ankle.position.set(0, -1.043, 0);
    ankle.rotation.x = arc + 0.105 * motion * sin(TAU * f) * lift;
    arm.rotation.x = side * 0.49 * motion * -cos(phase);
    arm.rotation.z = side * (0.43 + 0.035 * motion * sin(phase));
  }
  for (const { eye, side } of eyes)
    eye.visible =
      cos(angle + torso.rotation.y + head.rotation.y + side * 0.45) > 0.025;
  fitBoltLegs();
  renderer.render(scene, camera);
}
window.pose = pose;
window.ready = true;

const yawn = ring(
  head,
  pearl,
  0,
  -0.32,
  project(0, -0.32) + 0.094,
  0.065,
  0.015,
);
yawn.visible = false;

const resolveBoltCell = (() => {
  const size = 240;
  // Resolve the 720px render explicitly. WebGL-to-canvas drawImage
  // can sample a single texel per pixel even at high smoothing.
  const src = document.createElement("canvas");
  src.width = src.height = 3 * size;
  const pixels = src.getContext("2d", { willReadFrequently: true });
  const cell = pixels.createImageData(size, size);
  function resolve(c) {
    pixels.clearRect(0, 0, src.width, src.height);
    pixels.drawImage(c, 0, 0);
    const rgba = pixels.getImageData(0, 0, src.width, src.height).data;
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        let r = 0,
          b = 0,
          v = 0,
          a = 0;
        for (let dy = 0; dy < 3; dy++)
          for (let dx = 0; dx < 3; dx++) {
            const i = 4 * ((3 * y + dy) * src.width + 3 * x + dx),
              w = rgba[i + 3];
            r += rgba[i] * w;
            v += rgba[i + 1] * w;
            b += rgba[i + 2] * w;
            a += w;
          }
        const j = 4 * (y * size + x);
        cell.data[j] = r / (a || 1);
        cell.data[j + 1] = v / (a || 1);
        cell.data[j + 2] = b / (a || 1);
        cell.data[j + 3] = a / 9;
      }
    return cell;
  }
  return resolve;
})();
