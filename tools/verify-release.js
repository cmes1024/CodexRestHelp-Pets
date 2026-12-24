import {readFileSync, readdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {strict as assert} from "node:assert";
import {assetPath} from "../../CodexRestHelp/extension/pet-online.js";

const read = file => readFileSync(file);
const hash = data => createHash("sha256").update(data).digest("hex");
const output = "dist/online-pets/";
for (const name of readdirSync(output,{recursive:true})) {
  if (name === "assets") continue;
  const target = name === "pet-previews.js" ? "../CodexRestHelp/extension/"+name : name;
  assert.ok(read(output+name).equals(read(target)), "重建结果不一致 "+target);
}
// Old versions must remain downloadable even when absent from the latest catalog.
const descriptors = readdirSync(".").filter(file=>/^[a-f0-9]{64}\.json$/.test(file));
const seen = new Set();
for (const file of descriptors) {
  const bytes = read(file);
  assert.equal(hash(bytes)+".json",file);
  const {library, manifests} = JSON.parse(bytes);
  for (const entry of library.entries) {
    const text = manifests[entry.manifest];
    assert.equal(hash(text),entry.sha256);
    for (const asset of Object.values(JSON.parse(text).assets)) {
      const name = assetPath(asset);
      if (seen.has(name)) continue;
      assert.equal(hash(read(name)),asset.sha256,name);
      seen.add(name);
    }
  }
}
console.log("已核对重建产物、历史描述文件和图片", descriptors.length, seen.size);
