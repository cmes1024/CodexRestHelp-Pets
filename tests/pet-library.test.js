import { drawCue, drawLine as pickLine } from "../../CodexRestHelp/extension/pet-dialogue.js";
import { sameDialogue, validateDialogue } from "../../CodexRestHelp/extension/pet-schema.js";
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { companions } from "../shared/catalog.js";
import {
  catalog,
  selection,
  change,
  companionOptions,
} from "../../CodexRestHelp/extension/companions.js";
import { sources } from "../../CodexRestHelp/extension/pet-sources.js";
import {
  inspect,
  prepare,
  digest,
  uniqueBytes,
} from "../../CodexRestHelp/extension/pet-schema.js";

const root = mkdtempSync(join(tmpdir(), "crh-library-"));
after(() => rmSync(root, { recursive: true, force: true }));
execFileSync(process.execPath, ["tools/build-pet-library.js", root]);
const read = async (path) => new Blob([readFileSync(join(root, path))]);
const source = {
  list: () => read("library.json"),
  readManifest: read,
  readAsset: read,
};
const plans = await inspect(source);
const localPets = plans.map((plan) => plan.pet);
const [bolt] = localPets;
const { openings, musings, calendar } = bolt.dialogue;
const drawLine = (...args) => pickLine(bolt.dialogue, ...args);
const cloud = localPets.find((p) => p.id === "pilot/cloud");
const index = JSON.parse(await (await source.list()).text());
const decode = async (blob) => {
  const bytes = Buffer.from(await blob.arrayBuffer());
  return blob.type === "image/png"
    ? { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
    : {
        width: bytes.readUIntLE(24, 3) + 1,
        height: bytes.readUIntLE(27, 3) + 1,
      };
};

function motionSource(id,slot){
 const name={"pet-motion-bolt-4.webp":"sleep","pet-motion-bolt-8.webp":"wake","pet-motion-bolt-seated.webp":"seated","pet-motion-bolt-pickup.webp":"pickup"}[slot];
 return readFileSync("characters/"+id+"/pet-assets/"+(name?"bolt-parts/joint-"+name+".webp":slot));
}
test("小蓝正式图集全部匹配，云朵独立提供低帧率待机", async () => {
  await assert.rejects(prepare(source, plans, decode), /分批安装/);
  const blobs = new Map();
  for(const batch of [plans.slice(0,2),plans.slice(2,3),plans.slice(3)])
    for(const [hash,blob] of await prepare(source,batch,decode)) blobs.set(hash,blob);
  assert.equal(blobs.size, 181);
  for (const [slot, hash] of Object.entries(bolt.refs)) {
    if (
      slot.startsWith("activity:") ||
      ["badge", "still", "icon"].includes(slot)
    )
      continue;
    assert.deepEqual(
      Buffer.from(await blobs.get(hash).arrayBuffer()),
      motionSource(bolt.id,slot),
    );
  }
  assert.equal(cloud.refs.icon, cloud.refs.still);
  assert.equal(cloud.idle.frames, 16);
  assert.equal(cloud.idle.fps, 5);
});

test("空库没有默认宠物，单只安装不会带出其他原版伙伴", () => {
  assert.deepEqual(catalog({}), []);
  const prefs = { petChoice: { fixed: "bolt" } };
  assert.equal(selection(prefs).pet, null);
  const options = companionOptions({ ...prefs, localPets: [bolt] });
  assert.equal(options.pet.assetRevision, bolt.assetRevision);
  assert.deepEqual(
    options.companions.map((p) => p.id),
    ["bolt"],
  );
  assert.equal(options.canRandom, false);
});

test("旧版偏好在空库、部分安装和重装之间保持不变", () => {
  for (const mode of ["fixed", "follow", "all", "daily"]) {
    const prefs = {
      face: "swiss",
      petChoice: { mode, seed: 112, fixed: "bolt", byFace: { swiss: "bolt" } },
      petNap: Date.now() + 10000,
    };
    const before = structuredClone(prefs);
    const empty = companionOptions(prefs);
    assert.equal(empty.pet, null);
    assert.equal(empty.napping, true);
    assert.equal(empty.canRandom, false);
    for (const action of ["fixed", "random", "all", "bolt"])
      assert.equal(change(prefs, action), null);
    const partial = { ...prefs, localPets: [cloud] };
    assert.equal(selection(partial).pet.id, cloud.id);
    assert.equal(change(partial, "random"), null);
    if (mode === "fixed" || mode === "follow") {
      assert.equal(companionOptions(partial).missing, true);
      assert.equal(
        selection({ ...prefs, localPets: [cloud, bolt] }).pet.id,
        "bolt",
      );
    }
    assert.deepEqual(prefs, before);
  }
});

test("主题为空时从已安装集合轮换，只有一只时不产生空选择", () => {
  const two = [bolt, localPets.find((p) => p.id === "orbit")];
  const prefs = { face: "forest", petChoice: { mode: "daily", seed: 42 } };
  const seen = new Set();
  for (let i = 1; i <= 10; i++) {
    const date = new Date(2026, 9, i);
    seen.add(selection({ ...prefs, localPets: two }, date).pet.id);
    assert.equal(
      selection({ ...prefs, localPets: [bolt] }, date).pet.id,
      "bolt",
    );
  }
  assert.equal(seen.size, 2);
});

test("未预注册的伙伴可固定、跟随主题，卸载后安全回退，重装恢复", () => {
  const p = { face: "forest", localPets };
  Object.assign(p, change(p, cloud.id));
  assert.equal(selection(p).pet.id, cloud.id);
  Object.assign(p, change(p, "follow"));
  Object.assign(p, change(p, cloud.id));
  assert.equal(selection(p).pet.id, cloud.id);
  assert.equal(selection({ ...p, localPets: [] }).pet, null);
  assert.equal(selection(p).pet.id, cloud.id);
});

test("用目录来源读取，未实现的网络入口不会发起请求", async () => {
  const files = [];
  for (const path of ["library.json", ...index.entries.map((e) => e.manifest)])
    files.push(
      Object.assign(await read(path), {
        webkitRelativePath: "CodexPets/" + path,
      }),
    );
  assert.deepEqual(
    (await inspect(sources.directory(files))).map((p) => p.pet),
    localPets,
  );
  assert.throws(() => sources.http(), /仅支持本地/);
});

test("清单篡改、越界路径、同名冲突、图片损坏都应拒绝", async () => {
  await assert.rejects(
    inspect({ ...source, readManifest: () => new Blob(["{}"]) }),
    /校验失败/,
  );
  const entry = index.entries.find((e) => e.key === cloud.key);
  const m = JSON.parse(await (await read(entry.manifest)).text());
  m.assets.icon.path = "../icon.png";
  const file = new Blob([JSON.stringify(m)]);
  const invalid = { ...entry, sha256: await digest(file) };
  const list = (entries) => () =>
    new Blob([JSON.stringify({ schema: 1, entries })]);
  await assert.rejects(
    inspect({ ...source, list: list([invalid]), readManifest: () => file }),
    /资源描述无效/,
  );
  await assert.rejects(
    inspect({ ...source, list: list([entry, entry]) }),
    /重复/,
  );
  await assert.rejects(
    prepare({ ...source, readAsset: () => new Blob(["x"]) }, plans.slice(0,2), decode),
    /图片校验失败/,
  );
});

test("全部外置伙伴保留 ID、动作顺序、原图字节及固定与每日轮换结果", async () => {
  const { actions, classicSlots } = await import("../../CodexRestHelp/extension/pet-clips.js");
  const six = localPets.filter((p) => p !== cloud);
  const original = companions;
  assert.equal(six.length, 6);
  assert.deepEqual(
    catalog({ localPets: six }).map((p) => p.id),
    original.map((p) => p.id),
  );
  let sheets = 0;
  for (const p of six) {
    const base = original.find((c) => c.id === p.id);
    assert.equal(base.name, p.name);
    assert.equal(base.group, p.group);
    assert.equal(
      p.refs.icon,
      await digest(new Blob([readFileSync("characters/" + p.id + "/pet-assets/" + (p.id === "sprout" ? "carved/icon.webp" : base.icon))])),
    );
    assert.equal(
      p.refs[p.id + ".png"],
      await digest(new Blob([readFileSync("characters/" + p.id + "/pet-assets/" + (p.id === "sprout" ? "carved/poses.png" : p.id + ".png"))])),
    );
    for (const action of classicSlots(p.id)) {
      const n = actions.indexOf(action);
      const slot =
        "pet-motion-" + p.id + "-" + (n === -1 ? action : n) + ".webp";
      assert.equal(
        p.refs[slot],
        await digest(new Blob([p.id === "sprout" ? readFileSync("characters/sprout/pet-assets/" + (action === "greet" ? "hd/" : "carved/") + action + ".webp") : motionSource(p.id,slot)])),
      );
      if (n >= 0) assert.equal(p.clips[n].slot, slot);
      sheets++;
    }
    for (const mode of ["fixed", "follow", "daily", "all"]) {
      const prefs = {
        face: p.group,
        petChoice: { fixed: p.id, mode, seed: 718 },
      };
      for (let d = 1; d <= 14; d++) {
        const date = new Date(2026, 11, d);
        assert.equal(
          selection({ ...prefs, localPets: companions }, date).pet.id,
          selection({ ...prefs, localPets: [...six].reverse() }, date).pet.id,
        );
      }
    }
  }
  assert.equal(sheets, 63);
});

test("同一公共图片只读取解码一次，按选中集合计费", async () => {
  let reads = 0;
  const selected = plans.slice(0, 2);
  const blobs = await prepare(
    {
      ...source,
      readAsset: (path) => {
        if (path.startsWith("shared/")) reads++;
        return read(path);
      },
    },
    selected,
    decode,
  );
  assert.equal(reads, 1);
  assert.equal(selected[0].pet.refs.badge, selected[1].pet.refs.badge);
  assert.equal(
    uniqueBytes(selected),
    [...blobs.values()].reduce((n, b) => n + b.size, 0),
  );
  assert.equal(
    selected[0].pet.size + selected[1].pet.size - uniqueBytes(selected),
    blobs.get(bolt.refs.badge).size,
  );
  assert.ok(!blobs.has(cloud.refs.icon));
});

async function customSource(change) {
  const entry = index.entries.find((e) => e.key === cloud.key);
  const shared = index.entries.find((e) => e.kind === "shared");
  const content = JSON.parse(await (await read(entry.manifest)).text());
  change(content);
  const file = new Blob([JSON.stringify(content)]);
  const entries = [shared, { ...entry, sha256: await digest(file) }];
  return {
    ...source,
    list: () => new Blob([JSON.stringify({ schema: 1, entries })]),
    readManifest: (path) => (path === entry.manifest ? file : read(path)),
  };
}

test("共享包版本、摘要、导出缺失均阻止安装", async () => {
  for (const modify of [
    (p) => (p.dependencies.base.version = "9.0.0"),
    (p) => (p.dependencies.base.sha256 = "0".repeat(64)),
    (p) => (p.badge = "base:unknown"),
  ])
    await assert.rejects(inspect(await customSource(modify)), /共享/);
});

test("新角色可引用共享图片作为动作，同图不同帧率可复用，支持九组动作", async () => {
  const { actions } = await import("../../CodexRestHelp/extension/pet-clips.js");
  const fixture = await customSource((p) => {
    p.motion.type = "glide";
    for (const name of actions) p.clips[name] ??= { ...p.clips.idle };
    p.clips.hover = {
      asset: "base:badge",
      cell: [16, 16],
      frames: 1,
      columns: 1,
      fps: 1,
    };
  });
  const [plan] = await inspect(fixture);
  assert.equal(Object.keys(plan.pet.clips).length, 9);
  assert.equal(plan.pet.refs.hover, bolt.refs.badge);
  assert.equal(plan.pet.refs.celebrate, plan.pet.refs.idle);
  assert.notEqual(plan.pet.clips[0].fps, plan.pet.clips[2].fps);
  assert.equal((await prepare(fixture, [plan], decode)).size, 3);
});

test("通用动作拒绝越界切片、未知动作、缺失移动图与不安全速率", async () => {
  for (const modify of [
    (p) => (p.clips.idle.columns = 8),
    (p) => (p.clips.idle.fps = 61),
    (p) => (p.clips.bogus = p.clips.idle),
    (p) => (p.motion.type = "walk"),
    (p) => delete p.clips.idle,
  ])
    await assert.rejects(inspect(await customSource(modify)), /尺寸|动作/);
});

test("轻量版目录和发布清单只保留扩展图标，不暴露旧图片路径", async () => {
  const { readdirSync } = await import("node:fs");
  const manifest = JSON.parse(readFileSync("../CodexRestHelp/extension/manifest.json", "utf8"));
  assert.deepEqual(
    readdirSync("../CodexRestHelp/extension", { recursive: true })
      .filter((n) => /\.(webp|png|gif|jpe?g)$/i.test(n))
      .sort(),
    Object.values(manifest.icons).sort(),
  );
  assert.equal(manifest.web_accessible_resources, undefined);
});

test("自主活动可复用本包待机图集，拒绝越界分段", async () => {
  const fixture = (end) =>
    customSource((p) => {
      p.engineMin = "2.1.0";
      const part = { ...p.clips.idle, start: 0, end };
      p.activities = [
        {
          id: "pause",
          weight: 1,
          seconds: [30, 60],
          enter: [part],
          loop: part,
          gestures: [],
        },
      ];
    });
  const [{ pet }] = await inspect(await fixture(1));
  assert.equal(pet.refs[pet.activities[0].loop.slot], pet.refs.idle);
  await assert.rejects(inspect(await fixture(999)), /越界/);
});

test("小蓝、星环和芽芽的活动按素材定义持续，逆向起身，重复通知不重置，滚动次数有限", async () => {
  const { runInNewContext } = await import("node:vm");
  const orbit = localPets.find(p => p.id === "orbit");
  assert.equal(orbit.activities.length,bolt.activities.length);
  assert.equal(orbit.activities.length,18);
  assert.equal(orbit.version,"2.4.1");
  const sprout = localPets.find(p => p.id === "sprout");
  assert.equal(sprout.activities.length,18);
  assert.equal(sprout.version,"2.3.0");
  const lines = [...Object.values(sprout.dialogue.openings), ...Object.values(sprout.dialogue.musings)].flat();
  assert.equal(lines.length,600);
  assert.equal(new Set(lines).size,600);
  assert.equal(sprout.dialogue.musings.idle.length,16);
  assert.ok(sprout.standing.every(c=>c.w===224 && c.h===224));
  assert.deepEqual(sprout.standing.map(c=>[c.slot,c.frames,c.fps]), [
    ["activity:visit",192,24], ["activity:rest",144,24]
  ]);
  for (const companion of [bolt, orbit, sprout]) for (const activity of companion.activities) {
    const initialDelay = companion === bolt ? 8000 : 15000;
    let time = 0,
      next,
      done = false,
      starts = 0;
    const context = {
      setTimeout(fn, ms) {
        next = async () => {
          time += ms;
          await fn();
        };
      },
      clearTimeout() {
        next = null;
      },
    };
    runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js", "utf8"), context);
    const pet = { ...companion, activities: [activity] };
    const frames = [], reactions = [];
    const actor = context.createPetBehavior({
      now: () => time,
      random: () => 0,
      ready: () => true,
      room: () => true,
      load: async (slot) => {
        assert.ok(pet.refs[slot]);
        return slot;
      },
      react(id) { reactions.push([id,frames.at(-1)[1]]); },
      begin() {
        starts++;
      },
      finish() {
        done = true;
      },
      paint(slot, c, i) {
        assert.ok(i >= c.start && i < c.end);
        frames.push([slot, i]);
      },
    });
    actor.configure(pet);
    await next();
    assert.equal(time, initialDelay);
    for (let i = 0; !done && i < 10000; i++) {
      actor.configure(pet);
      await next();
    }
    if (companion === sprout) {
      const {id,cues,loop}=activity;
      assert.deepEqual(frames.map(([,i])=>i),Array.from({length:loop.frames},(_,i)=>i));
      const extra=["siesta","turnip","jam"].includes(id);
      assert.equal(loop.frames,extra ? 496 : 256);
      assert.equal(loop.w,extra ? 336 : 384);
      assert.equal(loop.density,2);
      for (const [slot, frame] of frames) {
        const sheet = loop.sheets.find(s => frame >= s.start && frame < s.end);
        assert.equal(slot, sheet.slot);
        assert.ok(pet.refs[slot]);
      }
      assert.equal(loop.h,loop.w);
      assert.equal(cues[0],Math.round(.35*loop.fps)+(extra?40:0));
      assert.deepEqual(reactions,[[id,cues[0]]]);
      assert.equal(sprout.dialogue.openings[id].length,8);
      const state={};
      for(let cue=1;cue<=3;cue++){
        const lines=Array.from({length:8},()=>drawCue(sprout.dialogue,id,cue,state));
        assert.deepEqual(new Set(lines),new Set(sprout.dialogue.musings[id].slice(cue*8-8,cue*8)));
      }
    }
    if (companion === orbit) {
      const count=activity.id==="bloom"?496:320;
      assert.deepEqual(frames.map(([,i])=>i),Array.from({length:count},(_,i)=>i));
      assert.deepEqual(reactions,activity.id==="nap"?[]:[[activity.id,activity.reaction]]);
      for (const bank of [orbit.dialogue.openings,orbit.dialogue.musings])
        assert.equal(bank[activity.id]?.length,activity.id==="nap"?undefined:2);
    }
    assert.equal(starts, 1);
    assert.ok(done);
    const durationMs = companion === sprout
      ? Math.floor(activity.loop.frames * 1000 / activity.loop.fps)
      : activity.sequence && activity.id === "nap" ? 18500 : activity.seconds[0] * 1000;
    assert.ok(time >= initialDelay + durationMs);
    assert.ok(time < initialDelay + activity.seconds[0] * 1000 + 15000);
    if (companion === bolt) assert.deepEqual(frames[0], frames.at(-1));
    assert.equal(
      frames.filter(([s, i]) => s === "activity:rest" && i === 135).length,
      activity.id === "play" ? 1 : 0,
    );
    actor.configure(null);
    assert.equal(next, null);
  }
});

test("加载中换宠丢弃旧帧，图集失败保留当前待机并延迟重试", async () => {
  const { runInNewContext } = await import("node:vm");
  let next,
    wait,
    resolve,
    closed = 0,
    starts = 0;
  const ctx = {
    setTimeout(fn, ms) {
      next = fn;
      wait = ms;
    },
    clearTimeout() {
      next = null;
    },
  };
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js", "utf8"), ctx);
  const actor = ctx.createPetBehavior({
    random: () => 0,
    now: () => 0,
    ready: () => true,
    room: () => true,
    load: () =>
      new Promise((yes, no) => {
        resolve = (ok) =>
          ok
            ? yes({
                close() {
                  closed++;
                },
              })
            : no(Error("missing"));
      }),
    begin() {
      starts++;
    },
  });
  actor.configure(bolt);
  const late = next();
  actor.configure(cloud);
  resolve(true);
  await late;
  assert.equal(closed, 1);
  assert.equal(next, null);
  actor.configure(bolt);
  const failed = next();
  resolve(false);
  await failed;
  assert.equal(starts, 0);
  assert.equal(wait, 30000);
  assert.equal(actor.active, false);
});

test("后台暂停释放图集，前台恢复同一帧并顺延结束时间", async () => {
  const { runInNewContext } = await import("node:vm");
  let time = 0,
    next,
    closed = 0,
    frame;
  const ctx = {
    setTimeout(fn, ms) {
      next = async () => {
        time += ms;
        await fn();
      };
    },
    clearTimeout() {
      next = null;
    },
  };
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js", "utf8"), ctx);
  const actor = ctx.createPetBehavior({
    random: () => 0,
    now: () => time,
    ready: () => true,
    room: () => true,
    load: async () => ({
      close() {
        closed++;
      },
    }),
    begin() {},
    paint(image, clip, i) {
      frame = i;
    },
  });
  actor.configure(bolt);
  for (let i = 0; i < 70; i++) await next();
  const original = actor.state;
  assert.equal(original.phase, "loop");
  actor.suspend();
  time += 5000;
  actor.suspend();
  assert.equal(next, null);
  assert.equal(closed, 2);
  time += 55000;
  actor.configure(bolt);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(frame, original.index);
  assert.equal(actor.state.end, original.end + 60000);
  actor.configure(null);
  assert.equal(closed, 4);
});

test("小蓝首轮不满足探索条件时不抽长待机，切页保留剩余等待，探索失败立即改选原地活动", async () => {
  const { runInNewContext } = await import("node:vm");
  let time = 0,
    next,
    wait,
    explorations = 0,
    ends = 0,
    ready = false;
  const context = {
    setTimeout(fn, ms) {
      next = fn;
      wait = ms;
    },
    clearTimeout() {
      next = null;
    },
  };
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js", "utf8"), context);
  const advance = async () => {
    time += wait;
    await next();
  };
  const actor = context.createPetBehavior({
    now: () => time,
    random: () => 0.999999,
    ready: () => ready,
    canExplore: () => ends > 0,
    room: () => true,
    load: async (slot) => slot,
    begin() {},
    paint() {},
    finish() {
      ends++;
    },
    explore: async () => {
      explorations++;
      return false;
    },
  });
  actor.configure(bolt);
  assert.ok(wait >= 8000 && wait <= 18000);
  time += 6500;
  actor.suspend();
  time += 90000;
  actor.suspend();
  actor.configure(bolt);
  assert.ok(wait > 11000 && wait <= 11500);
  await advance();
  assert.equal(actor.active, false);
  ready = true;
  await advance();
  assert.equal(actor.state.id, "stand");
  assert.equal(explorations, 0);
  for (let i = 0; i < 5000 && !ends; i++) await advance();
  assert.equal(ends, 1);
  assert.ok(wait >= 8000 && wait <= 20000);
  await advance();
  assert.equal(explorations, 1);
  assert.equal(actor.state.id, "observe");
  actor.configure(null);
  actor.configure({ ...bolt, id: "other" });
  assert.ok(wait > 39000);
  await advance();
  assert.equal(actor.active, false);
  assert.ok(wait > 89000);
  actor.configure(null);
});

test("小蓝四个原站姿和两个微动作按图集连续分段，沿用站立帧率", () => {
  assert.deepEqual(
    bolt.standing.slice(0,4).map((c) => [c.start, c.end]),
    [
      [0, 32],
      [32, 72],
      [72, 104],
      [104, 136],
    ],
  );
  assert.ok(
    bolt.standing.slice(0,4).every(
      (c) => c.fps === 24 && c.frames === 136 && c.slot === "activity:stand",
    ),
  );
  assert.deepEqual(bolt.standing.slice(4).map(c => [c.slot,c.start,c.end,c.fps]),
    [["activity:micro",0,64,24],["activity:micro",64,128,24]]);
  assert.ok(bolt.refs["activity:stand"]);
  assert.ok(localPets.slice(1).every((p) => p.standing.length === (p.id === "sprout" ? 2 : 0)));
});

test("小蓝站姿独立轮换，读书前后可分别停坐观察", async () => {
  const { runInNewContext } = await import("node:vm");
  async function sequence(draws) {
    let next, time = 0, done = false;
    const context = {
      setTimeout(fn, ms) {
        next = () => {
          time += ms;
          return fn();
        };
      },
      clearTimeout() {},
    };
    runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js", "utf8"), context);
    const parts = [];
    const actor = context.createPetBehavior({
      now: () => time,
      random: () => draws.shift() ?? 0,
      ready: () => true,
      room: () => true,
      load: async (slot) => slot,
      begin() {},
      paint(slot, clip, index) {
        assert.ok(bolt.refs[slot]);
        assert.ok(index >= clip.start && index < clip.end);
        if (parts.at(-1) !== clip) parts.push(clip);
      },
      finish() {
        done = true;
      },
    });
    actor.configure(bolt);
    for (let i = 0; !done && i < 8000; i++) await next();
    assert.ok(done);
    return parts;
  }
  for (const index of [4,5]) {
    const poses = await sequence([0,.95,(index+.5)/bolt.standing.length]);
    assert.equal(poses[0],bolt.standing[index]);
    assert.equal(poses[1].slot,bolt.clips[0].slot);
    assert.notEqual(poses[2],poses[0]);
  }
  const standing = await sequence([0, 0.95]);
  const gestures = standing.filter((c) => bolt.standing.includes(c));
  assert.ok(gestures.length >= 3);
  assert.ok(gestures.every((c, i) => c !== gestures[i - 1]));
  assert.ok(standing.every((c) => gestures.includes(c) || c.slot === bolt.clips[0].slot));
  const [sit, book] = bolt.activities[0].enter;
  const watch = bolt.activities.find((a) => a.id === "observe").loop;
  for (const enter of [0, 0.9]) {
    for (const exit of [0, 0.9]) {
      const parts = await sequence([0, 0, enter, exit]);
      assert.deepEqual(parts.slice(0, 2), [sit, enter ? watch : book]);
      assert.deepEqual(parts.slice(-2), [exit ? watch : book, sit]);
    }
  }
});

test("小蓝 2.6 根据输入、空闲和诊断串联活动，按自然接点唤醒", async () => {
  const { runInNewContext } = await import("node:vm");
  let time = 0, next, reminders = 0;
  const env = {
    setTimeout(fn, ms) { next = () => { time += ms; return fn(); }; },
    clearTimeout() { next = null; },
  };
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js", "utf8"), env);
  const actor = env.createPetBehavior({
    now: () => time, random: () => 0, ready: () => true, room: () => true,
    load: async slot => slot, begin() {}, paint() {}, finish() {},
    remind: () => reminders++,
  });
  function reset() {
    actor.configure(null);
    actor.configure(bolt);
  }
  async function until(check) {
    for (let i = 0; i < 6000 && !check(); i++) await next();
    assert.ok(check());
  }
  reset();
  assert.equal(actor.responsive, true);
  for (let n = 0; n < 10; n++) actor.signal("typing");
  await next();
  assert.equal(actor.state.id, "work");
  await until(() => actor.state?.id === "exercise");
  reset();
  await next();
  assert.equal(actor.state.id, "read");
  await until(() => actor.state?.phase === "warmup");
  assert.equal(actor.state.id, "rest");
  reset();
  actor.signal("near");
  await next();
  assert.equal(actor.state.id, "observe");
  actor.signal("errors");
  assert.equal(actor.state.id, "observe");
  await until(() => actor.state?.id === "think");
  reset();
  time += 110000;
  await next();
  assert.equal(actor.state.id, "dream");
  time += 75000;
  await until(() => actor.state?.id === "nap" && actor.state.phase === "loop");
  actor.signal("input");
  await until(() => !actor.active);
  reset();
  for (let minute = 0; minute <= 25; minute++) {
    actor.signal("input");
    time += 60000;
  }
  assert.equal(reminders, 1);
  await next();
  assert.equal(actor.state.id, "exercise");
  actor.configure(localPets[1]);
  assert.equal(actor.responsive, false);
  actor.configure(null);
});

test("小蓝运动与饮食按动作独立解码，运动后喝水，消耗累积后吃饭", async () => {
  const { runInNewContext } = await import("node:vm");
  const ids = ["kick", "swim", "dance", "toss", "drink", "eat"];
  const extra = bolt.activities.filter(a => ids.includes(a.id));
  assert.equal(extra.length, 6);
  assert.equal(new Set(extra.map(a => a.loop.slot)).size, 6);
  for (const p of localPets.slice(1)) {
    const sharedNames=ids.filter(id=>p.refs["activity:"+id]);
    assert.deepEqual(sharedNames,p.id==="orbit" ? ["toss"] : []);
    for(const id of sharedNames) assert.notEqual(p.refs["activity:"+id],bolt.refs["activity:"+id]);
  }
  for (const id of ids.slice(0,4)) {
    let time = 0, next, done = 0;
    const context = {
      setTimeout(fn,ms) { next = () => { time += ms; return fn(); }; },
      clearTimeout() { next = null; },
    };
    runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js","utf8"),context);
    const actor = context.createPetBehavior({
      ready: () => true, room: () => true, now: () => time, random: () => 0,
      load: async s => s, begin() {}, paint() {}, finish() { done++; },
    });
    // Deterministic draws alternate the first sport with the queued drink.
    actor.configure({...bolt, activities: [
      bolt.activities.find(a => a.id === id),
      ...bolt.activities.filter(a => a.id !== id),
    ]});
    for(let i=0; i<7; i++){
      await next();
      assert.equal(actor.state.id, i===6 ? "eat" : i%2 ? "drink" : id);
      for(let n=0;done<=i && n<4000;n++){
        actor.signal("input");
        await next();
      }
      assert.equal(done,i+1);
    }
    actor.configure(null);
  }
});

test("小蓝与芽芽有左右伸手动作，手掌落点在对应一侧", () => {
  assert.deepEqual(localPets.filter(p => p.paw).map(p => p.id), ["bolt","sprout"]);
  const sprout = localPets.find(p=>p.id==="sprout");
  assert.equal(sprout.roam.frames,192);
  assert.ok(sprout.refs[sprout.roam.slot]);
  assert.equal(sprout.dialogue.openings.explore.length,8);
  assert.ok(catalog({localPets}).find(p=>p.id==="sprout").sproutLife);
  assert.equal(sprout.paw.tips.length,80);
  assert.ok(sprout.refs[sprout.paw.slot]);
  assert.ok(sprout.paw.tips[16][0]<65 && sprout.paw.tips[56][0]>155);
  assert.ok(sprout.paw.tips[39][0]>sprout.paw.tips[16][0]);
  assert.ok(sprout.paw.tips[79][0]<sprout.paw.tips[56][0]);
  assert.equal(bolt.paw.tips.length, 160);
  assert.ok(bolt.refs[bolt.paw.slot]);
  for (const start of [0,80]) {
    const left = bolt.paw.tips[start+16];
    const right = bolt.paw.tips[start+56];
    assert.ok(left[0]<65 && right[0]>155);
    assert.ok(bolt.paw.tips[start+39][0]>left[0]);
    assert.ok(bolt.paw.tips[start+79][0]<right[0]);
  }
});

test("小蓝走神的主循环和复用片段保持 24 帧，循环接缝不额外停顿", async () => {
  const { runInNewContext } = await import("node:vm");
  let time = 0, next;
  const env = {
    setTimeout(fn, ms) { next = () => { time += ms; return fn(); }; },
    clearTimeout() { next = null; },
  };
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js", "utf8"), env);
  const dream = bolt.activities.find(a => a.id === "dream");
  const times = [];
  const actor = env.createPetBehavior({
    now: () => time, random: () => 0, ready: () => true, room: () => true,
    begin() {}, finish() {}, load: async slot => slot,
    paint(slot, clip) { if (clip === dream.loop) times.push(time); },
  });
  actor.configure({...bolt, activities: [dream]});
  const frames = dream.loop.end - dream.loop.start;
  for (let i = 0; i < 300 && times.length <= frames; i++) await next();
  actor.configure(null);
  assert.equal(times.length, frames + 1);
  const gaps = times.slice(1).map((t,i) => t-times[i]);
  assert.ok(Math.max(...gaps) < 43, "最大帧间隔 " + Math.max(...gaps));
  assert.ok(frames >= 60 && times.at(-1)-times[0] < 3000);
  for (const id of ["exercise","think"])
    assert.deepEqual(bolt.activities.find(a => a.id === id).gestures[0].clip, dream.loop);
});

test("小蓝跨文档交接动作、手势、消耗和计时，旧页面不得倒退", async () => {
  const { runInNewContext } = await import("node:vm");
  function page(time) {
    let next;
    const env = {
      setTimeout(fn, ms) { next = () => { time += ms; return fn(); }; },
      clearTimeout() { next = null; },
    };
    runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js", "utf8"), env);
    const actor = env.createPetBehavior({
      now: () => time, random: () => 0, ready: () => true, room: () => true,
      begin() {}, finish() {}, load: async slot => slot,
      paint(slot, clip, index) {
        assert.equal(slot, clip.slot);
        assert.ok(index >= clip.start && index < clip.end);
      },
    });
    return {
      actor,
      async until(condition) {
        for(let i=0; i<7000 && !condition(actor.state); i++) await next();
        assert.ok(condition(actor.state));
      },
      transfer() {
        actor.suspend();
        return JSON.parse(JSON.stringify(actor.snapshot()));
      },
      async accept(state) {
        actor.configure(bolt, state);
        await new Promise(resolve => setImmediate(resolve));
      },
    };
  }
  const a=page(900000), b=page(100);
  a.actor.configure(bolt);
  a.actor.signal("input");
  await a.until(s=>s?.phase==="gesture");
  a.actor.signal("errors");
  const first=a.transfer();
  assert.equal(first.scene.id,"read");
  assert.equal(first.life.thinkUntil,undefined);
  assert.equal(first.scene.gestures[0].max,null);
  await b.accept(first);
  assert.equal(b.actor.state.index,first.scene.index);
  assert.equal(b.actor.snapshot().scene.left,first.scene.left);
  await b.until(s=>s?.phase==="loop");
  const second=b.transfer();
  assert.ok(second.scene.left < first.scene.left);
  await a.accept(second);
  assert.equal(a.actor.state.index,second.scene.index);
  assert.ok(Math.abs(a.actor.snapshot().scene.left-second.scene.left) < 0.001);
  await a.until(s=>s?.phase==="warmup");
  const stretch=a.transfer();
  assert.equal(stretch.scene.id,"rest");
  assert.equal(stretch.life.energy,72);
  assert.equal(stretch.life.hunger,1);
  assert.equal(stretch.life.curiosity,8);
  assert.deepEqual(stretch.history.slice(0,2),["rest","read"]);
  await b.accept(stretch);
  await b.until(s=>s?.phase==="loop");
  const stale=b.transfer();
  stale.identity="bolt@old";
  await a.accept(stale);
  assert.equal(a.actor.state,null);
  assert.equal(a.actor.snapshot().life.energy,85);
  b.actor.configure(localPets[1],first);
  assert.equal(b.actor.snapshot(),null);
});

test("小蓝的等待、专注提醒和睡眠可跨时钟接续", async () => {
  const { runInNewContext } = await import("node:vm");
  let time = 1000, next, reminders = 0;
  const env = {
    setTimeout(fn, ms) { next = () => { time += ms; return fn(); }; },
    clearTimeout() { next = null; },
  };
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js","utf8"),env);
  const actor=env.createPetBehavior({
    now:()=>time, random:()=>0, ready:()=>true, room:()=>true,
    begin(){}, finish(){}, paint(){}, load:async slot=>slot, remind:()=>reminders++,
  });
  const cross=async()=>{
    actor.suspend();
    const data=JSON.parse(JSON.stringify(actor.snapshot()));
    actor.configure(null);
    time=10;
    actor.configure(bolt,data);
    await new Promise(resolve=>setImmediate(resolve));
  };
  actor.configure(bolt);
  time+=3100;
  await cross();
  assert.equal(actor.snapshot().wait,4900);
  for(let i=0;i<25;i++){
    actor.signal("input");
    time+=60000;
    await cross();
  }
  actor.signal("input");
  assert.equal(reminders,1);
  time+=181000;
  await next();
  for(let i=0;i<200 && actor.state.phase!=="loop";i++) await next();
  assert.equal(actor.state.id,"nap");
  await cross();
  assert.equal(actor.state.id,"nap");
  time+=100;
  actor.signal("input");
  for(let i=0;i<300 && actor.active;i++) await next();
  assert.equal(actor.active,false);
  actor.configure(null);
});

test("小蓝球类只玩 3～5 轮，跨页续玩，完整接球后收尾", async () => {
  const { runInNewContext } = await import("node:vm");
  for (const id of ["kick","toss"]) for (const rounds of [3,4,5]) {
    const action = bolt.activities.find(a => a.id === id);
    const pet = {...bolt, activities:[action,...bolt.activities.filter(a=>a!==action)]};
    let next, time=0, draws=0, done=false, loops=0, last, moved=false;
    const env = {
      setTimeout(fn,ms) { next=()=>{time+=ms;return fn();}; },
      clearTimeout() { next=null; },
    };
    runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js","utf8"),env);
    const actor=env.createPetBehavior({
      now:()=>time, ready:()=>true, room:()=>true,
      random:()=>++draws===3 ? (rounds-3)/3+0.01 : 0,
      load:async slot=>slot, begin(){}, finish(){done=true;},
      paint(slot,c,i) {
        if (c===action.loop) {
          if(i===c.start) loops++;
          last=i;
        }
      },
    });
    actor.configure(pet);
    for(let n=0;!done && n<600;n++){
      await next();
      if(!moved && loops===2 && last===action.loop.start+4){
        moved=true;
        actor.suspend();
        const state=JSON.parse(JSON.stringify(actor.snapshot()));
        actor.configure(pet,state);
        await new Promise(resolve=>setImmediate(resolve));
      }
    }
    assert.ok(done && moved);
    assert.equal(loops,rounds);
    assert.equal(last,action.loop.end-1);
    assert.ok(time-8000<14000);
    assert.equal(actor.snapshot().life.thirsty,true);
    actor.configure(null);
  }
});

test("小蓝首轮可探索，好奇心提高机会，翻滚不阻止探索，切页不清空探索冷却", async () => {
  const { runInNewContext } = await import("node:vm");
  let next, time = 0, draw, tries = 0;
  const env = {
    setTimeout(fn, ms) { next = () => { time += ms; return fn(); }; },
    clearTimeout() { next = null; },
  };
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js","utf8"),env);
  const actor = env.createPetBehavior({
    now:()=>time, random:()=>draw, ready:()=>true, room:()=>true,
    begin(){}, finish(){}, paint(){}, load:async slot=>slot,
    explore:async()=>{ tries++; return true; },
  });
  for (const [mode, low, high, cooldown, initial] of [
    ["quiet",10,20,150000,20000], ["lively",55,75,40000,8000],
    [undefined,35,55,75000,13000],
  ]) {
    draw=.5;
    actor.configure(bolt,null,mode);
    assert.equal(actor.snapshot().wait,initial);
    for (const curiosity of [0,40]) {
      tries=0;
      for(let i=0;i<100;i++) {
        draw=(i+0.5)/100;
        actor.configure(bolt,null,mode);
        const state=actor.snapshot();
        state.life.curiosity=curiosity;
        state.cooldown=300000;
        actor.configure(bolt,state,mode);
        await next();
      }
      assert.equal(tries,curiosity===0?low:high);
    }
    const saved=JSON.parse(JSON.stringify(actor.snapshot()));
    assert.equal(saved.life.exploreAfter,cooldown);
    assert.equal(saved.life.curiosity,0);
    time=0;
    actor.configure(bolt,saved,mode);
    await next();
    assert.equal(tries,high);
    actor.configure(null);
  }
});

test("小蓝活泼模式会按场景自言自语，避开提示、睡眠和隐藏状态", async () => {
  const { runInNewContext } = await import("node:vm");
  const timers = new Map(), nodes = [];
  let time = 100000, scene, serial = 0;
  const env = {
    Date: { now: () => time },
    setTimeout(fn, ms) { timers.set(++serial, {fn,ms}); return serial; },
    clearTimeout(id) { timers.delete(id); },
    document: { createElement() {
      const node = {
        style: {setProperty(){}}, offsetWidth: 80, offsetHeight: 30,
        replaceChildren() { this.text = ""; },
        append(text) { this.text += text; },
      };
      nodes.push(node);
      return node;
    }},
    window: {addEventListener(){},removeEventListener(){}},
    innerWidth: 800, matchMedia: () => ({matches:false}),
  };
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-speech.js","utf8"),env);
  const memory = {}, receipts = [];
  let card;
  env.chrome = {runtime:{sendMessage:async msg => receipts.push(msg.studyToken)}};
  const speech = env.createDracoSpeech({
    requestLine: (id, start, deliver) => deliver(card ?? drawLine(id, start, memory)),
    activity: () => scene, reduced: {matches:true}, shadow: {append(){}},
    host: {isConnected:true,getBoundingClientRect:()=>({left:20,top:500,width:80,height:80})},
  });
  const [box,,label] = nodes;
  function tick(min,max) {
    const [id,{fn,ms}] = [...timers].sort((a,b)=>a[1].ms-b[1].ms)[0];
    assert.ok(ms >= min && ms <= max);
    timers.delete(id);
    time += ms;
    fn();
  }
  const opts = {pet:{id:"bolt",hasDialogue:true,assetRevision:"test"},petTalk:"lively"};
  speech.configure(opts);
  tick(14000,24000);
  assert.equal(box.hidden,false);
  tick(3000,3000);
  scene="read";
  const lines = new Set();
  for (let i=0;i<5;i++) {
    tick(14000,24000);
    assert.equal(box.hidden,false);
    lines.add(label.text);
    tick(3000,3000);
  }
  assert.equal(lines.size,5);
  card = {text:"learn\n学习",seconds:12,token:"shown"};
  tick(14000,24000);
  assert.deepEqual(receipts,["shown"]);
  assert.equal(label.text,card.text);
  assert.equal(box.style.pointerEvents,"auto");
  box.onpointerenter();
  assert.equal(timers.size,1);
  box.onpointerleave();
  tick(12000,12000);
  assert.equal(box.hidden,true);
  assert.equal(box.style.pointerEvents,"none");
  card = undefined;
  scene="nap";
  tick(14000,24000);
  assert.equal(box.hidden,true);
  scene="work";
  speech.configure({...opts,tucked:true});
  tick(14000,24000);
  assert.equal(box.hidden,true);
  speech.configure(opts);
  speech.say({level:2,diagnostic:true,text:"接口异常"});
  speech.say({level:0,activity:"work"});
  assert.equal(label.text,"接口异常");
  speech.configure({...opts,petTalk:"standard"});
  assert.equal(timers.size,0);
  assert.equal(speech.say({level:0,activity:"work"}),undefined);
  speech.configure({...opts,pet:{id:"cloud"}});
  tick(240000,480000);
  speech.stop();
});

test("小蓝各场景开场和中途台词独立轮换，跨页与跨天不清空进度", () => {
  const all = [...Object.values(openings), ...Object.values(musings), ...calendar].flat();
  assert.equal(new Set(all).size, all.length);
  assert.ok(all.length >= 496);
  assert.deepEqual(Object.keys(openings).sort(), Object.keys(musings).filter(k => k !== "idle").sort());
  for (const opening of [true, false]) {
    for (const [scene, pool] of Object.entries(opening ? openings : musings)) {
      let state = {};
      const date = new Date(2026, 11, 23, 10);
      const history = [];
      for (let round = 0; round < 3; round++) {
        const seen = new Set();
        while (seen.size < pool.length) {
          state = JSON.parse(JSON.stringify(state));
          if (seen.size === 4) date.setDate(date.getDate() + 1);
          if (scene === "idle" && state.day !== date.toDateString())
            assert.equal(drawLine(scene, false, state, date), calendar[date.getDay()][0]);
          const text = drawLine(scene, opening, state, date, () => .43);
          assert.ok(pool.includes(text));
          assert.ok(!seen.has(text));
          assert.ok(!history.slice(-Math.floor(pool.length/2)).includes(text));
          history.push(text);
          seen.add(text);
        }
      }
    }
  }
  for (const scene of ["nap", "think", "constructor", "__proto__"])
    assert.equal(drawLine(scene, false, {}), undefined);
});

test("同一星期的四个本地时段有不同闲聊，每个时段只插入一次", () => {
  const state = {};
  const weekly = new Set();
  for (let day = 0; day < 7; day++) {
    for (const hour of [1, 9, 14, 21]) {
      const date = new Date(2026, 11, 20 + day, hour);
      weekly.add(drawLine("idle", false, state, date));
      assert.ok(musings.idle.includes(drawLine("idle", false, state, date)));
    }
  }
  assert.deepEqual(weekly, new Set(calendar.flat()));
});

test("台词随素材导入，画廊只分发能力标志，旧包和其他伙伴不会继承小蓝台词", () => {
  assert.deepEqual(bolt.dialogue, JSON.parse(readFileSync("characters/bolt/pet-assets/bolt-dialogue.json")));
  assert.deepEqual(localPets.filter(p=>p.dialogue).map(p=>p.id),["bolt","orbit","sprout"]);
  const cards = catalog({localPets});
  assert.deepEqual(cards.filter(p => p.hasDialogue).map(p => p.id), ["bolt","orbit","sprout"]);
  const orbit = localPets.find(p=>p.id==="orbit");
  assert.deepEqual(cards.filter(p=>p.orbitLife).map(p=>p.id),["orbit"]);
  for(const change of [{version:"2.0.0"},{clips:{}},{activities:[]},{refs:{}}]){
    const [old]=catalog({localPets:[{...orbit,dialogue:undefined,...change}]});
    assert.ok(!old.hasDialogue && !old.orbitLife);
  }
  assert.ok(cards.every(p => !p.dialogue));
  const legacy = catalog({localPets: [{...bolt, dialogue:undefined}]})[0];
  assert.ok(!legacy.hasDialogue);
  const own = validateDialogue({musings:{idle:["云在飘。"]}}, []);
  assert.equal(pickLine(own,"idle",false,{}),"云在飘。");
  assert.equal(pickLine(own,"read",true,{}),undefined);
  for (const data of [null, {}, {musings:{idle:[]}}, {musings:{idle:["a","a"]}},
    {musings:{idle:["a"],read:["b"]}}, {musings:{idle:["a"]},calendar:[]},
    {musings:{idle:["a".repeat(81)]}}, {musings:{idle:[{}]}}])
    assert.throws(() => validateDialogue(data, []));
});

test("小蓝偷玩被发现后在动作接缝切回工作，充电和睡梦只在对应状态触发", async()=>{
  const {runInNewContext}=await import("node:vm");
  let time=0,next;
  const notices=[],events=[];
  const env={setTimeout(fn,ms){next=()=>{time+=ms;return fn();};},clearTimeout(){next=null;}};
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js","utf8"),env);
  const actor=env.createPetBehavior({
    now:()=>time,random:()=>0,ready:()=>true,room:()=>true,load:async slot=>slot,
    notice:id=>notices.push(id),experience:id=>events.push(id),begin(){},finish(){},
    paint(slot,clip,index){assert.equal(slot,clip.slot);assert.ok(index>=clip.start && index<clip.end);}
  });
  const first=id=>({...bolt,activities:bolt.activities.slice().sort((a,b)=>Number(b.id===id)-Number(a.id===id))});
  async function until(done) {
    for(let i=0;i<1500 && !done();i++) await next();
    assert.ok(done());
  }
  actor.configure(first("game"));
  await until(()=>actor.state?.phase==="loop");
  actor.signal("near");
  assert.equal(actor.activity,"game");
  await until(()=>actor.activity==="work");
  assert.deepEqual(notices,["caught"]);
  await until(()=>actor.activity==="exercise");
  assert.deepEqual(events,["caught","work"]);
  actor.configure(null);
  actor.configure(first("charge"),null,"standard",{energy:14,hunger:0,boredom:0,curiosity:0});
  actor.signal("errors");
  actor.signal("near");
  await next();
  assert.equal(actor.activity,"charge");
  await until(()=>actor.state.phase==="loop" && actor.state.index===41);
  const charging=JSON.parse(JSON.stringify(actor.snapshot()));
  actor.configure(null);
  actor.configure(bolt,charging);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(actor.state.index,41);
  const resumed=time;
  await until(()=>actor.state.phase==="exit");
  assert.ok(Math.abs(time-resumed-23*1000/14)<.01);
  await until(()=>!actor.active);
  assert.equal(actor.snapshot().life.energy,99);
  assert.equal(events.filter(id=>id==="charge").length,1);
  actor.configure(null);
  actor.configure(first("charge"));
  await next();
  assert.notEqual(actor.activity,"charge");
  actor.configure(null);
  actor.configure(first("repair"));
  await next();
  assert.equal(actor.activity,"repair");
  await until(()=>actor.state.phase==="loop");
  const repairing=time;
  await until(()=>actor.state.phase==="exit");
  assert.ok(Math.abs(time-repairing-6000)<.01);
  await until(()=>!actor.active);
  assert.equal(events.at(-1),"repair");
  time+=190000;
  await until(()=>notices.includes("asleep"));
  assert.equal(actor.activity,"nap");
  const saved=JSON.parse(JSON.stringify(actor.snapshot()));
  actor.configure(null);
  actor.configure(bolt,saved);
  await new Promise(resolve=>setImmediate(resolve));
  time+=20000;
  for(let i=0;i<150;i++) await next();
  assert.deepEqual(notices,["caught","asleep"]);
  actor.signal("input");
  await until(()=>!actor.active);
});

test("在线发布保留小蓝旧清单，全部伙伴的素材和行为定义与离线版本一致",async t=>{
  const {assetPath,onlinePets,petSource,stagePet} = await import("../../CodexRestHelp/extension/pet-online.js");
  const {parseCatalog,downloadResource} = await import("../../CodexRestHelp/extension/resource-core.js");
  const out = join(root,"online");
  execFileSync(process.execPath,["tools/build-online-pets.js",root,out]);
  const data = JSON.parse(readFileSync(join(out,"index.json")));
  const [entry] = parseCatalog(data,petSource,onlinePets);
  assert.equal(data.packages.length,1);
  assert.equal(readFileSync(join(out,"pet-previews.js"),"utf8"),readFileSync("../CodexRestHelp/extension/pet-previews.js","utf8"));
  const full = JSON.parse(readFileSync(join(out,"catalog.json")));
  const allEntries = parseCatalog(full,petSource,onlinePets);
  assert.equal(allEntries.length,localPets.length);
  assert.deepEqual(data.packages[0],full.packages[0]);
  assert.equal(entry.minPluginVersion, "1.45.21");
  const {petInventory} = await import("../../CodexRestHelp/extension/pet-updates.js");
  const {legacyPetSource} = await import("../../CodexRestHelp/extension/pet-online.js");
  const legacy = {...bolt,online:{source:legacyPetSource,sha256:entry.sha256}};
  assert.equal(petInventory([legacy])[bolt.key].source,petSource);
  assert.deepEqual(catalog({localPets:[legacy]}),catalog({localPets:[bolt]}));
  for (const item of allEntries) {
    const bytes=readFileSync(join(out,item.url.slice(petSource.lastIndexOf("/")+1)));
    const remote=await onlinePets.decode(bytes,item);
    const offline=plans.find(p=>p.pet.key===item.id);
    assert.deepEqual(remote,offline);
    for (const a of remote.files.values())
      assert.equal(await digest(new Blob([readFileSync(join(out,assetPath(a)))])),a.sha256);
  }
  assert.equal(entry.id,bolt.key);
  assert.equal(entry.assetBytes,bolt.size);
  assert.throws(()=>parseCatalog({...data,packages:[{...entry,id:"codexrest/unknown"}]},petSource,onlinePets));
  const calls=[];
  let corrupt=false;
  t.mock.method(globalThis,"fetch",async url=>{
    const file=url.slice(petSource.lastIndexOf("/")+1);
    calls.push(file);
    const bytes=readFileSync(join(out,file));
    if (corrupt) bytes[0]^=1;
    return new Response(bytes);
  });
  const plan = await downloadResource(entry,onlinePets);
  assert.deepEqual(plan.pet,bolt);
  const all = await prepare(source,[plans[0]],decode);
  const missing = plan.files.values().next().value;
  all.delete(missing.sha256);
  const progress = [];
  const staged = await stagePet(plan,entry,key=>all.get(key),decode,
    (ready,total)=>progress.push(ready/total));
  assert.equal(progress[0],0);
  assert.ok(progress.some(value=>value>0 && value<1));
  assert.deepEqual(progress,[...progress].sort((a,b)=>a-b));
  assert.equal(progress.at(-1),1);
  assert.equal(staged.blobs.size,all.size+1);
  assert.deepEqual(calls,[data.packages[0].url,assetPath(missing)]);
  corrupt=true;
  await assert.rejects(stagePet(plan,entry,key=>all.get(key),decode),/校验失败/);
  await assert.rejects(downloadResource(entry,onlinePets),/校验失败/);
  const bytes = readFileSync(join(out,data.packages[0].url));
  await assert.rejects(onlinePets.decode(bytes,{...entry,version:"99.0.0"}),/不一致/);
  const changed = JSON.parse(bytes);
  const original = changed.library.entries[0];
  changed.manifests[original.manifest]+=" ";
  original.sha256=await digest(new Blob([changed.manifests[original.manifest]]));
  await assert.rejects(onlinePets.decode(Buffer.from(JSON.stringify(changed)),entry),/未获认可/);
});

async function boltTimeline(first, energy = 85, personality = "standard", draws = []) {
  const {runInNewContext} = await import("node:vm");
  let time = 0, next, draw = 0;
  const events = [], starts = [], frames = [], loads = [], closed = [];
  const env = {
    setTimeout(fn, ms) { next = () => { time += ms; return fn(); }; },
    clearTimeout() { next = null; },
  };
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js", "utf8"), env);
  const actor = env.createPetBehavior({
    now: () => time, random: () => draws.shift() ?? draw, ready: () => true, room: () => true,
    load: async slot => {
      loads.push(slot);
      return {slot, close() { closed.push(slot); }};
    },
    experience: id => events.push(id),
    begin: id => starts.push(id), finish: () => starts.push("idle"),
    paint: (image, clip, index) => frames.push([image.slot, index]),
  });
  const pet = {...bolt, activities: [bolt.activities.find(a => a.id === first),
    ...bolt.activities.filter(a => a.id !== first)]};
  actor.configure(pet, null, personality, {energy, hunger:0, boredom:0, curiosity:0});
  return {
    actor, events, starts, frames, loads, closed,
    draw(value) { draw = value; },
    async until(done) {
      for (let i = 0; i < 8000 && !done(); i++) await next();
      assert.ok(done(), JSON.stringify(starts));
    },
    async transfer() {
      actor.suspend();
      const state = JSON.parse(JSON.stringify(actor.snapshot()));
      actor.configure(null);
      time = 10;
      actor.configure(pet, state, personality);
      await new Promise(resolve => setImmediate(resolve));
    },
  };
}

test("小蓝游戏后低电量坐着充电，跨页后只续玩一次，不重复起坐", async () => {
  const t = await boltTimeline("game", 40);
  const {actor, events, frames} = t;
  await t.until(() => actor.state?.phase === "loop");
  frames.length = 0;
  await t.until(() => actor.activity === "charge" && actor.state.phase === "loop");
  assert.equal(actor.snapshot().life.energy, 16);
  await t.transfer();
  await t.until(() => actor.activity === "game" && actor.state.phase === "loop");
  assert.equal(actor.snapshot().life.energy, 100);
  assert.equal(actor.snapshot().life.resumeUntil, undefined);
  assert.deepEqual(events, ["game", "charge"]);
  assert.ok(!t.starts.includes("idle"));
  const sit = bolt.activities[0].enter[0];
  const seated = frames.filter(([slot]) => slot === sit.slot);
  assert.deepEqual(seated.map(([,index]) => index), [sit.end - 1, sit.end - 1]);
});

test("小蓝充电期间收到持续输入，优先工作并放下游戏", async () => {
  const t = await boltTimeline("game", 32);
  await t.until(() => t.actor.activity === "charge");
  for (let i = 0; i < 10; i++) t.actor.signal("typing");
  await t.until(() => t.actor.activity === "work");
  assert.equal(t.actor.snapshot().life.resumeUntil, undefined);
  assert.equal(t.events.filter(id => id === "charge").length, 1);
});

test("小蓝性格影响读书后走神的概率，跨页保留冷却", async () => {
  for (const mode of ["quiet", "lively"]) {
    const t = await boltTimeline("read", 85, mode);
    await t.until(() => t.actor.state?.phase === "loop");
    t.draw(.7);
    const goal = mode === "quiet" ? "rest" : "dream";
    await t.until(() => t.actor.activity === goal);
    assert.equal(t.starts.includes("idle"), mode === "quiet");
    if (mode === "lively") {
      const before = t.actor.snapshot().life.varietyAfter;
      assert.ok(before > 0);
      await t.transfer();
      assert.equal(t.actor.snapshot().life.varietyAfter, before);
    }
  }
});

test("小蓝连续报错后偶尔观察，检查意图不跨页，不打断正在做的事", async () => {
  for (const transfer of [false, true]) {
    const t = await boltTimeline("repair");
    await t.until(() => t.actor.state?.phase === "loop");
    const before = t.actor.state;
    t.actor.signal("errors");
    t.actor.signal("errors");
    assert.deepEqual(t.actor.state, before);
    await t.until(() => t.actor.activity === "think");
    if (transfer) await t.transfer();
    t.draw(.99);
    await t.until(() => t.events.includes("think"));
    assert.equal(t.actor.activity, transfer ? undefined : "observe");
  }
});

test("小蓝工作、伸展、喝水、休息共用坐姿，日记逐项结算", async () => {
  const t = await boltTimeline("work");
  await t.until(() => t.actor.activity === "drink");
  t.draw(.99);
  await t.until(() => t.actor.activity === "rest");
  assert.deepEqual(t.starts, ["work", "exercise", "drink", "rest"]);
  assert.deepEqual(t.events, ["work", "exercise", "drink"]);
  assert.equal(t.actor.snapshot().life.thirsty, false);
  assert.equal(new Set(t.loads).size, t.loads.length);
  t.actor.configure(null);
  assert.deepEqual(t.closed.sort(), t.loads.sort());
});

test("快速滚动只在空闲时引起观察，短时间内不重复，切页不会转移视线", async () => {
  const t = await boltTimeline("repair");
  t.draw(.99);
  t.actor.signal("fastScroll");
  assert.equal(t.actor.snapshot().wait, 650);
  assert.equal(t.actor.snapshot().life.lookUntil, undefined);
  t.draw(0);
  await t.until(() => t.actor.activity === "observe");
  const before = t.actor.state;
  t.actor.signal("fastScroll");
  assert.deepEqual(t.actor.state, before);
  await t.until(() => t.actor.activity === "repair");
  t.draw(.99);
  await t.until(() => t.events.includes("repair"));
  assert.equal(t.actor.activity, undefined);
  const other = await boltTimeline("read");
  other.draw(.99);
  other.actor.signal("fastScroll");
  await other.transfer();
  other.draw(0);
  await other.until(() => other.actor.active);
  assert.equal(other.actor.activity, "read");
});

test("维修滑落和走神惊醒只在循环边界发生，跨页接续且不重复结算", async () => {
  for (const id of ["repair","dream"]) {
    const action = bolt.activities.find(a => a.id === id);
    const incident = action.incident;
    const draws = id === "repair" ? [0,0,0,0,.99] : [0,0,.99];
    const t = await boltTimeline(id,85,"standard",draws);
    const at = index => t.frames.at(-1)?.[0] === incident.slot && t.actor.state?.index === index;
    await t.until(() => at(incident.start));
    assert.deepEqual(t.frames.at(-2),[action.loop.slot,action.loop.end-1]);
    await t.until(() => at(incident.start+26));
    const cooldown = t.actor.snapshot().life.incidentAfter;
    assert.ok(cooldown > 230000);
    await t.transfer();
    assert.ok(at(incident.start+26));
    assert.equal(t.actor.snapshot().life.incidentAfter,cooldown);
    await t.until(() => at(incident.end-1));
    await t.until(() => t.actor.state?.phase === "loop");
    assert.deepEqual(t.frames.at(-1),[action.loop.slot,action.loop.start]);
    await t.until(() => t.events.includes(id));
    const count = (clip,index) => t.frames.filter(([s,i]) => s===clip.slot && i===index).length;
    assert.equal(count(incident,incident.start),1);
    assert.equal(count(incident,incident.end-1),1);
    if (id==="repair") assert.equal(count(action.loop,action.loop.start),3);
    assert.deepEqual(t.events,[id]);
    t.actor.configure(null);
    assert.deepEqual(t.loads.sort(),t.closed.sort());
  }
});

test("未抽中意外时不加载额外图片，旧伙伴不声明随机动作", async () => {
  assert.ok(localPets.slice(1).every(p => !p.refs["activity:micro"] && !p.refs["activity:slip"] && !p.refs["activity:jolt"]));
  for (const id of ["repair","dream"]) {
    const t = await boltTimeline(id);
    await t.until(() => t.events.includes(id));
    assert.ok(!t.loads.some(slot=>["activity:slip","activity:jolt"].includes(slot)));
  }
});

test("站姿只预取下一张，跨页按原帧继续，暂停释放全部位图",async()=>{
  const t=await boltTimeline("read",85,"standard",[0,.99,0]);
  await t.until(()=>t.actor.state?.id==="stand");
  assert.equal(t.loads.length,2);
  t.draw(.99);
  await t.until(()=>t.actor.state.phase==="loop" && t.loads.includes("activity:micro"));
  assert.ok(t.closed.includes("activity:stand"));
  await t.until(()=>t.actor.state.phase==="gesture");
  const index=t.actor.state.index;
  await t.transfer();
  assert.equal(t.actor.state.index,index);
  assert.equal(t.frames.at(-1)[0],"activity:micro");
  t.actor.suspend();
  assert.deepEqual(t.closed.sort(),t.loads.sort());
});

test("避免重复的坐姿衔接，但口渴和低电量仍优先",async()=>{
  const t=await boltTimeline("work");
  t.actor.adapt({variety:{avoid:["work/exercise"]}});
  await t.until(()=>t.events.includes("work"));
  assert.deepEqual(t.starts,["work","idle"]);
  const thirsty=await boltTimeline("exercise");
  thirsty.actor.adapt({variety:{drink:.01,avoid:["exercise/drink"]}});
  await thirsty.until(()=>thirsty.actor.activity==="drink");
  assert.deepEqual(thirsty.starts,["exercise","drink"]);
  const low=await boltTimeline("work",10);
  low.actor.adapt({variety:{charge:.01,work:100}});
  await low.until(()=>low.actor.activity==="charge");
  assert.deepEqual(low.starts,["charge"]);
});

test("小蓝 2.22 仅替换已确认的分片，沿用 2.21 台词并保留原有订阅",async()=>{
  const {sameDialogue}=await import("../../CodexRestHelp/extension/pet-schema.js");
  const {offlineReplacement}=await import("../../CodexRestHelp/extension/pet-updates.js");
  const {petSource}=await import("../../CodexRestHelp/extension/pet-online.js");
  const old=JSON.parse(readFileSync("releases/bolt/1008afc3016894af6a53b573329a6110f7632edc98b5454bb68b43aea17ea419.json"));
  const entry=old.library.entries[0];
  const {assets,version,...before}=JSON.parse(old.manifests[entry.manifest]);
  const prior=JSON.parse(readFileSync("releases/bolt/6d5da2562a21d08dca1db88ae611d33df064bdf5a68739fb47874d8b3550cdb2.json"));
  const {assets:next,version:release,...after}=JSON.parse(prior.manifests[prior.library.entries[0].manifest]);
  const archived=JSON.parse(readFileSync("releases/bolt/5349687ee64368f6818f0b4a1dd2b450571ecdad4085baa9103f898e3f458dac.json"));
  const current=JSON.parse(archived.manifests[archived.library.entries[0].manifest]);
  assert.equal(current.version,"2.23.0");
  assert.deepEqual(current.dialogue,after.dialogue);
  assert.deepEqual(Object.keys(current.assets).filter(k=>current.assets[k].sha256!==next[k]?.sha256).sort(),["clip-pickup","clip-seated","clip-sleep","clip-wake"]);
  assert.ok(sameDialogue(prior.library.entries[0].sha256,bolt.assetRevision));
  assert.equal(release,"2.22.0");
  assert.equal(version,"2.21.0");
  assert.deepEqual(after,before);
  assert.deepEqual(Object.keys(next),Object.keys(assets));
  const layout=JSON.parse(readFileSync("characters/bolt/tools/bolt/atlas-parts.json"));
  const changed=Object.keys(assets).filter(k=>assets[k].sha256!==next[k].sha256);
  assert.deepEqual(changed.sort(),Object.values(layout).flatMap(p=>Object.keys(p)).sort());
  assert.equal(changed.reduce((n,k)=>n+next[k].bytes,0),7756310);
  for(const k of changed) {
    assert.equal(next[k].width,assets[k].width);
    assert.equal(next[k].height,assets[k].height);
  }
  assert.ok(sameDialogue(entry.sha256,bolt.assetRevision));
  assert.ok(!sameDialogue("0".repeat(64),bolt.assetRevision));
  const previous={key:bolt.key,online:{source:petSource}};
  assert.equal(offlineReplacement(bolt,previous).online.sha256,JSON.parse(readFileSync("index.json")).packages[0].sha256);
  assert.equal(offlineReplacement(bolt,bolt).online,undefined);
  assert.equal(offlineReplacement({...bolt,assetRevision:entry.sha256},previous).online,undefined);
});

test("小蓝 2.24 全套动作使用新关节，保持布局、动作时序、手部锚点和对话进度",async()=>{
  const {sameDialogue}=await import("../../CodexRestHelp/extension/pet-schema.js");
  const old=JSON.parse(readFileSync("releases/bolt/5349687ee64368f6818f0b4a1dd2b450571ecdad4085baa9103f898e3f458dac.json"));
  const entry=old.library.entries[0];
  const {assets,version,...previous}=JSON.parse(old.manifests[entry.manifest]);
  const {assets:next,version:release,...current}=JSON.parse(bolt.manifests[0]);
  assert.equal(release,"2.24.2");
  assert.equal(version,"2.23.0");
  assert.deepEqual(current,previous);
  assert.ok(sameDialogue(entry.sha256,bolt.assetRevision));
  assert.deepEqual(Object.keys(next),Object.keys(assets));
  for (const [name,asset] of Object.entries(assets)){
    assert.notEqual(next[name].sha256,asset.sha256,name);
    for(const field of ["width","height","path"])assert.equal(next[name][field],asset[field],name);
  }
});

test("小蓝 2.24.1 仅替换叠眼的八张图集，保留动作配置和对话进度", async () => {
  const {sameDialogue}=await import("../../CodexRestHelp/extension/pet-schema.js");
  const old=JSON.parse(readFileSync("releases/bolt/4b917ccff465fe5f252a88b140f4e63d8f198891eea96352d3b5969595a547e3.json"));
  const entry=old.library.entries[0];
  const {assets,version,...previous}=JSON.parse(old.manifests[entry.manifest]);
  const prior=JSON.parse(readFileSync("releases/bolt/fa4807d09834ab66f50348aed76dac7af80206966ea059e0de12acf5028be3f8.json"));
  const {assets:next,version:release,...current}=JSON.parse(prior.manifests[prior.library.entries[0].manifest]);
  assert.equal(version,"2.24.0");
  assert.equal(release,"2.24.1");
  assert.deepEqual(current,previous);
  assert.ok(sameDialogue(entry.sha256,bolt.assetRevision));
  assert.deepEqual(Object.keys(next).filter(k=>next[k].sha256!==assets[k].sha256).sort(),
    ["dance","drink","eat","helper","kick","paw","swim","toss"]);
});

test("小蓝 2.24.2 仅恢复睡眠 Zzz，沿用对话进度和全部动作编排", async () => {
  const {sameDialogue}=await import("../../CodexRestHelp/extension/pet-schema.js");
  const old=JSON.parse(readFileSync("releases/bolt/fa4807d09834ab66f50348aed76dac7af80206966ea059e0de12acf5028be3f8.json"));
  const entry=old.library.entries[0];
  const previous=JSON.parse(old.manifests[entry.manifest]);
  const current=JSON.parse(bolt.manifests[0]);
  assert.equal(current.version,"2.24.2");
  assert.ok(sameDialogue(entry.sha256,bolt.assetRevision));
  const sleep=current.assets["clip-sleep"];
  assert.equal(sleep.sha256,"2b7efd55ecc508dea200d676a5a95e1da3ea25e0e42b89f775f9bf0f2c8c3916");
  Object.assign(previous.assets["clip-sleep"],{sha256:sleep.sha256,bytes:sleep.bytes});
  assert.deepEqual(current,{...previous,version:"2.24.2"});
});

test("星环正式调度只在空闲后侧卧，翻身一次，醒来正向收尾，旧包仍可读取",async()=>{
  const {runInNewContext}=await import("node:vm");
  const pet=catalog({localPets}).find(p=>p.id==="orbit");
  const env={setTimeout(fn,ms){next=()=>{time+=ms;return fn()};},clearTimeout(){next=null}};
  let time=0,next;
  const frames=[],events=[];
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-behavior.js","utf8"),env);
  const actor=env.createPetBehavior({ready:()=>true,room:()=>true,now:()=>time,random:()=>0,
    load:async slot=>{assert.equal(slot,"activity:nap");return slot},
    begin(){},finish(){},experience:e=>events.push(e),paint:(image,c,i)=>frames.push(i)});
  actor.configure(pet);
  time=181000;
  await next();
  for(let i=0;i<900;i++)await next();
  assert.deepEqual(events,["asleep"]);
  assert.equal(frames[0],0);
  assert.equal(frames.filter(i=>i===160).length,1);
  actor.signal("input");
  for(let i=0;i<90&&actor.active;i++)await next();
  assert.equal(frames.at(-1),319);
  assert.deepEqual(events,["asleep","nap"]);
  actor.configure(null);
  frames.length=0;
  actor.configure(pet);
  time+=181000;
  await next();
  for(let i=0;i<40;i++)await next();
  const last=frames.at(-1);
  actor.signal("input");
  for(let i=0;i<60&&actor.active;i++)await next();
  assert.deepEqual(frames.slice(-last-1),Array.from({length:last+1},(_,i)=>last-i));
  actor.configure(null);
  {
    const {library,manifests}=JSON.parse(readFileSync("releases/orbit/cd4a64084d93290aa8a476482ca1448c2ccca95ae79ecd2eff789763b294f4f7.json"));
    const legacy=await inspect({list:()=>new Blob([JSON.stringify(library)]),readManifest:path=>new Blob([manifests[path]])});
    const [old]=catalog({localPets:legacy.map(x=>x.pet)});
    assert.ok(old.orbitLife && old.hasDialogue);
    assert.deepEqual(old.activities.map(a=>a.id),["rest","observe"]);
  }
});

test("星环正式卡片的十七项自由活动都能抽到，阅读和视频不抽倒立",async()=>{
  const {runInNewContext}=await import("node:vm");
  const pet=catalog({localPets}).find(p=>p.id==="orbit");
  const code=readFileSync("../CodexRestHelp/extension/pet-behavior.js","utf8");
  const free=pet.activities.filter(a=>a.id!=="nap");
  const total=free.reduce((sum,a)=>sum+a.weight,0);
  async function sample(pick,scene){
    let next,slot;
    const env={setTimeout(fn){next=fn},clearTimeout(){next=null}};
    runInNewContext(code,env);
    const actor=env.createPetBehavior({ready:()=>true,room:()=>true,now:()=>0,random:()=>pick,
      context:()=>scene,load:async id=>{slot=id;return id},begin(){},finish(){},paint(){}});
    actor.configure(pet);
    await next();
    actor.configure(null);
    return slot;
  }
  let offset=0;
  for(const a of free){
    const pick=(offset+a.weight/2)/(total+10);
    assert.equal(await sample(pick),a.loop.slot);
    for(const scene of ["read","video"])
      assert.notEqual(await sample(pick,scene),"activity:flip");
    offset+=a.weight;
  }
});

test("星环 2.4.1 只缩小 18 张活动图集，保留时序、气泡和台词进度",async()=>{
  const {sameDialogue}=await import("../../CodexRestHelp/extension/pet-schema.js");
  const prior=JSON.parse(readFileSync("releases/orbit/97e25aa20632cae9fe2d8e21f66a50acc8cb199260a884395c0fdecd4b6f9861.json"));
  const entry=prior.library.entries[0];
  const old=JSON.parse(prior.manifests[entry.manifest]);
  const orbit=localPets.find(p=>p.id==="orbit");
  const current=JSON.parse(orbit.manifests[0]);
  assert.equal(old.version,"2.4.0");
  assert.equal(current.version,"2.4.1");
  assert.ok(sameDialogue(entry.sha256,orbit.assetRevision));
  assert.ok(!sameDialogue(orbit.assetRevision,bolt.assetRevision));
  old.version=current.version;
  let frames=0;
  for(const a of old.activities){
    const before=old.assets[a.id],after=current.assets[a.id];
    assert.equal(after.path,before.path);
    assert.notEqual(after.sha256,before.sha256);
    assert.ok(after.bytes<before.bytes);
    old.assets[a.id]=after;
    frames+=a.loop.frames;
    for(const c of [...a.enter,a.loop,a.exit]){
      assert.deepEqual(c.cell,[144,144]);
      c.cell=[112,112];
    }
  }
  assert.equal(frames,5936);
  assert.deepEqual(current,old);
});

test("芽芽新旧台词按节点抽取，升级保留已说过的句子，回退时不串场", () => {
  const old = JSON.parse(readFileSync("releases/sprout/78fee6a0c4168225b6c1f4e31f6adafa3944af5e592d9415ae279e4d960b859d.json"));
  const prior = JSON.parse(old.manifests[old.library.entries[0].manifest]);
  const current = localPets.find(p => p.id === "sprout");
  assert.ok(sameDialogue(old.library.entries[0].sha256, current.assetRevision));
  assert.deepEqual(current.dialogue.musings.idle.slice(0,4), prior.dialogue.musings.idle);
  const partial = {"during.idle": {used:[0,6,7,8], recent:[6,7,8]}};
  const remaining = Array.from({length:3}, () => pickLine(prior.dialogue, "idle", false, partial, new Date(), () => 0));
  assert.deepEqual(remaining, prior.dialogue.musings.idle.slice(1));
  for (const [id, bank] of Object.entries(prior.dialogue.musings)) {
    if (id === "idle") continue;
    assert.deepEqual(current.dialogue.openings[id], prior.dialogue.openings[id]);
    for (let cue = 1; cue <= 3; cue++) {
      const state = {};
      const read = dialogue => Array.from({length:4}, () => drawCue(dialogue, id, cue, state));
      const original = bank.slice(4 * (cue - 1), 4 * cue);
      assert.deepEqual(new Set(read(prior.dialogue)), new Set(original));
      const added = read(current.dialogue);
      assert.equal(new Set([...original, ...added]).size, 8);
      assert.deepEqual(new Set(read(prior.dialogue)), new Set(original));
    }
  }
});
