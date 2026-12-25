import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {remember, recall, outlook, diaryPages} from "../../CodexRestHelp/extension/bolt-memory.js";
import {makeBackup, validateBackup, limit} from "../../CodexRestHelp/extension/bolt-backup.js";
import {advance, variety} from "../../CodexRestHelp/extension/bolt-life.js";
const templates = JSON.parse(readFileSync("characters/bolt/pet-assets/bolt-dialogue.json")).memory;
const date = (day,sec=0)=>+new Date(2026,0,1+day,12,0,sec);
function feed(m,day,...events) {
  for (const [i,id] of events.entries()) m=remember(m,id,date(day,i*5),true,true);
  return m;
}

test("小蓝对当天和跨日重复三连分别降权，冷门活动回升，七天后过期",()=>{
  const m={day:10};
  const add=(...ids)=>ids.forEach(id=>advance(m,id));
  add("stand","observe");
  const base=variety(m).think;
  add("think","stand");
  assert.ok(variety(m).avoid.includes("observe/think"));
  add("observe");
  assert.equal(variety(m).think,base*.3);
  m.day++;
  add("stand","observe");
  const fresh={day:m.day};
  advance(fresh);
  assert.equal(variety(m).think,variety(fresh).think*.5);
  m.day++;
  add("stand","observe");
  fresh.day++; advance(fresh);
  assert.equal(variety(m).swim,variety(fresh).swim*1.3);
  m.day=17;
  add("stand","observe");
  assert.equal(m.life.days[0].day,11);
  assert.ok(variety(m).think>1);
  assert.equal(outlook(remember(null,"read",date(1))).variety,undefined);
});

test("小心事来自动作，跨天兑现并写进日记，睡梦和闲聊共用冷却时间",()=>{
  const m=feed(null,0,"kick");
  assert.ok(outlook(m).variety.toss>1.4);
  const state={};
  assert.match(recall(m,templates,"asleep",state,date(0,5)),/小球/);
  assert.equal(recall(m,templates,"idle",state,date(0,20)),undefined);
  const line = recall(m,templates,"idle",state,date(0,120));
  assert.ok(templates.wishPlay.some(s=>line.startsWith(s)));
  feed(m,1,"toss");
  assert.equal(m.life.pending.length,0);
  assert.match(diaryPages(m)[0].text,/双手接住/);
  feed(m,2,"kick");
  assert.equal(m.life.pending.length,0);
  feed(m,3,"read","work","miss","kick");
  assert.equal(m.life.pending.length,3);
  assert.equal(m.life.days.at(-1).started.length,3);
  feed(m,6,"pulse");
  assert.deepEqual(m.life.pending,[]);
});

test("小蓝记忆备份有界、可恢复，拒绝异常动作、心事和日期",()=>{
  let m;
  for(let d=0;d<10;d++){
    m=feed(m,d,"work","dance","kick","toss");
    for(let i=0;i<300;i++) advance(m,"exercise");
  }
  assert.equal(m.life.days.length,7);
  assert.equal(m.life.days[0].sequence.length,256);
  const b=makeBackup({boltMemory:m});
  assert.ok(Buffer.byteLength(JSON.stringify(b,null,2))<limit);
  assert.deepEqual(validateBackup(b).boltMemory,m);
  for(const bad of [l=>l.days.at(-1).sequence[0]="url",l=>l.pending.push({day:m.day,id:"constructor"}),l=>l.days[1].day=m.day+1]){
    const copy=structuredClone(b);
    bad(copy.memory.life);
    assert.throws(()=>validateBackup(copy));
  }
});

test("小蓝按压缩字节淘汰较旧素材，相同请求合并，隐藏后释放",async()=>{
  const {runInNewContext}=await import("node:vm");
  const calls=[];
  const context={location:{protocol:"https:"},atob:()=>"",Blob:class {size=3*1024*1024;},
    createImageBitmap:async b=>b,chrome:{runtime:{sendMessage:async({slot})=>{
      calls.push(slot);
      return {last:true,data:"AA==",type:"image/webp"};
    }}}};
  runInNewContext(readFileSync("../CodexRestHelp/extension/pet-assets.js","utf8"),context);
  const api=context.petAssets;
  api.configure([{id:"bolt",refs:{a:"a",b:"b",c:"c"}}]);
  const get=slot=>api.bitmap("bolt",slot);
  await Promise.all([get("a"),get("a")]);
  for(const key of "bacab") await get(key);
  assert.deepEqual(calls,["a","b","c","b"]);
  api.trimBolt();
  await get("b");
  assert.equal(calls.length,5);
});

test("相同随机数下，连续七天的自由选择减少重复三连",t=>{
  const ids=["read","dance","toss","swim","think","stand","observe","dream"];
  function simulate(enabled) {
    let seed=12345, repeats=0;
    const m={};
    for(let day=1;day<=7;day++) {
      m.day=day;
      advance(m);
      const seen=new Set();
      const s=m.life.days.at(-1).sequence;
      for(let i=0;i<100;i++) {
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const weights=enabled ? variety(m) : {};
        const choices=ids.filter(id=>id!==s.at(-1));
        const weight=id=>(weights[id]??1)*(id===s.at(-2) ? .5 : 1);
        let pick=seed/2**32*choices.reduce((n,id)=>n+weight(id),0);
        advance(m,choices.find(id=>(pick-=weight(id))<0));
        if(i<2) continue;
        const triple=s.slice(-3).join("/");
        if(seen.has(triple)) repeats++;
        seen.add(triple);
      }
    }
    return repeats;
  }
  const before=simulate(false), after=simulate(true);
  t.diagnostic("同日重复三连 "+before+" → "+after);
  assert.ok(after<before);
});
