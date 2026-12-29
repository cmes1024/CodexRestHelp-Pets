// Weight, reaction frame, two openings and two reactions. Sleep has no spoken cues.
const scenes = {
  hat:[6,211,"这阵风，戴顶帽子吧。","腰环借我挡一下风。","总算看得见了！","差点把眼睛也遮住了。"],
  glove:[5,222,"左手想单独出趟门。","松一下磁扣……","慢点，我在这儿！","手腕在这边，对准啦。"],
  nap:[1],
  toss:[5,210,"今天试试三颗。","小球们，排好队。","等等，哪颗先落？","左边那颗慢一点！"],
  solar:[9,210,"借点阳光充充电。","把两片小翅膀都晒暖。","两边都有电啦。","还是两片一起晒得快。"],
  flip:[2,225,"从蓝环飞到金环。","今天练一下空中刹车。","哎，刹过头了。","差一点就停稳了！"],
  bloom:[11,213,"这颗种子能在太空发芽吗？","给小星球种朵花吧。","蜜蜂刚才把我当花了！","头盔上也有花粉吗？"],
  butterfly:[9,209,"我把手停在这里。","蝴蝶要歇脚吗？","头顶也能停呀。","好痒，先忍住……"],
  lotus:[9,218,"这片叶子正好当伞。","听，雨点落在叶子上了。","扑通，好大一滴！","积水倒掉，轻多了。"],
  biscuit:[6,211,"开一罐星星饼干。","今天的点心有五个角。","咔嚓，碎屑也失重了。","吃到一颗小星星。"],
  tea:[8,212,"珍珠怎么吸不上来？","摇一摇试试。","三颗都得接住！","快回杯子里来。"],
  pancake:[5,233,"先从翻一面开始。","锅热了，试试手。","两圈，稳稳接住！","还好锅跟上了。"],
  fish:[8,214,"浮漂放这儿试试。","今天谁会来咬钩呢？","小鱼回水里啦。","刚才差点是它钓到我。"],
  uke:[7,251,"小舞台，只有我一个。","来拨两下琴弦。","谢谢这位安静的观众。","最后一个音，收好啦。"],
  comic:[12,217,"翻到上回折角的那页。","这本书里藏着什么？","纸飞机，回书里来。","这一页真能飞！"],
  soap:[6,209,"试着吹个圆圆的。","借个小圈吹泡泡。","大泡泡变成两个小的了！","还好推进器接住了我。"],
  mill:[7,218,"风车能带我飞吗？","先试试风往哪儿吹。","换我给它送点风。","借一点推力，再来！"],
  phones:[10,250,"耳机戴好，音量调小。","我自己听一会儿。","最后一拍，定住。","转完一圈，刚好踩上拍子。"],
};
export function addOrbit(p,asset,read) {
  p.engineMin="2.1.0";
  p.dialogue={
    openings:{explore:["前面好像有东西。","离港一小会儿。"]},
    musings:{
      idle:["今天这条星轨刚刚好。","绕一圈，刚好回到你身边。","想把风装进小瓶子里。","差点把自己的反光当成了星星。"],
    },
    memory:{
      sleepRoam:["梦里那条航线，绕到了月亮背面……","四颗星……一个也没少……"],
      sleepWork:["键盘声变成了雨点……","一排小灯跟着你往前跑……"],
      sleepBook:["书里的星星，飞出来了……"],sleepPlay:["再接一颗……"],
      return:["又见面了，我把环调回来了。"],touch:["刚才差点数错一圈。"],
      tired:["我想慢慢飘一会儿。"],days:["这是我们同行的第 {days} 天。"],
    },
  };
  p.activities=Object.entries(scenes).map(([id,[weight,reaction,...lines]])=>{
    if(reaction){
      p.dialogue.openings[id]=lines.slice(0,2);
      p.dialogue.musings[id]=lines.slice(2);
    }
    asset(id,'motion/'+id+'.webp',read('pet-motion-orbit-life-'+id+'.webp'));
    const garden=id==="bloom",sleep=id==="nap";
    const frames=garden?496:320, columns=garden?16:10;
    const part=(start,end,fps=16)=>({asset:id,cell:[112,112],columns,frames,start,end,fps});
    const first=sleep?208:garden?176:96, last=sleep?240:garden?352:224;
    const duration=frames/16;
    return {id,weight,seconds:[duration,duration],enter:[part(0,first,sleep?18:16)],
      loop:part(first,last),exit:part(last,frames),gestures:[],...(reaction?{reaction}:{})};
  });
}
