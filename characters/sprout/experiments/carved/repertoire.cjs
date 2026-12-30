const {scenes} = require("../dialogue/score.cjs");
const clips = {};
const titles = {
  greet:"挥手问好", search:"循声寻找", celebrate:"欢呼小跳", react:"吓一跳",
  hover:"凑近看看", sleep:"熟睡呼吸", wake:"伸展醒来", slow:"困倦慢走", crawl:"俯身爬行",
  walk:"转身走路", idle:"微风待机", rest:"打盹醒来", visit:"蝴蝶落手"
};
for (const [key, title] of Object.entries(titles)) {
  const id = key === "walk" ? "move" : key;
  const count = {rest:144, visit:192, sleep:72, wake:48, react:48, hover:60, greet:72, celebrate:72}[id] || 96;
  clips[id] = {title, count, columns:12, fps:id === "slow" ? 16 : 24};
}
for (const {id,title,groups} of scenes) {
  const close = ["jam","siesta","turnip"].includes(id);
  const fps = close ? 24 : 16;
  const cues = groups.map(({time,lines,label}) => ({
    index:Math.round(time*fps)+(close ? 40 : 0), lines, label
  }));
  clips[id] = {title, count:close ? 496 : 256, fps, columns:16, close, cues};
}
// 112 像素始终表示同一个世界长度。特写共 496 帧，控制总像素数在素材协议上限内。
for (const [id, meta] of Object.entries(clips)) {
  meta.cell = meta.cues ? (meta.close ? 168 : 192) : id === "celebrate" ? 140 : 112;
}
module.exports = clips;
