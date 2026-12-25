import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { companions } from "../shared/catalog.js";
import { selection, change } from "../../CodexRestHelp/extension/companions.js";

test("六只伙伴的缩略图和九组动画完整", () => {
  assert.equal(new Set(companions.map((c) => c.id)).size, 6);
  for (const pet of companions) {
    for (const file of [
      pet.icon,
      ...Array.from({ length: 9 }, (_, i) => pet.prefix + i + ".webp"),
    ]) {
      const data = readFileSync(
        new URL("../characters/" + pet.id + "/pet-assets/" + file, import.meta.url),
      );
      assert.equal(data.toString("ascii", 8, 12), "WEBP");
    }
  }
});
test("升级固定幼龙，跟随模式分别保存主题偏好，跨组选择改为固定", () => {
  let p = { localPets: companions, face: "forest", petSize: 77 };
  const pick = (id) => Object.assign(p, change(p, id));
  assert.equal(selection(p).pet.id, "draco");
  pick("follow");
  assert.equal(selection(p).pet.id, "sprout");
  pick("owl");
  p.face = "flip";
  assert.equal(selection(p).pet.id, "draco");
  pick("tick");
  p.face = "forest";
  assert.equal(selection(p).pet.id, "owl");
  pick("bolt");
  assert.equal(selection(p).mode, "fixed");
  assert.equal(selection(p).pet.id, "bolt");
  pick("random");
  assert.notEqual(selection(p).pet.id, "bolt");
  assert.equal(p.petSize, 77);
  assert.equal(change(p, "bad"), null);
});
test("每日轮换按本地日历，年末和跨轮次也不重复", () => {
  for (const mode of ["daily", "all"]) {
    let prev,
      seen = new Set();
    for (let i = 0; i < 400; i++) {
      const p = {
        localPets: companions,
        face: "swiss",
        petChoice: { mode, seed: 34125 },
      };
      const pet = selection(p, new Date(2026, 11, 1 + i)).pet;
      assert.equal(
        selection(p, new Date(2026, 11, 1 + i, 23, 59)).pet.id,
        pet.id,
      );
      if (mode === "daily") assert.equal(pet.group, "swiss");
      assert.notEqual(prev, pet.id);
      prev = pet.id;
      seen.add(pet.id);
    }
    assert.equal(seen.size, mode === "daily" ? 2 : 6);
  }
});
test("小睡可提前结束或到期自动结束", () => {
  const nap = change({}, "nap");
  assert(selection(nap).napping);
  assert(!selection(nap, new Date(nap.petNap)).napping);
  assert.equal(change(nap, "nap").petNap, 0);
});

test("每个主题仅保留两只，已归档的选择回退到当前主题默认伙伴", () => {
  for (const [face, archived, ids] of [
    ["swiss", "pico", ["bolt", "orbit"]],
    ["forest", "fenn", ["sprout", "owl"]],
    ["flip", "moxi", ["draco", "tick"]],
  ]) {
    assert.deepEqual(
      companions.filter((p) => p.group === face).map((p) => p.id),
      ids,
    );
    for (const mode of ["fixed", "follow"]) {
      const p = {
        localPets: companions,
        face,
        petChoice: { mode, fixed: archived, byFace: { [face]: archived } },
      };
      assert.equal(selection(p).pet.id, ids[0]);
      assert.equal(change(p, archived), null);
    }
  }
});
