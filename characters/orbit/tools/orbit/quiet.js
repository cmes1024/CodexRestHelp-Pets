// One atlas per activity. Entry is reversed on exit. Both loops and gestures
// meet the settled pose with zero velocity, including the two-tone satellites.
globalThis.renderQuiet = function (action, i, c) {
  const rest = action === "rest";
  const entering = i < 32, gesture = i >= 80;
  const t = entering ? i / 31 : gesture ? (i - 80) / 31 : (i - 32) / 47;
  const ease = x => (1 - cos(pi * Math.min(1, Math.max(0, x)))) / 2;
  const settle = entering ? ease(t / .82) : 1;
  const follow = entering ? ease((t - .12) / .88) : 1;
  const sway = entering ? 0 : ease(2 * Math.min(t, 1 - t));
  const glance = gesture ? sway : 0;
  const drift = entering ? 0 : sin(TAU * t) * sway;
  const recoil = entering ? sin(3 * pi * t) * sin(pi * t) ** 2 : 0;
  const drop = (rest ? .25 : .09) * settle + .052 * sway - .1 * glance;
  root.position.y = 2.167 - drop;
  floorShadow.material.opacity = .25 + .42 * drop;
  plume.scale.y = .88 - 1.55 * drop + .04 * drift;
  torso.rotation.order = "YXZ";
  torso.rotation.set(.06 * settle, .45, .025 * drift);
  track.position.y = -.23;
  track.rotation.set(.245 - (rest ? .16 : .03) * follow + .04 * drift, 0,
    .24 - (rest ? .24 : .13) * follow + .062 * recoil + .035 * drift);
  // The near blue pod starts to the right and rolls back across the visor.
  const angle = rest ? .14 * sway : -.9 * sway;
  satellites.rotation.y = angle;
  head.rotation.set((rest ? .17 : .35) * settle - .16 * glance,
    rest ? -.14 * glance : -.15 * settle + angle * .78 + .09 * drift,
    .09 * glance);
  for (const { arm, hand, s } of arms) {
    arm.rotation.order = "ZXY";
    arm.rotation.set(-.27 - .22 * settle, 0, s * (.412 - .14 * settle + .05 * drift));
    hand.rotation.y = 0;
  }
  const blink = gesture ? ease((.095 - abs(t - .48)) / .075) : 0;
  const shut = rest ? (entering ? ease((t - .28) / .4) : 1 - glance) : blink;
  for (const { eye, arch, lid } of eyes) {
    eye.scale.y = 1 - .904 * shut;
    arch.visible = false;
    lid.visible = shut > .94;
    eye.visible = !lid.visible;
  }
  laugh.visible = pout.visible = false;
  smile.visible = true;
  finishFrame(c, t, 0, 0, 0, 0, 0, 0);
};
