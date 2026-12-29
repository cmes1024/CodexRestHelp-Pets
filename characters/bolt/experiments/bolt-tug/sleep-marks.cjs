const { execFileSync } = require("node:child_process");
const path = require("node:path");

// Both sheets use the same 8 × 9 grid and sleep clock. Keep the original
// letter positions and fading alpha, without re-encoding the robot lossily.
module.exports = function restoreSleepMarks(sheet) {
  const decode = input => execFileSync("dwebp", ["-pam", "-o", "-", "-quiet", "--", "-"],
    { input, maxBuffer: 20 * 1024 * 1024 });
  const original = decode(require("node:fs").readFileSync(
    path.resolve(__dirname, "../../pet-assets/pet-motion-bolt-4.webp")));
  const current = decode(sheet);
  const start = current.indexOf("ENDHDR\n") + 7;
  if (start < 7 || !original.subarray(0, start).equals(current.subarray(0, start)) ||
      current.length !== start + 1920 * 2160 * 4 || current.length !== original.length)
    throw Error("Unexpected Bolt sleep layout");
  for (let frame = 0; frame < 72; frame++) {
    const origin = start + 4 * 240 * (frame % 8 + Math.floor(frame / 8) * 1920);
    for (let y = 0; y < 100; y++) {
      for (let x = 170; x < 240; x++) {
        const i = origin + 4 * (y * 1920 + x);
        if (!original[i + 3]) continue;
        if (current[i + 3]) throw Error("Sleep mark overlaps Bolt in frame " + frame);
        original.copy(current, i, i, i + 4);
      }
    }
  }
  const encoded = execFileSync("cwebp", ["-quiet", "-lossless", "-m", "4", "-o", "-", "--", "-"],
    { input: current, maxBuffer: 20 * 1024 * 1024 });
  // The extension accepts static VP8X containers. Wrap the lossless chunk
  // without changing the pixel data or relaxing the importer.
  if (encoded.toString("ascii", 12, 16) !== "VP8L") throw Error("Expected VP8L");
  const header = Buffer.alloc(18);
  header.write("VP8X");
  header.writeUInt32LE(10, 4);
  header[8] = 0x10; // alpha
  header.writeUIntLE(1920 - 1, 12, 3);
  header.writeUIntLE(2160 - 1, 15, 3);
  const webp = Buffer.concat([encoded.subarray(0, 12), header, encoded.subarray(12)]);
  webp.writeUInt32LE(webp.length - 8, 4);
  return webp;
};
