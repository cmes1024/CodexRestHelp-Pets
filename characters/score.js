// Compile only the target actor's shot list. Each cue names a destination drawing.
const actors = {
  orbit: ["眼灯→头→机身→环", "喷口向下，球锁环面，影锁地面", "偏喷蓄推|加推环滞后|平飞降推|反向短刹|机身止环追平", "先调平环，再看蓝帽"],
  sprout: ["目光→帽与掌→叶→流苏","靴底或坐骨承重，围巾左后，折口在右","木靴压底|后跟滚离|收靴露深底|圆靴前掌接地|金边和鞋帮同转","护折口，叶片消摆"],
  owl: ["眼睑→头颈→肩轴→长羽","后趾锁地，镜圈随头，喙取物，翼不抓握","趾扣地|后趾先松|并趾藏腹羽|张趾探地|短跗承重","扣趾转胸，覆羽盖长羽"],
  draco: ["眼鼻→肩胛→翼肘→尾晶","近翼遮腹，胸伏才可空两前爪，紫尾晶连体","前腕与对角后跗压地|趾推离|腕折后膝收|前爪先探|对角后爪跟落","前爪先稳，后胯收，尾晶最后停"],
  tick: ["屏眼→腕与膝→铃座→铃缘","壳与提梁刚性，钥匙仅绕轴，轮心不移","宽靴全底受力|后跟升前掌推|屈膝露整底|宽跟先触地|靴底滚平","后靴补齐，两次换重，铃迟两帧"]
};
const split = s => s.trim().split("\n");
const percent = t => Math.round(1000*t*t*(3-2*t))/10;
function frameRows(points, fps, phase, delay) {
  const rows=[];
  for(let i=0;i<points.length;i++){
    const [to,b]=points[i], [from,a]=points[i-1] || points[i];
    if(i && to<=from) throw Error("帧序冲突 "+b);
    for(let n=i?from+1:from;n<=to;n++){
      const t=to===from?1:(n-from)/(to-from);
      const shift=Math.min(delay/(to-from||1),.42);
      rows.push([phase,n,fps,from,a,to,b,percent(Math.min(1,t/(1-shift))),percent(t),percent(Math.max(0,(t-shift)/(1-shift)))]);
    }
  }
  return rows;
}
const track = (s) => [parseInt(s),s.replace(/^\d+/,"")];
function story(id,r){
  const [code,,entry,hold,loop,tryIt,turn,see,act,result,out,,,,p,q,u,v]=r;
  const stable="稳 · "+hold, idle="待机原帧0", short="ABC".includes(code);
  const beat=id==="tick" && code==="A";
  const cycle=beat?[[38,"左手点，40左铃应"],[40,"左铃偏2px"],[46,"右眼偏"],[51,"右铃应"],[55,stable],[60,"左手再点"],[62,"左铃偏1px"],[70,"右眼偏"],[74,"右铃半摆"]]:
    [[39,stable],[56,loop],[59,loop]];
  const first=track(p),follow=track(q),reply=track(u),tail=track(v);
  const accent=id==="draco" && code==="C"?[[96,"一粒火星脱口"],[99,"火星已灭"]]:[[96,tryIt],[98,tryIt]];
  const start=code==="B"?12:8;
  const wait=id==="orbit" && code==="A"?[[141,"眼灯急转左，脸未转"],[144,"脸开始追球"]]:[];
  const exit=id==="sprout" && code==="L"?[[169,"左掌压紧叶包"],[176,"右掌托包送入折口"]]:
    id==="tick" && code==="P"?[[169,"屈膝后撤壳顶离开伞缘"],[176,"套管下收伞骨避开双铃"]]:[];
  return [
    ["enter",24,[[0,idle],[start,entry],[20,r[18]],[31,stable]]],
    ["loop",12,[[32,stable],...cycle,[79,stable]]],
    ["try",20,[[80,stable],[84,stable],...accent,[111,stable]]],
    [short?"gesture":"story",24,[[112,stable],first,[124,turn],follow,[136,see],reply,...wait,[148,act],tail,
      ...(short?[[157,result],[159,stable]]:[[159,result],[164,result],...exit,[183,out],[191,idle]])]]
  ];
}
function move(id,key){
  const [,lock,steps,end]=actors[id], seq=steps.split("|");
  const style=key==="slow"?"低头减幅，保留净空":key==="crawl"?"低姿，缩幅不缩肢":"正常";
  if(id==="orbit") return [["flight",48,[[0,"待机原帧0"],[5,seq[0]],[12,seq[1]],[21,seq[2]],[30,seq[3]],[36,seq[4]],[39,"待机原帧0"]].map(([n,x])=>[n,x+" · "+({move:"巡航",slow:"低推力，环缓跟",crawl:"低空留焰，保持离地"})[key]])]];
  const stride=id==="sprout"?66.3:110;
  const gait=k=>seq[k<=4?0:k<=6?1:k<=14?2:k<=17?3:4];
  const legs=id==="draco"?["近前+远后","远前+近后"]:["近","远"];
  const pose=n=>legs[0]+gait(n%24)+" / "+legs[1]+gait((n+12)%24);
  return [["stride",48,Array.from({length:24},(_,n)=>[n,style+" · "+pose(n)+" · 页面前进"+(n*stride/24).toFixed(2)+"px"])],
    ["brake",48,[[24,pose(0)],[29,end.split("，")[0]],[34,end],[37,lock],[39,"待机原帧0"]]]];
}
function route(r){
  return [["route",24,[[0,"待机原帧0"],[7,r[2]],[12,r[18]],[18,r[3]],[23,"待机原帧0"]]],
    ["look",24,[[24,"待机原帧0"],[28,r[5]],[32,r[6]],[38,r[7]],[44,r[8]],[49,r[9]],[55,"待机原帧0"]]]];
}
function shared(key,goal,{frames,fps},resume){
  const idle="待机原帧0", sleep="睡眠原帧0";
  const a=key==="sleep" || key==="wake"?sleep:idle;
  const b=key==="sleep"?sleep:idle;
  const mid=Math.floor(frames/2);
  const stages={
    idle:["视线先动","放松回看"],search:["向一侧探","复看原处"],celebrate:["蓄力降重心","卸力"],
    react:["停下当前动作","看清再松开"],sleep:["呼气","吸气"],greet:["先对视","回礼后抬眼"],
    hover:["只移视线","放开目光"],wake:["眼先亮一线","接回清醒重心"],touch:["看触点","放松"],
    lift:["卸重收身","接地缓冲"],resume:["先确认支撑",resume]
  }[key];
  return [[key,fps,[[0,a],[Math.floor(mid*.42),stages[0]],[mid,goal],[mid+2,goal],[frames-5,stages[1]],[frames-1,b]]]];
}
export function score({id,name,read,put,layouts,pet,listing}){
  const [chain,lock,,settle]=actors[id], delay={orbit:5,sprout:5,owl:3,draco:6,tick:2}[id];
  const rows=split(read("shots.tsv")).slice(1).map(x=>x.split("\t"));
  const table=split(listing).filter(x=>x.startsWith("| ")).map(x=>x.split("|")[2].trim());
  const titles=table.slice(2,2+rows.length), common=table.slice(4+rows.length);
  const life=read("life.md");
  const speech=split(life.split("## 星期短句")[0]).at(-1).split("|");
  const calendar=split(life.split("## 星期短句")[1]).slice(-7).map(x=>x.split("|"));
  const bank={openings:{},musings:{idle:[]},memory:{},calendar};
  const index={}, links=[];
  const publish=(key,title,parts,notes,source=null)=>{
    const frames=[], segments=[];
    for(const [phase,fps,points] of parts){
      if(points[0][0]!==frames.length) throw Error("分段断开 "+key);
      const start=frames.length;
      frames.push(...frameRows(points,fps,phase,delay));
      segments.push({phase,start,end:frames.length,fps,keys:points});
    }
    const stem=id+"-"+key, file=stem+".webp";
    index[key]={title,file,source,cell:[240,240],columns:8,frames:frames.length,width:1920,height:240*Math.ceil(frames.length/8),segments,notes};
    put("frames/"+key+".tsv",["帧\t左px\t上px\t段\tfps\t上一帧位\t起姿\t目标帧\t目标姿\t先导%\t主动%\t随动%\t约束",
      ...frames.map(([phase,n,fps,...rest],i)=>{
        if(n!==i) throw Error("缺帧 "+key);
        return [n,n%8*240,Math.floor(n/8)*240,phase,fps,...rest,lock].join("\t");
      })].join("\n")+"\n");
    links.push("| ["+key+"]("+key+".tsv) | "+title+" | "+frames.length+" | "+notes+" |");
  };
  if(common.length!==14 || new Set(rows.map(x=>x[1])).size!==rows.length) throw Error(name+"场次不全");
  rows.forEach((r,i)=>{
    const [code,key]=r;
    if(r.length!==19 || r.some(x=>!x) || code!==String.fromCharCode(65+i)) throw Error(name+code);
    bank.openings[key]=[r[11]];
    bank.musings[key]=[r[12]];
    bank.memory[key]=[r[13]];
    const explore=code==="D";
    publish(key,code+" "+titles[i],explore?route(r):story(id,r),explore?
      "0–23 → move（"+r[4]+"）→ 24–55 → move（"+r[10]+"）。去程 move 注记 "+r.slice(14,18).join("、"):
      code<"D"?"159 接 32。退出 "+r[10]:"一次顺播至 191，取消只倒放入场");
  });
  bank.musings.idle=speech.slice(0,4);
  bank.memory.resume=speech.slice(4);
  const slots=["idle","search","celebrate","react","sleep","greet","move","hover","wake","touch","lift","avoid","hint","resume"];
  for(const key of [...slots,"slow","crawl"]){
    const clip=pet.clips[key];
    if(!clip && !slots.includes(key)) continue;
    const goal=common[slots.indexOf(key)]||common[6];
    if(["avoid","hint"].includes(key)){
      links.push("| "+key+" | "+goal+" | 复用 | "+(key==="avoid"?"安全收场后 move 往返，空位不足不走":"保持当前帧序和道具，不画新层")+" |");
      continue;
    }
    const moving=["move","slow","crawl"].includes(key);
    const layout=clip?layouts[clip.layout.split(":")[1]]:{frames:key==="lift"?32:24,fps:24};
    publish(key,goal,moving?move(id,key):shared(key,goal,layout,settle),moving?settle:
      clip?"对照原片同编号，保留原节奏":key==="lift"?"16–18 悬停，松开接19":"仅事件样片",clip?.asset);
  }
  const dump=v=>JSON.stringify(v,null,2)+"\n";
  put("frames/index.json",dump(index));
  put("frames/dialogue.json",dump(bank));
  put("frames/README.md","# "+name+" · 制作台本\n\n"+chain+"。"+lock+"。附件建议滞后 "+delay+" 帧，短拍缩短。\n\n| 帧表 | 场次 | 格数 | 连接 |\n| --- | --- | --- | --- |\n"+links.join("\n")+"\n\n"+read("guide"));
}
