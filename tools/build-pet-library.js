import { addActivities } from "../characters/bolt/tools/bolt/activities.js";
// Reproducible offline library. No browser or third-party image libraries needed.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { companions } from "../shared/catalog.js";
import {
  actions,
  classicLayouts,
  classicSlots,
} from "../../CodexRestHelp/extension/pet-clips.js";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { deflateSync, crc32 } from "node:zlib";

const out = process.argv[2] || "dist/CodexPets-v2.25";
const index = { schema: 1, libraryId: "codexrest", revision: 25, entries: [] };
const portraits = Object.assign({}, ...["owl","draco","tick"].map(id =>
  JSON.parse(readFileSync(join("characters",id,"pet-assets/portrait-sources.json"),"utf8"))));
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
function save(path, data) {
  mkdirSync(join(out, path, ".."), { recursive: true });
  writeFileSync(join(out, path), data);
}
function pack(kind, key, name, group, build) {
  const version = key === "codexrest/bolt" ? "2.24.1" :
    key === "codexrest/orbit" ? "2.1.0" :
    Object.hasOwn(portraits,key.split("/")[1]) ? "2.0.1" : "2.0.0";
  const root =
    (kind === "pet" ? "pets/" : "shared/") +
    key.split("/")[1] +
    "/" +
    version +
    "/";
  const p = {
    schema: 1,
    kind,
    key,
    name,
    version,
    engineMin: key === "codexrest/bolt" ? "2.1.0" : "2.0.0",
    assets: {},
  };
  if (kind === "pet")
    Object.assign(p, {
      groups: [group],
      icon: "icon",
      still: "icon",
      clips: {},
    });
  let bytes = 0;
  build(p, (id, path, data) => {
    const png = path.endsWith(".png");
    const width = png ? data.readUInt32BE(16) : data.readUIntLE(24, 3) + 1;
    const height = png ? data.readUInt32BE(20) : data.readUIntLE(27, 3) + 1;
    p.assets[id] = {
      path,
      bytes: data.length,
      width,
      height,
      sha256: sha(data),
    };
    bytes += data.length;
    save(root + path, data);
  });
  const portrait = portraits[key.split("/")[1]];
  if (portrait && (p.assets[p.clips.idle.asset].sha256 !== portrait.idle ||
      p.assets[p.icon].sha256 !== portrait.icon || p.still !== p.icon))
    throw Error(key+" 的头像或待机图已变化，请运行 npm run pets:icons 并核对首帧。");
  const json = JSON.stringify(p, null, 2) + "\n";
  const manifest = root + kind + ".json";
  save(manifest, json);
  const entry = {
    kind,
    key,
    name,
    version,
    bytes,
    manifest,
    sha256: sha(json),
  };
  if (p.groups) entry.groups = p.groups;
  index.entries.push(entry);
  return { key, version, sha256: entry.sha256 };
}

const common = pack(
  "shared",
  "codexrest/common",
  "基础动作和本地库标识",
  null,
  (p, asset) => {
    p.layouts = classicLayouts;
    p.exports = { badge: { asset: "badge" } };
    asset("badge", "images/badge.png", readFileSync("../CodexRestHelp/extension/16.png"));
  },
);
for (const { id, name, group } of companions) {
  const read = file => readFileSync(join("characters", id, "pet-assets", file));
  pack("pet", "codexrest/" + id, name, group, (p, asset) => {
    p.dependencies = { base: common };
    p.badge = "base:badge";
    p.motion = {
      type: id === "orbit" ? "glide" : "walk",
      poses: "poses",
      profile: "classic",
    };
    asset(
      "icon",
      "images/icon.webp",
      read("pet-" + id + "-icon.webp"),
    );
    asset(
      "poses",
      "images/poses.png",
      read(id + ".png"),
    );
    if (id === "orbit") {
      p.engineMin = "2.1.0";
      p.activities = ["rest", "observe"].map(name => {
        asset(name, "motion/" + name + ".webp",
          read("pet-motion-orbit-" + name + ".webp"));
        const part = (start, end, fps) => ({
          asset: name, cell: [240, 240], columns: 8, frames: 112, start, end, fps,
        });
        return {
          id: name, weight: 40, seconds: name === "rest" ? [45, 90] : [32, 60],
          enter: [part(0, 32, 24)],
          loop: part(32, 80, 12),
          gestures: [{ every: name === "rest" ? [16, 32] : [7, 16], clip: part(80, 112, 20) }],
        };
      });
    }
    if (id === "bolt") {
      asset("clip-pickup","motion/pickup.webp",read("bolt-parts/joint-pickup.webp"));
      p.clips.pickup={asset:"clip-pickup",player:"pickup-v1"};
      addActivities(p, asset, read);
      p.dialogue = JSON.parse(read("bolt-dialogue.json"));
    }
    for (const slot of classicSlots(id)) {
      const i = actions.indexOf(slot);
      const suffix = i < 0 ? slot : i;
      const key = "clip-" + slot;
      asset(
        key,
        "motion/" + slot + ".webp",
        read(id==="bolt" && ["sleep","wake","seated"].includes(slot) ? "bolt-parts/joint-"+slot+".webp" : "pet-motion-" + id + "-" + suffix + ".webp"),
      );
      const clip = (p.clips[slot] = { asset: key });
      if (i >= 0) clip.layout = "base:" + slot;
      if (slot === "slow" || slot === "crawl") clip.layout = "base:move";
      if (slot === "seated") clip.layout = "base:idle";
      if (slot === "explore" || slot === "low") clip.player = "explore-v1";
    }
  });
}
function uint(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function section(tag, data) {
  const payload = Buffer.concat([Buffer.from(tag), data]);
  return Buffer.concat([uint(data.length), payload, uint(crc32(payload))]);
}
// A tiny floating cloud with a golden star, drawn on a 32x32 pixel grid.
function cloud(frames) {
  const w = 32 * frames,
    h = 32;
  const rows = Buffer.alloc((w * 4 + 1) * h);
  const colors = [
    "00000000",
    "333458ff",
    "aca6efff",
    "fff9f2ff",
    "ffffffff",
    "ff99aaff",
    "ffbe4dff",
  ];
  for (let f = 0; f < frames; f++) {
    const bob = Math.round(Math.sin((2 * Math.PI * f) / frames) * 2);
    function put(x, y, c) {
      rows.writeUInt32BE(
        parseInt(colors[c], 16),
        y * (4 * w + 1) + 1 + 4 * (f * 32 + x),
      );
    }
    for (let j = 0; j < 32; j++)
      for (let x = 0; x < 32; x++) {
        const y = j - bob;
        const d = Math.min(
          ...[
            [9, 18, 6],
            [15, 14, 8],
            [22, 18, 6],
            [15, 18, 7],
          ].map(([a, b, r]) => Math.hypot(x - a, y - b) - r),
        );
        let c = d > 0 ? 0 : d > -1.3 ? 1 : y >= 21 ? 2 : y < 13 ? 4 : 3;
        if (
          (x === 11 || x === 12 || x === 18 || x === 19) &&
          y >= 15 &&
          y <= (f === 10 ? 15 : 17)
        )
          c = 1;
        if ((x === 15 || x === 16) && y === 18) c = 1;
        if ((x === 8 || x === 9 || x === 21 || x === 22) && y === 18) c = 5;
        if (
          Math.abs(x - 24) + Math.abs(y - 7) <= (f % 6 < 3 ? 2 : 1) ||
          ((x === 24 || y === 7) && Math.abs(x - 24) + Math.abs(y - 7) <= 3)
        )
          c = 6;
        put(x, j, c);
      }
  }
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    section(
      "IHDR",
      Buffer.concat([uint(w), uint(h), Buffer.from([8, 6, 0, 0, 0])]),
    ),
    section("IDAT", deflateSync(rows)),
    section("IEND", Buffer.alloc(0)),
  ]);
}
pack("pet", "pilot/cloud", "云朵", "forest", (p, asset) => {
  p.motion = { type: "stationary" };
  p.dependencies = { base: common };
  p.badge = "base:badge";
  asset("icon", "images/icon.png", cloud(1));
  asset("float", "motion/idle.png", cloud(16));
  p.clips.idle = {
    asset: "float",
    cell: [32, 32],
    columns: 16,
    frames: 16,
    fps: 5,
  };
  p.clips.greet = { ...p.clips.idle, fps: 14 };
  p.clips.celebrate = { ...p.clips.idle, fps: 20 };
  p.clips.sleep = {
    asset: "icon",
    cell: [32, 32],
    columns: 1,
    frames: 1,
    fps: 1,
  };
});
save("library.json", JSON.stringify(index, null, 2) + "\n");
console.log(
  out,
  index.entries.map((p) => p.key + " " + p.bytes + " bytes"),
);
