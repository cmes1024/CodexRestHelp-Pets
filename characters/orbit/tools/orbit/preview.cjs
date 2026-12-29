// Standalone local review with exactly the same WebP sheets as the library.
const fs=require("node:fs");
process.chdir(__dirname+"/../..");
const index=require("../../dist/corner-motion/frames.json");
const manifest=require("../../../../dist/CodexPets-v2.27/pets/orbit/2.3.0/pet.json");
const root="../../../../dist/CodexPets-v2.27/pets/orbit/2.3.0/";
const names=Object.fromEntries(manifest.activities.map(({id})=>[id,index.names[id]]));
const score={...index,names,dialogue:manifest.dialogue,cell:160,idle:root+manifest.assets[manifest.clips.idle.asset].path,
  paths:Object.fromEntries(manifest.activities.map(({id})=>[id,root+manifest.assets[id].path]))};
const html=fs.readFileSync("experiments/corner/index.html","utf8")
  .replace("/*index*/",JSON.stringify(score)).replace("ORBIT　 /　 03","ORBIT　 /　 2.3.0")
  .replace("自然陪伴","随机试看").replace("自然陪伴会停下来休息，也会跳过一些插曲。","这里压缩了等待时间，正式活动会停留更久。");
fs.writeFileSync("dist/corner-motion/library.html",html);
