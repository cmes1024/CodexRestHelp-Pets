import {devDescriptorPath,developmentCatalog,rootDescriptors} from "./release-path.js";
import {readFileSync, readdirSync} from "node:fs";
import {createHash} from "node:crypto";
import {strict as assert} from "node:assert";
import {assetPath} from "../../CodexRestHelp/extension/pet-online.js";

const read = file => readFileSync(file);
const hash = data => createHash("sha256").update(data).digest("hex");
const output = "dist/online-pets/";
for (const name of ["catalog.json","index.json"]) {
  const published = JSON.parse(read(output+name));
  const dev = developmentCatalog(published);
  assert.ok(read(name).equals(read(output+name)), "main 发布清单与构建不一致 "+name);
  for (const [i,item] of published.packages.entries()) {
    assert.ok(read(output+item.url).equals(read(item.url)),item.url);
    assert.ok(read(output+item.url).equals(read(dev.packages[i].url)),item.url);
  }
}
for (const file of readdirSync(output+"assets")) {
  const path = "assets/"+file;
  assert.ok(read(output+path).equals(read(path)),path);
}
assert.ok(read(output+"pet-previews.js").equals(read("../CodexRestHelp/extension/pet-previews.js")),"插件预览不一致");

const hashed = /^[a-f0-9]{64}\.json$/;
assert.deepEqual(readdirSync(".").filter(name=>hashed.test(name)).sort(),[...rootDescriptors].sort(), "main 必须保留历史地址");
const descriptors = readdirSync("releases",{recursive:true})
  .filter(name=>hashed.test(name.split("/").pop())).map(name=>"releases/"+name);
const missing = new Set(rootDescriptors);
const seen = new Set();
for (const file of descriptors) {
  const bytes = read(file);

  const {library, manifests} = JSON.parse(bytes);
  const id = library.entries.find(e=>e.kind==="pet").key;
  assert.equal(devDescriptorPath(id,hash(bytes)),file);
  const original = hash(bytes)+".json";
  if (missing.delete(original)) assert.ok(bytes.equals(read(original)),original);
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
assert.equal(missing.size,0,"旧版本缺失 "+[...missing].join(", "));
console.log("已核对重建产物、历史描述文件和图片", descriptors.length, seen.size);
