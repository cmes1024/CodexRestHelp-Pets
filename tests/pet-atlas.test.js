import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { companions } from "../shared/catalog.js";
import "../../CodexRestHelp/extension/pet-art.js";

test("每只伙伴的九组动作均指向完整的透明 WebP 图集", () => {
  const motion = globalThis.petMotion;
  assert.equal(motion.counts.length, 9);
  const files = new Set();
  for (const { id } of companions)
    for (const [a, count] of motion.counts.entries()) {
      const name = motion.source(id, a);
      assert.ok(name, id + " " + a);
      assert(!files.has(name), name);
      files.add(name);
      const data = readFileSync(
        new URL("../characters/" + id + "/pet-assets/" + name, import.meta.url),
      );
      assert.equal(data.toString("ascii", 8, 16), "WEBPVP8X", name);
      assert.equal(data.readUInt32LE(4) + 8, data.length, name);
      assert.ok(data[20] & 16, name);
      assert.equal(1 + data.readUIntLE(24, 3), 8 * 240, name);
      assert.equal(
        1 + data.readUIntLE(27, 3),
        Math.ceil(count / 8) * 240,
        name,
      );
    }
});

test("入场步幅跟随位移，停下后才播放收步帧", () => {
  const motion = globalThis.petMotion;
  for (const id of ["bolt", "sprout", "tick"])
    for (const size of [40, 64, 80, 120]) {
      const stop = motion.pathFor(size, id).at(-2)[0];
      let last = motion.walkFrame(0, size, id),
        distance = 0;
      for (let i = 1; i < stop * 1000; i++) {
        const index = motion.walkFrame(i / 1000, size, id);
        assert(index >= 0 && index < 24);
        const delta = (index - last + 24) % 24;
        assert(delta <= 1);
        distance += (((delta * motion.strideFor(id)) / 24) * size) / 240;
        last = index;
      }
      assert(Math.abs(distance - motion.walkDistance(size, id)) < 1.5);
      assert.equal(motion.walkFrame(stop, size, id), 24);
      assert.equal(motion.walkFrame(1, size, id), 39);
    }
});

test("走姿朝向和待机一致，向左向右入场都面朝前方", async () => {
  await import("../shared/walk-frames.js");
  for (const { id } of companions) {
    const stop = new Error("sampled");
    let flip;
    const ctx = {
      clearRect() {},
      save() {},
      translate() {},
      scale(x) {
        flip = Math.sign(x);
        throw stop;
      },
    };
    assert.throws(
      () => globalThis.drawStride(ctx, null, id, 0),
      (err) => err === stop,
    );
    const profile = 1;
    const idle = id === "draco" ? -1 : 1;
    assert.equal(profile * flip, idle, id);
    for (const direction of [-1, 1])
      assert.equal(
        profile * flip * globalThis.petMotion.pageScale(id, direction),
        direction,
        id,
      );
  }
});

for (const id of ["bolt", "sprout", "orbit"]) {
  test(id + " 疲劳入场使用三维图集，其他伙伴保持原有选择", () => {
    const motion = globalThis.petMotion;
    for (const pace of ["slow", "crawl"]) {
      const file = motion.source(id, 6, pace);
      assert.equal(file, "pet-motion-" + id + "-" + pace + ".webp");
      const data = readFileSync(
        new URL("../characters/" + id + "/pet-assets/" + file, import.meta.url),
      );
      assert.equal(1 + data.readUIntLE(24, 3), 1920);
      assert.equal(1 + data.readUIntLE(27, 3), 1200);
      assert.equal(motion.source(id, 0, pace), motion.source(id, 0));
      assert.equal(motion.source("tick", 6, pace), motion.source("tick", 6));
    }
  });

  if (id === "orbit") continue;
  test(id + " 在所有尺寸下都按步频前进，收步留足 600 毫秒", () => {
    const m = globalThis.petMotion;
    for (let size = 40; size <= 120; size++)
      for (const tired of [false, true]) {
        const path = m.pathFor(size, id, tired),
          duration = m.walkDuration(size, id, tired);
        assert(Math.abs((1 - path.at(-2)[0]) * duration - 600) < 0.01);
        const steps =
          (m.walkDistance(size, id) * 480) / (size * m.strideFor(id));
        assert(
          Math.abs((steps * 1000) / (duration - 820) - (tired ? 2.05 : 2.45)) <
            0.002,
        );
        assert.equal(m.walkFrame(1, size, id, path), 39);
      }
    assert.equal(m.walkDuration(64, "tick"), 2400);
  });
}

test("星环按时间播放完整飞行动作，减速后原地回正", () => {
  const m = globalThis.petMotion;
  for (const size of [40, 64, 120]) {
    const path = m.pathFor(size, "orbit");
    const speeds = path
      .slice(1)
      .map(([t, x], j) => (path[j][1] - x) / (t - path[j][0]));
    assert(speeds.every((v, i) => v >= 0 && (!i || v <= speeds[i - 1])));
    assert.equal(speeds.at(-1), 0);
    const frames = Array.from({ length: 101 }, (_, i) =>
      m.walkFrame(i / 100, size, "orbit"),
    );
    assert.deepEqual(
      [...new Set(frames)],
      Array.from({ length: 40 }, (_, i) => i),
    );
  }
});
