let suppress = false;
let garden, closeup;
const fixed = scene.children.filter(o => o.isMesh);
const wrists = arms.map(o => o.getObjectByName("Gauntlet"));
const bagNode = trunk.getObjectByName("Seed pouch");
const controls = [root,trunk,head,cap,...boots,...arms,...wrists,...leaves,...eyes,...lids];
const neutral = controls.map(o => ({
  position:o.position.clone(), rotation:o.rotation.clone(), scale:o.scale.clone()
}));

function restore() {
  controls.forEach((o, i) => {
    o.position.copy(neutral[i].position);
    o.rotation.copy(neutral[i].rotation);
    o.scale.copy(neutral[i].scale);
    o.visible = true;
  });
  if (garden) garden.scene.visible = false;
  if (closeup) closeup.scene.visible = false;
  fixed.forEach(o => o.visible = true);
  bagNode.visible = true;
  boots.forEach(o => o.children[0].visible = true);
  cam.zoom = 1;
  cam.updateProjectionMatrix();
}

// 新肩点和抓握中心之间按分镜解肘。手腕使用独立的局部旋转，避免道具随上臂漂移。
function grasp(i, target, elbow, weight) {
  const arm = arms[i], wrist = wrists[i];
  const origin = arm.position;
  const palm = trunk.worldToLocal(target);
  const joint = trunk.worldToLocal(elbow);
  const down = V(0, -1, 0);
  const upper = joint.clone().sub(origin);
  const lower = palm.clone().sub(joint);
  const rotate = new T.Quaternion().setFromUnitVectors(down, upper.clone().normalize());
  const fore = new T.Quaternion().setFromUnitVectors(down, lower.clone().normalize());
  arm.quaternion.slerp(rotate, weight);
  arm.scale.y = mix(1, upper.length() / .50, weight);
  wrist.position.lerp(V(0,-.50,0), weight);
  wrist.quaternion.slerp(rotate.invert().multiply(fore), weight);
  wrist.scale.y = mix(1, lower.length() / (.374 * arm.scale.y), weight);
}

function storyFrame(id, i, meta) {
  const {close, count, fps} = meta;
  const stage = close ? (closeup ??= makeClose(renderer)) : (garden ??= makeGarden(renderer));
  if (!stage.scene.parent) scene.add(stage.scene);
  stage.scene.scale.setScalar(1);
  stage.scene.visible = true;
  stage.draw(id, i);
  const blend = smooth(Math.min(i, count-1-i) / (fps * .95));
  const breath = sin(i * 3.3 / fps);
  const size = stage.root.scale.x;
  const torso = stage.torso;
  const k = size * 1.103;
  const center = torso.localToWorld(V(0,-.54,0));
  // 使用同一待机帧进出，整组道具与角色共用机位和景深。
  cam.position.set(0, 3.37, 12);
  cam.lookAt(0,2.48,0);

  cam.updateProjectionMatrix();
  root.rotation.y = 0;
  trunk.position.lerp(center, blend);
  trunk.scale.setScalar(mix(1, k, blend));
  trunk.rotation.y = .27;
  trunk.quaternion.slerp(torso.getWorldQuaternion(new T.Quaternion()), blend);
  head.quaternion.slerp(stage.head.quaternion, blend);
  head.rotation.z += .067 * blend;
  cap.rotation.z += .026 * breath * blend;
  leaves.forEach((leaf,j) => {
    leaf.rotation.z += blend * (stage.twig.rotation.z + (j ? 1 : -1) * .063 * breath);
    leaf.rotation.x += blend * stage.twig.rotation.x;
  });
  if (id === "siesta" && blend > .5) bagNode.visible = false;
  for (const [j, boot] of boots.entries()) {
    const s = j ? 1 : -1;
    const limb = close ? stage.hands[j] : stage.limbs[j];
    const foot = close ? limb.boot : limb.ankle;
    const q = foot.getWorldQuaternion(new T.Quaternion());
    const ground = foot.getWorldPosition(V()).add(V(0,-.354*size,0).applyQuaternion(q));
    boot.position.applyAxisAngle(V(0,1,0), .27).lerp(ground, blend);
    boot.rotation.y += .27;
    boot.quaternion.slerp(q, blend);
    boot.scale.setScalar(mix(1, k, blend));
    const eye = stage.eyes[j];
    eyes[j].visible = eye.eye.visible;
    eyes[j].scale.y *= eye.eye.scale.y;
    lids[j].visible = !eyes[j].visible;
    lids[j].rotation.z = eye.smile.visible ? PI : 0;
    if (close) {
      grasp(j, limb.palm.position.clone(), limb.elbow.position.clone(), blend);
      boot.children[0].visible = blend < .5;
    } else {
      const arm = arms[j];
      const local = torso.worldToLocal(limb.arm.localToWorld(V(0,-.79,.17)));
      const goal = local.add(V(0,.54,0)).divideScalar(1.103).sub(arm.position);
      const rest = wrists[j].position.clone().add(V(0,-.37,0).applyQuaternion(wrists[j].quaternion));
      arm.quaternion.slerp(new T.Quaternion().setFromUnitVectors(rest.normalize(),goal.clone().normalize()),blend);
      arm.scale.y = mix(1,goal.length()/.85,blend);
      const grip = stage.grip(id, i, j);
      if (grip) {
        const start = arm.getWorldPosition(V());
        const elbow = start.clone().lerp(grip.target, .54).add(V(s*.08,-.14,.06));
        grasp(j, grip.target, elbow, grip.amount);
      }
      const hip = boot.worldToLocal(torso.localToWorld(V(s*.41,-.19,0)));
      const {pos,base} = shins[j];
      for (let n=0; n<pos.count; n++) {
        const y = base[3*n+1];
        const w = blend*smooth((y-.46)/.35);
        pos.setXYZ(n,base[3*n]+w*hip.x,y+w*(hip.y-.83),base[3*n+2]+w*hip.z);
      }
      pos.needsUpdate = true;
    }
  }
  // 旧分镜把桌面、道具和身体写在不同尺寸的坐标系里。先完成接触求解，
  // 再以地面原点统一换算成待机单位，保留手和道具之间的相对位置。
  const unit = 1 / trunk.scale.x;
  for (const node of [trunk, ...boots, stage.scene]) {
    node.position.multiplyScalar(unit);
    node.scale.multiplyScalar(unit);
  }
  fixed.forEach(o => {
    o.position.x += (center.x-o.userData.home*.22)*blend;
    o.position.x *= unit;
    o.scale.setScalar(mix(1,size,blend) * unit);
  });
}

function playLife(id, i, meta) {
  restore();
  // 两侧和上方扩展，脚下给前景道具留出 8 像素，底线、焦距和单位像素数保持不动。
  const halfWidth = 2.96 * meta.cell / 112;
  const bottom = -2.96 - (meta.cell > 112 ? 8 * 5.92 / 112 : 0);
  Object.assign(cam, {left:-halfWidth, right:halfWidth, bottom, top:2*halfWidth+bottom});
  cam.updateProjectionMatrix();
  fixed.forEach(o => {
    o.position.x = o.userData.home ??= o.position.x;
    o.scale.setScalar(1);
  });
  const count = meta.count;
  if (["move","rest","idle","visit"].includes(id)) {
    return pose(id === "move" ? "walk" : id, i, count);
  }
  suppress = true;
  const path = pose(id === "slow" ? "walk" : "base", i, count);
  suppress = false;
  if (meta.cues) storyFrame(id,i,meta);
  else gesture(id,i,count);
  renderer.render(scene,cam);
  return path;
}


// 眼神先到，肩肘随后，帽叶在重心停下后回摆。
function gesture(id, i, count) {
  const t = i / (id === "sleep" ? count : count-1);
  const rise = (a,b) => smooth((t-a)/(b-a));
  const hold = (a,b,c,d) => rise(a,b)-rise(c,d);
  const pulse = hold(0,.25,.67,1);
  const wave = sin(t*tau);
  if (id === "greet") {
    head.rotation.z += .16 * hold(.04,.28,.75,.96);
    trunk.rotation.z += .073 * pulse;
    arms[1].rotation.z += pulse * (1.78 + .21*sin(3*tau*t));
    arms[1].rotation.x -= .31*pulse;
    wrists[1].rotation.z = pulse*(.32+.37*cos(3*tau*t));
    arms[0].rotation.z -= .18*pulse;
  } else if (id === "search") {
    const side = hold(.03,.25,.33,.53) - hold(.39,.61,.77,1);
    head.rotation.y += .66*side;
    trunk.rotation.y += .17*side;
    head.rotation.x -= .11*pulse;
    arms[1].rotation.z += .66*pulse;
    arms[1].rotation.x -= 1.26*pulse;
    wrists[1].rotation.z += .38*pulse;
  } else if (id === "celebrate") {
    const arc = Math.max(0, Math.min(1,(t-.27)/.32));
    const air = 4*arc*(1-arc);
    const squat = hold(.05,.2,.2,.29) + hold(.58,.66,.66,.84);
    trunk.position.y -= .105*squat;
    root.position.y = .265*air;

    arms.forEach((o,j) => o.rotation.z += (j?1:-1)*1.71*hold(.2,.38,.54,.85));
    boots.forEach((o,j) => {
      o.rotation.z = (j?1:-1)*.2*air;
      o.position.y += .07*air;
    });
    head.rotation.x += .14*squat - .12*air;
    leaves.forEach(o => o.rotation.z += .22*sin(3*tau*t)*pulse);
    if (air > .15) {
      eyes.forEach(o => o.visible = false);
      lids.forEach(o => { o.visible = true; o.rotation.z = PI; });
    }
  } else if (id === "react") {
    const recoil = hold(.05,.19,.25,.46);
    trunk.rotation.x -= .19*recoil;
    arms.forEach((o,j) => o.rotation.z += (j?1:-1)*(.98*recoil+.38*pulse));
    head.rotation.z += .16*sin(3*tau*t)*pulse;
    eyes.forEach(o => o.scale.y *= 1+.25*recoil);
  } else if (id === "hover") {
    trunk.rotation.x += .19*pulse;
    head.rotation.x -= .14*pulse;
    head.rotation.z += .25*wave*pulse;
    arms.forEach(o => o.rotation.x += .32*pulse);
  } else if (id === "slow") {
    head.rotation.x += .157*pulse;
    leaves.forEach((o,j) => o.rotation.z += (j?-1:1)*.16*pulse);
    eyes.forEach(o => o.scale.y *= 1-.61*pulse);
  } else if (id === "crawl") {
    const low = hold(0,.22,.78,1);
    const stride = sin(4*tau*t)*low;
    root.rotation.y = .75*low;
    trunk.position.y += .28*low;
    trunk.position.z -= .93*low;
    trunk.rotation.x = 1.15*low;
    head.rotation.x -= 1.01*low;
    arms.forEach((o,j) => {
      const side = j?1:-1;
      o.rotation.x = mix(o.rotation.x,-1.35 + side*.26*stride,low);
      o.position.y += .12*low;
      o.position.x += side*.18*low;
      o.position.z += .25*low;
      boots[j].position.z -= 1.05*low + side*.18*stride;
      boots[j].rotation.x = .36*low;
      boots[j].position.y = .215*low;
    });
  } else {
    const asleep = id === "sleep" ? 1 : 1-rise(.12,.79);
    const stretch = id === "wake" ? hold(.18,.55,.64,.96) : 0;
    trunk.position.y -= .074*asleep;
    head.rotation.z -= .177*asleep;
    head.rotation.x += .18*asleep - .11*stretch;
    leaves.forEach((o,j) => o.rotation.z += (j?-1:1)*.24*asleep);
    arms.forEach((o,j) => {
      o.rotation.x -= .28*asleep;
      o.rotation.z += (j?1:-1)*1.29*stretch;
    });
    if (asleep > .42) {
      eyes.forEach(o => o.visible = false);
      lids.forEach(o => o.visible = true);
    }
  }
}
