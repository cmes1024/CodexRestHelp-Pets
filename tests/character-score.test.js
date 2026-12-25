import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateDialogue } from "../../CodexRestHelp/extension/pet-schema.js";
import { score } from "../characters/score.js";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const guide = read("docs/characters/README.md");
const layouts = Object.fromEntries(["idle","search","celebrate","react","sleep","greet","move","hover","wake"]
  .map((name,i)=>[name,{frames:[96,48,48,36,72,36,40,30,42][i],fps:name==="move"?48:24}]));

for (const [i,id] of ["orbit","sprout","owl","draco","tick"].entries()) {
  test(id+" 独立帧表、接点与对白",()=>{
    const listing=["五只伙伴自己会做什么","同一件事，五种演法"].map(title=>
      guide.split("## "+title+"\n")[1].split("\n## ")[0].split("\n")
        .filter(x=>x.startsWith("| ") && x.split("|")[i+2].trim()!=="—")
        .map(x=>"| 标签 | "+x.split("|")[i+2]+" |").join("\n")).join("\n");
    const files = {};
    const slots = [...Object.keys(layouts),...(i<2?["slow","crawl"]:[])];
    const clips = Object.fromEntries(slots.map(k=>[k,{asset:k,layout:"base:"+(layouts[k]?k:"move")}]));
    score({id,name:id,layouts,listing,pet:{clips},put:(key,v)=>files[key]=v,
      read:file=>read(file==="guide"?"characters/drawing.md":"characters/"+id+"/"+file)});
    const dialogue = JSON.parse(files["frames/dialogue.json"]);
    const plans = JSON.parse(files["frames/index.json"]);
    const scenes = Object.keys(dialogue.openings);
    assert.equal(scenes.length,[17,18,16,17,16][i]);
    validateDialogue(dialogue,scenes.map(id=>({id})));
    for(const scene of scenes) {
      assert.ok(plans[scene] && dialogue.memory[scene] && dialogue.musings[scene]);
    }
    for(const key of [...slots,...scenes,"touch","lift","resume"]) {
      const plan=plans[key];
      const rows=files["frames/"+key+".tsv"].trim().split("\n").slice(1).map(row=>row.split("\t"));
      assert.equal(rows.length,plan.frames);
      rows.forEach((row,n)=>{
        assert.deepEqual(row.slice(0,3).map(Number),[n,n%8*240,Math.floor(n/8)*240]);
        assert.ok(Number(row[5])<=n && n<=Number(row[7]));
        assert.ok(row.slice(9,12).every(v=>Number(v)>=0 && Number(v)<=100));
      });
      if(plan.segments[0].phase!=="enter") continue;
      for(const n of [32,79,80,111,112,plan.frames-1]){
        assert.equal(rows[n][8],rows[n===191?0:31][8]);
      }
    }
  });
}
