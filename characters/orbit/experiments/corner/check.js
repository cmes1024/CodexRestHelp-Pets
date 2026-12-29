// Check every hull vertex against the annulus and the four moving pods.
// For the loose glove, use a conservative sphere around the canopy.
function clearance(id,i){
  const inv=track.matrixWorld.clone().invert(),v=V();
  const centers=pods.map(o=>o.getWorldPosition(V()).applyMatrix4(inv));
  const skull=head.localToWorld(V(0,.1,0)).applyMatrix4(inv);
  let gap=Infinity, face=Infinity;
  const parts=[torso,...panels];
  if(dailyProps[id])parts.push(dailyProps[id].prop);
  for(const part of parts)part.traverseVisible(o=>{
    if(!o.isMesh)return;
    const loose=id==='glove'&&i>=139&&i<=201&&glove.getObjectById(o.id);
    const m=inv.clone().multiply(o.matrixWorld);
    const a=o.geometry.attributes.position;
    for(let j=0;j<a.count;j++){
      v.fromBufferAttribute(a,j).applyMatrix4(m);
      if(loose)face=Math.min(face,v.distanceTo(skull)-1.58);
      const d=Math.sqrt(v.x*v.x+v.z*v.z);
      if(d<1.54)continue;
      const dy=Math.max(0,Math.abs(v.y)-.114);
      const dr=Math.max(0,2.118-d,d-2.462);
      gap=Math.min(gap,Math.sqrt(dy*dy+dr*dr));
      for(const center of centers)gap=Math.min(gap,v.distanceTo(center)-.30);
    }
  });
  return [gap,face];
}
