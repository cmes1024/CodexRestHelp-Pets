import { score } from "./score.js";
// Refresh only derived files. Character art, models, scripts and role.md are inputs.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { companions } from "../shared/catalog.js";

const read = path => readFileSync(path, "utf8");
const json = value => JSON.stringify(value, null, 2) + "\n";
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const catalog = JSON.parse(read("catalog.json"));
const extension = "../CodexRestHelp/extension/";
const guide = read("docs/characters/README.md");
const gaitFrames = [0, 6, 12, 18, 24, 28, 31, 32, 39];
const reviewGait = id => ["sprout", "owl", "draco", "tick"].includes(id);

// Keep the single-character brief in sync with the comparison tables.
function repertoire(id, name) {
  const sections = ["五只伙伴自己会做什么", "同一件事，五种演法"];
  const rows = sections.map((heading, n) => {
    const lines = guide.split("## " + heading + "\n")[1]?.split("\n## ")[0]
      .split("\n").filter(line => line.startsWith("|")).map(line => line.split("|").map(x => x.trim()));
    const col = lines?.[0]?.indexOf(name);
    if (!col || col < 2 || (n ? lines.length !== 16 : lines.length < 8) || lines.some(line => !line[col]))
      throw Error("角色编排表不完整 " + name);
    if (!n) {
      const extra = [...read("characters/" + id + "/role.md").matchAll(/^### ([G-Z]) ｜ (.+?) ｜/gm)];
      const listed = lines.slice(8).filter(line => line[col] !== "—");
      if (listed.length !== extra.length || extra.some(([,code,title], i) =>
        listed[i][1] !== code || listed[i][col] !== title || code.charCodeAt(0) !== 71 + i))
        throw Error("角色稿与活动目录不一致 " + name);
    }
    return lines.filter(line => line[col] !== "—").map((line,i) => "| " + line[1] + " | " + (i ? line[col] : name) + " |").join("\n");
  });
  const policy = guide.split("## 自主行为如何串起来\n")[1]?.split("\n## ")[0];
  if (!policy) throw Error("缺少自主行为约定");
  return "# " + name + " · 表演清单（设计目标）\n\n" + rows.join("\n\n") +
    "\n\n## 自主行为如何串起来\n" + policy;
}

const prepare = process.argv.includes("--prepare");
const requested = new Set(process.argv.slice(2).filter(arg=>arg!=="--prepare"));
for (const id of requested)
  if (!companions.some(c => c.id === id)) throw Error("未知伙伴 " + id);

for (const c of companions)
  if (!requested.size || requested.has(c.id)) createFolder(c);

function createFolder(c) {
  const {id, name} = c;
  const files = new Map();
  const put = (file, data) => files.set(file, Buffer.from(data));
  const copy = file => put(file, readFileSync(file));
  const model = ["bolt","orbit","sprout"].includes(id);
  put("tools/pet-art.js", read(extension + "pet-art.js"));
  const common = model
    ? ["studio.js","render-pet.cjs"]
    : ["companion-frames.js","walk-frames.js","build-companions.cjs","sync-pet-icons.js"];
  for (const file of common) put("tools/"+file,read("shared/"+file));
  if (!model) put("tools/pet-clips.js",read(extension+"pet-clips.js"));
  if (!prepare) {
    const item = catalog.packages.find(p => p.id === "codexrest/" + id);
    const descriptor = read(item.url);
    if (sha(descriptor) !== item.sha256) throw Error("清单摘要不一致 " + id);
    const {library, manifests} = JSON.parse(descriptor);
    const manifest = kind => manifests[library.entries.find(e => e.kind === kind).manifest];
    const pet = JSON.parse(manifest("pet"));
    const base = JSON.parse(manifest("shared"));
    if (pet.key !== item.id || pet.version !== item.version) throw Error(id);
    const source = new Map();
    for (const path of readdirSync(join("characters",id,"pet-assets"), {recursive:true})) {
      if (!/\.(webp|png|json)$/.test(path) ||
          !new RegExp("^(?:pet-(?:motion-)?)?" + id + "[-./]").test(path)) continue;
      const file = "pet-assets/" + path;
      source.set(sha(readFileSync(join("characters",id,file))),file);
    }
    const map = {};
    for (const [key, asset] of Object.entries(pet.assets)) {
      const file = source.get(asset.sha256);
      if (!file) throw Error(name + " 的制作文件与当前清单不符 " + key);
      map[key] = file;
    }
    put("pet.json", manifest("pet"));
    put("layouts.json", json(base.layouts));
    put("asset-map.json", json(map));
    copy("LICENSE");
    for (const slot of ["idle", "sleep", "move"]) {
      const clip = pet.clips[slot];
      const {cell:[w,h],columns,frames} = base.layouts[clip.layout.split(":")[1]];
      const i = slot === "idle" ? 0 : Math.floor(frames / 2);
      function extract(index, label) {
        const rect = [index % columns * w, Math.floor(index / columns) * h, w, h].map(String);
        put("references/" + label + ".png", execFileSync("dwebp",
          [join("characters",id,map[clip.asset]), "-quiet", "-crop", ...rect, "-o", "-"]));
      }
      extract(i, slot);
      if (slot === "move" && reviewGait(id))
        for (const index of gaitFrames) extract(index, "move-" + index);
    }
    if (id !== "bolt") {
      const listing = repertoire(id, name);
      put("repertoire.md", listing);
      score({id,name,put,pet,layouts:base.layouts,listing,
        read: file => read(file === "guide" ? "characters/drawing.md" : join("characters",id,file))});
      put("tools/pack.py",read("shared/pack.py"));
      const start = guide.indexOf("## 交给绘制方");
      if (start < 0) throw Error("缺少制作约定");
      put("production.md", guide.slice(start).replace("离线图文稿已将三者合并。",""));
    }
  }
  save(id,files);
}

function save(id, files) {
  const root = join("characters",id);
  const ledger = join(root,"handoff-hashes.json");
  const hashes = {};
  const previous = existsSync(ledger) ? JSON.parse(read(ledger)) : {};
  const changed = [];
  if (prepare) Object.assign(hashes,previous);
  // Preflight the whole role so a returned edit cannot be overwritten.
  for (const [path, bytes] of files) {
    const dest = join(root,path);
    for (let dir = dest; dir !== "characters"; dir = dirname(dir)) {
      if (lstatSync(dir,{throwIfNoEntry:false})?.isSymbolicLink()) throw Error("拒绝写入链接 " + dir);
    }
    if (prepare && existsSync(dest)) continue;
    hashes[path] = sha(bytes);
    if (existsSync(dest)) {
      const actual = sha(readFileSync(dest));
      if (actual === hashes[path]) continue;
      if (actual !== previous[path]) throw Error("保留本地编辑，停止刷新 " + dest);
    }
    changed.push(path);
  }
  for (const path of changed) {
    const dest = join(root,path);
    mkdirSync(dirname(dest),{recursive:true});
    writeFileSync(dest,files.get(path));
  }
  if (lstatSync(ledger,{throwIfNoEntry:false})?.isSymbolicLink()) throw Error(ledger);
  if (!existsSync(ledger) || read(ledger) !== json(hashes)) writeFileSync(ledger,json(hashes));
  if (!prepare || changed.length) console.log(id,files.size,"个文件，更新",changed.length);
}
