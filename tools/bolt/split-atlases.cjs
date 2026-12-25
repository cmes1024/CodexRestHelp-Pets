// Encode from the renderer's lossless staging sheets. Never recompress an
// installed WebP. Hash each finished part so packaging needs no staging files.
const fs = require("node:fs"),
  { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const layout = require("./atlas-parts.json");
const out = process.argv[2] || "pet-assets/bolt-parts";
fs.mkdirSync(out, { recursive: true });
const hashes = {};
for (const [name, parts] of Object.entries(layout)) {
  const src = "dist/bolt-" + name + ".png.source";
  const png = fs.readFileSync(src);
  const width = png.readUInt32BE(16),
    height = png.readUInt32BE(20);
  if (
    width !== 1920 ||
    height !== Object.values(parts).reduce((n, v) => n + 30 * v, 0)
  )
    throw Error(name + " size mismatch");
  let y = 0;
  for (const [key, count] of Object.entries(parts)) {
    const h = count * 30;
    const data = execFileSync(
      "cwebp",
      [
        "-quiet",
        "-q",
        "90",
        "-m",
        "4",
        "-alpha_q",
        "100",
        "-crop",
        "0",
        String(y),
        "1920",
        String(h),
        src,
        "-o",
        "-",
      ],
      { maxBuffer: 16 * 1024 * 1024 },
    );
    if (
      data.toString("ascii", 12, 16) !== "VP8X" ||
      data.readUIntLE(24, 3) !== 1919 ||
      data.readUIntLE(27, 3) !== h - 1
    )
      throw Error(key);
    fs.writeFileSync(out + "/" + key + ".webp", data);
    hashes[key] = createHash("sha256").update(data).digest("hex");
    y += h;
  }
}
fs.writeFileSync(out + "/sources.json", JSON.stringify(hashes, null, 2) + "\n");
