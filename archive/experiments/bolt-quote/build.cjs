const fs = require("node:fs");
const read = (f) => fs.readFileSync(f, "utf8");
fs.writeFileSync(
  process.argv[2] || "preview.html",
  read("demo.html")
    .replace("/* SOURCE */", () => read("quote.js"))
    .replace("TRACKS", read("tracks.json"))
    .replace(
      "SPRITE",
      "data:image/webp;base64," +
        fs.readFileSync("bolt.webp").toString("base64"),
    ),
);
