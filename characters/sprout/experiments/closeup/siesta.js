studies.siesta=set=>{
  const moss=texture(0x668038,.91),velour=texture(0xe7a851,.91),oat=texture(0xffda97,.92),
    woolly=texture(0xb6623e,.91),bluegreen=texture(0x397953,.86),piping=texture(0xd0de81,.78);
  const bed=group(set);
  shadow(set,.03,0,5.61,1.23);
  ball(bed,moss,0,.336,0,2.55,.438,1.12);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const leaf=blade(bed,j%2?fir:mint,1.34,.34,.14);
      place(leaf,V(s*(.99+.12*j),.22,-.94+.31*j),.92,-s*(.79+.181*j));
      leaf.rotation.x=.08*j;
    }
  }
  // The knitted braid sits around the cushion, below the blanket.
  for(const s of [-1,1])line(bed,s===1?moss:green,points(110,q=>V(4.77*q-2.385,.296+.048*sin(94*q)*s,.891*sin(pi*q)**.49+.052*s*cos(q*94))),.08);
  const pillow=group(bed,-1.16,.493,.044);
  ball(pillow,velour,0,.074,0,1.37,.466,.964);
  for(const s of [-1,1])ball(pillow,velour,1.08*s,.13,0,.29,.396,.751);
  line(pillow,oat,points(48,q=>V(2.55*q-1.275,.041+.061*cos(TAU*q),.61+.366*sin(pi*q))),.03);
  const toy=group(set);
  ball(toy,woolly,0,-.277,0,.338,.391,.269);
  ball(toy,oat,0,-.246,.092,.27,.27,.207);
  for(const s of [-1,1]){
    ball(toy,woolly,s*.26,-.493,.122,.129,.139,.126);
    ball(toy,woolly,s*.284,-.193,.132,.146,.116,.137);
    ball(toy,oat,s*.171,.48,.012,.132,.289,.102).rotation.z=-s*.29;
    ball(toy,woolly,s*.171,.492,.079,.062,.184,.053).rotation.z=-s*.29;
  }
  ball(toy,oat,0,.139,0,.391,.347,.317);
  for(const s of [-1,1]){
    ball(toy,ink,s*.143,.181,.294,.041,.058,.039);
    ball(toy,rose,s*.224,.089,.258,.043,.023,.018);
  }
  ball(toy,dark,0,.11,.322,.045,.033,.027);
  line(toy,bark,[V(-.061,.073,.312),V(0,.052,.321),V(.061,.073,.312)],.012);
  round(toy,rose,-.122,.274,.051);
  // Drape a fixed-length grid across the knees. Keep the foot end tucked in.
  const nx=28,ny=22,stride=nx+1,grab=7*stride;
  const back=32;
  const cloth=new T.PlaneGeometry(1,1,nx,ny+back),attr=cloth.attributes.position;
  bluegreen.side=T.DoubleSide;
  const sheet=mesh(set,cloth,bluegreen);
  sheet.name='quilt';sheet.frustumCulled=false;
  const footDrop=new T.PlaneGeometry(1,1,10,ny+back);
  const drape=mesh(set,footDrop,bluegreen);
  drape.name='footDrop';drape.frustumCulled=false;
  const hem=Array.from({length:nx+ny+back+1},()=>ball(set,piping,0,0,0,.055,.043,.048));
  const seams=Array.from({length:5},()=>Array.from({length:ny+back},()=>ball(set,moss,0,0,0,.016,.043,.017)));
  const flower=daisy(set);
  const atGrid=(x,y)=>y*stride+x;
  const nodes=[],links=[],cache=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const a=i/nx,b=j/ny,d=Math.max(0,b-.32)/.68;
    const v=V(1.12+1.2*a-.08*d,1.36-.17*a-.81*d+.058*cos(i*1.36),.15+Math.min(j,7)*.1+.36*sin(d*2.13)+.056*cos(i*1.36));
    nodes.push({v,prev:v.clone(),mass:i===nx?0:1});
  }
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    for(const [di,dj,k] of [[1,0,1],[0,1,1],[1,1,.42],[-1,1,.42],[2,0,.14],[0,2,.18]]){
      if(i+di>nx||i+di<0||j+dj>ny)continue;
      links.push([nodes[atGrid(i,j)],nodes[atGrid(i+di,j+dj)],Math.hypot(di*.067,dj*.096),k]);
    }
  }
  const delta=V(),saved=V();
  function simulate(target,kick,breath,held){
    const pin=nodes[grab];
    pin.mass=held?0:1;
    for(let sub=0;sub<2;sub++){
      for(const n of nodes){
        if(!n.mass)continue;
        saved.copy(n.v);
        n.v.addScaledVector(delta.subVectors(n.v,n.prev),.87);
        n.prev.copy(saved);
        n.v.y-=.009;
      }
      if(held)pin.v.copy(target);
      for(let step=0;step<6;step++){
        for(const [a,b,len,k] of links){
          if(!a.mass&&!b.mass)continue;
          delta.subVectors(a.v,b.v);
          const f=k*(1-len/Math.max(.0001,delta.length()))/(a.mass+b.mass);
          a.v.addScaledVector(delta,-f*a.mass);b.v.addScaledVector(delta,f*b.mass);
        }
        for(let j=0;j<=ny;j++)for(let i=0;i<nx;i++){
          const n=nodes[atGrid(i,j)],v=n.v;
          if(!n.mass)continue;
          // Elliptical sections of the pelvis, legs and mattress support the fabric.
          const hip=clamp((1.66-v.x)/.94),knee=Math.exp(-((v.x-1.75)**2)/.14);
          const top=1.23+.69*hip+.213*knee+kick*.29*knee+breath*hip;
          const edge=1.18+.09*hip;
          const h=(v.y-.49)/(top-.49),z=(v.z-.17)/(edge-.17);
          const radius=Math.hypot(h,z);
          if(radius<1&&radius>.0001){
            v.y=.49+(v.y-.49)/radius;v.z=.17+(v.z-.17)/radius;
            n.prev.lerp(v,.38);
          }
          v.y=Math.max(.38+.044*cos(i*.84),v.y);
          if(j===0){v.z=.15;v.y=Math.max(v.y,top-.012)}
          if(j===ny)v.z=Math.max(v.z,1.04);
          if(j>7&&i===0)v.x=Math.max(v.x,.51+.06*(j-7)/15);
        }
      }
    }
  }
  function display(buffer,t){
    // The folded return is part of the same indexed surface. Unroll it
    // from the gripping side, conserving arc length across the shoulders.
    attr.array.set(buffer,3*back*stride);
    const point=(i,j)=>V().fromBufferAttribute(attr,atGrid(i,j+back));
    for(let i=0;i<=nx;i++){
      const a=i/nx,start=6.61+.21*a;
      const phase=clamp((t-start)/1.32);
      const progress=phase*phase*(3-2*phase);
      const roll=clamp(progress*1.28);
      const drop=clamp((progress-.28)/.72);
      const ridge=point(i,0);
      let y=ridge.y,z=ridge.z;
      for(let j=1;j<=back;j++){
        const u=(j-.5)/back;
        const fold=clamp((u-.02-.94*roll)/.46);
        const theta=mix(-1.58*u*drop,pi+.21*u,fold*fold*(3-2*fold));
        y+=.047*sin(theta);z-=.047*cos(theta);
        attr.setXYZ(atGrid(i,back-j),ridge.x+.035*u*sin(i*.74)+.13*u*(1-a),y+.125*clamp((1.58-ridge.x)/.61)*sin(pi*u)*drop,z);
      }
    }
    // Bound the lathed chest, calf shafts and boots in the current pose.
    // Lift the whole patch (including the reverse fold) over each silhouette.
    const k=root.scale.x;
    const bodies=[[at(torso,0,.14,.025),.886*k]];
    for(const {s,boot} of hands){
      const hip=at(torso,s*.41,-.23,0);
      for(let m=0;m<=5;m++)bodies.push([hip.clone().lerp(boot.position,m/5),.295*k]);
      bodies.push([at(boot,0,-.118,.097),.525*k]);
    }
    const v=V();
    for(let n=0;n<attr.count;n++){
      v.fromBufferAttribute(attr,n);
      const col=n%stride;
      const underArm=clamp((.94-v.z)/.54)*clamp((v.y-1.24)/.39)*clamp((t-5.6)/.55);
      v.x=Math.max(v.x,.48+.434*underArm+.044*col);
      for(const [center,radius] of bodies){
        const dx=v.x-center.x,dz=v.z-center.z;
        const h2=radius*radius-dx*dx-dz*dz;
        const pad=.46*radius;
        const height=h2>pad*pad?sqrt(h2):pad+(h2-pad*pad)/(2*pad);
        v.y=Math.max(v.y,center.y+height+.03);
      }
      attr.setXYZ(n,v.x,v.y,v.z);
    }
    // Turn the foot edge down past the soles, sharing the last column.
    const end=footDrop.attributes.position;
    for(let j=0;j<=ny+back;j++){
      const p=point(nx,j-back);
      for(let m=0;m<=10;m++){
        const a=m/10;
        end.setXYZ(j*11+m,p.x+.135*sin(a*1.83),mix(p.y,.47+.033*cos(j*.65),a**1.47),p.z*(1-.07*a));
      }
    }
    end.needsUpdate=true;footDrop.computeVertexNormals();
    attr.needsUpdate=true;cloth.computeVertexNormals();
    for(let i=0;i<hem.length;i++){
      const a=i<ny+back?point(0,ny-i):point(i-ny-back,-back);
      hem[i].position.copy(a);
      if(i){
        const last=i<=ny+back?point(0,ny-i+1):point(i-ny-back-1,-back);
        const dir=delta.subVectors(a,last);
        hem[i].scale.x=.6*dir.length()+.007;
        hem[i].quaternion.setFromUnitVectors(V(1,0,0),dir.normalize());
        hem[i].position.lerp(last,.5);
      }
    }
    seams.forEach((row,k)=>row.forEach((o,j)=>{
      const i=4+k*5,a=point(i,j-back),b=point(i,j-back+1);
      o.position.lerpVectors(a,b,.5);o.position.z+=.009;
      o.scale.y=.42*a.distanceTo(b);
      o.quaternion.setFromUnitVectors(V(0,1,0),delta.subVectors(b,a).normalize());
    }));
    place(flower,point(10,12).add(V(0,0,.092)),.56,.22);
  }
  const twigs=[-1,1].map(s=>place(daisy(bed),V(2.26*s,.49,.69),.67,s*.45));
  return ({i:frame,t,p,r,arc,key,body,hand,foot,bridge})=>{
    // Replay only missing physics steps on seek. Rendered frames are immutable.
    if(cache.length<frame){
      for(let index=cache.length;index<frame;index++)drawStudy('siesta',index,null,null,true);
    }
    const wake=bridge?.wake??0;
    const yawn=p(.61,1.66,2.31,2.94),hug=r(1.81,3.53),lie=r(3.42,6.09)*(1-wake),
      sink=p(5.63,6.11,6.23,6.94),blanket=bridge?.blanket??r(6.53,7.72),
      doze=r(7.43,7.97),peek=p(8.01,8.46,8.91,9.41),turn=p(9.26,10.26,10.55,11.84),
      tuck=r(10.37,11.26),kick=arc(9.66,10.68),pulse=sin(2.13*t-.49);
    const x=.51+.13*lie-.112*turn;
    const depth=1-.12*lie-.06*sink;
    pillow.position.x=-1.16; pillow.scale.set(1+.085*lie,depth,1+.08*lie);
    const height=1.17+.22*lie+.017*pulse-.048*sink+.043*turn;
    const angle=1.1*lie+.022*sink-.035*turn+.011*pulse;
    body({x,y:height,k:.863,lean:angle,yaw:.14-.28*lie+.08*turn,
      pitch:-.09+.03*lie,turn:.12-.03*lie,nod:.14-.36*yawn+.09*lie,
      tilt:.09*yawn-.07*lie+.064*turn,blink:yawn+ .42*lie+.41*arc(5.82,6.3),
      sleep:doze-.91*peek,oh:yawn,shy:hug,smile:p(2.81,3.21,4.12,4.69),
      leaf:-.59*yawn-.48*doze+.36*peek,air:.27*sin(9*t-1.44)*sink-.36*lie,tail:-.31*lie,
      down:.59+.28*lie,gaze:.77+.33*lie});
    // Seat the bottom edge of the cap on the compressible bolster.
    // Keep the leaf and stalk outside this contact measurement.
    if(lie>.45){
      cap.updateWorldMatrix(true,true);
      const v=V();
      let lowest=Infinity;
      for(const tile of [...cap.children,head.children[0]]){
        if(tile===twig)continue;
        tile.traverse(o=>{
          if(!o.isMesh)return;
          const a=o.geometry.attributes.position;
          for(let i=0;i<a.count;i+=3){
            v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);
            lowest=Math.min(lowest,v.y);
          }
        });
      }
      const support=.493+.54*depth;
      const settle=r(4.77,5.94);
      const shift=Math.max(-.10,Math.min(.04,support-lowest-.085))*settle;
      root.position.y+=shift;
      pillow.scale.y+=((lowest+shift+.17-support)/.54)*settle;
      pillow.position.x=-1.16+.17*settle;
    }
    if(peek>.29){
      eyes[0].eye.visible=false;eyes[0].lid.visible=true;
      eyes[1].eye.scale.y=.54*peek;snore.visible=false;
    }
    const bootA=V(-.11,.8,.68).lerp(V(1.49,.822,.193),lie);
    const bootB=V(1.53,.84,.29).lerp(V(1.64,.806,.014),lie);
    bootA.y+=.095*arc(3.66,6.14)+.08*turn;
    bootA.z-=.27*arc(3.44,6.09);
    bootB.y+=.134*kick+.048*turn;
    foot(0,bootA,-.88+.32*turn,-.31+1.31*lie,.31*lie);
    foot(1,bootB,-.71-.45*kick,.366+.81*lie, .42*lie+.41*arc(5.82,6.3));
    const bunny=V(.952,1.396,.926).lerp(V(.61,1.51,.824),hug);
    bunny.lerp(V(.218,1.251+.021*pulse+.084*tuck,.945),lie);
    bunny.y+=.22*arc(1.87,3.3)+.084*turn;
    place(toy,bunny,.839,-.17+.45*lie-.18*tuck);
    toy.rotation.y=-.2+.26*lie;
    const approach=r(5.54,6.29),lift=arc(6.48,7.82);
    const cover=bridge?.pull??(approach-r(7.97,8.83));
    const grip=bridge?.grasp??(r(6.28,6.48)-r(7.78,7.98));
    const left=at(torso,-.94,-.16,.48);
    left.lerp(at(mask,-.43,-.44,.91),r(.25,1.86)).lerp(at(toy,-.39,-.38,.264),hug);
    const edge=V(1.12-.557*blanket,1.36+.355*(bridge?.lift??lift)+.35*blanket,.94+.19*blanket);
    const right=at(toy,.32,-.277,.269);
    const offset=V(-.068,.098,.063);
    right.lerp(edge.clone().add(offset),cover);
    right.x-=.092*lie*(1-cover);
    right.y+=.14*arc(5.54,6.29)+.12*arc(7.97,8.83);
    hand(0,left,.12+.48*yawn+.66*hug+.45*lie,.42,.14+.16*hug);
    hand(1,right,-.71+.45*lie-.53*cover,.82,.32-.19*cover+.85*grip);
    hands[0].palm.scale.multiply(V(1,1+.13*hug,1-.22*hug));
    hands[1].palm.scale.multiply(V(1,1+.13*(1-cover),1-.22*(1-cover)));
    hands[0].palm.rotation.y=-.35*hug;
    hands[1].palm.rotation.y=.35*(1-cover);
    if(!cache[frame]){
      if(t>=6.29)edge.copy(hands[1].palm.position).sub(offset);
      if(!frame)for(let i=0;i<18;i++)simulate(edge,0,0,true);
      simulate(edge,kick,.024*pulse,t<7.93);
      const data=new Float32Array(nodes.length*3);
      nodes.forEach((n,i)=>n.v.toArray(data,3*i));cache.push(data);
    }
    const fabric=bridge?.fabric??frame;
    let sheetFrame=cache[fabric];
    if(bridge?.catchHem<1){
      sheetFrame=sheetFrame.map((v,k)=>mix(cache[frame][k],v,bridge.catchHem));
    }
    display(sheetFrame,fabric*16/(frames-1));
  };
};
