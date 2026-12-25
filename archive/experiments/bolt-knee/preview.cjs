const fs = require("fs"),
  path = require("path");
const dir = path.resolve(__dirname, "../../../dist/knee-preview");
const track = require(dir + "/poses.json");
const frames = track.map((_, i) =>
  fs.readFileSync(dir + "/" + i + ".webp", "base64"),
);
fs.writeFileSync(
  dir + "/bolt-knees.html",
  fs
    .readFileSync(__dirname + "/preview.html", "utf8")
    .replace("@POSES", JSON.stringify(track))
    .replace("@IMAGES", JSON.stringify(frames)),
);
