import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
test("幼龙九组透明图片资源", () => {
  for (let i = 0; i < 9; i++) {
    const image = readFileSync(
      new URL("../characters/draco/pet-assets/draco-" + i + ".webp", import.meta.url),
    );
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  }
});
