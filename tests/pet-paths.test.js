import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {digest,downloadResource,parseCatalog} from "../../CodexRestHelp/extension/resource-core.js";
import {assetPath,onlinePets,petSource,legacyPetSource} from "../../CodexRestHelp/extension/pet-online.js";
import {descriptorPath,devDescriptorPath,developmentCatalog,rootDescriptors} from "../tools/release-path.js";
import {companions} from "../shared/catalog.js";

const catalog = JSON.parse(readFileSync("catalog.json"));
test("新描述走 releases，历史地址和图片路径保留，插件可以解析两种来源",async t=>{
  const prefix = new URL(".",petSource).href;
  for (const file of rootDescriptors) {
    assert.equal(descriptorPath(file.slice(0,-5)),file);
  }
  for (const [data,source] of [[catalog,petSource],[JSON.parse(readFileSync("index.json")),legacyPetSource]]) {
    const devSource = source.replace("/main/", "/dev/");
    for (const e of parseCatalog(developmentCatalog(data),devSource,onlinePets)) {
      const path = devDescriptorPath(e.id,e.sha256);
      assert.equal(e.url,new URL(path,devSource).href);
      assert.equal(await digest(readFileSync(path)),e.sha256);
    }
    for (const e of parseCatalog(data,source,onlinePets)) {
      assert.equal(await digest(readFileSync(descriptorPath(e.sha256))),e.sha256);
      assert.equal(e.url,prefix+descriptorPath(e.sha256));
    }
  }
  // Whitespace yields a new descriptor fingerprint without changing the signed-off manifest.
  const item = catalog.packages[0];
  const bytes = Buffer.concat([readFileSync(item.url),Buffer.from(" ")]);
  const hash = await digest(bytes);
  const next = {...item,sha256:hash,url:descriptorPath(hash),size:bytes.length};
  assert.equal(next.url,"releases/"+hash+".json");
  const [entry] = parseCatalog({...catalog,packages:[next]},petSource,onlinePets);
  t.mock.method(globalThis,"fetch",async url=>{
    assert.equal(url,prefix+next.url);
    return new Response(bytes);
  });
  const plan = await downloadResource(entry,onlinePets);
  for (const file of plan.files.values()) {
    assert.equal(new URL(assetPath(file),entry.source).href,prefix+assetPath(file));
    assert.equal(await digest(readFileSync(assetPath(file))),file.sha256);
  }
});

test("制作目录自带角色稿、形象和绘制入口",()=>{
  for (const {id,icon} of companions) {
    const root="characters/"+id+"/";
    for(const file of ["README.md","role.md","identity.json","package.json",
      "pet-assets/"+icon,"pet-assets/"+id+".png","tools/pet-art.js"])
      assert.ok(existsSync(root+file),root+file);
    const rigged=["bolt","orbit","sprout"].includes(id);
    const renderer=rigged ? "tools/"+id+"/build.cjs" : "tools/build-companions.cjs";
    assert.ok(existsSync(root+renderer),root+renderer);
  }
});
