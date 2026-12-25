import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {remember, outlook, recall} from "../../CodexRestHelp/extension/bolt-memory.js";

const {memory} = JSON.parse(readFileSync("characters/bolt/pet-assets/bolt-dialogue.json"));
const start = new Date(2026,11,21,11).getTime();
const day = 86400000;

test("跨页和重启保留经历，跨天轮换，离线不计入相伴时间", () => {
  let m = remember(null,"touch",start);
  m = remember(m,"touch",start+100);
  assert.equal(m.total.touch,1);
  m = remember(m,"read",start+60000);
  assert.equal(m.minutes,1);
  const first = m.firsts.touch;
  m = remember(JSON.parse(JSON.stringify(m)), "pulse",start+day);
  assert.equal(m.days,2);
  assert.equal(m.streak,2);
  assert.equal(m.yesterday.read,1);
  assert.equal(m.today.read,undefined);
  assert.equal(m.firsts.touch,first);
  assert.equal(m.recent.length,0);
  assert.match(recall(m,memory,"read",{},start+day),/昨天/);
  m = remember(m,"pulse",start+5*day);
  assert.equal(m.minutes,1);
  assert.equal(m.streak,1);
  assert.equal(m.days,3);
  assert.equal(recall(m,memory,"read",{},start+5*day),undefined);
  assert.match(recall(m,memory,"idle",{},start+5*day),/好久|回来/);
});

test("运动、饮水、探索及休息会改变状态，近期经历触发专属台词", () => {
  let m = remember(null,"swim",start);
  assert.equal(m.thirsty,true);
  assert.equal(m.energy,61);
  const state = {};
  assert.match(recall(m,memory,"drink",state,start),/运动|活动/);
  assert.equal(recall(m,memory,"drink",state,start+100000),undefined);
  m = remember(m,"drink",start+20000);
  assert.equal(m.thirsty,false);
  assert.equal(m.energy,69);
  m = remember(m,"miss",start+22000);
  assert.ok(m.mood < 70);
  assert.equal(m.retry,start+112000);
  m = remember(m,"rest",start+25000);
  assert.equal(m.energy,100);
  assert.equal(recall(m,null,"rest",{},start+25000),undefined);
});

test("兴趣与互动增长有每日上限，时段习惯按天积累，近期记忆有界", () => {
  let m;
  for(let i=0;i<40;i++) {
    m = remember(m,"touch",start+4000*i);
    m = remember(m,"typing",start+4000*i);
  }
  assert.equal(m.total.typing,1);
  assert.equal(m.total.touch,40);
  assert.equal(m.today.gains.social,6);
  assert.equal(m.recent.length,16);
  assert.ok(m.bond > 0 && m.bond < 15);
  assert.match(recall(m,{touch:["{touch} 次"]},"idle",{},m.last),/40 次/);
  for(let i=1;i<11;i++) m = remember(m,"typing",start+day*i);
  assert.equal(outlook(m).routine,1);
  assert.ok(m.likes.work>m.likes.read);
  assert.ok(m.likes.social>m.likes.read);
  assert.equal(outlook(remember(m,"pulse",m.last+6*3600000)).routine,0);
});

test("自然成长按偏好改变探索概率，固定模式保持原值，探索失败暂缓再试", async () => {
  const code = readFileSync("../CodexRestHelp/extension/pet-behavior.js","utf8");
  async function trials(mode, bias, retry) {
    let next, draw, count=0;
    const env = {setTimeout(fn){ next=fn; },clearTimeout(){}};
    runInNewContext(code,env);
    const actor = env.createPetBehavior({ now:()=>0, random:()=>draw,
      ready:()=>true,room:()=>true,explore:()=>{count++;return true;},
      begin(){},paint(){},finish(){},load:async s=>s });
    const clip = {slot:"a",start:0,end:3,fps:5};
    const pet = {id:"bolt", assetRevision:"abc", activities:
      ["work","dream","exercise","nap","game","think"].map(id=>({
        id,weight:1,enter:[clip],loop:clip,gestures:[],seconds:[10,10]}))};
    const data=outlook(remember(null,"pulse",start));
    data.likes.explore=bias;
    data.retry=retry;
    for(let i=0;i<100;i++){
      draw=(i+.5)/100;
      actor.configure(pet,null,mode,data);
      await next();
    }
    return count;
  }
  assert.equal(await trials("standard",90),35);
  assert.equal(await trials("natural",90),55);
  assert.equal(await trials("natural",30),25);
  assert.equal(await trials("natural",90,Date.now()+90000),0);
});

test("睡梦来自近期活动，日记按本地相伴日轮换并随记忆迁移",async()=>{
  const {diaryPages}=await import("../../CodexRestHelp/extension/bolt-memory.js");
  const {makeBackup,validateBackup}=await import("../../CodexRestHelp/extension/bolt-backup.js");
  let m=remember(null,"read",start);
  const energy=m.energy;
  remember(m,"asleep",start+1000);
  assert.equal(m.energy,energy);
  assert.ok(memory.sleepBook.includes(recall(m,memory,"asleep",{},start+2000)));
  assert.ok(memory.sleepRoam.includes(recall(m,memory,"asleep",{},start+day)));
  for(let i=1;i<36;i++) remember(m,"repair",start+i*day);
  const pages=diaryPages(m);
  assert.equal(pages.length,30);
  assert.match(pages[0].text,/螺丝/);
  const backup=makeBackup({boltMemory:m});
  assert.deepEqual(diaryPages(validateBackup(backup).boltMemory),pages);
  backup.memory.diary[0].counts.url="unexpected";
  assert.throws(()=>validateBackup(backup));
});
