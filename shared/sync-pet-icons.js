// Export the first frame from the same idle sheet the player uses.
// Requires the WebP CLI only when updating the artwork.
import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {actions,classicLayouts} from "./pet-clips.js";

const sha = data=>createHash("sha256").update(data).digest("hex");
const lock = {};
const [w,h] = classicLayouts.idle.cell;
const {id} = JSON.parse(readFileSync("identity.json"));
if (!["owl","draco","tick"].includes(id)) throw Error(id);
const sheet = "pet-assets/pet-motion-"+id+"-"+actions.indexOf("idle")+".webp";
const png = execFileSync("dwebp",[sheet,"-quiet","-crop","0","0",String(w),String(h),"-o","-"]);
const icon = execFileSync("cwebp",["-quiet","-q","98","-alpha_q","100","-o","-","--","-"],{input:png});
if (icon.toString("ascii",12,16)!=="VP8X") throw Error("预览图格式错误 "+id);
writeFileSync("pet-assets/pet-"+id+"-icon.webp",icon);
lock[id]={idle:sha(readFileSync(sheet)),icon:sha(icon)};
writeFileSync("pet-assets/portrait-sources.json",JSON.stringify(lock,null,2)+"\n");
