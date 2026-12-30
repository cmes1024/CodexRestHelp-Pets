const fs = require("node:fs");
const {execFileSync} = require("node:child_process");
const sharp = require("sharp");

// 与小蓝相同的 Q90、方法 4，从无损帧编码。透明通道只改变预测方式，逐像素验证轮廓。
module.exports = async function encode(source, target) {
  const input = Buffer.isBuffer(source) ? source : fs.readFileSync(source);
  const encodeAt = sns => execFileSync("cwebp", [
    "-quiet","-q","90","-m","4","-alpha_q","100","-sns",String(sns),"-alpha_filter","best","-o","-","--","-"
  ], {input, maxBuffer:16*1024*1024});
  // 同一质量下尝试两种空间噪声整形强度，控制平坦区域码量。
  const standard = encodeAt(50);
  const compact = encodeAt(75);
  const bytes = standard.length < compact.length ? standard : compact;
  const alpha = data => sharp(data).extractChannel("alpha").raw().toBuffer({resolveWithObject:true});
  const [a,b] = await Promise.all([alpha(input),alpha(bytes)]);
  if (a.info.width !== b.info.width || a.info.height !== b.info.height || !a.data.equals(b.data))
    throw Error(target+" 的尺寸或透明度发生变化");
  fs.writeFileSync(target,bytes);
  return bytes.length;
};
