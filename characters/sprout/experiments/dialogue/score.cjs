const fs=require('node:fs'),assert=require('node:assert/strict');

const read=p=>fs.readFileSync(require('node:path').resolve(__dirname,p),'utf8');
const rows=read('lines.txt').trim().split(/\r?\n/),scenes=[];
const dialogue={openings:{},musings:{idle:['叶尖又冒出一点绿。','这条围巾有太阳的味道。','木靴里好像藏了颗沙子。','我数数帽檐上有几道纹。',
 '帽子里有颗橡果在打滚吗？','我一歪头，影子也长了两片叶。','左边这片，好像又长高了。','风从围巾的针眼里钻过去了。',
 '木头晒暖了，闻着有点甜。','想给蜗牛织条小围巾。','我站得够久，会不会生根呀？','两只靴子今天一样响。',
 '要是下雨，先洗左边的叶子。','帽檐下刚好够藏一只小鸟。','我在学树桩，先不动。','刚才那阵风，像从莓子地里来的。'
]}};
while(rows.length){
 const [id,title]=rows.shift().split(' ');
 const groups=[{time:.35,label:'开场',lines:rows.shift().split('|')}];
 for(let j=0;j<3;j++){
   const [time,label,bank]=rows.shift().split(' ');
   groups.push({time:Number(time),label,lines:bank.split('|')});
 }
 assert.deepEqual(groups.map(g=>g.lines.length),[8,8,8,8]);
 assert(groups.every((g,i)=>g.time<14&&(!i||g.time>groups[i-1].time)));
 scenes.push({id,title,groups});
 dialogue.openings[id]=groups[0].lines;
 dialogue.musings[id]=groups.slice(1).flatMap(g=>g.lines);
}
const ids=Array.from(read('../meadow/index.html').matchAll(/^ \['([a-z]+)'/gm),m=>m[1]);
assert.equal(ids.length,18);assert.deepEqual(scenes.map(s=>s.id),ids);
const all=scenes.flatMap(s=>s.groups.flatMap(g=>g.lines));
assert.equal(new Set([...all,...dialogue.musings.idle]).size,592);
module.exports={scenes,dialogue,all};
