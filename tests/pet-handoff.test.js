import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { companions } from "../pet-assets/catalog.js";
import "../../CodexRestHelp/extension/pet-art.js";

const script = readFileSync(
  new URL("../../CodexRestHelp/extension/pet-handoff.js", import.meta.url),
  "utf8",
);
async function simulate(from, to, mode) {
  const actors = new Set(),
    seen = new Set(),
    frames = [];
  let next,
    done = 0,
    lines = 0;
  const left = mode === "peek";
  const env = {
    window: new EventTarget(),
    innerWidth: 900,
    performance: { now: () => 0 },
    setTimeout,
    clearTimeout,
    requestAnimationFrame(fn) {
      next = fn;
    },
    cancelAnimationFrame() {
      next = null;
    },
    petMotion: {
      ...globalThis.petMotion,
      draw(ctx, img, i) {
        frames.push([img.src, i]);
      },
    },
    petAssets: {
      load(img, id, slot) {
        img.src = slot;
      },
    },
    Image: class {
      async decode() {
        seen.add(this.src);
        if (mode === "fail") throw Error("decode failed");
      }
    },
    document: {
      createElement: () => ({
        style: { transform: "" },
        getContext: () => ({ drawImage() {} }),
        remove() {
          actors.delete(this);
        },
      }),
    },
  };
  runInNewContext(script, env);
  const canvas = { style: { transform: "scaleX(1)" } };
  const cancel = env.startPetHandoff({
    host: {
      getBoundingClientRect: () => ({
        left: left ? 0 : 796,
        right: left ? 80 : 876,
        top: 300,
        width: 80,
      }),
    },
    shadow: {
      append(...elements) {
        for (const el of elements) actors.add(el);
      },
    },
    canvas,
    from: { id: from.id, transform: "scaleX(1)", facing: -1 },
    to,
    nap: mode === "nap",
    tucked: left,
    onLine() {
      lines++;
    },
    done() {
      done++;
    },
  });
  assert.equal(actors.size, 2);
  if (mode === "cancel") cancel();
  await new Promise((r) => setImmediate(r));
  for (let t = 0; next && t < 9000; t += 33) {
    next(t);
    for (const actor of actors)
      assert.doesNotMatch(actor.style.transform, /NaN|undefined/);
  }
  assert.equal(done, 1);
  assert.equal(canvas.style.opacity, "");
  assert.equal(actors.size, 0);
  cancel();
  assert.equal(done, 1);
  if (["fail", "cancel"].includes(mode)) return assert.equal(frames.length, 0);
  assert.equal(lines, left ? 0 : 1);
  for (const [url, i] of frames) {
    assert(seen.has(url));
    const clip = Number(url.match(/-(\d)\.webp$/)[1]);
    assert(Number.isInteger(i) && i >= 0 && i < env.petMotion.counts[clip]);
  }
  for (const actor of [from, to]) {
    const clip = mode === "nap" ? 8 : left ? 7 : 5;
    assert(
      frames.some(([src]) => src === env.petMotion.source(actor.id, clip)),
    );
  }
}
test("六只伙伴的 30 种换班组合使用已有帧并清理临时画布", async () => {
  for (const from of companions)
    for (const to of companions)
      if (from !== to) await simulate(from, to, "normal");
});
test("探头、小睡、快速切换和素材加载失败均能结束交接", async () => {
  for (const mode of ["peek", "nap", "cancel", "fail"])
    await simulate(companions[0], companions[1], mode);
});
