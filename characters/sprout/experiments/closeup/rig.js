// Sprout close-ups. The origin is on the ground. All targets use scene coordinates.
const frames=384, parts={}, clay=mat(0x296f72,.09,.19),cream=mat(0xffe7b9,.05,.48),
  rose=mat(0xc93043,.08,.29),berry=mat(0x940d32,.04,.18),mint=mat(0x70ab32,.02,.53),
  fir=mat(0x32672e,.04,.57),chartreuse=mat(0xc5d950,.03,.53);
const clamp=v=>Math.min(1,Math.max(0,v)), mix=(a,b,q)=>a+(b-a)*q;
const at=(o,...xyz)=>o.localToWorld(V(...xyz));
function place(o,pos,k=1,angle=0){
  o.position.copy(pos);o.visible=k>.001;o.scale.setScalar(Math.max(.0001,k));o.rotation.z=angle;return o;
}
function texture(c,rough,depth=0.024){
  const pixels=new Uint8Array(128*128*4);
  let n=37;
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    const v=212+11*sin(i*pi/2)+11*cos(j*pi/2)+21*n/4294967296;
    pixels.set([v,v,v,255],(j*128+i)*4);
  }
  const tex=new T.DataTexture(pixels,128,128);
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return mat(c,.015,rough,{map:tex,bumpMap:tex,bumpScale:depth});
}
function capsule(parent,m){
  return mesh(parent,new T.CylinderGeometry(1,1,1,24),m);
}
function connect(o,a,b,r){
  o.position.lerpVectors(a,b,.5);
  o.scale.set(r,a.distanceTo(b),r);
  o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
}
function shadow(p,x,z,w,h,opacity=.38){
  const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:halo,color:0x271911,transparent:true,opacity,depthWrite:false}),x,.003,z);
  o.rotation.x=-1.34;return o;
}
function blade(p,m,len,width,bend=0){
  const o=group(p);
  function f(q,v){
    const b=pow(Math.max(0,sin(pi*q)),.78)*(1+.07*sin(7*pi*q));
    return V(v*width*b,len*q,.17*b*(1-abs(v))+bend*q*q+.07*v*b*sin(q*6));
  }
  const g=new T.PlaneGeometry(1,1,10,28);
  for(let i=0;i<g.attributes.position.count;i++)g.attributes.position.setXYZ(i,...f(Math.floor(i/11)/28,(i%11)/5-1).toArray());
  g.computeVertexNormals();m.side=T.DoubleSide;mesh(o,g,m);
  line(o,vein,points(19,q=>f(q*.96,0)),.018);
  for(const s of [-1,1])for(let j=0;j<4;j++)line(o,vein,points(9,q=>f(.13+.164*j+.193*q,s*q*.88)),.009);
  return o;
}
function daisy(p,color=cream){
  const o=group(p);
  for(let j=0;j<7;j++){
    const petal=group(o);petal.rotation.z=TAU*j/7;
    ball(petal,color,0,.144,0,.083,.139,.051);
  }
  ball(o,mat(0xffb632,.12,.31),0,0,.04,.119,.119,.077);return o;
}
// Turn each piece on a common axis. Adjacent materials share their boundary.
function turned(parent,material,profile){
  const curve=new T.CatmullRomCurve3(profile.map(([y,r])=>V(r,y,0)));
  return mesh(parent,new T.LatheGeometry(curve.getPoints(profile.length*5).map(p=>new T.Vector2(p.x,p.y)),96),material);
}
// A flush maple panel seated in a rebated rim.
for(const o of torso.children)if(o.isMesh&&(o.material===bark||o.material===maple))o.visible=false;
const chest=group(torso,0,.14,0);
chest.rotation.x=pi/2;
turned(chest,bark,[[-.78,0],[-.73,.31],[-.55,.60],[-.3,.78],[0,.846],[.25,.81],[.408,.735],[.45,.7],[.454,.684]]);
turned(chest,dark,[[.454,.684],[.452,.676],[.46,.667]]);
const panel=turned(chest,maple,[[.46,.667],[.486,.662],[.605,.57],[.754,.409],[.85,.21],[.879,0]]);

function carvedHand(parent,s){
  const geo=new T.SphereGeometry(1,112,72),pos=geo.attributes.position;
  const closed=pos.clone(),colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    // Keep the thumb pad on the inside edge of the same carving.
    const inside=-s*x,tip=clamp(-y);
    const pad=Math.exp(-7*(y-.23+.16*z)**2-4*(inside-.81)**2-2*(z-.47)**2);
    const fold=Math.exp(-65*(y+.12+.13*z)**2-6*(inside-.64)**2-3*(z-.61)**2);
    const relief=.064*pad-.014*fold;
    const groove=Math.exp(-(((Math.abs(x)-.33+.04*y)/.077)**2))*clamp((.33-y)*1.58);
    const h=.29*y+.014*tip*x*s+.032*groove*tip;
    pos.setXYZ(i,.264*x*(1-.085*y)+x*relief,h,.213*z*(1-.095*groove)+.046*tip*tip+z*relief);
    closed.setXYZ(i,.255*x*(1-.07*y)+.61*x*relief,h*.86,.222*z*(1-.153*groove)+.113*tip*tip+z*relief);
    const shade=1-.28*groove-.09*fold;
    colors.push(shade,shade,shade);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('position',closed);geo.computeVertexNormals();
  geo.morphAttributes.normal=[geo.attributes.normal.clone()];
  geo.setAttribute('position',pos);geo.computeVertexNormals();
  geo.morphAttributes.position=[closed];
  const finish=wood(0xe99a5a);finish.vertexColors=true;
  const fingers=mesh(parent,geo,finish);
  return grip=>{fingers.morphTargetInfluences[0]=grip};
}
const panelAttrs=panel.geometry.attributes;
for(let i=0;i<panelAttrs.position.count;i++){
  panelAttrs.uv.setXY(i,.5+.58*panelAttrs.position.getX(i),.5+.58*panelAttrs.position.getZ(i));
}
// Only the study rig uses articulated cuffs. The installed model stays unchanged.
const hands=limbs.map(({side:s,arm,leg,ankle})=>{
  arm.visible=false;
  leg.visible=false;
  const boot=ankle.clone();scene.add(boot);
  const lower=turned(scene,bark,[[-.62,0],[-.49,.79],[-.28,.98],[.12,1.05],[.28,1.03],[.475,.78],[.56,0]]),bootRing=group(scene);
  round(bootRing,gold,0,.254,.024);
  const socket=group(torso,s*.648,.412,.285);
  socket.quaternion.setFromUnitVectors(V(0,1,0),V(s,.32,.44).normalize());
  turned(socket,bark,[[-.26,.20],[-.124,.307],[-.046,.308],[.016,.286],[.045,.247]]);
  turned(socket,dark,[[.045,.247],[.055,.238],[.052,.205],[.042,.19]]);
  ball(socket,wood(0x854425),0,.066,0,.198);
  const upper=turned(scene,bark,[[-.49,0],[-.458,.112],[-.381,.192],[-.26,.239],[-.09,.257],[.08,.247],[.237,.213],[.361,.157],[.42,.095],[.454,0]]);
  const elbow=group(scene);
  ball(elbow,dark,0,0,0,.201);
  const fore=group(scene);
  turned(fore,dark,[[.072,0],[.11,.161],[.17,.214],[.202,.233],[.22,.23]]);
  turned(fore,oak,[[.22,.23],[.23,.25],[.252,.256]]);
  turned(fore,gold,[[.252,.256],[.258,.26],[.282,.263],[.289,.261]]);
  turned(fore,bark,[[.289,.261],[.332,.27],[.41,.262],[.51,.218],[.56,.154],[.59,0]]);
  const palm=group(scene),curl=carvedHand(palm,s);
  return {s,boot,bootRing,lower,socket,upper,elbow,fore,palm,curl};
});
const sprigs=twig.children.slice(-2);
const surprise=group(mask,0,-.148,.781);
ball(surprise,solid(0x863c2c),0,0,0,.096,.123,.029);
ball(surprise,pink,0,-.047,.028,.062,.034,.014);
const blushes=[-1,1].map(s=>glow(mask,s*.68,-.206,.63,.77,0xff603f,.4));
const keyLight=scene.children.find(o=>o.isDirectionalLight);
keyLight.position.set(-3,7,4);keyLight.intensity=1.43;keyLight.castShadow=true;
keyLight.shadow.mapSize.set(1024,1024);
Object.assign(keyLight.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:17});
keyLight.shadow.camera.updateProjectionMatrix();keyLight.shadow.normalBias=.012;keyLight.shadow.bias=-.00012;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;keyLight.shadow.radius=3;
scene.environmentIntensity=.76;
const lowLight=new T.HemisphereLight(0xfff3dc,0xffc197,.37);scene.add(lowLight);
const stages={};
// Wool loops share a tiled height field, with two understated border stripes.
function scarfYarn(color){
  const c=document.createElement('canvas');c.width=256;c.height=512;
  const g=c.getContext('2d');
  g.fillStyle='#878787';g.fillRect(0,0,256,512);
  g.lineCap='round';
  for(let i=-1;i<=9;i++)for(let j=-1;j<=20;j++){
    const x=i*32,y=j*25.6;
    for(const sign of [-1,1])for(const [w,light] of [[16,130],[13,192],[8,228],[3,247]]){
      const v=light-(j===16||j===18?45:0)-(i===0||i===7?20:0);
      g.strokeStyle='rgb('+[v,v,v].join(',')+')';g.lineWidth=w;
      g.beginPath();g.moveTo(x+16+sign*3,y+13);g.quadraticCurveTo(x+16+sign*11,y+3,x+16+sign*12,y-11);g.stroke();
    }
  }
  const yarn=new T.CanvasTexture(c);
  yarn.anisotropy=4;
  return mat(color,0,.96,{map:yarn,bumpMap:yarn,bumpScale:.006,side:T.DoubleSide});
}
const scarfSteps=18,scarfWidth=22,scarfFrames={};
const panels=tails.map(({tail,s})=>{
  tail.visible=false;
  const geo=new T.PlaneGeometry(1,1,scarfWidth,scarfSteps);
  const fabric=mesh(scene,geo,scarfYarn(s>0?0xc8c46b:0xa7a556));
  fabric.frustumCulled=false;
  const tassels=Array.from({length:7},(_,m)=>{
    const tube=new T.CylinderGeometry(.023,.014,1,7,7);
    const o=mesh(scene,tube,m%3===1?wool:knit);o.frustumCulled=false;
    return {tube,rest:tube.attributes.position.clone()};
  });
  return {s,geo,tassels};
});
function drapeScarf(id,i,wind,force,physicsOnly,bridge){
  const history=scarfFrames[id];
  for(const [index,{s,geo,tassels}] of panels.entries()){
    const scale=root.scale.x,step=scale*(1.47+s*.128)/scarfSteps;
    const anchor=at(scarf,-.84,.038*s,-.49+.12*s);
    const dir=at(scarf,-1.21,.027*s,-.615+.12*s).sub(anchor).normalize();
    if(!history[i])history[i]=[];
    if(!history[i][index]){
      const prev=history[i-1]?.[index],older=history[i-2]?.[index]||prev;
      const chain=[anchor];
      const delta=V();
      for(let n=1;n<=scarfSteps;n++){
        const q=n/scarfSteps;
        // Rest curvature progressively yields to gravity toward the hem.
        const bend=1-Math.exp(-q*(s>0?4.7:2.65));
        const rest=dir.clone().lerp(V(-.108-.16*force,-1+.34*wind,-.09),bend);
        rest.y+=q*(.22*s+.078*sin(i*.098-q*3+s)+.34*wind);
        rest.x-=q*(.23*wind+.14*force);
        delta.copy(rest).normalize();
        if(prev){
          const tangent=prev[n].clone().sub(prev[n-1]).normalize();
          const lag=prev[0].clone().sub(anchor).multiplyScalar(2.2*q);
          tangent.addScaledVector(prev[n].clone().sub(older[n]).sub(prev[n-1]).add(older[n-1]),.23/step);
          delta.add(lag).normalize().lerp(tangent.normalize(),.27+.52*q).normalize();
        }
        // Let the hem slide sideways at the floor instead of folding under.
        const floor=id==='siesta'?1.02:.38;
        const space=chain[n-1].y-floor;
        const contact=clamp((.34-space)/.34);
        if(contact>0)delta.lerp(V(-.59,.06,-.8),contact).normalize();
        if(chain[n-1].x< -2.48)delta.x=Math.max(delta.x,-.16);
        delta.normalize();
        if(n>1){
          const tangent=chain[n-1].clone().sub(chain[n-2]).normalize();
          const turn=tangent.angleTo(delta);
          if(turn>.135){
            const axis=V().crossVectors(tangent,delta).normalize();
            delta.copy(tangent).applyAxisAngle(axis,.135);
          }
        }
        chain.push(chain[n-1].clone().addScaledVector(delta,step));
      }
      history[i][index]=chain;
    }
    if(physicsOnly)continue;
    let chain=history[i][index];
    const pos=geo.attributes.position;
    if(bridge){
      const origin=chain[0];
      chain=chain.map((p,j)=>{
        const u=j/scarfSteps;
        const hanging=anchor.clone().add(V(-1.17*u,-(.49+.18*s)*u-.18*sin(pi*u),-.66*u));
        const follow=p.clone().sub(origin);
        if(bridge.wake)follow.lerp(scarfFrames[id][82][index][j].clone().sub(scarfFrames[id][82][index][0]),bridge.wake);
        return hanging.lerp(follow.add(anchor),bridge.pose);
      });
    }
    const d=V(),across=V(),normal=V(),v=V();
    for(let j=0;j<=scarfSteps;j++){
      const q=j/scarfSteps;
      d.subVectors(chain[Math.min(j+1,scarfSteps)],chain[Math.max(0,j-1)]).normalize();
      across.crossVectors(d,V(0,0,1)).normalize();
      across.applyAxisAngle(d,.22*s+.21*sin(4*q-i*.064+s)*q);
      normal.crossVectors(across,d).normalize();
      for(let n=0;n<=scarfWidth;n++){
        const u=2*n/scarfWidth-1;
        const ripple=.042*sin(5*u+3*q+s)+.045*u*u+.003*cos(8*pi*u);
        v.copy(chain[j]).addScaledVector(across,u*scale*(.228+.017*sin(4*q+s)))
          .addScaledVector(normal,scale*ripple).addScaledVector(d,.025*q*q*sin(4*u+s));
        pos.setXYZ(j*(scarfWidth+1)+n,v.x,v.y,v.z);
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
    tassels.forEach(({tube,rest},m)=>{
      const start=V().fromBufferAttribute(pos,scarfSteps*(scarfWidth+1)+Math.round(1+m*20/6));
      const strand=tube.attributes.position;
      const length=scale*(.125+.027*cos(m*4.32+s));
      const sway=.16*sin(i*.14+m*.91+s)+.34*wind;
      for(let k=0;k<rest.count;k++){
        const q=.5-rest.getY(k);
        v.copy(start).addScaledVector(d,length*q*(1-.42*q)-.009)
          .addScaledVector(across,rest.getX(k)+length*q*q*(sway+(m-3)*.061))
          .addScaledVector(normal,rest.getZ(k)+.017*q*sin(m+i*.12));
        v.y-=.49*length*q*q;
        v.y=Math.max(.035,v.y);
        strand.setXYZ(k,v.x,v.y,v.z);
      }
      strand.needsUpdate=true;tube.computeVertexNormals();
    });
  }
}

function startStudy(id){
  if(!parts[id]){
    const stage=stages[id]=group(scene);
    parts[id]=studies[id](stage);
  }
  for(const [key,stage] of Object.entries(stages))stage.visible=key===id;
  scene.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
}
function drawStudy(id,i,c,beforeRender,physicsOnly=false,bridge=null){
  const history=scarfFrames[id]??=[];
  for(let index=history.length;index<i;index++)drawStudy(id,index,null,null,true);
  let scarfWind=0,scarfPull=0;
  const t=i*16/(frames-1);
  const u=(a,b)=>clamp((t-a)/(b-a)), r=(a,b)=>{let q=u(a,b);return q*q*(3-2*q)};
  const p=(a,b,d,e)=>r(a,b)-r(d,e);
  const arc=(a,b)=>4*u(a,b)*(1-u(a,b));
  const key=(...ks)=>{
    let v=ks[1];for(let j=2;j<ks.length;j+=2)v+=(ks[j+1]-ks[j-1])*r(ks[j-2],ks[j]);return v;
  };
  let scale,roll,reach=0;
  function body({x=0,y=1.18,z=0,k=.92,yaw=0,pitch=0,lean=0,turn=0,nod=0,tilt=0,
    gaze=0,down=0,blink=0,smile=0,oh=0,shy=0,leaf=0,air=0,tail=0,sleep=0}){
    if(bridge){
      const {pose:q,settle,look}=bridge;
      x*=q;y=mix(1.198,y,q)-settle;z*=q;k=mix(1,k,q);
      yaw=mix(.32,yaw,q);pitch*=q;lean*=q;turn*=q;tilt*=q;
      nod=mix(.022,nod,q)+look;down*=q;gaze*=q;oh*=q;
      smile*=q;shy*=q;sleep*=bridge.sleep;blink*=q;leaf*=q;
    }
    scale=k;roll=lean;
    root.position.set(x,y,z);root.scale.setScalar(k);root.rotation.set(0,0,0);
    torso.position.set(0,0,0);torso.rotation.set(pitch,yaw,lean,'ZXY');
    head.rotation.set(nod-pitch*.72,turn,tilt,'YXZ');
    const lag=sin(t*3.18-.95);
    cap.rotation.x=-.227-.042*down;
    twig.rotation.set(.09*lag+.13*leaf,0,.047*lag-.35*lean+.24*air);
    sprigs.forEach((o,j)=>{o.rotation.z=(j?1:-1)*(.174+.54*leaf+.041*sin(t*3-.41*j));o.rotation.x=.12*air});
    pendant.rotation.z=-.71*lean+.13*air;
    scarfWind=air;scarfPull=tail;
    const close=Math.max(blink,sleep);
    for(const [j,{eye,lid,smile:happy}] of eyes.entries()){
      eye.position.copy(face((j?1:-1)*.433+.136*gaze,.036-.124*down));
      eye.scale.set(1+.12*oh,Math.max(.06,1-.962*close+.21*oh),1);
      happy.visible=smile>.65;lid.visible=!happy.visible&&close>.84;
      eye.visible=!happy.visible&&!lid.visible;
      blushes[j].material.opacity=.15+.55*shy;
    }
    laugh.visible=smile>.69;snore.visible=sleep>.66;surprise.visible=oh>.54;
    mouth.visible=!laugh.visible&&!snore.visible&&!surprise.visible;
    floorShadow.position.x=x;floorShadow.scale.set(3.41*k,.49*k,1);floorShadow.material.opacity=.39;
  }
  function foot(j,pos,angle=0,yaw=0,tilt=0){
    const {boot,bootRing,lower,s}=hands[j];
    if(bridge){
      const q=bridge.step[j];
      pos=V(s*.417,.356,-s*.138).lerp(pos,q);
      pos.y+=.104*sin(pi*q);angle*=q;yaw=mix(.32,yaw,q);tilt*=q;
    }
    const hip=at(torso,s*.41,-.23,0);
    boot.position.copy(pos);boot.rotation.set(angle,yaw,tilt,'YXZ');boot.scale.setScalar(scale);
    connect(lower,hip,pos,.25*scale);
    bootRing.position.lerpVectors(hip,pos,.71);bootRing.quaternion.copy(lower.quaternion);bootRing.scale.setScalar(scale);
  }
  // Solve the elbow in the shoulder–palm plane, with an outward bend pole.
  function hand(j,target,angle=0,out=.54,grip=.18){
    const {s,socket,upper,elbow,fore,palm,curl}=hands[j];
    if(bridge){
      const q=bridge.reach;
      target=at(torso,1.14*s,-.204,.166).lerp(target,q);
      angle=mix(s*.45,angle,q);grip=mix(.15,grip,q);
    }
    const start=at(socket,0,.137,0);
    if(id==='siesta'){
      const reachVector=target.clone().sub(start);
      target=start.clone().add(reachVector.clampLength(0,1.19*scale));
    }
    const dir=target.clone().sub(start),len=dir.length();
    reach=Math.max(reach,len/scale);dir.normalize();
    const pole=id==='siesta'?V(s*out,j===1?-.37:-.5,-.32):V(s*out,-.77,.13);pole.addScaledVector(dir,-dir.dot(pole)).normalize();
    const joint=start.clone().lerp(target,id==='siesta'?.5:.46).addScaledVector(pole,
      id==='siesta'?sqrt(Math.max(0,(.6*scale)**2-.25*len*len)):sqrt(Math.max(.014,.311*scale*scale-.25*len*len)));
    connect(upper,start,joint,scale);place(elbow,joint,scale);
    fore.position.copy(target);
    fore.scale.set(scale,target.distanceTo(joint)/.59,scale);
    fore.quaternion.setFromUnitVectors(V(0,1,0),joint.clone().sub(target).normalize());
    palm.rotation.set(0,0,0);
    place(palm,target,scale,angle);
    curl(clamp(grip));
  }
  parts[id]({i,t,u,r,p,key,arc,body,hand,foot,bridge});
  if(bridge){
    for(const h of hands){
      h.palm.rotation.y*=bridge.reach;
      h.palm.scale.lerp(V(scale,scale,scale),1-bridge.reach);
    }
  }
  drapeScarf(id,i,scarfWind,scarfPull,physicsOnly,bridge);
  if(physicsOnly)return;
  if(beforeRender)beforeRender();
  if(c)finishFrame(c,0,0,0,0,0,0,0);
  else renderer.render(scene,camera);
  return reach;
}
const studies={};
