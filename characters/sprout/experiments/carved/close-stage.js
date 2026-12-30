// 保留原来的双臂逆运动学和抓握形变，隐藏替换掉的外壳、鞋和旧围巾。
root.traverse(o => {
  if (o.isMesh || o.isSprite) o.visible = false;
});
const joints = new Set(hands.map(h => h.lower));
for (const o of scene.children) {
  o.visible = o === root || joints.has(o);
}
mask.visible = false;
mask.position.set(0,-.115,.43);
realRenderer.localClippingEnabled = true;
const warmed = new Set();
return {
  scene, root, torso, head, twig, eyes, hands,
  draw(id, i) {
    startStudy(id);
    const stage = stages[id];
    stage.position.set(0,0,0);
    stage.scale.setScalar(1);
    if (!warmed.has(id)) {
      drawStudy(id, 383, null, null, true);
      warmed.add(id);
    }
    if (i < 40 || i >= 424) {
      // 原分镜在绘制后立即归位道具，新模型稍后才绘制，先保存该帧的变换。
      const saved = new T.Object3D();
      renderer.render = () => saved.copy(stage, false);
      bookend(id, i < 40 ? i : i - 384);
      renderer.render = () => {};
      stage.position.copy(saved.position);
      stage.scale.copy(saved.scale);
      stage.visible = saved.visible;
    } else {
      drawStudy(id, i - 40, null);
    }
    const entering = Math.min(i,495-i) >= 12;
    hands.forEach(h => {
      // 旧骨架求解时会重新显示手掌和鞋，交给新模型绘制前只留下小腿。
      for (const part of [h.boot, h.bootRing, h.upper, h.fore, h.palm, h.elbow]) part.visible = false;
      h.lower.visible = entering;
    });
  }
};
