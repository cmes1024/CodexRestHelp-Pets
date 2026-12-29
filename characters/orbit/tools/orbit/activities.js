// Weight, duration, time to first beat, maximum beats, and two opening lines.
// Keep sustained poses longer than balancing tricks. Sleep is selected by inactivity.
const scenes = {
  hat: [6,15,20,5,9,1,"把环往上挪一点，刚好遮阳。","今天戴这顶。"],
  glove: [5,15,21,5,9,1,"手套也想出去透透气。","左手，先别飞远。"],
  nap: [1,45,90,18,26,1],
  toss: [5,14,19,5,8,2,"两颗一起出发，谁先回来？","这回我看得过来。"],
  solar: [9,22,32,8,14,1,"两边都晒一晒。","我在收集今天的阳光。"],
  flip: [2,14,15,6,8,1,"让我从另一头看看。","上下颠倒，星星还在原位。"],
  bloom: [11,16,22,6,10,1,"今天又开了一点。","这边风小些。"],
  butterfly: [9,16,24,5,9,2,"嘘，它停下来了。","原来翅膀这么轻。"],
  lotus: [9,23,32,9,14,1,"听，叶子上有雨点。","这把伞还有点荷叶香。"],
  biscuit: [6,14,18,5,8,1,"留一颗星星当点心。","小心，碎屑会飘走。"],
  tea: [8,15,21,6,9,1,"珍珠沉到底了。","今天喝这一杯。"],
  pancake: [5,14,18,5,8,1,"边边已经金黄啦。","这一面快好了。"],
  fish: [8,21,30,8,14,1,"浮子刚才是不是动了？","等一条路过的小鱼。"],
  uke: [7,17,24,6,10,2,"只拨两下，轻轻的。","我把音量关好啦。"],
  comic: [12,24,34,8,13,2,"上回看到哪儿了？","这一页画的是我的老家。"],
  soap: [6,15,19,6,9,2,"这次能吹多大呢？","小圈圈，借我一点风。"],
  mill: [7,16,21,6,10,1,"试试这阵风。","看看能转几圈。"],
  phones: [10,19,26,7,11,2,"我自己听一会儿。","这一段正合我的节拍。"],
};
export function addOrbit(p,asset,read) {
  p.engineMin="2.1.0";
  p.dialogue={
    openings:{explore:["前面好像有东西。","离港一小会儿。"]},
    musings:{
      idle:["今天这条星轨刚刚好。","绕一圈，刚好回到你身边。","想把风装进小瓶子里。","差点把自己的反光当成了星星。"],
      comic:["这一格我看了三遍。","下一页还有一颗小行星。"],
      fish:["再等一小会儿。","水面上也有星光。"],
      bloom:["它好像又长高了一点。","这一片叶子最先醒。"],
      solar:["暖洋洋的。","我把这点光存起来。"],
      lotus:["雨声慢下来了。","又一滴。"],
    },
    memory:{
      sleepRoam:["梦里那条航线，绕到了月亮背面……","四颗星……一个也没少……"],
      sleepWork:["键盘声变成了雨点……","一排小灯跟着你往前跑……"],
      sleepBook:["书里的星星，飞出来了……"],sleepPlay:["再接一颗……"],
      return:["又见面了，我把环调回来了。"],touch:["刚才差点数错一圈。"],
      tired:["我想慢慢飘一会儿。"],days:["这是我们同行的第 {days} 天。"],
    },
  };
  p.activities=Object.entries(scenes).map(([id,[weight,min,max,first,last,limit,...lines]])=>{
    if(lines.length)p.dialogue.openings[id]=lines;
    asset(id,'motion/'+id+'.webp',read('pet-motion-orbit-life-'+id+'.webp'));
    const part=(start,end,fps=24)=>({asset:id,cell:[160,160],columns:8,frames:256,start,end,fps});
    return {id,weight,seconds:[min,max],enter:[part(0,40)],loop:part(40,88,12),variation:part(88,136,12),
      gestures:[{every:[first,last],limit:[1,limit],clip:part(136,216)}],exit:part(216,256)};
  });
}
