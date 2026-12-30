mask.position.set(0,-.13,.36);
root.visible = false;
floorShadow.visible = false;
scene.children.filter(o => o.isLight).forEach(o => o.visible = false);
return {
  scene, root, torso, head, twig, eyes, limbs,
  grip(id, i, j) {
    const t = i*16/255;
    const children = stories[id].set.children;
    if (id === "flute" && j === 1) {
      const pipe = children[0];
      return {target:pipe.localToWorld(V(0,-.13,0)), amount:smooth((t-1.2)/1.5)*smooth((15-t)/1.5)};
    }
    if (id === "swing") {
      const rope = children[1+j];
      return {target:rope.localToWorld(V(0,.31,0)), amount:smooth((t-2)/.95)*smooth((13.6-t)/.95)};
    }
  },
  draw(id, i) {
    drawLife(id, i, null);
  }
};
