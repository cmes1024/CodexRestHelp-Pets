// Authoring only (libwebp CLI). Always split the source atlases, never a previously compressed part.
const fs = require("node:fs"), {execFileSync} = require("node:child_process");
const layout = require("./atlas-parts.json");
const out=process.argv[2] || "pet-assets/bolt-parts";
fs.mkdirSync(out,{recursive:true});
const tmp=fs.mkdtempSync(require("node:os").tmpdir()+"/boltparts-");
process.on("exit",()=>fs.rmSync(tmp,{recursive:true,force:true}));
function run(tool,args,input){
 const file=tmp+(tool==="dwebp"?"/in.webp":"/in.pam");
 fs.writeFileSync(file,input);
 args[args.indexOf("-")]=file;
 return execFileSync(tool,args,{maxBuffer:80*1024*1024});
}
function pixels(input){
 const pam=run("dwebp",["-","-quiet","-pam","-o","-"],input);
 // Only zero-alpha RGB is undefined. Preserve every partially visible pixel.
 const buf=pam.subarray(pam.indexOf("ENDHDR\n")+7);
 for(let i=0;i<buf.length;i+=4) if(!buf[i+3]) buf.writeUInt32LE(0,i);
 return buf;
}
for(const [name,parts] of Object.entries(layout)){
 const src=fs.readFileSync("pet-assets/bolt-"+name+".webp");
 const raw=pixels(src);
 let offset=0,total=0;
 for(const [key,count] of Object.entries(parts)){
  const h=count/8*240;
  const rgba=raw.subarray(offset,offset+1920*h*4);
  // Recreate the lossless 2.21 part before encoding. Feeding raw PAM directly
  // to cwebp uses a different color conversion than the reviewed WebP input.
  const data=run("cwebp",["-quiet","-lossless","-m","5","-","-o","-"],
    Buffer.concat([Buffer.from("P7\nWIDTH 1920\nHEIGHT "+h+"\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n"),rgba]));
  // Keep the extended WebP dimensions used by the package validator.
  const header=Buffer.from(src.subarray(0,30));
  header.writeUInt32LE(data.length+18-8,4);
  header.writeUIntLE(h-1,27,3);
  if(data.toString("ascii",12,16)!=="VP8L")throw Error("Expected lossless WebP");
  const lossless=Buffer.concat([header,data.subarray(12)]);
  if(!pixels(lossless).equals(rgba))throw Error(key+" pixels changed");
  const input=tmp+"/part.webp";
  fs.writeFileSync(input,lossless);
  const image=execFileSync("cwebp",["-quiet","-q","90","-m","4","-metadata","icc",input,"-o","-"],
    {maxBuffer:16*1024*1024});
  const result=pixels(image);
  if(image.toString("ascii",12,16)!=="VP8X" || image.readUIntLE(24,3)!==1919 ||
      image.readUIntLE(27,3)!==h-1 || result.length!==rgba.length) throw Error(key+" dimensions changed");
  for(let i=3;i<result.length;i+=4)
    if(result[i]!==rgba[i])throw Error(key+" alpha changed");
  fs.writeFileSync(out+"/"+key+".webp",image);
  offset+=rgba.length;total+=image.length;
 }
 if(offset!==raw.length)throw Error(name+" incomplete");
 console.log(name,src.length,total);
}
// Prevent the offline packer from shipping stale parts after a source edit.
const hashes={};
for(const name of Object.keys(layout)){
 hashes[name]=require("node:crypto").createHash("sha256").update(fs.readFileSync("pet-assets/bolt-"+name+".webp")).digest("hex");
}
fs.writeFileSync(out+"/sources.json",JSON.stringify(hashes,null,2)+"\n");
