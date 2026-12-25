// Run from dev after reviewing the generated release. Never write to main.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {dirname} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {rootDescriptors,developmentCatalog} from "./release-path.js";

assert.ok(existsSync("tools/sync-dev.js") && existsSync("releases/bolt"),"请在 Pets 开发目录运行");
assert.ok(![...rootDescriptors].some(file=>existsSync(file)), "main 发布目录禁止写入开发清单");
const output = "dist/online-pets/";
const catalogs = new Map();
for (const name of ["catalog.json","index.json"]) {
  const published = JSON.parse(readFileSync(output+name));
  const dev = developmentCatalog(published);
  for (const [i,item] of published.packages.entries()) {
    const bytes = readFileSync(output+item.url);
    assert.equal(createHash("sha256").update(bytes).digest("hex"),item.sha256);
    const target = dev.packages[i].url;
    mkdirSync(dirname(target),{recursive:true});
    if (existsSync(target)) assert.ok(readFileSync(target).equals(bytes),target);
    else writeFileSync(target,bytes,{flag:"wx"});
  }
  catalogs.set(name,dev);
}
for (const [name,data] of catalogs) writeFileSync(name,JSON.stringify(data,null,2)+"\n");
