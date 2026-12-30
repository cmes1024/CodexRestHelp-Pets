import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const source = readFileSync(
  new URL("../../CodexRestHelp/extension/pet-explore.js", import.meta.url),
  "utf8",
);
test("小蓝探索图集与三维动作手眼坐标一致", () => {
  const ctx = {};
  runInNewContext(source.replace("const tracks=", "globalThis.data="), ctx);
  const art = readFileSync(
    new URL("../characters/bolt/pet-assets/pet-motion-bolt-explore.webp", import.meta.url),
  );
  assert.equal(ctx.data.length, 205);
  assert.equal(art.readUIntLE(24, 3) + 1, 16 * 240);
  assert.equal(
    art.readUIntLE(27, 3) + 1,
    Math.ceil(ctx.data.length / 16) * 240,
  );
  for (const frame of ctx.data) {
    assert.equal(frame.length, 3);
    for (const pair of frame)
      assert.ok(pair.length === 2 && pair.every((v) => v >= 0 && v <= 240));
  }
});
test("自动探索默认开启，空闲后才尝试，免打扰和换宠取消监听", async () => {
  let now = 0,
    tick,
    checks = 0;
  const listeners = {};
  const env = {
    Date: { now: () => now },
    getSelection: () => ({ isCollapsed: true }),
    clearTimeout() {},
    clearInterval() {
      tick = null;
    },
    setInterval(f) {
      tick = f;
      return 1;
    },
    AbortController,
    window: {
      addEventListener(k, fn, opt) {
        listeners[k] = fn;
        opt.signal.addEventListener("abort", () => delete listeners[k]);
      },
    },
    document: {
      hasFocus: () => true,
      hidden: false,
      activeElement: { closest: () => ({matches: () => false}) },
    },
  };
  runInNewContext(source, env);
  const e = env.createBoltExplorer({
    ready: () => {
      checks++;
      return true;
    },
    notify() {},
  });
  const cmd = { pet: { id: "bolt" }, interactive: true };
  e.configure(cmd);
  assert(tick);
  now = 26000;
  listeners.pointerdown();
  now = 37000;
  listeners.pointermove({ type: "pointermove", target: {} });
  tick();
  assert.equal(checks, 0);
  now = 39000;
  tick();
  assert(checks > 0);
  e.configure({ ...cmd, quiet: true });
  assert(!tick);
  assert.deepEqual(Object.keys(listeners), []);
  e.configure(cmd);
  assert(tick);
  e.configure({ ...cmd, tucked: true });
  assert.deepEqual(Object.keys(listeners), []);
  assert(!tick);
  e.configure(cmd);
  assert(tick);
  e.configure({ ...cmd, interactive: false });
  assert(!tick);
  e.configure(cmd);
  assert(tick);
  e.configure({ ...cmd, pet: { id: "orbit" } });
  assert(!tick);
  assert.deepEqual(Object.keys(listeners), []);
  e.configure({...cmd, managed:true, responsive:true});
  env.document.activeElement = null;
  env.getSelection = () => ({isCollapsed:true});
  now += 5999;
  assert.equal(e.available(),false);
  now++;
  assert.equal(e.available(),true);
  env.getSelection = () => ({isCollapsed:false});
  assert.equal(e.available(),false);
  env.getSelection = () => ({isCollapsed:true});
  listeners.keydown();
  assert.equal(e.available(),false);
  e.configure(null);
  const sprout = {...cmd, pet:{id:"sprout",sproutLife:true}, responsive:true, managed:true};
  e.configure(sprout);
  now += 6000;
  assert.ok(e.available());
  listeners.wheel({type:"wheel"});
  assert.equal(e.available(),false);
  now += 6000;
  assert.ok(e.available());
  e.configure({...sprout,quiet:true});
  assert.equal(e.available(),false);
  e.configure({...sprout,pet:{id:"sprout"}});
  assert.equal(e.available(),false);
  e.configure(null);
});

test("低处抓取和放回的手部坐标贴近脚侧，衔接共用动作", () => {
  const ctx = {};
  runInNewContext(
    source
      .replace("const tracks=", "globalThis.high=")
      .replace("const lowTracks=", "globalThis.low="),
    ctx,
  );
  const art = readFileSync(
    new URL("../characters/bolt/pet-assets/pet-motion-bolt-low.webp", import.meta.url),
  );
  assert.equal(ctx.low.length, 128);
  assert.equal(art.readUIntLE(24, 3) + 1, 16 * 240);
  assert.equal(art.readUIntLE(27, 3) + 1, 8 * 240);
  for (const i of [46, 96]) {
    const [hand, eye] = ctx.low[i];
    assert(hand[1] > 190 && hand[1] > eye[1]);
    assert(hand[0] < 80);
  }
  for (const [a, b] of [
    [71, 72],
    [72, 143],
    [127, 200],
  ]) {
    const [x, y] = ctx.low[a][0],
      [u, v] = ctx.high[b][0];
    assert(Math.hypot(x - u, y - v) < 4);
  }
});
