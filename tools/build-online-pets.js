import {descriptorPath} from "./release-path.js";
import {readFile,mkdir,writeFile,mkdtemp,rm} from "node:fs/promises";
import {join} from "node:path";
import {execFileSync} from "node:child_process";
import {tmpdir} from "node:os";
import {assetPath,officialIDs,boltID,onlinePets,petSource,readDescriptor} from "../../CodexRestHelp/extension/pet-online.js";
import {digest,parseCatalog} from "../../CodexRestHelp/extension/resource-core.js";

const input = process.argv[2] || await mkdtemp(join(tmpdir(),"codex-pet-library-"));
try {
  if (!process.argv[2]) execFileSync(process.execPath,["tools/build-pet-library.js",input]);
  await build();
} finally {
  if (!process.argv[2]) await rm(input,{recursive:true,force:true});
}

async function build() {
  const read = path=>readFile(join(input,path),"utf8");
  const index = JSON.parse(await read("library.json"));
  const out = process.argv[3] || "dist/online-pets";
  await mkdir(join(out,"assets"),{recursive:true});
  await mkdir(join(out,"releases"),{recursive:true});
  const packages = [], previews = [];
  for (const id of officialIDs) {
    const pet = index.entries.find(e=>e.key===id && e.kind==="pet");
    if (!pet) throw Error("缺少伙伴 "+id);
    const manifest = await read(pet.manifest);
    const dependencies = Object.values(JSON.parse(manifest).dependencies ?? {});
    const entries = [pet,...index.entries.filter(e=>e.kind==="shared" &&
      dependencies.some(d=>d.key===e.key && d.version===e.version && d.sha256===e.sha256))];
    const manifests = Object.fromEntries(await Promise.all(entries.map(async e=>[e.manifest,await read(e.manifest)])));
    const library = {schema:1,entries};
    const bytes = Buffer.from(JSON.stringify({library,manifests})+"\n");
    const sha256 = await digest(bytes);
    const item = {id,name:pet.name,version:pet.version,minPluginVersion:pet.key==="codexrest/sprout" && pet.version==="2.3.0" ? "1.45.33" : pet.key===boltID ? "1.45.21" : pet.key==="codexrest/orbit" && pet.version==="2.4.1" ? "1.45.27" : pet.version==="2.0.1" ? "1.31.1" : "1.31.0",
      url:descriptorPath(sha256),sha256,size:bytes.length,assetBytes:entries.reduce((sum,e)=>sum+e.bytes,0)};
    const catalog = {schemaVersion:1,kind:"pets",packages:[item]};
    const [entry] = parseCatalog(catalog,petSource,onlinePets);
    const plan = await readDescriptor(bytes,entry);
    for (const file of plan.files.values()) {
      const data = await readFile(join(input,file.path));
      if (data.length!==file.bytes || await digest(data)!==file.sha256) throw Error(file.path);
      await writeFile(join(out,assetPath(file)),data);
    }
    await writeFile(join(out,item.url),bytes);
    if (id===boltID) await writeFile(join(out,"index.json"),JSON.stringify(catalog,null,2)+"\n");
    const icon = [...plan.files.values()].find(file=>file.sha256===plan.pet.refs.icon);
    previews.push({id,name:pet.name,assetBytes:item.assetBytes,
      ...(id===boltID ? {assetRevision:pet.sha256,descriptor:sha256} : {}),icon:assetPath(icon).slice("assets/".length)});
    packages.push(item);
    console.log(id,item.version,plan.files.size,"assets",item.assetBytes,"bytes");
  }
  const hints = "// Generated display hints and official offline release fingerprints. Online installs verify the live catalog.\nexport const previews = "+JSON.stringify(previews,null,2)+";\n";
  await writeFile(join(out,"pet-previews.js"),hints);
  const catalog = {schemaVersion:1,kind:"pets",packages};
  parseCatalog(catalog,petSource,onlinePets);
  await writeFile(join(out,"catalog.json"),JSON.stringify(catalog,null,2)+"\n");
}
