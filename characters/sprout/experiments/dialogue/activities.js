import score from "./score.cjs";
import clips from "../carved/repertoire.cjs";

export function addSprout(p, asset, read) {
  p.engineMin = "2.1.0";
  const explore = [
    "咦，旁边有个小东西。","借我捧一会儿。","木靴放轻，去瞧瞧。","我的叶子先发现的。",
    "我用手心量一量。","这个能藏进橡果帽吗？","近一点才看得清。","看完就放回原处。"
  ];
  p.dialogue = {...score.dialogue, openings:{...score.dialogue.openings, explore}};
  asset("roam", "motion/roam.webp", read("hd/roam.webp"));
  p.roam = {asset:"roam", cell:[240,240], columns:8, frames:192, fps:24, start:0, end:192};
  // 高清帧沿用原时间轴，按整行拆分图片，切换分片时动作和台词的帧号保持连续。
  asset("paw", "motion/paw.webp", read("hd/paw.webp"));
  p.paw = {
    asset:"paw", cell:[240,240], columns:8, frames:80, fps:24,
    start:0, end:80, tips:JSON.parse(read("hd/tips.json"))
  };
  function sheet(id) {
    const {count, columns, fps, cell, close, cues} = clips[id];
    const step = close ? 128 : cues ? 96 : count;
    const sheets = [];
    for (let start=0;start<count;start+=step) {
      const key = start ? id + "-" + start : id;
      asset(key, "motion/" + key + ".webp", read("hd/" + id + "-" + start + ".webp"));
      sheets.push({asset:key, start, end:Math.min(count,start+step)});
    }
    return {
      asset:id, cell:[cell*2,cell*2], columns, frames:count, fps,
      ...(cues ? {sheets} : {})
    };
  }
  // 两段无道具调度的短片使用待机播放器，不占用 18 项分时台词。
  p.standing = ["visit","rest"].map(id => ({...sheet(id), start:0, end:clips[id].count}));
  p.activities = score.scenes.map(({id}) => {
    const clip = sheet(id);
    const pad = clips[id].close ? 40 : 0;
    const seconds = Math.ceil(clip.frames / clip.fps);
    const part = (start,end) => ({...clip,start,end});
    const first = pad + 5 * clip.fps;
    const last = pad + 11 * clip.fps;
    return {
      id, weight:id === "siesta" ? 3 : 6, seconds:[seconds,seconds],
      enter:[part(0,first)], loop:part(first,last), exit:part(last,clip.frames),
      gestures:[], cues:clips[id].cues.map(cue => cue.index)
    };
  });
}
