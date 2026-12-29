// Flight and maintenance
story('hat',set=>{
  const gusts=Array.from({length:5},(_,j)=>ball(set,j%2?leafGreen:honey,0,0,0,.21,.083,.046));
  return ({view,p,r,t,key,u,bob})=>{
    const lift=p(1.6,4,15.8,18.3),gust=p(5,7,8,10),slip=p(8,10,11.6,13),push=p(11.4,12,13,14);
    view({size:.69,x:.23*gust-.32*push,y:-.24*lift-.44*slip+.52*push,
      roll:-.57*gust+.33*push,level:-.23+2.58*lift-1.42*slip+.22*push,
      bank:.14*lift+.32*gust-.18*slip,spin:8*lift+5*gust,nod:-.32*lift+.71*slip,
      look:-.48*gust,l:.54+1.33*push,h:.57+1.02*gust+1.23*push,oh:slip,joy:p(13,14,15,16),jet:.43*push});
    gusts.forEach((o,j)=>{
      const q=u(4.6+j*.52,7+j*.52);
      o.visible=q>0&&q<1;o.position.set(-2.68+5.36*q,1.62-j*.48+.39*sin(q*7),2.21);
      o.rotation.set(q*8,0,q*7+j);
    });
  };
});
story('glove',set=>{
  const beacon=ring(set,aqua,0,0,0,.39,.052);
  return ({view,p,r,t,bob,show,key})=>{
    const loose=p(3,4.6,15,17.5),dash=p(5,7,8,10),duck=p(9,10.5,12,14),grab=p(13,14,15,16);
    const x=key(0,0,3,.62,7,1.07,11,-.95,14,.12,17,.71,20,0);
    view({x,y:-.68*duck+.44*grab,roll:-.42*dash+.59*duck-.25*grab,
      yaw:-.42+.91*duck,look:-.31+.78*duck,nod:-.38*duck+.32*grab,l:1.52,h:.68+1.24*duck,
      spin:t,oh:dash,joy:p(16,17,18,19)});
    const hand=arms[0].hand;
    const a=key(3,-1.74,5,-2.12,7,-1.31,10,1.75,12,2.04,14,-.76,16,-1.48);
    const b=key(3,-.23,5,.72,7,1.69,10,1.97,12,.48,14,-.81,16,.23);
    hand.position.lerp(arms[0].arm.worldToLocal(stage.localToWorld(V(a,b,1.97))),loose);
    hand.rotation.z=loose*(pi+.65*sin(t*7));hand.scale.setScalar(1+.48*loose);
    const pos=local(hand);
    place(beacon,pos.x,pos.y,1.74,loose*(.9+.11*bob));
  };
});
story('nap',set=>{
  const pillow=group(set);
  ball(pillow,linen,0,0,0,1.18,.45,.88);
  for(const s of [-1,1])ball(pillow,linen,s*.89,.06,0,.4,.41,.75);
  return ({view,p,t,bob,show,key})=>{
    const lie=p(2,5.4,15.7,18.2),turn=p(8,10,10.5,12.7),wake=p(14.7,15.3,16.2,17);
    const y=key(0,0,2,.47,5.4,-.85,8,-.85,10,-.32,12.7,-.85,15.7,-.85,17.4,.54,19,0);
    view({size:.77,x:-.22*lie,y,roll:-1.32*lie-.79*turn+.19*wake,
      level:-.28,bank:.17*p(2.6,5.9,16.2,18.8),nod:.18*lie-.24*wake,
      l:-.29,h:-.29,reach:-1.2,jet:-.64*lie+.41*wake,shut:p(2,4,14.9,15.8)-.58*turn,
      drift:.033,spin:.69*turn});
    place(pillow,1.34,-2.29,0,show,-.13*lie);
    pillow.scale.y*=1-.25*lie+.17*turn;
  };
});
story('toss',set=>{
  const balls=[0,3,1].map(j=>pods[j]);
  return ({view,p,t,r,bob,beat,u})=>{
    const cross=p(6,8,11,13),panic=p(12.2,13,14,15.6),catchIt=p(14,15,16,17);
    view({size:.72,x:-.64*panic+.39*catchIt,y:.38*cross-.53*catchIt,roll:.27*cross*beat+.46*panic,
      l:1.14+.51*bob,h:1.14-.51*bob,nod:-.36*cross+.32*catchIt,look:.51*bob,oh:panic,joy:catchIt});
    balls.forEach((o,j)=>{
      const start=[2,4,7][j],q=u(start,17+j*.24),n=[5,4,3][j];
      const f=(q*n)%1,w=4*f*(1-f),free=p(start,start+.82,16,17+j*.24);
      const dest=V((j===1?1:-1)*(1.95-.54*w)*cos(q*n*pi),-1.04+w*(2.76+.27*j),2+j*.16);
      o.position.set(0,.093,2.29).lerp(o.parent.worldToLocal(stage.localToWorld(dest)),free);
      o.scale.setScalar(1+.6*free);
    });
  };
});
story('solar',set=>{
  const wings=[-1,1].map(s=>{
    const panel=group(set);
    box(panel,gold,0,0,0,1.12,1.82,.09);box(panel,mat(0x174aaa,.46,.23),0,0,.06,1.03,1.74,.06);
    for(let j=-2;j<=2;j++)box(panel,chrome,0,j*.29,.1,1.05,.024,.02);
    box(panel,chrome,0,0,.1,.025,1.73,.02);return panel;
  });
  const sun=ball(set,mat(0xffce4a,.1,.4,{emissive:0xff9200}),0,0,0,.39);
  const light=new T.PointLight(0xffb35e,0,7);set.add(light);
  return ({view,p,r,t,show,bob})=>{
    const loss=p(7,8,10,11.3),tilt=p(4,6,12,15),boost=p(11,12.9,14,16);
    const x=1.95*sin((t-8)*.26);
    const hands=view({size:.61,x:.54*loss,y:-.49-.49*loss+.97*boost,
      roll:.53*tilt-.96*loss-.76*boost,look:x*.23,nod:-.36,l:1.57,h:1.57,
      shut:p(4,5,7,8),oh:loss,joy:boost,jet:-.36*loss+.55*boost});
    place(sun,x,2.17,.3,.41*show);light.position.set(x,2.17,2);light.intensity=show*5;
    wings.forEach((o,j)=>{
      const s=j?1:-1,k=p(2,4,15,17)*(j?1:1-.88*loss);
      place(o,hands[j].x+s*.43*k,hands[j].y,1,.78*k,.24*tilt-.41*boost);
      o.rotation.y=.36*x+s*(1-k);
    });
  };
});
story('flip',set=>{
  const gates=[-1,1].map(s=>ring(set,s<0?aqua:honey,0,0,0,1.31,.074));
  return ({view,p,r,t,key,show,bob})=>{
    const pause=p(5,6,7,8),brake=p(13,14,14.3,16);
    const x=key(0,0,3,-1.29,6,1.23,8,1.23,11,-1.21,14,1.35,16,.72,18,0);
    const y=key(0,0,3,-.55,5,1.04,7,.04,9,-1,11,.31,13,.94,15,-.59,18,0);
    view({size:.49+.15*pause,x,y,roll:-pi*r(3,5.8)-TAU*r(8,11)-pi*r(11,14)-.68*brake+(t>=17?TAU*2:0),
      l:1.62-.99*pause,h:1.62-.99*pause,jet:.43*brake,oh:brake,joy:pause,spin:5*pause});
    gates.forEach((o,j)=>{
      place(o,j?1.39:-1.39,j?.21:-.21,-1.6,show,.27*sin(t));
      o.rotation.y=.51* (j?1:-1);
    });
  };
});

// The butterfly chooses a perch. The free hand moves before it takes off.
story('butterfly',(set,bug)=>{

  const other=bug.clone();set.add(other);
  return ({view,t,r,key,p,bob,show})=>{
    const swap=p(6,9,12,15),land=p(11,12,14,15);
    const [left,right]=view({x:.86-1.63*swap,y:-.59*land+.39*p(4,5,6,8),size:.66,
      roll:.36-.72*swap,yaw:-.37+.74*swap,look:-.32+.64*swap,nod:.23-.64*land,
      l:1.72-swap,h:.69+swap,joy:land});
    const top=local(head,0,1.46,0);
    const pos=left.clone().lerp(right,r(6,9)).add(V(0,.39,.15));
    pos.lerp(V(-2.2,1.8,2),1-r(1,4));
    pos.y+=1.64*p(6,7.5,7.5,9);
    pos.lerp(top.add(V(0,.26,0)),r(10,12));pos.lerp(V(2,1.74,1),r(14,17));
    place(bug,...pos.toArray(),1.08*show,.28*bob);
    place(other,key(11,-2.21,14,-1.65,17,1.31),1.68+.37*sin(t*2),1,p(11,12,16,18),-.32);
    for(const insect of [bug,other])insect.children.slice(1).forEach((w,j)=>w.rotation.y=(j?1:-1)*(.71+.68*sin(17*t)));
  };
});
story('lotus',(set,leaf,shaft,rain0,rain1,rain2,rain3,rain4,rain5,bead)=>{
  leaf.children[0].material=surface(0x519b53,.53,(x,y,n)=>202+28*n+20*cos(x*pi/4),.034);
  for(let j=-3;j<=3;j++){
    const x=.51*j;
    twig(leaf,leafGreen,[[0,.23,0],[x*.61,.25,.42],[x,.04,.99-.13*abs(j)]],.023);
  }
  const drops=[rain0,rain1,rain2,rain3,rain4,rain5];
  const pool=ring(set,aqua,0,0,0,1,.053);
  return ({view,t,r,p,u,bob,key,show})=>{
    const wind=p(5,7,8,10),pour=p(10,12,13,14.3),splash=p(13,13.6,14,15);
    const x=-.69*wind+.55*pour;
    const [hand]=view({x,y:-.47-.34*wind+.35*splash,size:.62,
      roll:-.34*wind+.31*splash,look:.4*pour,nod:-.36+.71*splash,
      l:1.65,h:.66+.91*pour,oh:splash,shut:wind,jet:.31*wind});
    const angle=.29*wind-.49*pour;
    const y=1.64+.11*bob-.27*wind;
    place(leaf,x,y,.11,.94*show,angle);leaf.rotation.x=.42;
    place(shaft,hand.x,hand.y,hand.z-.19,show);
    shaft.scale.y*= (y-hand.y)/3.02;shaft.scale.x*= (x-hand.x)/1.66;
    shaft.scale.z*=.7;
    drops.forEach((o,j)=>{
      const q=(t*1.31+j/6)%1;
      o.position.set((j%2?1:-1)*(2.44-.52*wind)+.22*wind*q,2.68-5.29*q,.52);
      o.scale.set(.049,.17,.05).multiplyScalar(p(2,4,14,16));
      o.rotation.z=.2*wind;
    });
    const q=u(12,13.55);
    place(bead,x+1.83*r(10,12)+.21*q,y+.31-.91*pour-3.28*q*q,1.21,.22*p(8,10,13.4,13.55));
    place(pool,2.19,-2.29,1,.68*r(13.4,14.2)*(1-r(14.2,15)));
    pool.rotation.x=1.32;
  };
});
story('biscuit',(set,tin,cookie)=>{
  cookie.material=toasted;
  const lid=tin.children.at(-1);
  const crumbs=Array.from({length:8},()=>ball(set,honey,0,0,0,.065));
  return ({view,t,r,p,key,show,u})=>{
    const open=p(2,4,15.8,17.2),chase=p(6,9,10,13),bite=p(11,12.4,13,14);
    const x=.88-1.27*chase;
    const [hand]=view({size:.65,x,y:.54*chase-.36*bite,roll:.31-.79*chase,
      nod:.29-.74*chase,look:-.41+.78*chase,l:1.31,h:.68+1.04*chase,oh:chase,joy:p(13,14,15,17)});
    place(tin,hand.x-.68,hand.y-.04,1.49,.69*show,-.16*open+.37*chase);
    lid.rotation.x=-1.69*open;
    const pos=local(tin,0,.38,.28).lerp(V(-1.77,1.79,2.1),r(4,6));
    pos.lerp(V(1.55,1.59,2.3),r(6,9)).lerp(local(head,0,-.43,1.63),r(9.5,12.5));
    place(cookie,...pos.toArray(),.84*p(4,5,12,12.8),TAU*r(5,10));
    crumbs.forEach((o,j)=>{
      const q=u(12.35,14.4);
      place(o,pos.x+q*cos(j*2.4),pos.y+q*sin(j*2.4)-q*q,2,.077*p(12.3,12.6,13.5,14.4));
    });
  };
});
story('tea',(set,mug)=>{
  const beads=Array.from({length:3},()=>ball(set,mat(0x522e22,.09,.14),0,0,0,.15));
  return ({view,t,r,p,u,show,key})=>{
    const sip=p(3,5,6,7),shake=p(7,8,9,9.7),kick=p(9,10,11,12.3),scoop=p(11,13,14,16);
    const left=view({x:.65+.48*kick-.94*scoop,y:-.35*sip-.57*kick+.22*scoop,
      size:.65,roll:.29*sip-.57*kick+.48*scoop,nod:.37*sip-.39*kick,
      look:-.42,l:1.23+.36*shake*sin(12*t),h:.57+1.2*kick,oh:kick,joy:p(15,16,17,18)})[0];
    const pos=left.clone().add(V(-.34,.31,.54)).lerp(local(head,-.29,-1.21,1.86),sip);
    place(mug,...pos.toArray(),.82*show,-.27*sip+.21*shake*sin(12*t));
    beads.forEach((o,j)=>{
      const q=u(9+j*.29,13+j*1.06),w=4*q*(1-q);
      const b=local(mug,.17,1.16,0);
      place(o,b.x+(.59*j-.42)*w,b.y+(1.04+.12*j)*w,1.92,.17*Math.min(1,w*6));
    });
  };
});
story('pancake',(set,pan)=>{
  const cake=pan.children.at(-1);set.add(cake);
  pan.children[0].material=woodGrain;
  cake.children[1].material=toasted;
  const marks=new Map();
  box(cake,cream,0,.12,0,.24,.08,.21);
  return ({view,t,r,p,u,show,key})=>{
    const shots=[[4,5.65],[7,9.4],[11,14.4]];
    if(!marks.size){
      for(const time of shots.flat()){
        marks.set(time,null);
        drawLife("pancake",time*319/20,null);
        marks.set(time,local(pan,0,.2,0));
      }
    }
    const x=key(0,0,3,.95,7,.95,9,.21,11,.21,14.4,1.09,17,.74,20,0);
    const hop=shots.reduce((v,[a,b])=>v+p(a-.48,a,a+.12,a+.69)-.67*p(b-.22,b,b+.18,b+.65),0);
    const air=shots.reduce((v,[a,b])=>v+sin(pi*u(a,b)),0);
    const [hand]=view({size:.64,x,y:.33*hop-.43*air,roll:.19*hop-.3*air,
      nod:.35-.79*air,look:-.44,l:1.29+.29*hop,h:.73+.87*air,oh:p(11,12,13,14),joy:p(14.6,15,16,17)});
    place(pan,hand.x-.71,hand.y,hand.z+.13,.72*show,.12*hop);pan.rotation.x=.34;
    const rest=local(pan,0,.2,0);
    place(cake,...rest.toArray(),.72*show);cake.rotation.x=.34;
    shots.forEach(([a,b],j)=>{
      if(t<a||t>b||!marks.get(b))return;
      const q=u(a,b),w=4*q*(1-q);
      cake.position.lerpVectors(marks.get(a),marks.get(b),q);
      cake.position.y+=w*(1.11+j*.55);
      cake.rotation.x+=TAU*q*(j===2?2:1);
    });
  };
});

// Fishing: slack, tension, a leap and release.
story('fish',(set,rod,cord,float)=>{
  const fish=float.children.at(-1);set.add(fish);
  rod.children[0].material=woodGrain;
  cord.material=chrome;
  const pond=group(set);
  ball(pond,mat(0x188fc1,.36,.13),0,0,0,1.31,.23,.75);
  const ripple=ring(set,pearl,0,0,0,.64,.036);
  return ({view,t,r,p,u,show,bob})=>{
    const bite=p(5,5.7,6,7)+p(7,7.4,8.5,9.2),pull=p(8,9.7,10,11.5),leap=p(10,11,12,13);
    const [hand]=view({x:.96-.61*pull,y:.52*leap-.55*pull,roll:.43*pull-.41*leap,
      size:.64,yaw:-.35,nod:.38-.61*leap,look:-.32,l:1.12+.44*leap,h:.62+.98*pull,
      oh:pull,joy:p(13,14,15,16),jet:.62*leap});
    place(pond,-1.39,-2.21,.8,show);
    place(rod,hand.x,hand.y,hand.z+.09,show,.31+.31*pull-.66*leap);
    const tip=local(rod,-1.02,1.27,0);
    const q=u(10,13),w=4*q*(1-q);
    const x=-1.58+.21*bob-.51*pull+.54*w,y=-1.91-.19*bite+2.39*w;
    place(float,x,y,1,.94*show);
    span(cord,tip,float.position,1.63*show);
    place(fish,x-.15,y-.31,1.47,1.15*p(9.75,10.43,12.71,13.15),-.92+1.89*q+.19*sin(12*t));
    place(ripple,-1.58,-2.02,1.43,show*(.61+.29*bite+.52*p(12.8,13.5,14,15)));
    ripple.rotation.x=1.37;
  };
});
story('uke',(set,uke)=>{
  for(const o of uke.children)if(o.material===oak||o.material===honey)o.material=woodGrain;
  const pick=uke.children.at(-1);
  const podium=group(set);
  cup(podium,trim,0,0,0,1.46,1.64,.21);round(podium,gold,.12,1.46,.05);
  const lamps=Array.from({length:7},(_,j)=>ball(podium,j%2?pink:aqua,1.44*cos(.35+j*.4),0,1.44*sin(.35+j*.4),.069));
  return ({view,t,p,key,r,show,bob,beat})=>{
    const riff=p(3,4,6,7)+p(10,11,14,15),solo=p(6,7.6,8,10),bow=p(15,16,16.6,17.6);
    const swing=.29*beat*riff-.79*solo+.33*bow;
    const x=.64*riff*bob+.76*solo;
    view({x,y:-.26+.71*solo-.46*bow+.18*riff*abs(beat),size:.67,roll:swing,
      yaw:.42*bob,nod:.62*bow-.34*solo,tilt:.23*beat,l:.41,h:1.21,shut:solo,joy:riff,jet:.41*solo});
    const b=local(torso,0,.06,1.72);
    place(uke,b.x,b.y,1.32,.77*show,.34+swing+.79*solo+.13*riff*beat);
    pick.position.y=.34*sin(t*15)*riff+.31*solo;
    place(podium,0,-2.37,0,show);podium.rotation.x=.21;
    lamps.forEach((o,j)=>o.scale.setScalar(.071+.048*riff*sin(j+t*8)));
  };
});
story('comic',(set,book)=>{
  const [,a,b,sheet]=book.children;
  set.add(sheet);
  const plane=group(set);
  for(const s of [-1,1]){
    const shape=new T.Shape();
    shape.moveTo(-.68,0);shape.lineTo(.86,0);shape.lineTo(-.71,.52*s);shape.closePath();
    mesh(plane,new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:s===1?0xfff5d2:0x81c5eb,side:T.DoubleSide}),0,0,0);
  }
  return ({view,t,p,key,r,show,bob})=>{
    const launch=p(6,8,12,14),duck=p(8,9,10,11),read=p(1,3,5,6)+p(14,15,16,17);
    view({x:.81*launch-1.27*duck,y:-.66*duck+.41*read,roll:.39*launch-.81*duck,
      yaw:.34*sin(t*2)*read,nod:.43*read-.41*duck,look:-.44*launch+.86*duck,l:.45,h:.45,oh:duck,joy:p(13,14,15,16)});
    place(book,-.59*launch,-.34-.84*launch,1.61,.89*show,-.22*launch);
    const open=p(2,3,16,18);
    a.rotation.y=-1.47+1.14*open;b.rotation.y=-a.rotation.y;
    const fold=p(4,5,6,7)+p(13,14,15,16);
    place(sheet,-1.42,-.08+.16*fold,1.83,fold,.42*fold);
    sheet.rotation.y=1.41*launch;
    const x=key(6,-1.01,8,-1.87,10,1.89,12,1.63,14,-1.01);
    const y=key(6,.66,8,1.54,10,1.91,12,-.66,14,.67);
    place(plane,x,y,2.18,.86*launch,pi*(1-r(7,8.5))-pi*r(10,12)+.26*bob);
  };
});
story('soap',(set,wand,bubble,...drops)=>{
  const minis=[bubble.clone(),bubble.clone()];minis.forEach(o=>set.add(o));
  return ({view,t,key,p,r,u,show,bob})=>{
    const up=p(6,9,10.4,11.9),pop=p(10.6,11,11.5,12.7),chase=p(12,14,15.5,17);
    const [hand]=view({x:.93-.76*up-1.59*chase,y:-.31+.97*up-.67*pop,
      size:.61,roll:.17+.76*up-.57*pop-.58*chase,nod:-.27+.47*pop,
      l:1.38,h:.59+.99*chase,jet:-.56*up+.55*pop,shut:pop,joy:chase});
    place(wand,hand.x,hand.y,hand.z+.2,.91*show,.28);
    const a=local(wand,0,.89,.21);
    const pos=a.clone().lerp(V(-1.44,.66,1.84),r(3,5)).lerp(local(head,0,.08,0),r(5,7));
    place(bubble,...pos.toArray(),1.39*p(2.5,7,10.8,11.05));
    drops.forEach((o,j)=>{
      const q=u(10.85,11.85);
      place(o,pos.x+1.37*cos(j*TAU/7)*q,pos.y+1.01*sin(j*TAU/7)*q-.47*q*q,1.6,.109*p(10.8,11,11.1,11.86));
    });
    minis.forEach((o,j)=>{
      const q=r(11,15+j);
      place(o,pos.x*(1-q)+(1.84-j*.94)*q,pos.y*(1-q)+(1.69-j*1.44)*q+.19*bob,1.69,.51*p(11,12,15+j,16+j));
    });
  };
});
story('mill',(set,stick)=>{
  stick.children[0].material=woodGrain;
  const rotor=stick.children.at(-1);
  const vane=group(set);
  for(let j=0;j<3;j++)ball(vane,j===1?coral:honey,.26*j,0,0,.19,.16-.027*j,.16-.027*j);
  return ({view,t,key,p,u,r,show,bob})=>{
    const wind=p(3,5,8,9),lift=p(7,9,10,12),stall=p(11,12,13,14),glide=p(13,15,16,17.8);
    const [hand]=view({size:.63,x:1.01-.36*wind-.67*glide,y:-.47+.92*lift-.31*stall+.68*glide,
      roll:-.32*wind+.18*lift+.19*stall-.27*glide,look:-.52,nod:-.28+.49*stall,
      l:1.49,h:.72+1.03*lift,oh:stall,joy:glide,jet:-.56*lift+.64*glide});
    place(stick,hand.x,hand.y,hand.z+.25,.95*show,.64+.23*lift+.26*glide);
    rotor.rotation.z=TAU*(8*r(2,12)-4*r(13,18));
    place(vane,-2.03,-1.84,1,show,.29*bob-.79*stall);
  };
});
story('phones',(set,band)=>{
  const decks=[-1,1].map(s=>{
    const boxSet=group(set);
    box(boxSet,trim,0,0,0,.83,1.36,.54);
    disk(boxSet,chrome,0,.36,.29,.16,.06);
    disk(boxSet,ink,0,-.19,.28,.334,.08);
    disk(boxSet,s>0?pink:aqua,0,-.19,.34,.21,.08);
    return boxSet;
  });
  return ({view,t,r,p,bob,beat,show})=>{
    const groove=p(3,5,8,9)+p(12,13,15,16.5),spin=p(8,9,10.6,12),pose=p(15,16,17,17.8);
    const x=.89*bob*groove;
    view({size:.63,x,y:.42*abs(beat)*groove+.65*spin-.41*pose,
      roll:.49*beat*groove-.59*pose,yaw:.32*sin(t*2)+TAU*r(8,11),tilt:.27*bob,
      l:.88+.77*groove*beat+.91*pose,h:.88-.77*groove*beat,shut:groove,joy:pose,spin:12*spin});
    const pos=local(head);place(band,pos.x,pos.y,pos.z-2*(1-show),show*pivot.scale.x);
    band.quaternion.copy(head.getWorldQuaternion(new T.Quaternion()));
    decks.forEach((o,j)=>{
      place(o,j?2.22:-2.22,-1.72,-.46,show,-.08*beat);
      o.children.at(-1).position.z=.39+.072*beat;
    });
  };
});
