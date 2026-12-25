import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {remember, recall, events} from "../../CodexRestHelp/extension/bolt-memory.js";
import {drawLine} from "../../CodexRestHelp/extension/pet-dialogue.js";
import {makeBackup, validateBackup, lineKey, limit} from "../../CodexRestHelp/extension/bolt-backup.js";

const dialogue = JSON.parse(readFileSync("characters/bolt/pet-assets/bolt-dialogue.json","utf8"));
function sample() {
  const now = Date.now();
  let memory = remember(null, "read", now - 2*86400000);
  const state = {};
  for (const [i,event] of events.entries())
    memory = remember(memory,event,now - (events.length-i)*5000);
  memory = remember(memory,"touch",now);
  for (const opening of [true,false]) {
    for (const id of Object.keys(opening ? dialogue.openings : dialogue.musings))
      for (let i=0;i<100;i++) drawLine(dialogue,id,opening,state);
  }
  recall(memory, dialogue.memory,"idle",state,now);
  return {boltMemory:memory,[lineKey]:{hash:"a".repeat(64),state}};
}
test("记忆备份跨配置往返，只携带小蓝数据，恢复后正常继续成长和轮换",()=>{
  const original = sample();
  const backup = makeBackup({...original,petChoice:{},state:{private:true},otherPet:"test"});
  const text = JSON.stringify(backup,null,2);
  assert.ok(Buffer.byteLength(text) < limit);
  assert.deepEqual(Object.keys(backup).sort(),["lines","memory","savedAt","type","version"]);
  const stored = validateBackup(JSON.parse(text));
  assert.deepEqual(stored,original);
  const m = remember(stored.boltMemory,"touch",Date.now()+5000);
  assert.equal(m.total.touch,original.boltMemory.total.touch+1);
  assert.ok(drawLine(dialogue,"read",true,stored[lineKey].state));
});
test("尚未发言也能迁移，导入不沿用目标设备的旧轮换进度",()=>{
  const boltMemory = remember(null,"pulse");
  assert.deepEqual(validateBackup(makeBackup({boltMemory})),{boltMemory,[lineKey]:null});
});
test("拒绝错误宠物、未知版本、残缺或超范围的成长与台词数据",()=>{
  const file=makeBackup(sample());
  for(const change of [
    b=>b.version++, b=>b.type="cloud", b=>delete b.memory.likes.read,
    b=>b.memory.bond=-1, b=>b.memory.mood=Infinity, b=>b.memory.likes.social=120,
    b=>b.memory.total.url="secret", b=>b.memory.recent=[null], b=>b.memory.today.bands=[0,4],
    b=>b.memory.firsts=null,b=>b.memory.days=0,b=>b.memory.thirsty="false",
    b=>b.lines.state["start.read"].used=[0,0],b=>b.lines.state.recalled=[],
    b=>b.lines.hash="wrong", b=>b.lines.state.slots=[5],
  ]) {
    const invalid=structuredClone(file);
    change(invalid);
    assert.throws(()=>validateBackup(invalid));
  }
});

test("同名不同包分别保存，备份只能导入原伙伴，旧小蓝备份保持兼容",async()=>{
  const {memoryKeys}=await import("../../CodexRestHelp/extension/bolt-backup.js");
  const a="alice/cloud",b="pilot/cloud";
  const alice=memoryKeys(a),pilot=memoryKeys(b);
  const data={...sample(),[alice.memory]:remember(null,"touch"),[pilot.memory]:remember(null,"pulse")};
  const copy=makeBackup(data,Date.now(),a);
  assert.equal(copy.type,a);
  assert.equal(copy.lines,null);
  assert.deepEqual(validateBackup(copy,a),{[alice.memory]:data[alice.memory],[alice.lines]:null});
  assert.throws(()=>validateBackup(copy,b),/不属于/);
  assert.throws(()=>validateBackup(makeBackup(data),a),/不属于/);
  assert.equal(makeBackup(data,Date.now(),b).memory.bond,0);
  assert.equal(memoryKeys("codexrest/bolt").memory,"boltMemory");
});

test("切换伙伴的间隔不计入上一只的陪伴时间",()=>{
  const m=remember(null,"touch",1000);
  remember(m,"pulse",61000,false);
  assert.equal(m.minutes,0);
  remember(m,"pulse",121000,true);
  assert.equal(m.minutes,1);
});

test("新版备份按伙伴携带四项偏好，旧版导入不动现有偏好", async()=>{
  const {preferenceKey,petPreferences}=await import("../../CodexRestHelp/extension/pet-model.js");
  const key=preferenceKey("codexrest/bolt");
  const prefs={petTalk:"off",petDuration:8,petPersonality:"quiet",petAutonomy:false};
  const storage={...sample(),[key]:prefs};
  const file=makeBackup({...storage,[preferenceKey("pilot/cloud")]:petPreferences({})});
  assert.equal(file.version,2);
  assert.deepEqual(validateBackup(JSON.parse(JSON.stringify(file))),storage);
  assert.throws(()=>validateBackup(file,"pilot/cloud"),/不属于/);
  for(const patch of [{petDuration:70},{petTalk:"no"},{petAutonomy:1},{petPersonality:"idle"},{petSize:60}])
    assert.throws(()=>validateBackup({...file,preferences:{...prefs,...patch}}));
  const legacy=makeBackup(sample());
  assert.equal(legacy.version,1);
  assert.equal(Object.hasOwn(validateBackup(legacy),key),false);
});

test("没有成长记录时仍可迁移设置，不覆盖目标伙伴的已有记忆",async()=>{
  const {preferenceKey,petPreferences}=await import("../../CodexRestHelp/extension/pet-model.js");
  const pet="pilot/cloud", slot=preferenceKey(pet);
  const settings={[slot]:petPreferences({petPersonality:"natural",petDuration:3})};
  const file=makeBackup(settings,Date.now(),pet);
  assert.equal(file.memory,null);
  assert.deepEqual(validateBackup(file,pet),settings);
  const withLines={...settings,["petLines:"+pet]:sample()[lineKey]};
  assert.deepEqual(validateBackup(makeBackup(withLines,Date.now(),pet),pet),withLines);
});
