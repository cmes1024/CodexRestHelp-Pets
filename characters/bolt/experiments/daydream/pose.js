// All three takes start and end on seated frame 30. Hips, knees and heels
// stay planted. The gaze leads the neck, the antenna settles last.
globalThis.daydreamPose = (kind, t, pulse, gaze) => {
  const arc = (a,b,c,d) => pulse(t,a,b,c,d);
  const eyesOpen = arc(0,.15,.84,1);
  const near = limbs.find(l => l.side === -1).arm;
  if (kind === "follow") {
    const up = arc(.08,.37,.55,.95);
    const turn = arc(.13,.51,.62,.96);
    const back = arc(.56,.69,.74,.93);
    head.rotation.x -= .34*up;
    head.rotation.y -= .86*turn - .24*back;
    head.rotation.z += .24*turn - .16*back;
    ant.rotation.z += -.24*arc(.23,.45,.52,.69) + .18*arc(.64,.78,.82,1);
    gaze(eyesOpen, -.18*up + .18*back, .1*up, arc(.72,.76,.78,.83));
  } else if (kind === "reach") {
    // Follow a speck, try to catch it, then look at the empty hand.
    const lift = arc(.14,.42,.5,.88);
    const peek = arc(.48,.64,.74,.94);
    const flick = arc(.34,.43,.45,.55);
    near.rotation.x -= 1.46*lift + .32*flick - .35*peek;
    near.rotation.z -= .63*lift + .22*flick;
    head.rotation.y -= .78*arc(.05,.34,.69,.96);
    head.rotation.x += -.28*lift + .42*peek;
    head.rotation.z -= .17*lift - .31*peek;
    ant.rotation.z += .23*flick - .2*arc(.53,.67,.72,.96);
    gaze(eyesOpen, -.16*lift, .1*lift - .26*peek, arc(.46,.5,.51,.56));
  } else {
    // Notice the boots, tip the head from one side to the other, look up.
    const left = arc(.05,.24,.31,.55);
    const right = arc(.34,.57,.68,.92);
    head.rotation.x += .31*arc(.07,.27,.63,.86) - .1*arc(.71,.84,.87,1);
    head.rotation.y -= .58*left + .1*right;
    head.rotation.z += .18*left - .3*right;
    ant.rotation.z += .24*arc(.14,.33,.39,.59) - .25*arc(.49,.7,.77,.97);
    near.rotation.z -= .28*left;
    limbs.find(l => l.side === 1).arm.rotation.z += .32*right;
    gaze(eyesOpen, -.17*left + .14*right, -.2*(left+right), arc(.66,.7,.71,.76));
  }
};
