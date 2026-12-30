const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname, file), "utf8");

// 图集和大图共享机位、灯光和动作时钟，输出分辨率由各自的画布决定。
module.exports = function sceneSource() {
  const source = read("viewer.html").split("let yaw=")[0]
    .split("/*model*/")[1]
    .replace("2048,2048", "768,768");
  const bake = read("ao.js").replace("batch(root);", "");
  return [read("sculpt.js"), bake, source, `
    renderer.setPixelRatio(1);
    renderer.setSize(336, 336, false);
    Object.assign(cam, {left:-2.96, right:2.96, top:2.96, bottom:-2.96});
    cam.updateProjectionMatrix();
  `, read("stride.js"), read("motion.js")].join("\n");
};
