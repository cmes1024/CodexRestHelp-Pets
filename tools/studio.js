const T = THREE,
  pi = Math.PI,
  TAU = pi * 2,
  { sin, cos, pow, abs, sqrt } = Math,
  V = (...v) => new T.Vector3(...v);
const renderer = new T.WebGLRenderer({
  canvas: document.querySelector("canvas"),
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true,
});
renderer.setSize(720, 720, false);
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.2, 65);
camera.position.set(0, 3.4, 18);
camera.lookAt(0, 2.56, 0);
const mat = (color, metalness = 0.2, roughness = 0.25, extra = {}) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, ...extra });
const solid = (color) => new T.MeshBasicMaterial({ color });
const porcelain = new T.MeshPhysicalMaterial({
  color: 0xffedde,
  roughness: 0.27,
  metalness: 0.17,
  clearcoat: 1,
  clearcoatRoughness: 0.13,
});
const gold = mat(0xe6962b, 0.88, 0.2),
  shadowGold = mat(0x8c531b, 0.84, 0.24),
  trim = mat(0x211c23, 0.62, 0.23),
  blue = mat(0x074db2, 0.72, 0.19),
  chrome = mat(0xc8d4f5, 0.9, 0.14);
const glass = mat(0x0d0a13, 0.23, 0.15, { envMapIntensity: 0.46 }),
  onyx = mat(0x080712, 0.25, 0.38),
  pearl = solid(0xeafaff),
  blush = solid(0xff96af);
const cyan = mat(0x0965eb, 0.36, 0.14, { emissive: 0x0046ca }),
  deep = solid(0x1874fc);
function group(parent, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
function mesh(parent, geo, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
const sphere = new T.SphereGeometry(1, 48, 32);
function ball(p, m, x, y, z, a, b = a, c = a) {
  let o = mesh(p, sphere, m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
function ring(p, m, x, y, z, r, b) {
  return mesh(p, new T.TorusGeometry(r, b, 12, 64), m, x, y, z);
}
function disk(p, m, x, y, z, r, h) {
  let o = mesh(p, new T.CylinderGeometry(r, r, h, 64), m, x, y, z);
  o.rotation.x = pi / 2;
  return o;
}
function line(p, m, pts, r, closed = false) {
  const c = new T.CatmullRomCurve3(pts, closed);
  return mesh(
    p,
    new T.TubeGeometry(c, Math.max(16, pts.length * 2), r, 8, closed),
    m,
  );
}
function points(n, f) {
  return Array.from({ length: n + 1 }, (_, i) => f(i / n));
}
function shell(p, m, profile, depth = 1) {
  const path = new T.SplineCurve(profile.map(([y, r]) => new T.Vector2(r, y)));
  const o = mesh(p, new T.LatheGeometry(path.getPoints(72), 64), m);
  o.scale.z = depth;
  return o;
}
function round(p, m, y, r, w, depth = 1) {
  const o = ring(p, m, 0, y, 0, r, w);
  o.rotation.x = pi / 2;
  o.scale.y = depth;
  return o;
}
function glowMap() {
  const n = 128,
    data = new Uint8Array(n * n * 4);
  for (let i = 0; i < n * n; i++) {
    const d = Math.hypot((i % n) - 63.5, ((i / n) | 0) - 63.5) / 64;
    data.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - d) ** 3)], 4 * i);
  }
  const tex = new T.DataTexture(data, n, n);
  tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
const halo = glowMap();
function glow(p, x, y, z, size, color, opacity = 0.9) {
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  s.position.set(x, y, z);
  s.scale.setScalar(size);
  p.add(s);
  return s;
}
function studio() {
  const w = 512,
    h = 256,
    pixels = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const theta = TAU * ((i + 0.5) / w - 0.5),
        phi = pi * ((j + 0.5) / h - 0.5);
      const x = cos(theta) * cos(phi),
        y = sin(phi),
        z = sin(theta) * cos(phi);
      let L = 0.142 + 0.17 * Math.max(0, y) + 0.31 * Math.max(0, -y);
      if (y > 0.68) L += 0.43;
      if (x < -0.35 && z > 0.16 && y > 0.34 && y < 0.78) L += 4.2;
      if (x > 0.28 && x < 0.66 && z > 0.22 && y > 0.38 && y < 0.68) L += 6.2;
      if (z < -0.35 && y > 0.12 && y < 0.54) L += 3;
      if (abs(x) > 0.88 && y > -0.27 && y < 0.36) L += 1.25;
      if (y < -0.36 && y > -0.45) L += 0.55;
      pixels.set(
        [L * (1 - 0.06 * y), L * 0.96, L * (0.94 + 0.22 * y), 1],
        (j * w + i) * 4,
      );
    }
  const hdr = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
  hdr.mapping = T.EquirectangularReflectionMapping;
  hdr.needsUpdate = true;
  const gen = new T.PMREMGenerator(renderer);
  scene.environmentIntensity = 0.63;
  scene.environment = gen.fromEquirectangular(hdr).texture;
  gen.dispose();
  hdr.dispose();
}
studio();
function light(c, x, y, z, k) {
  const l = new T.DirectionalLight(c, k);
  l.position.set(x, y, z);
  scene.add(l);
}
light(0xfff4ed, 4, 7, 4, 0.83);
light(0xc4ceff, -4, 3, -3, 1.17);
light(0xffdeba, 0, -2, 4, 0.36);
const root = group(scene),
  torso = group(root),
  head = group(torso, 0, 1.903, 0);
torso.name = "Body";
head.name = "Head";
const floorShadow = new T.Sprite(
  new T.SpriteMaterial({
    map: halo,
    color: 0x312842,
    depthWrite: false,
    opacity: 0.64,
  }),
);
floorShadow.position.set(0, 0.012, 0);
floorShadow.scale.set(3.35, 0.435, 1);
scene.add(floorShadow);
function finishFrame(c, t, phase, scan, cheer, puff, rest, breathe, resolveCell) {
  renderer.render(scene, camera);
  c.clearRect(0, 0, 240, 240);
  if (resolveCell) c.putImageData(resolveCell(renderer.domElement),0,0);
  else c.drawImage(renderer.domElement, 0, 0, 240, 240);
  c.save();
  if (scan) {
    c.globalAlpha = scan;
    c.strokeStyle = "#51afff";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(120, 107, 88, 2 * phase, 2 * phase + 1.54);
    c.stroke();
  }
  if (cheer)
    for (let j = 0; j < 12; j++) {
      const f = (t - 0.16 - (j % 3) * 0.056) / 0.6;
      if (f <= 0 || f >= 1) continue;
      c.save();
      c.globalAlpha = sin(pi * f);
      c.translate(
        120 + (66 + f * 41) * cos(j * 2.4),
        118 + (59 + f * 40) * sin(j * 2.4) - 23 * sin(pi * f),
      );
      c.rotate(4 * f + j);
      c.fillStyle = j % 2 ? "#2c9aff" : "#ffb638";
      c.fill(new Path2D("M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9"));
      c.restore();
    }
  if (puff || rest)
    for (let j = 0; j < 3; j++) {
      const f = (t + j / 3) % 1;
      c.globalAlpha = sin(pi * f) * (puff || rest);
      if (puff) {
        c.fillStyle = "#a1aabc";
        c.beginPath();
        c.arc(185 + 9 * sin(f * 7), 94 - 72 * f, 3 + 10 * f, 0, TAU);
        c.fill();
      } else {
        c.font = "bold " + (13 + 14 * f) + "px system-ui";
        c.fillStyle = "#367af1";
        c.fillText("z", 182 + 7 * breathe, 73 - 54 * f);
      }
    }
  c.restore();
}
