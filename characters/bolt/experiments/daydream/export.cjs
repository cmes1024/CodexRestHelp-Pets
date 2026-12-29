// Run from characters/bolt. Keep the trial outside the released asset map.
const fs = require("node:fs");
const {execFileSync} = require("node:child_process");
const {createHash} = require("node:crypto");
const source = "dist/bolt-daydream.png.source";
const png = fs.readFileSync(source);
if (png.readUInt32BE(16)!==1920 || png.readUInt32BE(20)!==5760)
  throw Error("走神试片应有三段各 64 帧");
const webp = execFileSync("cwebp", ["-quiet","-q","90","-m","4","-alpha_q","100",source,"-o","-"],
  {maxBuffer: 16*1024*1024});
fs.writeFileSync("dist/daydream.webp",webp);
const action = require("../../pet.json").activities.find(a => a.id === "dream");
const segment = start => ({...action.loop,asset:"daydream",frames:192,start,end:start+64});
const trial = {
  assets:{daydream:{path:"daydream.webp",width:1920,height:5760,bytes:webp.length,
    sha256:createHash("sha256").update(webp).digest("hex")}},
  activity:{...action,loop:segment(0),gestures:[
    {every:[4,9],clip:segment(64)},
    {every:[9,16],clip:segment(128)},
    {...action.gestures[0],every:[17,26]},
  ]},
};
fs.writeFileSync("dist/daydream.json",JSON.stringify(trial,null,2)+"\n");
