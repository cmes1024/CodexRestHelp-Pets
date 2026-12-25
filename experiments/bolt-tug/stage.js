// The mock page and its toys are local, non-interactive artwork.
let mode = "date";
const surfaces = {};

function makeToy(name) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 384;
  const g = tile.getContext("2d");
  if (name === "date") {
    g.fillStyle = "#224981";
    g.font = "900 368px Arial";
    g.textAlign = "center";
    g.strokeStyle = "#f7fbff";
    g.lineWidth = 19;
    g.lineJoin = "round";
    g.strokeText("7", 192, 324);
    g.fillText("7", 192, 324);
  } else {
    g.fillStyle = "#fff";
    g.fillRect(0, 35, 384, 310);
    const grad = g.createLinearGradient(0, 43, 0, 300);
    grad.addColorStop(0, "#ffaa81");
    grad.addColorStop(1, "#fff5c9");
    g.fillStyle = grad;
    g.fillRect(13, 48, 358, 268);
    g.fillStyle = "#fffbce";
    g.beginPath();
    g.arc(123, 149, 56, 0, TAU);
    g.fill();
    const hills = [
      [
        "#638d9a",
        [
          [13, 243],
          [85, 182],
          [140, 206],
          [224, 126],
          [371, 220],
        ],
      ],
      [
        "#14455d",
        [
          [13, 277],
          [125, 220],
          [183, 254],
          [286, 176],
          [371, 207],
        ],
      ],
    ];
    for (const [color, points] of hills) {
      g.fillStyle = color;
      g.beginPath();
      for (const p of points) g.lineTo(...p);
      g.lineTo(371, 316);
      g.lineTo(13, 316);
      g.fill();
    }
  }
  const map = new T.CanvasTexture(tile);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const plane = mesh(
    star,
    new T.PlaneGeometry(1.21, 1.21),
    new T.MeshBasicMaterial({
      map,
      side: T.DoubleSide,
      alphaTest: 0.08,
      transparent: true,
    }),
  );
  return plane;
}
surfaces.star = star.children[0];
surfaces.date = makeToy("date");
surfaces.photo = makeToy("photo");
globalThis.setToy = (key) => {
  mode = key;
  for (const [id, m] of Object.entries(surfaces)) m.visible = id === mode;
};

function rounded(g, x, y, w, h, r, c) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function pagePaint(g) {
  const sky = g.createLinearGradient(0, 0, 480, 400);
  sky.addColorStop(0, "#f0f5ff");
  sky.addColorStop(1, "#e2ebfb");
  g.fillStyle = sky;
  g.fillRect(0, 0, 640, 400);
  g.fillStyle = "#c8d7ed";
  for (let x = 12; x < 650; x += 20)
    for (let y = 10; y < 365; y += 20) g.fillRect(x, y, 1.3, 1.3);
  g.fillStyle = "#dbe6f6";
  g.fillRect(0, 366, 640, 34);
  g.fillStyle = "#c6d6eb";
  g.fillRect(0, 365, 640, 1);
  g.save();
  g.shadowColor = "#7293c137";
  g.shadowBlur = 16;
  g.shadowOffsetY = 7;
  rounded(g, 17, 126, 292, 195, 17, "#ffffff");
  g.restore();
  g.fillStyle = "#ecf0f6";
  g.fillRect(17, 168, 292, 1);
  for (let k = 0; k < 3; k++) {
    g.fillStyle = ["#ff9489", "#ffc65a", "#5ed1b5"][k];
    g.beginPath();
    g.arc(39 + 16 * k, 148, 4.5, 0, TAU);
    g.fill();
  }
  rounded(g, 93, 141, 191, 14, 7, "#eff4fa");
  rounded(g, 36, 187, 123, 8, 4, "#bacbe5");
  rounded(g, 36, 204, 211, 6, 3, "#e5ecf7");
  rounded(g, 34, 225, 257, 1, 0, "#eef1f8");
  const date = mode === "date",
    photo = mode === "photo";
  g.font = "600 19px system-ui";
  g.fillStyle = "#233c61";
  g.fillText(date ? "十二月" : photo ? "相册" : "我的收藏", 36, 265);
  g.font = "14px system-ui";
  g.fillStyle = "#7289a8";
  g.fillText(date ? "星期一" : photo ? "日落时分" : "已加星标", 37, 290);
  if (date) {
    g.fillStyle = "#edf3fd";
    g.beginPath();
    g.arc(262, 269, 36, 0, TAU);
    g.fill();
  }
}
function stage(g, state, t) {
  pagePaint(g);
  const [x, y] = state.start;
  const r = (a, b) => shape(t, a, b);
  const lifted = r(1.1, 1.5) * (1 - r(9.85, 10.13));
  if (lifted) {
    g.save();
    g.globalAlpha = lifted;
    g.strokeStyle = "#c7d6ec";
    g.lineWidth = 1.6;
    g.setLineDash([4, 4]);
    g.beginPath();
    if (mode === "photo") g.roundRect(x - 34, y - 25, 68, 50, 4);
    else if (mode === "star")
      for (let i = 0; i < 10; i++) {
        let a = pi * 0.5 + (TAU * i) / 10,
          rr = i % 2 ? 21 : 35;
        g.lineTo(x + rr * cos(a), y - rr * sin(a));
      }
    else {
      g.font = "900 68px Arial";
      g.textAlign = "center";
      g.strokeText("7", x, y + 24);
    }
    g.closePath();
    g.stroke();
    g.restore();
  }
  if (t > 1.1 && t < 3.07) {
    const [px, py] = state.s,
      stretch = limit((px - x) / 33),
      tail = 1 - r(2.87, 3.04);
    const from = x - (mode === "date" ? 11 : 24),
      to = mix(from, px, tail);
    const wd = 10 - 6 * stretch;
    g.save();
    g.globalAlpha = tail * lifted * 0.78;
    g.fillStyle =
      mode === "star" ? "#fcb532" : mode === "photo" ? "#4491af" : "#628aca";
    g.beginPath();
    g.moveTo(from, y - wd);
    g.quadraticCurveTo((from + to) / 2, y + 3, to, py - wd);
    g.lineTo(to, py + wd);
    g.quadraticCurveTo((from + to) / 2, y + 6, from, y + wd);
    g.closePath();
    g.fill();
    g.beginPath();
    g.ellipse(from, y, 3, wd, 0, 0, TAU);
    g.fill();
    g.restore();
  }
}
function accents(g, state, t) {
  const [x, y] = state.start;
  function burst(at, px, py, rad, a, span, color, n) {
    const f = limit((t - at) / 0.29);
    if (f === 1 || !f) return;
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 2.8 * (1 - f);
    g.lineCap = "round";
    for (let k = 0; k < n; k++) {
      const dir = a + (span * k) / (n - 1),
        dx = cos(dir),
        dy = sin(dir),
        r = rad + f * 20;
      g.beginPath();
      g.moveTo(px + dx * r, py + dy * r);
      g.lineTo(px + dx * (r + 11), py + dy * (r + 11));
      g.stroke();
    }
    g.restore();
  }
  burst(2.9, x - 17, y, 14, 2.28, 1.92, "#dd9030", 5);
  burst(4.83, state.s[0], 365, 30, 3.36, 0.65, "#759cc3", 3);
  burst(10.16, x, y, 35, 2.62, 1.22, "#6996c8", 4);
}
