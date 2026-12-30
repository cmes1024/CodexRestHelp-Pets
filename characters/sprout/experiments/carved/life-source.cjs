const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.resolve(__dirname, file), "utf8");

// 旧分镜仅计算骨架、道具和布料，画面由新模型统一绘制。两个分镜各自保留独立的物理缓存。
function stage(close) {
  const studio = read("../../tools/studio.js");
  const body = studio.slice(studio.indexOf("const mat ="), studio.indexOf("function studio()"));
  const nodes = studio.slice(studio.indexOf("const root ="), studio.indexOf("function finishFrame"));
  const sources = close ? ["rig", "jam", "turnip", "siesta", "bookends"] : ["rig", "stories"];
  return [
    "function(realRenderer) {",
    "const pi = Math.PI, TAU = pi * 2;",
    "const scene = new T.Group(), camera = new T.OrthographicCamera();",
    "scene.add(new T.DirectionalLight());",
    "const renderer = {render(){}, shadowMap:{}};",
    "function finishFrame() {}",
    body, nodes, read("../../tools/sprout/model.js"),
    ...sources.map(name=>read("../" + (close ? "closeup/" : "meadow/") + name + ".js")),
    close ? read("close-stage.js") : read("garden-stage.js"),
    "}"
  ].join("\n");
}
module.exports = function suite() {
  const base = require("./scene.cjs")();
  const marker = "  renderer.render(scene, cam);";
  if (!base.includes(marker)) throw Error("未找到基础动作渲染入口");
  return [
    base.replace(marker, "  if (!suppress) renderer.render(scene, cam);"),
    "const makeGarden = " + stage(false) + ";",
    "const makeClose = " + stage(true) + ";",
    read("life.js")
  ].join("\n");
};
