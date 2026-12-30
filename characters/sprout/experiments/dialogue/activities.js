import score from "./score.cjs";
import clips from "../carved/repertoire.cjs";

export function addSprout(p, asset, read) {
  p.engineMin = "2.1.0";
  p.dialogue = score.dialogue;
  function sheet(id) {
    const {count, columns, fps, cell} = clips[id];
    asset(id, "motion/" + id + ".webp", read("carved/" + id + ".webp"));
    return {asset:id, cell:[cell,cell], columns, frames:count, fps};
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
