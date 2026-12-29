// Flight-test rig. Keep the production body and its joints. The four quarter
// rails pivot about their own blue/gold pod, not the centre of the old ring.
const lens = new T.PerspectiveCamera(27,1.8,.1,100);
lens.position.set(0,0,19);
renderer.setSize(972,540,false);
renderer.setClearColor(0,0);
const craft=group(scene);
craft.add(root);
root.position.y=-.36;
track.visible=false;
const hub=group(craft,0,-.59,0);
const polar=solid(0x7ffaff), hot=solid(0xffb638);
const translucent=(color,opacity)=>new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,side:T.DoubleSide});
const foils=[0x447aff,0x2acbff,0x50ffed].map(color=>translucent(color,.76));
const chord=2.29*Math.SQRT1_2;
function rod(parent,m,r){
  const o=mesh(parent,new T.CylinderGeometry(r,r,1,8),m);
  return (a,b)=>{
    const d=b.clone().sub(a);
    o.position.copy(a).lerp(b,.5);
    o.scale.y=d.length();
    o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
  };
}
function facet(parent,pts,m){
  const g=new T.BufferGeometry().setFromPoints(pts.map(p=>V(...p)));
  g.computeVertexNormals();
  return mesh(parent,g,m);
}
const rails=satellites.children.map((spoke,j)=>{
  const frame=group(craft), body=group(frame,0,-2.29,0);
  for(const [rad,thick,m] of [[2.29,.113,blue],[2.156,.037,gold],[2.424,.037,gold],[2.29,.033,polar]]){
    const arc=mesh(body,new T.TorusGeometry(rad,thick,9,42,pi/2-.018),m);
    arc.rotation.z=pi/4+.009;
    if(m===polar)arc.position.z=.104;
  }
  for(const s of [-1,1]){
    ball(frame,gold,s*chord,-.67,0,.14);
    ball(frame,pearl,s*chord,-.67,.1,.077);
  }
  const pod=spoke.children[0];
  frame.add(pod);pod.position.set(0,0,-.093);pod.rotation.x=-pi/2;
  const lamp=glow(frame,0,0,.27,1.55,j%2?0xff9c25:0x00dfff);
  const vanes=[0,1,2].map(k=>{
    const foil=group(frame,-1.36+k*.83,-.43+.28*sin(pi*k/2),-.06);
    const length=1.18+.31*k;
    facet(foil,[[0,0,0],[1.05,.04,0],[1.48,length,-.38]],foils[k]);
    facet(foil,[[.03,.03,.01],[.62,.05,.01],[1.48,length,-.37]],translucent(0xc4ffff,.37));
    line(foil,polar,[V(1.05,.04,0),V(1.24,length*.54,-.2),V(1.48,length,-.38)],.024);
    line(foil,k===1?pearl:polar,[V(0,0,0),V(.89,length*.6,-.22),V(1.48,length,-.38)],.036);
    return foil;
  });
  return {frame,lamp,vanes};
});
const launch=group(scene);
const moon=group(launch);
const rock=mat(0x9396b7,.18,.84), pit=mat(0x535980,.14,.88);
ball(moon,rock,0,0,0,1.53);
for(let i=0;i<36;i++){
  const y=1-2*(i+.5)/36,a=i*2.39996,r=sqrt(1-y*y);
  const d=V(r*cos(a),y,r*sin(a));
  const crater=group(moon,...d.clone().multiplyScalar(1.51).toArray());
  crater.quaternion.setFromUnitVectors(V(0,0,1),d);
  const w=.12+.15*(.5+.5*cos(i*32));
  ring(crater,rock,0,0,.004,w,.038);
  ball(crater,pit,0,0,0,w,w,.031);
}
glow(moon,0,0,-1.4,8,0x948aff,.9);
const star=group(scene);
mesh(star,new T.OctahedronGeometry(.64),hot);
mesh(star,new T.OctahedronGeometry(.75),new T.MeshBasicMaterial({color:0xfffee2,wireframe:true}));
glow(star,0,0,.52,3.1,0xff7500);
const field=group(scene);
const rings=[0,1,2].map(k=>ring(field,k===1?pearl:polar,0,0,0,1,.016));
const shield=group(scene);
const domeNet=mesh(shield,new T.IcosahedronGeometry(2.65,1),translucent(0x1eacff,.14));
shield.add(new T.LineSegments(new T.EdgesGeometry(domeNet.geometry),new T.LineBasicMaterial({color:0x92faff,transparent:true,opacity:.74})));
const rocks=Array.from({length:5},(_,j)=>{
  const o=group(scene);
  mesh(o,new T.DodecahedronGeometry(.4+.06*j,0),mat(0x84374a,.37,.59));
  mesh(o,new T.IcosahedronGeometry(.42+.06*j),new T.MeshBasicMaterial({color:0xff8732,wireframe:true}));
  const fire=mesh(o,new T.ConeGeometry(.44,2,12),translucent(0xff6724,.64),1,0,0);
  fire.rotation.z=-pi/2;
  glow(o,0,0,.3,2.7,0xff5511);
  return o;
});
const beams=rails.map(()=>{const carrier=group(scene);return {carrier,aim:rod(carrier,polar,.036)}});
const flare=glow(scene,0,0,0,4,0x69deff);
const sparks=Array.from({length:36},(_,j)=>mesh(scene,new T.OctahedronGeometry(1),[hot,pearl,polar][j%3]));
const trace=Array.from({length:28},(_,j)=>ball(scene,j%4?polar:pearl,0,0,0,.1));
const rimLight=new T.PointLight(0x269aff,0,7);
scene.add(rimLight);
const engine=glow(plume,0,-.56,.32,2,0x00ceff);
const q=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>.5-.5*cos(pi*clamp(x));
const sizeOf=(o,size)=>{o.visible=size>.001;o.scale.setScalar(Math.max(.0001,size))};
function poseRails(p){
  hub.rotation.set(p.tilt,p.spin,p.bank,'ZXY');
  hub.position.copy(p.center);
  const detached=hub.quaternion;
  rails.forEach(({frame,lamp,vanes},j)=>{
    const a=pi*j/2+.44;
    const pos=V(sin(a),0,cos(a)).multiplyScalar(2.29+p.expand).applyQuaternion(detached).add(hub.position);
    const rot=detached.clone().multiply(q(pi/2,a,0));
    const s=j===0||j===1?1:-1, top=j===0||j===3?1:-1;
    const wing=q(0,-s*.15,s*top*p.sweep+(top===1?0:pi));
    const hinge=V(s*.97,top*.22,-.88);
    const tip=V(s*top*chord,.67,0).applyQuaternion(wing).add(hinge);
    frame.position.copy(pos).lerp(tip,p.wings);
    frame.position.x+=s*.96*sin(pi*p.wings);
    frame.quaternion.copy(rot).slerp(wing,p.wings);
    lamp.material.opacity=.12+.86*p.power;
    for(const [k,v] of vanes.entries()){
      v.visible=p.sail>.001;
      v.scale.y=Math.max(.001,p.sail);
      v.rotation.x=-.4+.4*p.sail;
      v.scale.x=s*top*clamp(p.sail*3);
      v.position.x=s*top*(-1.36+k*.83);
    }
  });
}

// A ribbon samples earlier world-space wingtip positions. Rewinding the player
// produces the same tail as flying forward, even after changing the frame rate.
const trails=rails.map((_,j)=>{
  const geo=new T.BufferGeometry();
  const xyz=new T.BufferAttribute(new Float32Array(21*6),3);
  geo.setAttribute('position',xyz);
  const indices=[];
  for(let k=0;k<40;k+=2)indices.push(k,k+1,k+2,k+1,k+3,k+2);
  geo.setIndex(indices);
  const strip=mesh(scene,geo,translucent(j%2?0x558aff:0x73faff,.64));
  strip.frustumCulled=false;
  return {strip,xyz};
});
