// 40 frames from the standing pose and 72 frames back. The 384 authored
// story frames retain their original clock. Sample after warming both caches.
function bookend(id,index){
  const entering=index<40,bed=id==='siesta',i=entering?0:383;
  const n=entering?index:index-40;
  function smooth(a,b,x=n){
    const q=clamp((x-a)/(b-a));return q*q*(3-2*q);
  }
  const phase=entering?n/39:(71-n)/(bed?32:61);
  const pose=smooth(.035,.96,phase);
  const props=smooth(.15,.79,phase);
  const reach=smooth(.24,1,phase);
  const settle=.113*sin(pi*pose)**2;
  const look=.18*sin(pi*smooth(0,.84,phase));
  const step=[smooth(.04,.62,phase),smooth(.35,.97,phase)];
  if(id==='siesta')step.reverse();
  const transition={pose,settle,look,step,reach,sleep:1};
  if(bed&&!entering){
    // Open eyes, reach for the same hem, push it to the feet and sit up.
    const unwrap=smooth(12,31);
    Object.assign(transition,{sleep:1-smooth(0,9),wake:smooth(25,46),
      pull:smooth(5,13)-smooth(29,40),grasp:smooth(10,14)-smooth(29,33),
      blanket:1-unwrap,lift:.39*sin(pi*unwrap),
      fabric:Math.round(mix(190,151,unwrap)),catchHem:smooth(3,13)});
  }
  const stage=stages[id];
  camera.zoom=bed?1-.065*pose:1;camera.updateProjectionMatrix();
  drawStudy(id,i,null,()=>{
    stage.scale.setScalar(Math.max(.0001,props));
    stage.position.x=(1-props)*(id==='turnip'?1.19:bed?.45:.38);
    stage.position.z=(1-props)*1.1;
    stage.visible=props>.002;
  },false,transition);
  stage.scale.setScalar(1);stage.position.set(0,0,0);stage.visible=true;
}
