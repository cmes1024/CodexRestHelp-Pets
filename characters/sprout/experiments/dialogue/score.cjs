const fs=require('node:fs'),assert=require('node:assert/strict');

const read=p=>fs.readFileSync(require('node:path').resolve(__dirname,p),'utf8');
const rows=read('lines.txt').trim().split(/\r?\n/),scenes=[];
const dialogue={openings:{},musings:{idle:['叶尖又冒出一点绿。','这条围巾有太阳的味道。','木靴里好像藏了颗沙子。','我数数帽檐上有几道纹。']}};
while(rows.length){
 const [id,title]=rows.shift().split(' ');
 const groups=[{time:.35,label:'开场',lines:rows.shift().split('|')}];
 for(let j=0;j<3;j++){
   const [time,label,bank]=rows.shift().split(' ');
   groups.push({time:Number(time),label,lines:bank.split('|')});
 }
 assert.deepEqual(groups.map(g=>g.lines.length),[8,4,4,4]);
 assert(groups.every((g,i)=>g.time<14&&(!i||g.time>groups[i-1].time)));
 scenes.push({id,title,groups});
 dialogue.openings[id]=groups[0].lines;
 dialogue.musings[id]=groups.slice(1).flatMap(g=>g.lines);
}
const ids=Array.from(read('../meadow/index.html').matchAll(/^ \['([a-z]+)'/gm),m=>m[1]);
assert.equal(ids.length,18);assert.deepEqual(scenes.map(s=>s.id),ids);
const all=scenes.flatMap(s=>s.groups.flatMap(g=>g.lines));
assert.equal(new Set(all).size,360);
module.exports={scenes,dialogue,all};
