// Loaded by proof.cjs only. All distances are in model units. Use a sphere
// enclosing the crater rims, and a solid annulus enclosing the four rails.
// Omit sprites (lens flares, exhaust glow) and the hidden production ring.
function moonClearance(){
  scene.updateMatrixWorld(true);
  const moonCenter=moon.getWorldPosition(V());
  const moonRadius=1.60*launch.scale.x;
  const local=hub.matrixWorld.clone().invert();
  const pods=rails.map(({frame})=>frame.localToWorld(V(0,0,-.093)).applyMatrix4(local));
  const v=V();
  let lunar=Infinity, belt=Infinity;
  function check(node){
    if(!node.isMesh)return;
    const attr=node.geometry.attributes.position;
    const inBody=node===root||root.getObjectById(node.id)!==undefined;
    const matrix=local.clone().multiply(node.matrixWorld);
    const center=moonCenter.clone().applyMatrix4(local);
    for(let k=0;k<attr.count;k++){
      v.fromBufferAttribute(attr,k).applyMatrix4(matrix);
      if(launch.visible)lunar=Math.min(lunar,v.distanceToSquared(center));
      if(!inBody)continue;
      // Inner and outer rims, including the seam caps.
      const radius=Math.sqrt(v.x*v.x+v.z*v.z);
      const dr=Math.max(0,2.11-radius,radius-2.47);
      const dy=Math.max(0,Math.abs(v.y)-.19);
      belt=Math.min(belt,Math.sqrt(dr*dr+dy*dy));
      if(radius>1.55)for(const pod of pods)belt=Math.min(belt,v.distanceTo(pod)-.31);
    }
  }
  craft.traverseVisible(check);
  return [Math.sqrt(lunar)-moonRadius,belt];
}
