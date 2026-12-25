// Input is a live, one-character range. No text nodes are rewritten.
function borrowQuote(range, box, art, tracks, onFinish) {
  const node = range.startContainer,
    owner = node.parentElement;
  const glyph = range.toString();
  if (!/^["“”]$/.test(glyph) || !CSS.highlights || !window.Highlight) return;
  const rect = range.getBoundingClientRect(),
    style = getComputedStyle(owner);
  const base = box.getBoundingClientRect(),
    size = base.width,
    scale = size / 240;
  const x = rect.left + rect.width / 2,
    y = rect.top + rect.height * 0.25;
  const left = base.left,
    top = base.top;
  if (
    !rect.width ||
    Math.hypot(x - left - size * 0.5, y - top - size * 0.5) > 250 ||
    y < size * 0.64 ||
    y > top + size * 0.45 ||
    x < size * 0.4 ||
    x > innerWidth - size * 0.76
  )
    return;
  const layer = document.createElement("canvas");
  const ratio = Math.min(2, window.devicePixelRatio || 1),
    pad = 2 * size + 50;
  layer.width = layer.height = Math.ceil(pad * 2 * ratio);
  const ox = left + size / 2 - pad,
    oy = top + size / 2 - pad;
  layer.style.cssText =
    "all:initial!important;position:fixed!important;pointer-events:none!important;z-index:2147483647!important;width:" +
    pad * 2 +
    "px!important;height:" +
    pad * 2 +
    "px!important;left:" +
    ox +
    "px!important;top:" +
    oy +
    "px!important";
  layer.setAttribute("aria-hidden", "true");
  document.documentElement.append(layer);
  const g = layer.getContext("2d");
  g.scale(ratio, ratio);
  g.translate(-ox, -oy);
  const key = "crh-bolt-borrowed",
    hilite = new Highlight(range);
  const controller = new AbortController();
  const start = performance.now(),
    prev = box.style.visibility;
  let raf,
    closed = false;
  function restore() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    controller.abort();
    if (CSS.highlights.get(key) === hilite) CSS.highlights.delete(key);
    layer.remove();
    box.style.visibility = prev;
    onFinish();
  }
  for (const event of [
    "pointerdown",
    "keydown",
    "scroll",
    "resize",
    "blur",
    "pagehide",
    "visibilitychange",
    "selectionchange",
    "wheel",
  ])
    window.addEventListener(event, restore, {
      signal: controller.signal,
      capture: true,
      passive: true,
    });
  const font = style.font || style.fontSize + " " + style.fontFamily,
    ink = style.color;
  const offset = (hand) => [
    x - hand[0] * scale - left,
    y - hand[1] * scale - top,
  ];
  const go = offset(tracks[46][0]),
    back = offset(tracks[168][0]);
  function draw(i) {
    const r = range.getBoundingClientRect();
    if (
      !node.isConnected ||
      !box.isConnected ||
      range.toString() !== glyph ||
      Math.abs(rect.left - r.left) > 0.5 ||
      Math.abs(rect.top - r.top) > 0.5 ||
      Math.abs(rect.width - r.width) > 0.5 ||
      document.hidden
    ) {
      restore();
      return;
    }
    const ramp = (a, b) =>
      0.5 -
      0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, (i - a) / (b - a))));
    function arc(begin, peak, end) {
      const u =
        i < peak ? (i - peak) / (peak - begin) : (i - peak) / (end - peak);
      return Math.max(0, 1 - u * u);
    }
    const jump = arc(33, 46, 63),
      leap = arc(152, 168, 182);
    const dx =
        go[0] * ramp(33, 46) * (1 - ramp(46, 63)) +
        back[0] * ramp(152, 168) * (1 - ramp(168, 182)),
      dy = go[1] * jump + back[1] * leap;
    const px = left + dx,
      py = top + dy;
    const [hand, lensA, lensB] = tracks[i].map(([a, b]) => [
      px + a * scale,
      py + b * scale,
    ]);
    g.clearRect(ox, oy, pad * 2, pad * 2);
    g.save();
    g.translate(left + size / 2, top + size * 0.92);
    g.scale(1, 0.095);
    const shadow = g.createRadialGradient(0, 0, 0, 0, 0, size * 0.36);
    shadow.addColorStop(0, "#1a2c4860");
    shadow.addColorStop(1, "#1a2c4800");
    g.fillStyle = shadow;
    g.globalAlpha = 1 - 0.8 * (jump + leap);
    g.fillRect(-size, -size, size * 2, size * 2);
    g.restore();
    g.drawImage(
      art,
      (i % 16) * 240,
      Math.floor(i / 16) * 240,
      240,
      240,
      px,
      py,
      size,
      size,
    );
    if (i < 46 || i >= 168) {
      if (CSS.highlights.get(key) === hilite) CSS.highlights.delete(key);
      return;
    }
    if (CSS.highlights.get(key) !== hilite) CSS.highlights.set(key, hilite);
    const wear = ramp(77, 98) * (1 - ramp(133, 152));
    const glasses = ramp(71, 89) * (1 - ramp(142, 157));
    const lift = ramp(46, 58) * (1 - ramp(157, 168));
    const mx = (lensA[0] + lensB[0]) / 2,
      my = (lensA[1] + lensB[1]) / 2;
    const qx =
      hand[0] * (1 - wear) + mx * wear - lift * (1 - wear) * size * 0.041;
    const qy =
      hand[1] * (1 - wear) +
      my * wear -
      size * (0.068 * lift * (1 - wear) + 0.16 * Math.sin(Math.PI * wear));
    if (i < 56) {
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 3, (y + qy) / 2, qx, qy);
      g.strokeStyle = ink;
      g.lineWidth = 2 * (1 - ramp(47, 56));
      g.stroke();
    }
    g.save();
    g.translate(qx, qy);
    g.rotate(
      Math.atan2(lensB[1] - lensA[1], lensB[0] - lensA[0]) * wear +
        0.16 * Math.sin(i * 0.31) * lift * (1 - wear),
    );
    g.globalAlpha = 1 - glasses;
    g.font = font;
    g.fillStyle = ink;
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    const metric = g.measureText(glyph);
    g.scale(
      1 + 0.36 * lift,
      1 + 0.35 * lift + 0.65 * Math.sin(Math.PI * ramp(46, 56)),
    );
    g.fillText(
      glyph,
      0,
      (metric.actualBoundingBoxAscent - metric.actualBoundingBoxDescent) / 2,
    );
    g.restore();
    if (glasses > 0) {
      g.save();
      g.translate(qx, qy);
      g.rotate(Math.atan2(lensB[1] - lensA[1], lensB[0] - lensA[0]) * wear);
      const d = Math.hypot(lensB[1] - lensA[1], lensB[0] - lensA[0]) * 0.534;
      g.scale(glasses, glasses);
      g.globalAlpha = glasses;
      g.lineCap = "round";
      g.beginPath();
      for (const s of [-1, 1]) {
        g.moveTo(s * d + 0.85 * d, 0);
        g.arc(s * d, 0, d * 0.85, 0, Math.PI * 2);
        g.moveTo(s * 1.85 * d, 0);
        g.lineTo(s * 2.21 * d, -0.25 * d);
      }
      g.moveTo(-0.15 * d, 0);
      g.lineTo(0.15 * d, 0);
      g.lineWidth = Math.max(2.45, d * 0.28);
      g.strokeStyle = "#fff6d6";
      g.stroke();
      g.lineWidth = Math.max(1.45, d * 0.174);
      g.strokeStyle = ink;
      g.stroke();
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(s * d, 0, d * 0.6, 3.6, 4.23);
        g.strokeStyle = "white";
        g.lineWidth = 1.2;
        g.stroke();
      }
      g.restore();
    }
  }
  function tick(now) {
    if (closed) return;
    const i = Math.floor((now - start) * 0.024);
    if (i >= 205) return restore();
    try {
      draw(Math.max(0, i));
    } catch (e) {
      restore();
      throw e;
    }
    if (!closed) raf = requestAnimationFrame(tick);
  }
  box.style.visibility = "hidden";
  tick(start);
  return restore;
}

// The experiment is restricted to static sample text inside its own stage.
function nearbyQuote(stage, box) {
  const base = box.getBoundingClientRect();
  let best = null,
    distance = 250;
  for (const owner of stage.querySelectorAll("[data-borrowable]")) {
    if (
      owner.isContentEditable ||
      owner.closest("a,button,form,[role],[aria-live],pre")
    )
      continue;
    const node = owner.firstChild;
    if (
      !node ||
      node.nodeType !== 3 ||
      owner.childNodes.length !== 1 ||
      node.length > 120
    )
      continue;
    for (const match of node.data.matchAll(/["“”]/g)) {
      const r = new Range();
      r.setStart(node, match.index);
      r.setEnd(node, match.index + 1);
      const b = r.getBoundingClientRect(),
        x = b.x + b.width / 2,
        y = b.y + b.height * 0.25;
      const delta = Math.hypot(
        x - base.x - base.width * 0.5,
        y - base.y - base.height * 0.5,
      );
      if (
        b.width &&
        delta < distance &&
        y < base.top + base.height * 0.45 &&
        document.elementFromPoint(x, y) === owner
      ) {
        best = r;
        distance = delta;
      }
    }
  }
  return best;
}
