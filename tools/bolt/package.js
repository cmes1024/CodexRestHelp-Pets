// Build an independent Bolt upgrade and an offline clip viewer.
import { readFileSync, writeFileSync, mkdirSync, cpSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { tmpdir } from "node:os";

const dir = mkdtempSync(resolve(tmpdir(), "crh-bolt-"));
try {
  const source = resolve(dir, "library");
  execFileSync(process.execPath, ["tools/build-pet-library.js", source]);
  const index = JSON.parse(readFileSync(source + "/library.json"));
  index.entries = index.entries.filter(e => ["codexrest/common", "codexrest/bolt"].includes(e.key));
  const name = "Bolt-v" + index.entries.find(e => e.kind === "pet").version.split(".").slice(0, 2).join(".");
  const folder = resolve(dir, name);
  mkdirSync(folder);
  for (const item of ["shared/common", "pets/bolt"])
    cpSync(resolve(source, item), resolve(folder, item), { recursive: true });
  writeFileSync(folder + "/library.json", JSON.stringify(index, null, 2) + "\n");
  mkdirSync("dist", { recursive: true });
  execFileSync("zip", ["-qr", name + ".zip", name], { cwd: dir });
  cpSync(resolve(dir, name + ".zip"), resolve("dist", name + ".zip"));
  const manifest = resolve(folder, index.entries.find(e => e.kind === "pet").manifest);
  const { assets, activities, paw } = JSON.parse(readFileSync(manifest));
  const preview = readFileSync("tools/bolt/pointer-preview.html","utf8")
    .replace("/*metadata*/", JSON.stringify(paw))
    .replace("/*atlas*/", readFileSync(resolve(manifest,"..",assets.paw.path)).toString("base64"))
    .replace("/*runtime*/", () => readFileSync("../CodexRestHelp/extension/pet-pointer.js","utf8"));
  writeFileSync("dist/"+name+"-pointer.html",preview);
  const titles = { repair:"拧紧手腕", charge:"接上充电宝", game:"偷玩被发现 → 假装工作", kick: "踢足球", swim: "悬空游泳", dance: "跳舞", toss: "抛接球", eat: "吃饭", drink: "喝水" };
  const images = new Map();
  function segment({ asset, start, end, fps }) {
    if (!images.has(asset)) {
      const file = resolve(manifest, "..", assets[asset].path);
      images.set(asset, readFileSync(file).toString("base64"));
    }
    return [[...images.keys()].indexOf(asset), start, end-start, fps];
  }
  const clips = Object.keys(titles).map(id => {
    const a = activities.find(item=>item.id===id);
    const clip = [titles[id], a.enter.map(segment), segment(a.loop)];
    if (id==="game") clip.push(segment(activities.find(item=>item.id==="work").loop));
    return clip;
  });
  const template = readFileSync("tools/bolt/preview.html", "utf8");
  const helper = readFileSync(resolve(manifest,"..",assets.helper.path)).toString("base64");
  writeFileSync("dist/"+name+"-helper.html", template
    .replace("小蓝的运动与用餐","小蓝的网页互动")
    .replace("按实际帧率展示入场、两次循环和收尾，省略等待。","预览捂眼与捧箱的抬手、保持和放下。")
    .replace("/*sheets*/", JSON.stringify([helper]))
    .replace("/*clips*/", JSON.stringify(["密码框聚焦 · 捂住眼睛","下载进行中 · 捧起包裹"].map(
      (title,i)=>[title,[[0,i*24,24,24]],[0,i*24+23,1,1]]))));
  writeFileSync("dist/" + name + ".html", template
    .replace("小蓝的运动与用餐","小蓝的日常")
    .replace("/*sheets*/", JSON.stringify([...images.values()]))
    .replace("/*clips*/", JSON.stringify(clips)));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
