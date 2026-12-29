studies.turnip=set=>{
  const earth=texture(0x704128,.93,.089),crumb=texture(0x986446,.88,.064);
  const ground=group(set,1.11,0,1.13);
  shadow(set,1.12,1.06,3.45,1.71);
  const hill=ball(ground,earth,0,.121,0,1.14,.49,.78);
  const hole=ball(ground,ink,0,.51,0,.484,.085,.443);
  const clods=[];
  for(let j=0;j<22;j++){
    const a=j*2.4,m=j%3?earth:crumb,s=.102+.109*abs(sin(j*5.3));
    const g=group(ground);
    ball(g,m,0,0,0,s,s*.82,s*.92);
    ball(g,m,.084,.071,0,s*.65);
    clods.push({g,a});
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const o=blade(ground,i%2?mint:fir,.49+.24*sin(i*2),.11,-.11);
      place(o,V(s*(.71+.077*i),.15,.35+.08*i),1,s*(.45-.43*i));
    }
  }
  const daisies=[0,1].map(j=>{
    const g=group(ground,.74+.27*j,.19,.41);
    line(g,fir,[V(),V(.04,.24,0),V(.154,.58,0)],.018);
    place(daisy(g),V(.154,.58,0),.62);return g;
  });
  const rootlet=group(set);
  const radish=new T.MeshPhysicalMaterial({color:0xf9e8cf,roughness:.39,clearcoat:.13});
  // A tapered taproot, fine lateral ridges and a violet shoulder.
  const flesh=shell(rootlet,radish,[[-1.19,.009],[-1.01,.088],[-.87,.22],[-.73,.39],[-.56,.484],[-.33,.52],[-.1,.39],[.02,.16],[.039,.03]]);
  const pos=flesh.geometry.attributes.position,colors=[];
  for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
    const a=Math.atan2(z,x),tone=clamp((y+.64+.026*sin(14*a)+.034*cos(7*a))/.39);
    const v=new T.Color(0xfff4db).lerp(new T.Color(0xed2854),tone);
    colors.push(v.r,v.g,v.b);
  }
  flesh.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));radish.vertexColors=true;
  const fuzz=mat(0xe5b897,.015,.58);
  line(rootlet,fuzz,[V(0,-1.11,0),V(-.052,-1.26,0),V(.068,-1.37,0)],.018);
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const y=-.58-j*.118,x=s*(.29-.047*j),z=[.381,.316,.197][j];
    line(rootlet,fuzz,[V(x,y,z),V(x-.082*s,y-.025,z+.061),V(x-.148*s,y-.015,z+.101)],.012);
  }
  renderer.localClippingEnabled=true;
  const soilLine=new T.Plane(V(0,1,0),-.346);
  for(const m of [radish,fuzz])m.clippingPlanes=[soilLine];
  const greens=group(rootlet);
  const shoots=[];
  for(const j of [-2,-1,0,1,2]){
    const stem=group(greens);
    line(stem,j%2?mint:chartreuse,[V(j*.012,0,0),V(j*.057,.21,0),V(j*.093,.391,.027*j)],.052);
    const l=blade(stem,[fir,mint,chartreuse,fernGreen(),mint][j+2],.91-.086*abs(j),.23,-.19);
    l.position.set(j*.093,.39,.027*j);shoots.push({j,l});
  }
  function fernGreen(){return mat(0x4c9f3a,.04,.51)}
  const dirt=Array.from({length:14},(_,j)=>{
    const g=group(set);ball(g,j%2?earth:crumb,0,0,0,.048+.049*abs(sin(j*7)),.076,.064);return g;
  });
  const grips=[group(greens,-.21,.222,.166),group(greens,.21,.246,-.166)];
  return ({body,hand,foot,t,p,r,u,arc,key})=>{
    const peer=p(.32,1.19,1.61,2.56),reach=r(1.72,2.74),pull=p(3.12,4.42,4.63,5.12),
      regrip=p(5.09,5.84,6.26,6.82),brace=p(6.53,7.13,7.61,8.47),
      strain=r(7.29,8.92)-r(9.04,9.51),launch=arc(9.02,9.87),fall=r(9.12,9.88),
      settle=p(9.81,10.06,10.13,10.54),inspect=p(10.9,12,12.58,13.51),
      prize=p(12.89,13.96,14.54,15.76),grin=p(12.72,13.51,15,15.94);
    const tremor=sin(t*28)*(.016*pull+.031*strain);
    const x=key(0,-.51,1.3,-.42,2.78,.024,4.47,-.176,5.34,.09,7.36,.04,9,-.158,9.86,-.457,10.47,-.396,16,-.39);
    const y=1.12-.29*reach+.179*pull+.226*strain-.11*brace+.094*inspect+.083*prize-.129*fall-.083*settle+.51*launch;
    const lean=-.26*peer-.28*reach+.26*pull+.26*strain+.56*fall+.146*launch-.42*inspect-.29*prize+tremor;
    body({x,y,z:.03,k:.857,yaw:.42+.26*reach-.49*fall,pitch:.26*reach-.23*fall-.12*pull-.18*strain,
      lean,nod:.16+.05*peer-.18*strain-.32*launch-.31*prize,turn:.14*peer-.28*reach+.12*fall,
      tilt:.19*peer-.12*regrip-.16*inspect-.092*lean,gaze:.47+.32*peer-.67*strain,down:.77-.71*launch-.52*prize,
      blink:p(1.48,1.56,1.63,1.77)+p(3.88,4.2,4.53,4.81)+p(7.78,8.37,9.05,9.21)+p(9.84,9.97,10.12,10.38),
      smile:grin,shy:pull+strain+grin,oh:p(9.06,9.24,10.74,11.11),
      leaf:.23*peer-.49*strain+.68*launch-.49*settle+.49*prize,
      air:1.13*launch+.49*settle+.18*pull+.41*fall*sin(13*(t-9.92))*Math.exp(-Math.max(0,t-10)*3),tail:.42*pull+.51*strain});
    const step=r(1.6,2.2),spread=r(5.29,5.99);
    foot(0,V(-.946+.39*step-.24*spread-.51*fall,.309+.21*arc(1.6,2.2)+.134*arc(5.29,5.99)+.61*launch,.29+.64*fall),
      -.75*fall-.16*launch,-.39,.1*launch);
    foot(1,V(.07+.38*r(1.08,1.72)-.13*fall,.307+.16*arc(1.08,1.72)+.73*launch+.136*prize,.04+.89*fall),
      -.62*fall-.35*launch,.47,-.13*launch);
    const freed=r(9.03,9.58);
    const base=V(.847-.211*pull-.202*strain-.16*r(4.1,4.62),.651+.074*pull+.13*strain+.036*r(4.22,4.73),1.03);
    base.lerp(V(.04,1.14,1.084),freed);
    base.y+=1.03*launch-.118*settle+.094*inspect+.38*prize;
    base.x+=.17*launch+.21*prize;
    const turn=-.23-.18*pull-.18*strain+1.14*freed-.24*inspect+.48*prize+.17*launch;
    place(rootlet,base,.81,turn);
    // Keep the buried portion beneath the soil while the crown moves.
    soilLine.constant=-.346+.32*freed;
    greens.rotation.z=-.31*pull-.27*strain-.67*freed+.04*launch;
    for(const {j,l} of shoots){
      l.rotation.z=-.49*j+.14*sin(t*3.27+j)+.21*launch-.35*settle;
      l.rotation.y=.37*j+.23*sin(t*2.31+j);
      l.scale.setScalar(1-.27*reach+.17*prize);
    }
    const a=at(grips[0]),b=at(grips[1]);
    const near=at(torso,-1.04,-.21,.44).lerp(a,reach);
    near.y+=.31*arc(1.8,2.71)+.22*regrip;near.x-=.24*regrip;
    const far=at(torso,.96,-.22,.32).lerp(b,r(1.19,2.34));
    far.lerp(at(rootlet,0,-.51,-.26),r(9.52,10.58));
    hand(0,near,-.32+reach*.84+turn*.35,.76,.18+.76*reach-.5*regrip);hand(1,far,.29-.7*reach-.42*fall,.54,.2+.7*r(1.5,2.4));
    hill.scale.y=.49-.197*freed;hole.position.y=.51-.188*freed;
    for(const {g,a} of clods){
      const radius=.56+.22*abs(sin(a))+.12*freed;
      g.position.set(radius*cos(a),.27+.12*sin(a*7)+.082*launch,.64*radius*sin(a));
      g.rotation.z=a+launch;
    }
    daisies.forEach((d,j)=>d.rotation.z=-.19+j*.48+.4*launch+.14*settle);
    dirt.forEach((o,j)=>{
      const q=u(9.01+.018*(j%4),9.76+.14*(j%5));
      place(o,V(.81+(j/7-1)*q*1.75,.58-.42*q+4*q*(1-q)*(.62+.71*abs(cos(j*3.1))),1.34+.31*sin(j)),
        sin(pi*q)**.53,j+9*q);
    });
  };
};
