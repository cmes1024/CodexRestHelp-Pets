import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { companions } from "../pet-assets/catalog.js";

const source = readFileSync(
  new URL("../../CodexRestHelp/extension/pet-art.js", import.meta.url),
  "utf8",
);

test("未拖动时沿用停留侧，拖动后按当前位置就近藏起", () => {
  const env = {};
  runInNewContext(source, env);
  const { peekSide } = env.petMotion;
  assert.equal(peekSide("left"), "left");
  assert.equal(peekSide("right", null), "right");
  assert.equal(peekSide("right", { x: 0.25 }), "left");
  assert.equal(peekSide("left", { x: 0.75 }), "right");
  assert.equal(peekSide("left", { x: 0.5 }), "right");
});

test("探头与返回只用已有步态，正常结束和中断均清理过渡层", async () => {
  for (const { id } of companions) {
    for (const tucked of [true, false]) {
      let tick,
        layer,
        done = 0;
      const frames = [];
      const env = {
        innerWidth: 900,
        performance: { now: () => 0 },
        requestAnimationFrame: (fn) => {
          tick = fn;
        },
        cancelAnimationFrame: () => {
          tick = null;
        },
        setTimeout,
        clearTimeout,
        window: new EventTarget(),
        document: {
          createElement: () => ({
            style: {},
            getContext: () => ({ clearRect() {}, drawImage() {} }),
            remove() {
              layer = null;
            },
          }),
        },
        petAssets: {
          load(img, id, slot) {
            img.src = slot;
          },
        },
        Image: class {
          async decode() {}
        },
      };
      runInNewContext(source, env);
      env.petMotion.draw = (_, sheet, frame) => {
        assert.equal(sheet.src, "pet-motion-" + id + "-6.webp");
        assert(frame >= 0 && frame < 40);
        frames.push(frame);
      };
      const walk = { left: 24, right: 64, top: 200, width: 40 };
      const peek = { left: 0, right: 64, top: 176, width: 64 };
      const canvas = { style: { transform: "scaleX(1)" } };
      const start = () =>
        env.petEdgeTransition({
          host: { getBoundingClientRect: () => (tucked ? peek : walk) },
          from: { rect: tucked ? walk : peek, transform: "scaleX(1)" },
          shadow: {
            append(el) {
              layer = el;
            },
          },
          pet: id,
          tucked,
          canvas,
          done() {
            done++;
          },
        });
      const stop = start();
      await new Promise((resolve) => setImmediate(resolve));
      for (let t = 0; tick && t < 5000; t += 16) tick(t);
      assert.equal(done, 1);
      assert.equal(layer, null);
      assert.equal(canvas.style.opacity, "");
      assert(frames.includes(39) && frames.some((i) => i < 24));
      stop();
      start();
      env.window.dispatchEvent(new Event("resize"));
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(done, 2);
      assert(!tick && !layer);
      assert.equal(canvas.style.opacity, "");
    }
  }
});
