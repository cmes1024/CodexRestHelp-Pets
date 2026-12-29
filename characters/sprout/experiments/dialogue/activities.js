import score from "./score.cjs";

export function addSprout(p,asset,read) {
  p.engineMin="2.1.0";
  p.dialogue=score.dialogue;
  p.activities=score.scenes.map(({id,groups})=>{
    const fps=["jam","siesta","turnip"].includes(id)?24:16;
    const frames=fps*16;
    asset(id,"motion/"+id+".webp",read("pet-motion-sprout-life-"+id+".webp"));
    const part=(start,end)=>({asset:id,cell:[112,112],columns:16,frames,start:start*fps,end:end*fps,fps});
    const cues=groups.map(({time})=>Math.round(time*fps));
    return {id,weight:id==="siesta"?3:6,seconds:[16,16],enter:[part(0,5)],
      loop:part(5,11),exit:part(11,16),gestures:[],cues};
  });
}
