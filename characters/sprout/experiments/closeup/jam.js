studies.jam=set=>{
  const bowl=group(set);
  shell(bowl,clay,[[0,.43],[.06,.49],[.13,.48],[.26,.68],[.52,.86],[.76,.934],[.82,.917],[.77,.84],[.31,.59],[.22,.36]]);
  round(bowl,cream,.77,.924,.047);round(bowl,gold,.676,.909,.016);
  round(bowl,cream,.091,.481,.035);
  for(let j=-2;j<=2;j++){
    const detail=group(bowl);detail.rotation.y=.48*j;
    const petal=daisy(detail);place(petal,V(0,.512,.853),.46,j*.7);petal.rotation.x=.26;
  }
  const jam=mat(0xb31339,.05,.34);
  const syrup=shell(bowl,jam,[[.65,0],[.665,.74],[.737,.817],[.787,.827],[.8,.797],[.796,.66],[.794,.42],[.794,0]]);
  const liquid=syrup.geometry.attributes.position,rest=liquid.clone();
  const fruits=[];
  // Leave the left side open for the hand and the centre for stirring.
  for(const a of [-2.22,-1.66,-1.1,-.54,.03,.61]){
    const berryGroup=group(bowl,.653*cos(a),.783,.653*sin(a));
    berryGroup.name='raspberry';
    fruits.push({berryGroup,a});
    for(let k=0;k<8;k++)ball(berryGroup,k%3?rose:berry,.081*cos(k*2.4),.024*k,.073*sin(k*2.4),.083);
    ball(berryGroup,berry,0,.19,0,.079);
    berryGroup.scale.setScalar(.86);
  }
  for(let i=0;i<3;i++)ball(bowl,mint,.449,.86,-.334,.112,.25,.051).rotation.z=i*.66-1.22;
  const spoon=group(set);
  spoon.name='spoon';
  bowl.name='bowl';
  const handle=capsule(spoon,maple);
  connect(handle,V(-.174,.014,0),V(-1.01,.03,0),.061);
  ball(spoon,oak,-1.02,.03,0,.159,.111,.082);
  for(const x of [-.95,-.88])ring(spoon,gold,x,.03,0,.073,.018).rotation.y=pi/2;
  // Continuous exterior, rolled lip and concave well. The load rests on the well.
  const bowlOfSpoon=shell(spoon,maple,[[-.116,0],[-.106,.104],[-.072,.189],[-.012,.258],[.044,.28],[.058,.272],[.048,.252],[-.002,.219],[-.048,.146],[-.073,0]],.73);
  bowlOfSpoon.position.x=.069;
  const scoop=group(spoon,.069,-.072,0);
  shell(scoop,jam,[[0,0],[.012,.09],[.04,.17],[.091,.213],[.128,.21],[.16,.17],[.188,.096],[.194,0]],.71);
  const dribble=group(set);ball(dribble,jam,0,0,0,.067,.105,.063);

  const stain=group(set);
  ball(stain,rose,0,0,0,.09,.054,.02);
  ball(stain,rose,-.094,-.036,0,.035,.03,.018);
  shadow(set,.33,1.39,3,.86);
  return ({t,r,u,p,key,arc,body,hand,foot})=>{
    const stir=p(.69,1.22,3.89,4.25),lift=p(4.03,6.18,8.15,9.73),
      first=p(6.45,7.18,7.47,8.28),sour=p(7.53,7.82,8.34,9.52),
      inspect=p(9.75,10.68,11.23,11.99),second=p(11.46,12.25,12.75,13.6),
      yum=p(12.88,13.41,14.62,15.62);
    const eat=first+second,wipe=p(13.62,14.42,14.97,15.74);
    const cycle=TAU*(t-1)*.796,breath=sin(2.67*t);
    const nod=.18*stir+.17*inspect-.22*sour+.076*eat-.09*yum;
    const x=-.19+.044*stir*cos(cycle)-.071*sour;
    body({x,y:.879+.028*breath+.161*sour,k:1.035,yaw:.13-.09*eat,
      pitch:.137*stir-.18*sour+.114*inspect,lean:.08*stir*cos(cycle)+.16*sour- .13*inspect,
      nod,turn:-.18*lift+.11*stir*cos(cycle)+.19*inspect,
      tilt:-.16*lift+.16*inspect+ .13*yum,gaze:-.86*lift+.32*stir*cos(cycle),
      down:.81-.66*eat-.47*sour,blink:p(1.65,1.75,1.84,1.96)+sour+p(10.31,10.46,10.53,10.66),
      smile:yum,shy:sour+yum,oh:eat,leaf:-.41*stir-.73*sour+.56*yum,
      air:sour*sin((t-7.5)*12)+.26*yum,tail:sour});
    foot(0,V(-1.03,.378+.21*sour,.91),-.73-.44*sour,-.46,-.1);
    foot(1,V(1.02,.37+.19*yum*(1+.84*breath),.77),-.67-.37*yum,.49,.13);
    place(bowl,V(.22,.073,1.38),.96);bowl.rotation.x=.154;
    fruits.forEach(({berryGroup:g,a},j)=>{
      const angle=a+.046*stir*sin(cycle-.5*j);
      g.position.set(.653*cos(angle),.783+.011*stir*sin(cycle+j),.653*sin(angle));
      g.rotation.z=.11*stir*cos(cycle+j);
    });

    // The spoon is a rigid lever. Grip and jam share its transform.
    const bowlPos=at(bowl,-.18+.176*stir*cos(cycle),.854+.029*sin(cycle)-.078*p(3.53,3.94,4.04,4.46)-.078*p(10.31,10.74,11.26,11.64),.019+.139*stir*sin(cycle));
    const hold=V(-.55,1.87+.023*breath,1.49);
    const tip=bowlPos.lerp(hold,lift);
    tip.lerp(at(mask,-.13,-.234,.951),eat);
    tip.y+=.28*arc(4.08,6.17)+.34*arc(11.48,12.25);
    tip.x-=.093*arc(4.18,6.15)+.32*arc(11.51,12.24);
    place(spoon,tip,1,-.398+.067*stir*cos(cycle)+.44*lift+.39*second+.19*eat-.148*p(5.07,5.34,5.45,5.83));
    spoon.rotation.y=-.075+.21*eat;
    const fill=p(3.67,4.37,7.14,7.49)+p(10.71,11.51,12.23,12.66);
    scoop.visible=fill>.0001;
    scoop.scale.set(.001+fill,.001+fill,.001+fill);
    const drip=u(5.29,5.79),pos=at(spoon,.332,.035,.012);
    const surface=at(bowl,0,.794,.12);
    pos.lerp(surface,drip*drip);
    place(dribble,pos,.78*p(5.29,5.42,5.73,5.79));
    // A shallow wake travels with the immersed lip and relaxes on lift.
    const lip=bowl.worldToLocal(at(spoon,.19,-.025,0));
    const immersed=clamp((.908-lip.y)/.126);
    for(let i=0;i<rest.count;i++){
      const x=rest.getX(i),y=rest.getY(i),z=rest.getZ(i);
      if(y<.775)continue;
      const d=Math.hypot(x-lip.x,z-lip.z);
      const wake=immersed*(.018*Math.exp(-(((d-.245)/.094)**2))-.022*Math.exp(-((d/.19)**2)));
      const ring=.016*p(5.74,5.81,5.94,6.31)*Math.exp(-(((Math.hypot(x,z-.12)-.89*(t-5.78))/.095)**2));
      liquid.setY(i,y+(wake+ring)*clamp((.8-Math.hypot(x,z))/.15));
    }
    liquid.needsUpdate=true;syrup.geometry.computeVertexNormals();
    stain.position.copy(at(mask,.226,-.196,.754));
    mask.getWorldQuaternion(stain.quaternion);
    stain.visible=t>7.39;
    stain.scale.setScalar(root.scale.x*r(7.37,7.61)*(1-r(14.46,14.86)));
    hand(0,at(spoon,-.63,.026,-.039),spoon.rotation.z,.54,.94);hands[0].palm.rotation.y=spoon.rotation.y;
    const thumb=at(bowl,.91,.57,-.24);
    thumb.lerp(at(mask,.36-.39*r(14.41,14.94),-.29,.962),wipe);
    thumb.x+=.31*arc(13.62,14.42);
    hand(1,thumb,-.61+.81*wipe,.54,.74-.63*wipe);
  };
};
