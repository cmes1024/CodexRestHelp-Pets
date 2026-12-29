// 01. A seedling bends in the draught. Use the mitten as a windbreak.
story('nursery',set=>{
  const pot=group(set);
  shell(pot,oak,[[0,.32],[.08,.44],[.58,.65],[.63,.6],[.49,.53],[.06,.25]]);
  round(pot,maple,.585,.62,.06);ball(pot,soil,0,.56,0,.576,.132,.576);
  const sprig=group(pot,0,.61);
  const stalk=rod(sprig,fern),leaves=[-1,1].map(s=>leaf(sprig,s));
  const bud=flower(sprig,ivory);
  const gusts=repeat(4,j=>leaf(set,j%2?1:-1));
  return ({act,t,r,p,u,show,sway})=>{
    const sit=p(2,3.4,11.9,13.6),reach=p(3,4,5.4,6),gust=p(5,6,7.6,9),guard=p(6.1,7.1,9.6,11);
    act({x:-.75,seat:sit,bend:.56*reach,lean:-.24*reach+.25*gust-.41*guard,
      nod:.29*reach-.13*gust+.17*sit,look:.31,cock:.13*sway,right:.78+.24*reach+.93*guard,
      left:.6+1.11*gust,wind:gust,wow:gust,joy:p(10,11,12,13)});
    pose(pot,1.17,.04,.8,show);
    const h=.57+.82*r(3.5,5)+.34*r(9,10.6);
    sprig.rotation.z=.77*gust-.24*guard+.07*sway;
    strut(stalk,V(),V(0,h,0),.063);
    leaves.forEach((o,j)=>pose(o,0,h*.69,0,.53,(j?1:-1)*(.62+.21*sway)));
    pose(bud,0,h,0,.73*r(9,10.9),.14*sway);
    gusts.forEach((o,j)=>{
      const f=u(4.7+j*.63,6.4+j*.63);
      pose(o,2.37-4.77*f,2.13+.43*j+.31*sin(f*7),1.61,.31*sin(pi*f),f*5);
    });
  };
});
// 02. The drop follows the real leaf tip until it detaches.
story('dew',set=>{
  const d=drop(set),split=repeat(2,()=>drop(set)),ripples=repeat(2,()=>ring(set,water,0,0,0,.48,.044));
  return ({act,t,r,p,u,show,arc,sway})=>{
    const peer=p(2,4,5.3,6.1),tip=p(5,6.6,7.4,8.6),splash=p(7.35,7.67,8,9),sit=p(8.2,9.7,12,13);
    const {L}=act({x:.47,size:.78,seat:sit,bend:.72*sit,lean:.14*peer+.35*tip-.27*splash,
      yaw:-.53,look:-.32,nod:-.42*peer+.24*sit,cock:.25*tip-.18*splash,
      left:1.19+.62*tip,right:.61+1.13*splash,close:splash,flutter:splash,joy:p(10,11,12,13)});

    const b=anchor(twig.children[2],-1.32,0,0);
    const q=u(6.54,7.41);
    b.lerp(L,q*q);b.x-=.58*sin(q*pi);
    pose(d,...b.toArray(),1.33*p(1.7,4,7.38,7.5));
    split.forEach((o,j)=>{
      const f=u(7.4,8.89+j*.4);
      pose(o,L.x+(j?-.89:.66)*f,L.y*(1-f)+.87*4*f*(1-f)+.13*f,1.32,.71*p(7.38,7.5,8.8+j*.4,9.1+j*.4));
      const w=u(8.88+j*.4,10.85+j*.4);
      pose(ripples[j],L.x+(j?-.89:.66),.11,1.32,1.32*sin(pi*w));ripples[j].rotation.x=1.4;
    });
  };
});
story('turnip',set=>{
  const mound=group(set);
  ball(mound,soil,0,.13,0,.85,.26,.57);
  repeat(6,j=>ball(mound,j%2?bark:dark,.64*cos(j*1.81),.19,.4*sin(j*1.81),.18,.132,.13));
  const veg=group(set);
  ball(veg,ivory,0,-.38,0,.44,.53,.42);
  ball(veg,velvet,0,-.18,0,.445,.32,.41);
  line(veg,ivory,[V(0,-.78,0),V(.041,-.97,0),V(.24,-1.07,0)],.049);
  for(const s of [-1,1])pose(leaf(veg,s),0,.05,0,.61,s*.87);
  pose(leaf(veg,1),0,.04,-.06,.71,1.62);
  const dust=scatter(set,9,oak),gripLeaf=rod(set,fern);
  return ({act,t,p,r,u,arc,show,beat})=>{
    const grip=p(2.1,3.8,8.8,9.6),tug=p(4,4.9,5,5.8)+p(6,6.9,7,7.6)+p(7.8,8.6,8.8,9.4);
    const pop=arc(8.6,9.56),fall=p(9,9.58,12.9,14),lift=p(10.3,11.4,12,13.2);
    const {R}=act({x:-.57,size:.71,seat:fall,bend:grip*(1-.76*tug),lean:-.45*grip+.75*tug+.42*fall-.32*lift,
      yaw:.19*grip,nod:.32*grip-.31*pop+.27*fall,look:.26,left:.52+1.27*pop,right:.68+.5*tug+.97*lift,
      jump:.74*pop,flutter:tug+pop,wow:pop+fall-lift,joy:lift,kick:.78*pop});
    pose(mound,.88,.03,.48,show);
    const q=u(8.55,9.95);
    pose(veg,.88-.25*q-.18*tug,.8+.09*tug+2.31*4*q*(1-q)+q*.34+.37*lift,1.34,
      show*(.67+.33*q),-.26*tug+TAU*r(8.55,9.95)-.56*fall+.8*lift);
    strut(gripLeaf,anchor(veg,-.04,.051,0),R,.064*p(2.53,3.26,8.55,8.69));
    dust(V(.88,.43,1.6),u(8.59,9.65),1.15,1.25);
  };
});
story('bounce',set=>{
  const sh=group(set);
  shell(sh,ivory,[[0,.38],[.26,.28],[.58,.25],[.72,.34]]);
  ball(sh,rust,0,.74,0,.94,.41,.85);
  for(let j=0;j<7;j++)ball(sh,ivory,.72*cos(j*2.4),.94,.62*sin(j*2.4),.148,.103,.137);
  const spore=scatter(set,7,butter,.07);
  return ({act,t,arc,p,u,r,show,beat})=>{
    const land=p(4.05,4.46,4.59,5.18)+p(6.59,6.98,7.15,7.63)+p(9.36,9.79,10.09,10.68);
    const jump=arc(3,4.36)+arc(5.1,6.9)+arc(7.59,9.68)+arc(10.6,12.1);
    const cross=u(3,4.36)-u(10.6,12.1);
    const crouch=p(2,2.78,2.82,3.14)+land+p(12,12.19,12.38,13);
    act({x:-.95,size:.58,travel:1.78*cross,jump:jump*(.96+.14*p(7,7.6,9.6,10)),raise:cross*(1.13-.36*land),
      bend:.84*crouch,lean:.24*jump*beat,nod:.36- .47*jump,look:.22-.61*cross,
      left:.57+1.46*jump,right:.56+1.17*jump,wind:jump,joy:jump,wow:land,flutter:land});
    pose(sh,.83,0,0,show);sh.scale.y*=1-.32*land;sh.scale.x*=1+.13*land;
    spore(V(.83,.93,1),u(9.63,10.98),1.61,.88);
  };
});

// A chick hops from the nest to the sprout. The second jump needs a helping hand.
story('nest',set=>{
  const nest=group(set),{o,wing}=bird(set);
  for(let j=0;j<6;j++)round(nest,j%2?oak:maple,.11+j*.088,.37+.078*j,.085,.85).rotation.z=.11*sin(j*7);
  for(let j=0;j<7;j++)ball(nest,green,.61*cos(j),.43,.61*sin(j),.22,.089,.09).rotation.z=.42*j;
  const shellA=prop(nest,ivory,0,0,0,.27,.32,.25);
  const shellB=shellA.clone();nest.add(shellB);
  return ({act,t,r,p,u,arc,show,sway,beat})=>{
    const listen=p(2,3.2,4,5),catchIt=p(5,6.2,7,8.4),top=p(7,8.6,10,11.3),bye=p(11,12,13,14.5);
    const {R,capTop}=act({size:.71,x:-.64,seat:listen+.74*top,bend:.56*catchIt,
      lean:-.31*listen+.19*catchIt-.19*top,nod:.23*listen-.43*top,look:.43-.26*top,
      right:.71+.85*catchIt+.94*bye+.32*bye*beat,left:.57+.97*top,cock:.27*listen,
      flutter:top,wow:catchIt,joy:bye});
    pose(nest,1.48,.04,.66,show);
    const hatch=r(3.3,4.65);
    for(const [j,a] of [shellA,shellB].entries()){
      const s=j?1:-1;pose(a,s*(.17+.34*hatch),.62-.29*hatch,.22,.96,s*(-.16-1.12*hatch));
    }
    const pos=V(1.47,.82,.86).lerp(R.clone().add(V(.04,.44,.14)),r(5,6.4));
    pos.lerp(capTop.add(V(.53,.41,.48)),r(7.1,8.63)).lerp(V(1.49,.83,.89),r(10,11.96));
    const hop=arc(5,6.4)+arc(7.1,8.63)+arc(10,11.96);
    pose(o,pos.x,pos.y+hop*(.96-.4*top)+.086*beat,pos.z,.89*show*hatch,.13*sway);
    wing.rotation.z=.24+(.41+.82*hop)*sin(t*15);
  };
});
story('bridge',set=>{
  const brook=group(set);
  ball(brook,water,0,.09,0,1.29,.113,.76);
  for(const s of [-1,1]){
    ball(brook,soil,s*1.01,.21,0,.39,.31,.66);
    ball(brook,fern,s*1.01,.4,0,.38,.19,.58);
  }
  const plank=group(set);
  block(plank,oak,0,0,0,2.15,.124,.53);
  for(const z of [-.24,.24])block(plank,maple,0,.05,z,2.16,.09,.077);
  const bug=group(set);
  ball(bug,ink,0,0,0,.32,.161,.25);ball(bug,rust,.05,.08,0,.286,.214,.252);
  ball(bug,ink,-.257,.08,0,.155);
  for(let j=0;j<3;j++)ball(bug,ink,-.096+.145*j,.16,.208,.047);
  const legs=repeat(3,j=>ball(bug,ink,.14*(j-1),-.09,.16,.038,.16,.033));
  return ({act,t,key,r,p,u,show,beat})=>{
    const stoop=p(2,3.3,5,6),sit=p(5.1,6.5,10.7,12.3),panic=p(7,7.6,8,9),lift=p(11,12,13,14);
    const {R}=act({x:-.82,size:.69,seat:sit,bend:.85*stoop+.94*lift,lean:-.34*stoop-.22*sit+.31*panic,
      nod:.19,look:.51-.44*r(8,10),cock:.14*beat*panic,right:.86+.71*panic,left:.63+1.16*panic,wow:panic,joy:lift});
    pose(brook,1.36,.02,.86,show);
    const q=p(2.9,4.64,11,12.76);
    const a=R.clone().lerp(V(.37,.61,1),q),angle=.99*(1-q)+.11*panic*beat;
    pose(plank,a.x+.99*cos(angle)*show,a.y+.99*sin(angle)*show,a.z,show,angle);
    const x=key(2,2.31,4,2.18,6,1.65,7.8,1.41,8.4,1.57,10.8,.33,13,.33);
    const walk=p(4,5,10,11);
    pose(bug,x,.84+.05*beat+.085*panic*beat,1.21,.96*show,-.17*panic);
    legs.forEach((leg,j)=>leg.rotation.z=.56*walk*sin(15*t+j*2.4));
  };
});
story('snail',set=>{
  const snail=group(set);
  ball(snail,lime,0,0,0,.81,.199,.31);
  ball(snail,lime,-.57,.21,0,.26,.34,.24);
  const shell=group(snail,.12,.49);
  ball(shell,oak,0,0,0,.56,.57,.43);
  line(shell,maple,points(44,a=>V(.42*a*cos(a*10),.43*a*sin(a*10),.432-.14*a*a)),.056);
  const stems=[-1,1].map(s=>{
    const stem=group(snail,-.59,.38,s*.07);
    ball(stem,lime,0,.17,0,.04,.19,.042);
    ball(stem,ivory,0,.39,0,.103);ball(stem,ink,-.049,.397,.074,.048);
    return stem;
  });
  const salad=leaf(set);
  return ({act,t,r,p,sway,show,beat})=>{
    const sit=p(2,3.5,11.6,13),doze=p(4.8,6.2,7.9,8.5),wow=p(8,8.4,9,10),feed=p(9.1,10.7,11,12);
    const {R}=act({x:-.83,size:.73,seat:sit,bend:.38*sit+.52*feed,lean:-.14*sit-.23*doze+.51*wow,
      nod:.18+.14*doze-.41*wow,look:.24,close:doze,cock:.28*doze,
      kick:.21*sit*beat,right:.57+.82*wow+.29*feed,left:.33+1.24*wow,wow,joy:p(11,11.8,13,14)});
    const x=2.13-1.58*r(2,10.8)+.69*r(12,14);
    pose(snail,x,.27,1.43,.82*show);
    shell.rotation.z=.21*sway;
    stems.forEach((o,j)=>o.rotation.z=(j?.68:-.26)+.14*beat+.44*wow);
    const pos=R.clone().lerp(V(x-.46,.59,1.63),feed);
    pose(salad,...pos.toArray(),.56*show*(1-r(10.5,11.62)),.26+.26*sway);
  };
});
story('lantern',set=>{
  const jar=group(set);
  ball(jar,new T.MeshPhysicalMaterial({color:0xa2d8d2,roughness:.14,transparent:true,opacity:.32,depthWrite:false}),0,.63,0,.63,.72,.62);
  round(jar,chrome,1.17,.426,.054);round(jar,oak,.12,.44,.074);
  ball(jar,pearl,-.38,.83,.446,.061,.17,.062).rotation.z=-.38;
  const handle=group(jar,0,1.18);
  line(handle,gold,points(14,a=>V(.48*cos(pi*a),.65*sin(pi*a),0)),.038);
  const sparks=repeat(5,j=>{
    const g=prop(set,sun,0,0,0,.129);
    glow(g,0,0,0,.94,0xffb414,.88);
    for(const s of [-1,1])ball(g,ivory,s*.089,.12,-.03,.08,.125,.031).rotation.z=-s*.66;
    return g;
  });
  const lamp=new T.PointLight(0xffb237,0,5);set.add(lamp);
  return ({act,t,p,r,show,sway})=>{
    const find=p(2,3,4,6),lit=p(5,7,9,11),up=p(8,9.6,10.35,11.8);
    const {R}=act({x:-.69,size:.74,seat:p(3,4,7,8),lean:-.31*find+.29*up,
      nod:.23*lit-.61*up,look:.44*find-.22*up,cock:.14*sway,
      right:.73+1.02*up,left:.51+.71*up,joy:lit,tip:up});
    const pos=V(1.07,.08,1).lerp(R.clone().add(V(.36,-1.24,.12)),up);
    pose(jar,...pos.toArray(),.82*show,.18*up*sway);handle.rotation.x=1.48*(1-up);
    lamp.position.copy(pos).add(V(0,.53,1));lamp.intensity=lit*(3+.6*sway);
    sparks.forEach((o,j)=>{
      const a=t*1.68+j*2.4;
      const at=V(.24+2.06*cos(a),2.8+1.43*sin(a*.76+j),1.4+.31*sin(a));
      const k=p(3+j*.56,4.2+j*.56,9.5+j*.51,10.99+j*.51);
      at.lerp(pos.clone().add(V(.26*cos(a),.58+.26*sin(a),.24)),k);
      pose(o,...at.toArray(),show*(.82+.16*sin(7*t+j)),.39*sin(a));
    });
  };
});

// A runaway acorn heads for the edge of the patch. Stop it with a boot.
story('acorn',set=>{
  const acorn=nut(set),box=basket(set);
  const nuts=repeat(2,()=>nut(box));
  nuts.forEach((o,j)=>pose(o,j?.24:-.23,.62,.06,.61,j?.75:-.66));
  return ({act,t,p,u,r,key,arc,show,beat})=>{
    const hop=arc(4.7,5.71),kick=p(5.91,6.6,7.4,8.3),stoop=p(8,9.39,10,11.1),toss=p(10,11.2,11.54,12.39);
    const {R}=act({x:-.93,size:.69,travel:.64*(u(4.7,5.71)-u(11.4,12.38)),
      jump:.73*hop+.56*arc(11.4,12.38),kick:1.05*kick,bend:stoop,lean:.39*kick-.53*stoop+.27*toss,
      nod:.22-.55*toss,yaw:.33,look:.39,right:.54+1.37*toss,left:.54+1.13*kick,
      wow:hop+kick,joy:p(12.43,13,13.55,14.3),flutter:hop+kick});
    const angle=-.86*p(2.33,3.19,3.8,5);
    pose(box,1.83,.09,.36,.91*show,-angle);
    const x=key(2,1.71,3.5,1.42,6.61,.41,7.74,.93);
    const pos=V(x,.44+.66*(1-u(2.9,3.89)**2)+.21*arc(3.89,4.42),1.23);
    pos.lerp(R.clone().add(V(.25,.07,.22)),r(8.38,9.56));
    pos.lerp(V(1.78,.76,.64),u(10.72,12.44));pos.y+=1.73*arc(10.72,12.44);
    pose(acorn,...pos.toArray(),.87*show,TAU*r(3.1,6.59)-1.7*r(6.68,7.7)-TAU*r(10.72,12.44));
  };
});
story('popcorn',set=>{
  const pot=group(set);
  shell(pot,indigo,[[0,.43],[.14,.59],[.69,.67],[.78,.71],[.76,.61],[.19,.5]]);
  round(pot,chrome,.74,.68,.052);
  for(const s of [-1,1])ring(pot,gold,s*.69,.57,0,.18,.051);
  const lid=group(pot);
  ball(lid,chrome,0,0,0,.72,.124,.72);ball(lid,oak,0,.17,0,.163,.111,.163);
  const kernels=repeat(10,(_,j)=>{
    const o=prop(set,butter,0,0,0,.16);
    for(let a=0;a<3;a++)ball(o,ivory,.123*cos(a*2.1),.11*sin(a*2.1),.082,.133);
    return o;
  });
  return ({act,t,p,u,r,arc,show,beat})=>{
    const wait=p(2,3,4,5.2),pop=arc(4.65,5.62),duck=p(5.36,6,8.33,9.68),eat=p(10.3,11.26,11.6,12.52);
    const {R}=act({size:.71,x:-.7,bend:.83*wait+.71*duck,seat:duck,
      lean:-.36*wait+.37*duck+.18*pop-.16*eat,look:.36,nod:.26*wait-.41*pop-.13*eat,
      right:.77+1.09*duck+.62*eat,left:.68+1.2*duck,front:.47+.91*eat,
      close:duck,joy:p(11.6,12.1,13,14),wow:pop,jump:.71*pop,flutter:duck});
    pose(pot,1.24,.07,.54,show,.075*beat*p(3,4,7,8));
    const lift=arc(4.5,6.19);
    pose(lid,.5*lift+.71*r(4.5,6.19),.81+1.73*lift-.51*r(4.5,6.19),0,1,-1.16*r(4.5,6.19));
    kernels.forEach((o,j)=>{
      const a=4.5+j*.36,b=a+1.51+.16*(j%3),q=u(a,b);
      const pos=V(1.24+q*(.93*cos(j*2.3)-.53),.77+(.23-.77)*q+(1.46+.52*(j%3))*4*q*(1-q),1.44);
      if(j===9){
        pos.lerp(R.clone().add(V(.14,.21,.24)),q);
        pos.lerp(anchor(mask,0,-.16,.88),eat);
      }
      pose(o,...pos.toArray(),.88*show*p(a-.1,a+.16,j===9?11.23:12.6,j===9?11.55:13.8),q*7+j);
    });
  };
});
story('jam',set=>{
  const bowl=group(set);
  shell(bowl,maple,[[0,.38],[.13,.56],[.59,.78],[.62,.73],[.19,.42]]);
  round(bowl,dark,.579,.74,.053);
  const sauce=ball(bowl,velvet,0,.55,0,.69,.09,.66);
  const fruit=repeat(5,j=>prop(bowl,j%2?berry:velvet,0,0,0,.229));
  const spoon=rod(set,oak),headpiece=prop(set,maple,0,0,0,.21,.34,.107);
  const purple=prop(set,berry,0,0,0,.164,.236,.061);
  const stains=scatter(set,6,velvet);
  return ({act,t,p,r,arc,show,beat,sway,u})=>{
    const grind=p(2.5,4,7,8),oops=p(7.71,8.12,8.57,9.58),taste=p(9.28,10.8,11.59,12.62);
    const {R}=act({x:-.63,size:.76,seat:p(2,3,12.8,14),bend:grind*(.59+.39*beat),
      lean:-.25-.21*grind*sway+.51*oops+.28*taste,look:.26-.36*taste,nod:.21-.39*oops,
      right:.59+.46*grind*beat+.83*taste,left:.69+1.29*oops,front:.54+.66*taste,
      wow:oops,joy:p(11.4,12,13,13.74),flutter:oops});
    pose(bowl,1.04,.05,1.16,show);
    const flat=r(3,7.82);
    fruit.forEach((o,j)=>pose(o,.43*cos(j*2.4+grind),.68-.13*flat,.45*sin(j*2.4+grind),
      (1-flat)*(.9+.12*beat)));
    sauce.scale.y=.04+.16*flat;
    const end=V(1.03+.36*grind*sway,.79+.19*grind*beat,1.47);
    end.lerp(anchor(mask,0,-.28,1.04),taste);
    end.y+=.27*arc(9.28,10.8);
    strut(spoon,R,end,.064*show);
    pose(headpiece,...end.toArray(),.83*show,.47);
    pose(purple,end.x,end.y,end.z+.081,.93*show*p(6,7.45,10.76,11.3),.47);
    stains(V(.98,.73,1.87),u(7.48,8.8),1.21,1.36);
  };
});
story('flute',set=>{
  const pipe=rod(set,fern),tip=leaf(set),holes=repeat(4,()=>prop(set,ink,0,0,0,.041));
  const {o,wing}=bird(set);
  const stump=group(set);
  shell(stump,bark,[[0,.54],[.13,.47],[.64,.4],[.69,.45]]);
  ball(stump,maple,0,.69,0,.45,.066,.45);
  for(const s of [-1,1])pose(leaf(stump,s),0,.2,0,.56,s*.52);
  return ({act,t,p,show,r,sway,beat,arc})=>{
    const tune=p(2.7,3.59,5.6,6.51)+p(8.39,9.17,11.68,12.7);
    const listen=p(6,6.71,7.83,8.82),pair=p(9,10,12,13),play=p(2,3,12.6,14);
    const {R}=act({x:-.64,seat:play,lean:.18*tune*sway-.24*listen,yaw:.06,
      nod:.26*listen-.14*tune,look:.39*listen,cock:.1*tune*beat-.25*listen,
      right:.73+.32*tune,front:.51+.61*tune,left:.41+.29*tune,rear:.51+.82*tune,
      close:tune,joy:listen,flutter:.32*pair,kick:.28*pair*(1+sway)});
    const a=R.clone().lerp(anchor(mask,0,-.167,.973),tune);
    const b=a.clone().add(V(1.03,-.34+.24*tune*sway,.21));
    strut(pipe,a,b,.091*show);pose(tip,...b.toArray(),.39*show,-.42);
    holes.forEach((o,j)=>{
      const pos=a.clone().lerp(b,.29+j*.16);
      pose(o,pos.x,pos.y,pos.z+.09,show);
    });
    pose(stump,1.97,.04,.25,show);
    const hop=arc(6.55,7.19)+arc(7.29,7.86)+arc(10,10.69)+arc(11.17,11.82);
    pose(o,1.97+.24*hop,1.09+.67*hop+1.86*(1-r(1.9,3.82))+2*r(12.47,14.32),.43,
      .9*show,.14*beat*(listen+pair));
    wing.rotation.z=.35+(.28+hop+.49*(1-play))*sin(14*t);
  };
});

// Leaf ferry. The hull carries the seated hips; paddle motion follows the mitten.
story('ferry',set=>{
  const pond=group(set);
  ball(pond,water,0,.022,0,2.61,.136,.86);
  const boat=group(set);
  ball(boat,fern,0,0,0,1.69,.28,.79);
  for(const s of [-1,1]){
    const tip=pose(leaf(boat,s),s*.71,.04,0,.92,s*.39);tip.rotation.x=.33;
  }
  line(boat,lime,[V(-1.66,.36,.17),V(-1,.1,.58),V(0,.04,.79),V(1,.11,.58),V(1.66,.36,.17)],.047);
  const pole=rod(set,oak),blade=prop(set,maple,0,0,0,.18,.38,.12);
  const fish=prop(set,rust,0,0,0,.36,.205,.163);
  ball(fish,ink,.19,.04,.141,.047);
  for(const s of [-1,1])ball(fish,butter,-.38,.11*s,0,.16,.08,.061).rotation.z=-s*.61;
  const spray=scatter(set,8,water);
  return ({act,t,p,r,u,show,beat,sway,arc})=>{
    const ride=p(2,3.14,12.66,13.8),row=p(3,4,6.44,7.32)+p(9,10,11.43,12.48);
    const leap=arc(6.88,8.79),duck=p(7.23,7.57,8.22,9.23);
    const x=ride*(-.78+.94*r(3,7)-.16*r(9,12.77));
    const y=.47+.08*beat-.13*duck;
    const {R}=act({size:.66,x:0,travel:x,raise:y*ride,jump:.54*(arc(2,3.14)+arc(12.66,13.8)),
      seat:ride,bend:.83*duck,lean:.31*row*sway+.48*duck,yaw:.13,look:.31-.64*leap,
      nod:.21*row-.41*leap,right:1+.67*row*beat,left:.42+1.03*duck,close:duck,joy:p(9,10,11,12),wind:row});
    pose(pond,0,0,0,show);
    pose(boat,x,y-.16,0,p(2,2.8,12.9,13.59),.09*sway*ride-.19*duck);
    const end=V(R.x+.54+.53*row*sway,.35+.23*beat,1.21);
    strut(pole,R,end,.056*show);pose(blade,...end.toArray(),.8*show,.36);
    const q=u(6.88,8.79);
    pose(fish,.72+1.57*q,.29+1.48*leap,2.14,1.09*p(6.77,7.13,8.56,8.91),1.21-2.32*q);
    spray(V(2.14,.27,1.3),u(8.61,9.67),.59,.83);
  };
});
story('kite',set=>{
  const kite=group(set),cord=rod(set,knit);
  const corners=[[0,1],[-.78,.12],[0,-1.08],[.78,.12]];
  for(const [j,m] of [rust,butter,indigo,fern].entries()){
    const shape=new T.Shape();
    shape.moveTo(0,0);shape.lineTo(...corners[j]);shape.lineTo(...corners[(j+1)%4]);shape.closePath();
    mesh(kite,new T.ExtrudeGeometry(shape,{depth:.041,bevelEnabled:false}),m,0,0,0);
  }
  ball(kite,maple,0,0,.09,.084);
  const tail=group(kite,0,-1.03);
  line(tail,oak,[V(),V(-.09,-.37,0),V(.16,-.87,0)],.029);
  for(const j of [1,2])for(const s of [-1,1])
    ball(tail,j===1?rust:butter,s*.144,-.39*j,0,.177,.095,.047).rotation.z=s*.31;
  return ({act,t,r,p,u,key,arc,sway,beat,show})=>{
    const gust=p(4,5.93,8,10.44),run=arc(5.48,6.99)+arc(7.43,8.63),tug=p(9.21,10.56,11,12.4);
    const {R}=act({size:.64,x:-.98,travel:.41*(u(5.48,6.99)-u(7.43,8.63)),jump:1.31*run,wind:gust,
      lean:-.36*run+.53*tug,bend:.73*tug,nod:-.39+.4*tug,look:.49,right:1.53+.49*gust-.61*tug,
      left:.49+1.14*run,kick:.44*run,flutter:gust,wow:run,joy:p(11,12,13,14)});
    const x=key(2,1.3,4,1.86,6,1.93,8,2.02,10,1.26,12,1.82,14,1.15);
    const y=key(2,1.44,4,3.67,6,4.32,9,3.66,11,2.64,12,3.31,14,1.72);
    pose(kite,x,y+.18*sway,.62,.89*show,.17*beat-.32*gust);
    tail.rotation.z=.41*sway-.57*gust;
    strut(cord,R,anchor(kite,0,0,.09),.028*show);
  };
});
story('swing',set=>{
  const branch=group(set);
  line(branch,bark,[V(-2.55,0,0),V(-.56,.13,0),V(.74,.04,0),V(2.53,.16,0)],.107);
  for(const s of [-1,1])for(const n of [0,1])
    pose(leaf(branch,s),s*(1.36+n*.62),.07,0,.45,s*(n?-.84:.43));
  const ropes=[rod(set,wool),rod(set,wool)],board=group(set);
  block(board,oak,0,0,0,2.23,.16,.86);
  block(board,maple,0,0,.43,2.24,.081,.057);
  const leaves=repeat(4,()=>leaf(set));
  return ({act,t,p,r,arc,show,sway,beat})=>{
    const mount=p(2,3,12.6,13.66),pulse=p(3,6,10,12.75);
    const a=.29*pulse*sin((t-3)*2.1),x=4.12*sin(a),y=4.84-4.12*cos(a);
    act({size:.64,x:0,travel:x,raise:mount*(y+.06),seat:mount,
      jump:.49*(arc(2,3)+arc(12.6,13.66)),lean:-.59*a+.085*mount*sway,look:.42*sin(t*2)*pulse,
      nod:-.19*mount,cock:.19*beat*pulse,kick:.44*pulse*(1+sway),
      left:1.33,right:1.33,front:.36,rear:.36,wind:pulse,joy:pulse,flutter:pulse});
    pose(branch,0,4.84,-.73,show);
    const ready=p(2.12,2.73,12.89,13.48);
    pose(board,x,y,-1.27*(1-ready),show,.093*beat*pulse);
    ropes.forEach((o,j)=>{
      const s=j?1:-1;
      strut(o,V(1.04*s,4.91,-.65),anchor(board,1.04*s,.02,.14),.048*show);
    });
    leaves.forEach((o,j)=>{
      const q=clip01((t-4-j*1.69)/3.64);
      pose(o,(j%2?1:-1)*(1.48+.37*sin(11*q)),4.77-4.37*q,1.12,.43*sin(pi*q),q*6+j);
    });
  };
});
story('siesta',set=>{
  const bed=group(set);
  for(const s of [-1,1]){
    pose(leaf(bed,s),0,.12,.04,1.47,s*.14).rotation.x=.68;
    pose(leaf(bed,s),s*.49,.14,.23,.91,s*.31).rotation.x=1.04;
  }
  const pillow=prop(set,knit,0,0,0,.85,.36,.72);
  const blanket=group(set);
  pose(leaf(blanket,1),-.98,0,0,1.56,.04);
  const seed=nut(set);
  return ({act,t,r,p,arc,show,sway,beat})=>{
    const sit=p(1.76,3,12.92,14),lie=p(3,4.75,11.6,13),roll=p(7.1,8.4,8.81,9.94),snuggle=p(5,6,10,11);
    act({x:.63,size:.71,seat:sit,raise:.24*sit,lean:1.21*lie-.26*roll,nod:.14*lie,
      yaw:-.24,look:-.09,cock:.12*lie+.19*roll,close:p(3.43,4,11.6,12.55),left:-.31,right:.19,
      front:1.14,rear:1.31,kick:.46*roll,flutter:roll,joy:p(12.8,13.2,13.6,14.16)});
    pose(bed,.24,.11,0,show);
    pose(pillow,-.72,.49,.58,show,-.14);pillow.scale.y*=1-.28*lie;
    pose(blanket,.64,.76+.23*roll,1.09,show*lie,-.17+.14*roll);
    blanket.rotation.x=.42;
    pose(seed,1.05,1.11+.22*roll,1.37,.65*show*snuggle,.76+.06*sway);
  };
});
story('rain',set=>{
  const parasol=group(set);
  ball(parasol,fern,0,0,0,1.68,.182,1.23);
  for(let j=-3;j<4;j++)line(parasol,lime,[V(0,.174,0),V(j*.24,.16,.62),V(j*.45,.038,1.07-.16*abs(j))],.027);
  const pole=rod(set,green);
  const frog=group(set);
  ball(frog,fern,0,0,0,.448,.36,.33);ball(frog,lime,0,-.08,.12,.382,.244,.286);
  for(const s of [-1,1]){
    ball(frog,fern,s*.32,.23,0,.212);ball(frog,ivory,s*.32,.28,.12,.154);
    ball(frog,ink,s*.32,.28,.222,.084);ball(frog,fern,s*.43,-.19,0,.213,.123,.24);
  }
  const drizzle=repeat(9,()=>prop(set,water,0,0,0,.04,.131,.037));
  const puddle=prop(set,water,0,0,0,1.24,.101,.61);
  return ({act,t,p,r,u,show,sway,beat,arc})=>{
    const see=p(3,4,5,6),share=p(4,6,11.7,13.45),pop=arc(8.91,9.89);
    const {R}=act({size:.68,x:-.57,seat:share,bend:.44*see,
      lean:-.19*see-.17*share+.32*pop,nod:.23*see-.33*pop,look:.37,right:1.31+.56*share,
      left:.5+1.38*pop,joy:p(6.36,7.21,8,8.6),wow:pop,flutter:pop});
    const x=-.39+.76*share,y=4.09-.59*share+.22*pop;
    pose(parasol,x,y,.05,show,.09*sway-.16*share);parasol.rotation.x=.35;
    strut(pole,R,V(x+.59,y,-.71),.048*show);
    pose(puddle,1.38,.06,.55,show);
    pose(frog,2.18-1.09*r(3.47,5.01)+1.02*r(11.51,13.22),.53+
      .74*arc(3.47,5.01)+1.23*pop+.68*arc(11.51,13.22),1.05,.89*show,.14*beat*pop);
    drizzle.forEach((o,j)=>{
      const q=(t*1.61+j*.217)%1;
      const xx=j<4?-2.31-.12*(j%4):j<7?2.28+.14*(j%3):-.83+1.17*(j%2);
      pose(o,xx-.11*q,5.21-(j<7?4.78:5.07-y)*q,.55,show*(1-r(10.6,12.6)),.12);
    });
  };
});
story('seed',set=>{

  const stem=rod(set,fern);
  const grains=repeat(12,j=>{
    const g=group(set);
    ball(g,oak,0,-.22,0,.077,.138,.073);
    line(g,maple,[V(0,-.13,0),V(0,.01,0),V(.014,.18,0)],.018);
    for(let i=-2;i<=2;i++)ball(g,ivory,i*.071,.211-.029*abs(i),0,.048,.142,.052).rotation.z=-i*.55;
    return g;
  });
  const pot=group(set);
  shell(pot,oak,[[0,.23],[.13,.32],[.43,.38],[.49,.39]]);
  round(pot,maple,.46,.392,.058);ball(pot,soil,0,.45,0,.363,.086,.35);
  const sprout=group(pot,0,.46,0);
  for(const s of [-1,1])pose(leaf(sprout,s),0,.2,0,.39,.61*s);
  ball(sprout,fern,0,.12,0,.04,.18,.04);
  return ({act,t,r,u,p,arc,show,sway,beat})=>{
    const breath=p(3,4.1,4.3,5),blow=p(4.17,4.68,5,6),jump=arc(7.22,8.38),sit=p(9.45,10.74,12.7,13.9);
    const {R}=act({size:.71,x:-.59,seat:sit,bend:.57*sit,lean:.28*breath-.38*blow-.19*jump-.27*sit,
      yaw:.33,nod:.17*blow-.38*jump+.16*sit,look:.39,close:blow,wow:blow,
      right:1.21+.89*jump-.61*sit,left:.54+1.14*jump,wind:blow,jump:.89*jump,
      joy:p(11.6,12.2,13.2,14.1),flutter:blow});
    const center=R.clone().add(V(.61+.28*blow,1.04,.25));
    strut(stem,R,center,.037*show*(1-r(5.66,6.5)));
    pose(pot,1.33,.02,1,show);sprout.scale.setScalar(.001+r(11,12.55));
    grains.forEach((o,j)=>{
      const a=j*TAU/12,q=u(4.3+j*.105,7.2+j*.31);
      const pos=center.clone().add(V(.43*cos(a),.43*sin(a),0));
      const target=V(1.95*cos(j*4.93)+.21,3.36+1.28*sin(2.41*j),1.5);
      if(j===0)target.set(.96,3.85,1.21);
      pos.lerp(target,q);pos.y+=.66*4*q*(1-q);
      if(j===0)pos.lerp(V(1.33,.78,1.24),r(7.57,10.97));
      pose(o,...pos.toArray(),show*(j?1-r(6.43+j*.31,7.24+j*.31):1-r(10.62,11.35)),(a-pi/2)*(1-q)+.24*sway*q);
    });
  };
});
