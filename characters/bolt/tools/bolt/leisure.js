// Render-time only. Both sequences meet the existing awake sitting pose at frame 30.
(() => {
  const book = group(torso, 0, 0.55, 1);
  const verde = mat(0x097275, 0.14, 0.56),
    foil = mat(0xffcd58, 0.55, 0.4),
    paper = mat(0xffefcc, 0.04, 0.84);
  const box = (parent, m, x, y, z, w, h, d) =>
    mesh(parent, new T.BoxGeometry(w, h, d), m, x, y, z);
  const covers = [];
  for (const sign of [-1, 1]) {
    const cover = group(book);
    covers.push(cover);
    box(cover, verde, 0.47 * sign, 0, 0, 0.95, 1.02, 0.065);
    box(cover, paper, 0.46 * sign, 0.012, -0.079, 0.89, 0.95, 0.095);
    for (const y of [-0.412, 0.412])
      box(cover, foil, 0.47 * sign, y, 0.037, 0.81, 0.025, 0.012);
    const star = box(cover, foil, 0.45 * sign, 0.03, 0.042, 0.25, 0.25, 0.018);
    star.rotation.z = pi / 4;
    for (const x of [0.19, 0.72])
      ball(cover, foil, x * sign, 0.03, 0.05, 0.034);
  }
  box(book, verde, 0, 0, 0.018, 0.105, 1.035, 0.12);
  for (const y of [-0.35, 0.35]) box(book, foil, 0, y, 0.09, 0.105, 0.06, 0.02);
  box(book, mat(0xc63729), -0.21, -0.47, -0.04, 0.09, 0.21, 0.018);
  const page = group(book, 0, 0.005, -0.127);
  box(page, paper, 0.425, 0, 0, 0.85, 0.92, 0.018);
  for (let i = 0; i < 5; i++)
    box(page, trim, 0.43, 0.28 - i * 0.12, 0.011, 0.59, 0.018, 0.005);
  const ease = (v) => 0.5 - 0.5 * cos(pi * Math.max(0, Math.min(1, v)));
  const scratch = document.createElement("canvas").getContext("2d");
  const draw = renderer.render.bind(renderer);
  function base(standing = false) {
    for (const { arm, leg } of limbs) {
      arm.scale.y = 1.13;
      arm.rotation.y = 0;
      leg.rotation.z = 0;
    }
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    root.scale.setScalar(1);
    floorShadow.scale.set(3.35, 0.435, 1);
    floorShadow.position.x = 0;
    for (const pad of pads) pad.visible = false;
    book.visible = false;
    renderer.render = () => {};
    if (standing) renderPet(0, 0, 96, scratch);
    else renderPet("seated", 30, 96, scratch);
    renderer.render = draw;
  }
  // Eyes lead the neck. Keep each light on the curved visor as it moves.
  const lamps = eyes.map(({ side }) => {
    const led = group(head);
    ball(led, solid(0x49beff), 0, 0, 0, 0.115, 0.165, 0.035);
    ball(led, pearl, -0.014, 0.02, 0.024, 0.072, 0.117, 0.024);
    glow(led, 0, 0, 0.045, 0.46, 0x379aff, 0.65);
    return led;
  });
  const pulse = (t, a, b, c, d) =>
    ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));
  const inhale = (t) => pulse(t, 0.01, 0.38, 0.42, 0.97);
  function gaze(mix, x, y, shut) {
    eyes.forEach(({ eye, side }, i) => {
      const led = lamps[i];
      const px = side * 0.47 + x;
      eye.visible = mix < 0.5;
      eye.scale.y *= 1 - ease(mix * 2);
      led.visible = !eye.visible;
      led.position.copy(visor(px, y, 0.085));
      led.scale.y = (0.09 + 0.91 * ease((mix - 0.5) * 2)) * (1 - 0.91 * shut);
      led.scale.x = 1 + 0.23 * shut;
    });
  }
  function reading(kind, t) {
    const lift = kind === "open" ? ease(t) : 1;
    const scan = kind === "scan" ? t : 0;
    const look = kind === "look" ? t : 0;
    const pageTime = kind === "page" ? t : 0;
    const glance = pulse(look, 0.13, 0.45, 0.64, 1);
    const turn = ease((pageTime - 0.16) / 0.72);
    const reach = pulse(pageTime, 0, 0.36, 0.58, 1);
    const breath = inhale(scan);
    const line = (u) =>
      0.35 * ease(u / 0.12) +
      0.32 * ease((u - 0.15) / 0.09) +
      0.33 * ease((u - 0.29) / 0.11) -
      ease((u - 0.41) / 0.075);
    const sweep = (u) => line(u) + line(u - 0.49);
    const track =
      pulse(scan, 0.05, 0.4, 0.45, 0.63) -
      0.76 * pulse(scan, 0.62, 0.83, 0.86, 1);
    const nod = pulse(scan, 0.36, 0.56, 0.72, 1);

    torso.position.y += 0.048 * breath;
    torso.rotation.x += 0.05 * lift - 0.04 * breath;
    head.rotation.x +=
      -0.035 * lift - 0.125 * glance + 0.04 * nod + 0.028 * breath;
    head.rotation.y +=
      -0.31 * lift + 0.135 * track + 0.49 * glance - 0.13 * reach;
    head.rotation.z +=
      -0.065 * lift + 0.062 * track + 0.155 * glance - 0.063 * reach;
    ant.rotation.z +=
      0.12 * pulse(scan, 0.12, 0.49, 0.52, 0.78) +
      0.23 * reach -
      0.28 * pulse(look, 0.24, 0.55, 0.72, 1);
    book.visible = lift > 0;
    book.scale.setScalar(1.78 * (kind === "open" ? ease(t * 3.6) : 1));
    book.scale.y *= 0.72;
    const fold = 0.73;
    book.rotation.set(
      0.23 - 0.08 * glance - 0.56 * (1 - lift) + 0.025 * breath,
      -0.53 + 0.5 * (1 - lift) + 0.086 * reach,
      0.075 * lift + 0.025 * track - 0.24 * (1 - lift) - 0.065 * reach,
    );
    book.position.set(
      -0.60 - 0.41 * (1 - lift),
      0.885 - 0.04 * glance + 0.11 * sin(pi * lift),
      1.93 + 0.17 * lift + 0.12 * sin(pi * lift),
    );
    for (const [i, { arm, side }] of limbs.entries()) {
      covers[i].rotation.y =
        side * (1.4 - (1.4 - fold) * (kind === "open" ? ease((t - 0.25) / 0.75) : 1));
      // Aim the gripper at the lower edge of each cover in torso space.
      const grip = V(side * 0.95, -0.15, 0.05)
        .applyQuaternion(covers[i].quaternion)
        .multiply(book.scale)
        .applyQuaternion(book.quaternion)
        .add(book.position);
      if (side === 1) {
        grip.x -= 0.42 * reach;
        grip.y += 0.52 * reach;
      }
      const direction = grip.sub(arm.position).normalize();
      arm.scale.y = 1.13 + 0.19 * lift;
      arm.quaternion.slerp(
        new T.Quaternion().setFromUnitVectors(V(0, -1, 0), direction),
        kind === "open" ? ease(t * 2.4) : 1,
      );
    }
    page.visible = turn > 0 && turn < 1;
    page.rotation.y = fold + turn * (pi - 2 * fold);
    page.position.y = 0.23 * sin(pi * turn);
    page.rotation.z = 0.18 * sin(pi * turn);
    page.position.z = -0.127 + 0.1 * sin(pi * turn);
    const blink =
      kind === "blink"
        ? pulse(t, 0, 0.32, 0.43, 1)
        : pulse(look, 0.05, 0.14, 0.15, 0.27);
    gaze(
      lift,
      -0.115 * lift +
        0.26 * sweep(scan) +
        0.105 * pulse(look, 0.02, 0.22, 0.61, 0.82) -
        0.05 * reach,
      -0.135 -
        0.035 * lift -
        0.025 * nod +
        0.055 * pulse(look, 0.01, 0.3, 0.63, 0.85),
      blink,
    );
  }
  // Compute contacts in model space before drawing. Do not treat the
  // antenna, side hubs or the eye lights as suitable permanent supports.
  const pads = [head, torso, ...limbs.map((l) => l.ankle)].map(() => {
    const sprite = floorShadow.clone();
    sprite.material = floorShadow.material.clone();
    scene.add(sprite);
    sprite.visible = false;
    return sprite;
  });
  function lowest(part, point, backOnly = false) {
    let low = Infinity;
    const visit = (o) => {
      if (
        !o.visible ||
        (backOnly && (o === head || limbs.some((l) => l.arm === o)))
      )
        return;
      if (o.isMesh) {
        const a = o.geometry.attributes.position,
          e = o.matrixWorld.elements;
        for (let i = 0; i < a.count; i++) {
          const x = a.getX(i),
            y = a.getY(i),
            z = a.getZ(i);
          const h = e[1] * x + e[5] * y + e[9] * z + e[13];
          if (h < low) {
            low = h;
            if (point) point.set(x, y, z).applyMatrix4(o.matrixWorld);
          }
        }
      }
      for (const c of o.children) visit(c);
    };
    visit(part);
    return low;
  }
  function solve(lo, hi, apply, error) {
    for (let i = 0; i < 10; i++) {
      const mid = (lo + hi) / 2;
      apply(mid);
      root.updateMatrixWorld(true);
      if (error() > 0) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }
  function lounging(kind, t) {
    const down = kind === "lie" ? ease(t) : 1;
    const stretch = kind === "stretch" ? sin(t * pi) ** 2 : 0;
    const breath = kind === "breathe" ? inhale(t) : 0;
    const shift = kind === "settle" ? pulse(t, 0, 0.43, 0.58, 1) : 0;
    const toes =
      kind === "settle"
        ? pulse(t, 0.1, 0.25, 0.31, 0.45) -
          0.68 * pulse(t, 0.45, 0.58, 0.7, 0.92)
        : 0;
    const lag = kind === "breathe" ? inhale(Math.max(0, (t - 0.09) / 0.91)) : 0;
    const wiggle = kind === "stretch" ? pulse(t, 0.2, 0.5, 0.68, 1) : 0;
    const turn =
      kind === "roll" ? ease(t) - 0.036 * sin(TAU * t) * sin(pi * t) : 0;
    const tuck = sin(pi * turn) ** 2;
    const roll = TAU * turn;
    const brace = kind === "lie" ? sin(pi * t) ** 2 : 0;
    const lean = 1.22 * down - 0.08 * brace;
    const hip = torso.position.clone();
    const pivot = hip.clone().applyAxisAngle(V(0, 1, 0), pi / 6);
    pivot.x += 1.33 * down + 0.22 * sin(roll);
    pivot.z += 0.78 * down;
    root.scale.setScalar(1 - 0.085 * down);
    const pitch = (angle) => {
      root.rotation.set(-angle, pi / 6 + 0.66 * down, 0, "YXZ");
      root.rotateY(roll);
      root.position
        .copy(pivot)
        .sub(hip.clone().multiply(root.scale).applyQuaternion(root.quaternion));
    };
    torso.rotation.x += 0.08 * down + 0.02 * breath + 0.15 * tuck;
    head.rotation.x +=
      0.47 * down + 0.18 * brace - 0.09 * stretch + 0.1 * tuck + 0.038 * lag;
    head.rotation.y -= 0.54 * down + 0.08 * lag - 0.24 * tuck - 0.14 * shift;
    head.rotation.z += 0.06 * down - 0.07 * shift + 0.12 * sin(roll);
    ant.rotation.x += 0.21 * down + 0.15 * stretch - 1.04 * tuck;
    ant.rotation.z += 0.22 * sin(roll * 2) + 0.14 * lag - 0.22 * shift;
    const shut =
      kind === "blink" ? pulse(t, 0, 0.32, 0.56, 1) : Math.max(stretch, tuck);
    gaze(
      down,
      0.055 * down - 0.1 * lag,
      -0.135 + 0.065 * lag,
      Math.max(shut, 0.27 * down + 0.27 * lag, 0.96 * shift),
    );
    for (const { side, leg, arm, ankle, thigh, shin } of limbs) {
      leg.rotation.z = side * 0.085 * down;
      const knee =
        (side === 1 ? 0.97 : 0.48) * (1 - 0.7 * wiggle) +
        0.68 * tuck +
        (side === 1 ? 0.31 * shift : 0);
      thigh.rotation.x =
        thigh.rotation.x * (1 - down) - down * (knee / 2 + 0.15);
      shin.rotation.x = shin.rotation.x * (1 - down) + down * knee;
      ankle.position.set(
        0,
        -halfLink *
          (cos(thigh.rotation.x) + cos(thigh.rotation.x + shin.rotation.x)),
        -halfLink *
          (sin(thigh.rotation.x) + sin(thigh.rotation.x + shin.rotation.x)),
      );
      ankle.rotation.x +=
        down * (0.14 + side * 0.08) +
        (side === 1 ? 0.36 * toes : 0) -
        0.15 * wiggle;
      arm.rotation.x +=
        0.41 * down -
        0.95 * tuck +
        (side === 1 ? 0.36 : 0.23) * brace -
        0.09 * breath -
        0.43 * stretch;
      arm.rotation.z += side * (0.04 * down + 1.19 * stretch - 0.96 * tuck);
    }
    const settled = ease((down - 0.52) / 0.48) * (1 - ease(tuck * 5));
    const back = () => lowest(torso, null, true);
    let angle = lean;
    if (settled > 0) {
      const rest = solve(0.94, 1.52, pitch, () => lowest(head) - back());
      angle += (rest - angle) * settled;
    }
    pitch(angle);
    root.updateMatrixWorld(true);
    // Flex each hip independently until its heel meets the back support plane.
    const target = back();
    for (const { leg, ankle } of limbs) {
      const heel = settled
        ? solve(
            -0.86,
            0.68,
            (x) => (leg.rotation.x = x),
            () => lowest(ankle) - target,
          )
        : 0;
      leg.rotation.x = heel * settled;
    }
    // During a roll, transfer support from the back to the lower arm or
    // boot. Keep the helmet rolling on the same plane as the body.
    if (kind === "roll" && tuck > 0) {
      const rolling = solve(
        0.84,
        1.94,
        pitch,
        () =>
          lowest(head) -
          Math.min(
            back(),
            ...limbs.flatMap((l) => [lowest(l.leg), lowest(l.arm)]),
          ),
      );
      pitch(angle + (rolling - angle) * ease(tuck * 9));
    }
    root.updateMatrixWorld(true);
    root.position.y -= lowest(root) * ease(down * 3);
    root.updateMatrixWorld(true);
    floorShadow.scale.set(3.35 + 1.72 * down, 0.435 + 0.38 * down, 1);
    floorShadow.position.x = -0.08 * down + 0.13 * sin(roll);
    const supports = [head, torso, ...limbs.map((l) => l.ankle)];
    pads.forEach((pad, i) => {
      const point = V(0, 0, 0);
      const gap = lowest(supports[i], point, i === 1);
      pad.visible = down > 0;
      pad.position.set(point.x, 0.009, point.z);
      pad.scale.set([2.35, 1.95, 1.15, 1.15][i], 0.33, 1);
      pad.material.opacity = 0.88 * down * Math.max(0, 1 - gap / 0.27);
    });
    if (down === 1 && kind !== "roll") {
      const gaps = supports.map((p, i) => lowest(p, null, i === 1));
      const dome = lowest(head.children[0]);
      const clearance = lowest(ant);
      if (Math.max(dome, ...gaps) > 0.01 || clearance < 0.05)
        throw Error(
          "仰卧支撑偏差 " + [kind, t, ...gaps, dome, clearance].join(" "),
        );
    }
    if (kind === "roll" && (lowest(ant) < 0.01 || lowest(head) > 0.08))
      throw Error("翻滚支撑偏差 " + t);
  }
  // All four gestures meet standing idle frame zero at both ends.
  function standing(kind, t) {
    const arc = (a, b, c, d) => pulse(t, a, b, c, d);
    let blink = 0;
    if (kind === "scratch") {
      const lift = arc(0, 0.33, 0.68, 1),
        tilt = arc(0.05, 0.35, 0.64, 0.97);
      const rub = lift * sin(2 * TAU * ease((t - 0.29) / 0.45));
      head.rotation.z += 0.23 * tilt + 0.04 * rub;
      head.rotation.y -= 0.32 * tilt;
      head.rotation.x += 0.13 * lift;
      const arm = limbs[0].arm;
      arm.rotation.z -= 2.07 * lift + 0.21 * rub;
      arm.rotation.x += 0.26 * lift;
      arm.scale.y += 0.23 * lift;
      ant.rotation.z -= 0.24 * arc(0.13, 0.42, 0.66, 1) + 0.09 * rub;
      blink = arc(0.36, 0.44, 0.47, 0.58);
    } else if (kind === "survey") {
      const turn =
        -0.99 * arc(0, 0.24, 0.37, 0.63) + 0.43 * arc(0.4, 0.65, 0.76, 1);
      head.rotation.y += turn;
      head.rotation.z -= 0.12 * turn;
      head.rotation.x -= 0.11 * arc(0.05, 0.26, 0.32, 0.6);
      torso.rotation.y += 0.16 * turn;
      ant.rotation.z +=
        0.27 * arc(0.08, 0.29, 0.39, 0.59) - 0.24 * arc(0.49, 0.71, 0.79, 1);
      blink = arc(0.4, 0.46, 0.49, 0.55);
    } else if (kind === "reach") {
      const rise = arc(0.09, 0.45, 0.54, 0.96);
      torso.position.y += 0.095 * rise;
      head.rotation.x -= 0.28 * rise;
      torso.rotation.x -= 0.085 * rise;
      ant.rotation.x += 0.33 * arc(0.17, 0.5, 0.61, 1);
      for (const { arm, side } of limbs) {
        const shift = side === 1 ? 0.08 : 0;
        arm.rotation.z +=
          side * 1.59 * arc(shift, 0.34 + shift, 0.55 + shift, 0.92 + shift);
        arm.rotation.x -= 0.31 * rise;
      }
      blink = arc(0.21, 0.38, 0.56, 0.85);
    } else {
      const look = arc(0, 0.34, 0.67, 1);
      const lean = arc(0.09, 0.4, 0.64, 0.95);
      const toe = arc(0.33, 0.47, 0.55, 0.7);
      torso.rotation.x += 0.18 * lean;
      torso.position.x -= 0.17 * lean;
      head.rotation.x += 0.39 * look;
      head.rotation.y += 0.26 * look;
      head.rotation.z -= 0.13 * lean;
      limbs[1].leg.rotation.x -= 0.59 * toe;
      limbs[1].ankle.rotation.x += 0.29 * toe;
      limbs[0].arm.rotation.z -= 0.31 * lean;
      ant.rotation.x -= 0.32 * arc(0.13, 0.44, 0.7, 1);
      blink = arc(0.66, 0.74, 0.77, 0.87);
    }
    for (const { eye, side } of eyes) {
      eye.visible =
        cos(
          root.rotation.y + torso.rotation.y + head.rotation.y + side * 0.45,
        ) > 0.025;
      eye.scale.y = 1 - 0.84 * blink;
      eye.position.y = -0.145 * blink;
    }
  }
  // A hinged notebook rests across the knees. The wrists aim at the deck,
  // while the lid turns independently and the feet stay planted.
  const laptop = group(torso);
  const lid = group(laptop, 0, 0.045, 0.38);
  const metal = mat(0x27446e, 0.42, 0.4);
  const ice = solid(0x77faff);
  box(laptop, metal, 0, 0, 0, 1.88, 0.095, 0.84);
  for (let row = 0; row < 3; row++)
    for (let i = -5; i <= 5; i++)
      box(laptop, trim, i * 0.15, 0.063, 0.14 - row * 0.16, 0.13, 0.04, 0.12);
  box(lid, metal, 0, 0.49, 0, 1.88, 0.98, 0.075);
  box(lid, ice, 0, 0.49, -0.042, 1.78, 0.88, 0.012);
  for (const side of [-1, 1])
    for (const sign of [-1, 1])
      box(lid, ice, side * 0.24, 0.49 + sign * 0.074, 0.045,
        0.22, 0.055, 0.018).rotation.z = -side * sign * 0.8;
  box(lid, foil, 0, 0.49, 0.045, 0.062, 0.39, 0.022).rotation.z = -0.32;
  function life(kind, t) {
    const wave = sin(pi * t) ** 2;
    const lean = pulse(t, 0, 0.25, 0.72, 1);
    const blink = pulse(t, 0.71, 0.77, 0.8, 0.88);
    if (kind === "dream" || kind === "think") {
      const ponder = kind === "think";
      head.rotation.x -= (ponder ? -0.14 : 0.35) * lean;
      head.rotation.y -= (ponder ? 0.52 : 0.87) * pulse(t, 0.04, 0.4, 0.72, 1);
      head.rotation.z += 0.24 * wave;
      ant.rotation.z -= 0.35 * sin(TAU * t) * wave;
      if (ponder) {
        const arm = limbs[0].arm;
        arm.rotation.x -= 1.85 * lean;
        arm.rotation.z -= 0.51 * lean;
      } else {
        limbs[1].ankle.rotation.x += 0.4 * sin(TAU * 2 * t) * wave;
      }
      gaze(lean, -0.18 * lean, 0.02, blink);
    } else if (kind === "exercise") {
      // Alternate shoulder circles and seated leg extensions.
      for (const { side, arm, leg, ankle } of limbs) {
        const lift = side < 0 ? pulse(t, 0, 0.21, 0.26, 0.52) : pulse(t, 0.48, 0.7, 0.77, 1);
        arm.rotation.z += side * 1.93 * lift;
        arm.rotation.x -= 0.35 * lift;
        leg.rotation.x -= 0.42 * lift;
        ankle.rotation.x += 0.24 * lift;
        head.rotation.z -= side * 0.19 * lift;
        torso.rotation.z -= side * 0.08 * lift;
      }
      ant.rotation.z += 0.2 * sin(TAU * t) * wave;
    } else if (kind === "doze") {
      // Target the actual first sleeping pose, including the residual
      // torso turn and wrist placement of the alert seated frame.
      const nodes=[torso,head,ant,...limbs.map(l=>l.arm),...eyes.map(e=>e.eye)];
      const awake=nodes.map(n=>[n.position.clone(),n.quaternion.clone(),n.scale.clone()]);
      renderer.render=()=>{};
      renderPet(4,0,72,scratch);
      renderer.render=draw;
      const blend=ease(t);
      nodes.forEach((node,i)=>{
        const [pos,q,scale]=awake[i];
        node.position.lerp(pos,1-blend);
        node.quaternion.slerp(q,1-blend);
        node.scale.lerp(scale,1-blend);
      });
      const nod=.35*pulse(t,0,.26,.31,.51);
      head.rotation.x+=.334*nod;
      ant.rotation.x+=.22*nod;
      ant.rotation.z-=.16*wave;
      for(const {eye} of eyes) eye.scale.y*=1-.84*nod;
      beacon.emissiveIntensity=1-.16*blend;
      lightCore.material.opacity=.6*beacon.emissiveIntensity;
      lightHalo.material.opacity=.4*beacon.emissiveIntensity;
    } else {
      const opening = kind === "boot";
      const game = kind === "game";
      const u = opening ? ease(t) : 1;
      const sway = game ? sin(TAU * t) * lean : 0;
      laptop.visible = u > 0;
      laptop.scale.setScalar(opening ? ease(t * 3) : 1);
      laptop.position.set(-0.38 * (1-u), -0.07 + 0.095 * sin(pi*u), 0.94);
      lid.rotation.x = -1.48 + 1.72 * (opening ? ease((t-0.24)/0.76) : 1);
      head.rotation.x += 0.25*u + (game ? -0.18 : 0.065) * wave;
      head.rotation.y -= 0.23*u + 0.39*sway;
      head.rotation.z -= 0.25*sway;
      ant.rotation.z += 0.19 * sway;
      for (const {arm, side} of limbs) {
        const tap = opening ? 0 : (1 + side * sin(TAU*t*(game ? 5 : 3))) * lean;
        const fist = game && side < 0 ? pulse(t, 0.53, 0.72, 0.79, 1) : 0;
        const target = V(side*0.55, 0.08 + 0.135*tap, 0.78);
        arm.quaternion.slerp(new T.Quaternion().setFromUnitVectors(
          V(0,-1,0), target.sub(arm.position).normalize()), opening ? ease(t*3) : 1);
        arm.rotation.z += side * 1.85 * fist;
        arm.rotation.x -= 0.4 * fist;
      }
      gaze(u, -0.06*u + (game ? -0.18*sway : 0.12*sin(TAU*t)*lean),
        -0.21*u, opening ? 0 : blink);
    }
  }
  // Reach in camera space. Keep the soles (or the seated pelvis) fixed.
  function paw(kind,t) {
    const side = kind.endsWith("Left") ? -1 : 1;
    const sit = kind.startsWith("sit");
    const reach = ease(t/0.4);
    const pull = ease((t-0.46)/0.5);
    const turn = ease(t/0.27);
    const lean = reach-0.83*pull;
    const shoulder = limbs.find(l => l.side === side).arm;
    torso.position.x += side*(sit ? 0.10 : 0.21)*lean;
    torso.rotation.z -= side*0.115*lean;
    head.rotation.y += (side*0.67 - 0.44)*turn-side*0.31*pull;
    head.rotation.x += 0.23*turn+0.09*pull;
    head.rotation.z += side*0.17*pull;
    ant.rotation.z -= side*0.28*sin(pi*t);
    const direction = V(side*(1-0.98*pull),0.29-0.54*pull,0.15+0.9*pull);
    direction.applyAxisAngle(V(0,1,0),-root.rotation.y);
    shoulder.quaternion.slerp(new T.Quaternion().setFromUnitVectors(
      V(0,-1,0),direction.normalize()),reach);
    shoulder.scale.y += 0.21*lean;
    limbs.find(l=>l.side!==side).arm.rotation.z -= side*0.26*lean;
    for(const {eye,side:s} of eyes){
      eye.visible=cos(root.rotation.y+head.rotation.y+s*0.45)>0.025;
      eye.scale.y=1-0.85*pulse(t,0.57,0.62,0.65,0.72);
    }
    camera.updateMatrixWorld();
    const tip=shoulder.localToWorld(V(-side*0.082,-0.77,0.103)).project(camera);
    globalThis.pawTip=[Math.round(120*(1+tip.x)),Math.round(120*(1-tip.y))];
  }
  const parcel = group(torso);
  const kraft = mat(0xcb7833), tape = mat(0xffce74), label = mat(0xfff3da);
  box(parcel,kraft,0,0,0,1.38,1.04,.79);
  box(parcel,tape,0,.4,0,1.41,.22,.81);
  box(parcel,tape,0,.01,0,.23,1.05,.83);
  box(parcel,label,-.36,-.11,.41,.44,.29,.02);
  for (let i=0;i<3;i++) box(parcel,trim,-.36,-.03-i*.075,.425,.29-i*.032,.03,.01);
  const palms = [-1,1].map(side => {
    const glove = group(torso);
    ball(glove,porcelain,0,0,0,.34,.32,.19);
    for (const x of [-.16,0,.16]) ball(glove,porcelain,x,.19,0,.11,.18,.13);
    ball(glove,trim,-side*.24,-.04,.06,.13,.16,.115);
    return glove;
  });
  function helper(kind,t) {
    const cover = kind === "cover", u = ease(t);
    root.rotation.y *= 1-.84*u;
    head.rotation.x += (cover ? .47 : .17)*u;
    head.rotation.y *= 1-u;
    head.rotation.z *= 1-u;
    ant.rotation.z += .08*sin(t*pi);
    const raise = .14+.41*u;
    parcel.visible = !cover;
    parcel.position.set(0,raise,1.12);
    parcel.scale.setScalar(ease(t*2));
    for (const [i,{arm,side}] of limbs.entries()) {
      const point = cover
        ? V(side*.49,-.13,1.39).applyQuaternion(head.quaternion).add(head.position)
        : V(side*.73,raise-.16,1.01);
      const dir=point.clone().sub(arm.position);
      arm.scale.y += (dir.length()/.79 - arm.scale.y)*u;
      arm.quaternion.slerp(new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir.normalize()),u);
      const palm=palms[i];
      palm.visible=cover;
      palm.position.copy(V(0,-.79,0).multiply(arm.scale).applyQuaternion(arm.quaternion).add(arm.position));
      palm.scale.setScalar(ease(t*2));
    }
    for(const {eye} of eyes) eye.visible = !cover || t < .82;
  }
  // Seated, with both heels fixed. Aim each forearm at its prop in torso space.
  const driver=group(torso), pack=group(torso), plug=group(torso);
  const amber=mat(0xff8725,.22,.38), mint=solid(0x54ffb1);
  box(driver,trim,0,-.32,0,.08,.72,.08);
  box(driver,amber,0,.14,0,.23,.56,.23);
  for(const y of [.03,.24]) box(driver,metal,0,y,0,.26,.06,.26);
  box(pack,metal,0,0,0,.83,.56,.34);
  box(pack,foil,0,.29,0,.22,.07,.2);
  const cells=[-1,0,1].map(i=>box(pack,mint,i*.22,0,.18,.16,.31,.03));
  box(plug,amber,0,0,0,.32,.28,.34);
  const cable=Array.from({length:22},()=>ball(torso,trim,0,0,0,.048));
  // Offline guard. Test visible leg vertices in each prop or hand's local
  // coordinates, so a screen-space overlap alone never fails the build.
  const hands = limbs.map(({arm}) => arm.getObjectByName("Hand"));
  const restingHands = hands.map(hand => hand.position.clone());
  let support;
  globalThis.checkServiceFrame = (kind, frame) => {
    root.updateMatrixWorld(true);
    const obstacles = [];
    for (const {leg} of limbs)
      leg.traverseVisible(o => { if (o.isMesh) obstacles.push(o); });
    if (["wipe","slip","tune","jolt"].includes(kind)) {
      // Match both ankle transforms, including sole orientation, throughout a clip.
      if (frame === 1) support = limbs.map(({ankle}) => ankle.matrixWorld.clone());
      limbs.forEach(({ankle},i) => {
        if (!ankle.matrixWorld.equals(support[i])) throw Error(kind+" 第 "+frame+" 帧脚底滑动");
      });
      const shell = head.children[0];
      obstacles.push(shell);
      const inverse = shell.matrixWorld.clone().invert();
      const vertex = V();
      for (const {arm} of limbs) arm.traverseVisible(mesh => {
        if (!mesh.isMesh) return;
        const transform = inverse.clone().multiply(mesh.matrixWorld);
        const vertices = mesh.geometry.attributes.position;
        for (let i = 0; i < vertices.count; i++) {
          vertex.fromBufferAttribute(vertices,i).applyMatrix4(transform);
          if (vertex.lengthSq() < 1) throw Error(kind+" 第 "+frame+" 帧手臂穿过头壳");
        }
      });
    }
    if (kind === "slip" && lowest(driver) < .05)
      throw Error("螺丝刀离地间距不足 "+frame);
    const point = V();
    for (const object of [driver, pack, plug, pad, grip, ...cable, ...hands]) {
      object.traverseVisible(o => {
        if (!o.isMesh || !o.matrixWorld.determinant()) return;
        const inverse = o.matrixWorld.clone().invert();
        const shape = o.geometry;
        if (!shape.boundingBox) shape.computeBoundingBox();
        for (const leg of obstacles) {
          const relative = inverse.clone().multiply(leg.matrixWorld);
          const geometry = leg.geometry;
          if (!geometry.boundingBox) geometry.computeBoundingBox();
          const bounds = geometry.boundingBox.clone().applyMatrix4(relative);
          if (!shape.boundingBox.intersectsBox(bounds)) continue;
          const vertices = geometry.attributes.position;
          for (let i = 0; i < vertices.count; i++) {
            point.fromBufferAttribute(vertices, i).applyMatrix4(relative);
            if (shape === sphere ? point.lengthSq() < 1 : shape.boundingBox.containsPoint(point))
              throw Error(kind+" 第 "+frame+" 帧碰撞 "+(object.name||object.id)+" / "+(leg.parent.name||leg.id));
          }
        }
      });
    }
  };
  function service(kind,t) {
    const power=kind==="connect" || kind==="charge";
    const opening=kind==="connect" || kind==="tools";
    const u=opening?ease(t):1;
    const lift=opening?ease((t-.48)/.44):1;
    const reach=opening?ease((t-.36)/.64):1;
    const turn=opening?0:sin(TAU*t*3)*sin(pi*t)**2;
    const breathe=opening?0:sin(TAU*t);
    root.rotation.y*=1-.83*u;
    head.rotation.x+=.20*u+.045*breathe;
    head.rotation.y-=.25*u;
    head.rotation.z+=.12*u+.08*turn;
    ant.rotation.z+=.09*breathe;
    gaze(u,(power ? -.12 : -.04)*u,(-.14+.025*turn)*u,opening?0:pulse(t,.6,.69,.71,.8));
    let left,right;
    if(power) {
      pack.visible=plug.visible=true;
      pack.scale.setScalar(lift);
      plug.scale.setScalar(lift);
      pack.position.set(-.86,.745+.018*breathe,1.05);
      plug.position.set(.85*(1-reach),.72+.06*sin(pi*reach),1.18-.42*reach);
      cells.forEach((cell,i)=>cell.visible=i===0 || (!opening && t>i*.22));
      const wire=new T.QuadraticBezierCurve3(pack.position.clone().add(V(.38,0,0)),
        V(-.22,.49,1.65),plug.position.clone().add(V(0,0,.16)));
      cable.forEach((bead,i)=>{
        bead.visible=true;
        bead.scale.setScalar(.048*lift);
        bead.position.copy(wire.getPoint(i/(cable.length-1)));
      });
      left=pack.position.clone().add(V(-.37,0,-.12));
      right=plug.position.clone().add(V(.27,0,0));
    } else {
      left=V(-.34,.69+.018*breathe,1.38);
      driver.visible=true;
      driver.scale.setScalar(.93*lift);
      driver.rotation.set(0,turn*1.4,-1.25+.13*turn,"ZXY");
      driver.position.copy(left).add(V(0,.82,0).applyQuaternion(driver.quaternion));
      driver.position.x+=.39*(1-u);
      right=driver.position.clone().add(V(-.03,-.065,-.045));
    }
    for(const {arm,side} of limbs) {
      // Raise the wrists outside the knees before bringing them together.
      const target=(side<0?left:right).clone();
      const dir=V(side*1.32,.68,.65).lerp(target,reach).sub(arm.position);
      const raise=opening?ease(t/.46):1;
      arm.scale.y+=(dir.length()/.79-arm.scale.y)*raise;
      arm.quaternion.slerp(new T.Quaternion().setFromUnitVectors(V(0,-1,0),dir.normalize()),raise);
    }
  }
  // Standing clips start at idle 0. Seated clips start at the neutral loop seam.
  const pad = group(torso), grip = group(torso);
  const cloth = mat(0x28dfd1, .03, .83);
  ball(pad, cloth, 0, 0, 0, .34, .22, .082);
  ball(pad, metal, 0, 0, .066, .24, .13, .055);
  box(pad, foil, 0, 0, .12, .25, .038, .024);
  box(grip, metal, 0, 0, 0, .069, 1, .069);
  function aim(arm, target, mix) {
    const dir = target.clone().sub(arm.position);
    arm.scale.y += (dir.length() / .79 - arm.scale.y) * mix;
    arm.quaternion.slerp(new T.Quaternion().setFromUnitVectors(V(0,-1,0), dir.normalize()), mix);
  }
  function micro(kind,t) {
    const beat = (a,b) => ease((t-a)/(b-a));
    const arc = (...times) => pulse(t,...times);
    const settle = (at, frequency) => {
      const dt = Math.max(0,t-at);
      return sin(frequency*dt)*Math.exp(-8*dt)*(1-beat(.87,1));
    };
    if (kind === "slip") {
      service("repair",0);
      // Carry the tool outside the boot first. The hand lags the fall, catches
      // the handle, absorbs its momentum and lifts it back along the same arc.
      const out = arc(.02,.30,.73,.99);
      const fall = Math.min(1,Math.max(0,(t-.30)/.18)) ** 2;
      const catchUp = beat(.416,.504);
      const recover = 1-beat(.55,.76);
      const dip = fall * recover + .09*arc(.48,.51,.52,.57);
      const track = arc(.19,.45,.59,.89);
      head.rotation.y += .50*track;
      head.rotation.x += .17*track;
      ant.rotation.z += .32*settle(.46,34);
      gaze(1,-.06+.23*track,-.14-.09*track,arc(.49,.52,.54,.59));
      driver.position.lerp(V(1.53,1.06,1.27),out);
      driver.rotation.z += .96*out + .46*fall*recover;
      driver.position.y -= .84*dip;
      const hand = driver.position.clone().add(V(-.03,-.065,-.045));
      hand.y += .84*(fall-catchUp)*recover;
      hand.x -= .40*arc(.29,.38,.41,.50);
      aim(limbs[1].arm,hand,1);
      return;
    }
    if (kind === "jolt") {
      const nod = .27*arc(.01,.19,.22,.31) + arc(.21,.48,.56,.66);
      const jump = arc(.56,.65,.67,.84);
      const blink = arc(.25,.43,.56,.625) + arc(.77,.8,.82,.86);
      head.rotation.x += .32*nod-.18*jump;
      head.rotation.z += .12*nod+.09*settle(.65,32);
      head.rotation.y -= .23*arc(.65,.75,.8,.98);
      ant.rotation.x += .28*nod-.24*jump+.38*settle(.64,38);
      for (const {eye} of eyes) {
        eye.scale.y *= 1-.92*blink+.24*jump;
        eye.position.y -= .14*blink;
        eye.position.z += .025*blink;
      }
      return;
    }
    // Open the resting fingers away from the hips. Only the active wrist
    // curls back around the cleaning handle after leaving the body's side.
    for (const [index,{side}] of limbs.entries())
      hands[index].position.x += side*.085*(kind === "wipe" && side > 0 ? 1-arc(0,.18,.82,1) : 1);
    if (kind === "tune") {
      // A servo flicks the antenna; the short arms cannot clear the ear cups.
      const tilt = arc(0,.23,.52,.89);
      const sweep = arc(.09,.29,.32,.5)-.78*arc(.35,.51,.56,.69);
      head.rotation.z += .21*tilt-.1*sweep;
      head.rotation.x -= .17*tilt;
      head.rotation.y -= .43*tilt;
      ant.rotation.z += .69*sweep+.38*settle(.64,44);
      ant.rotation.x += .24*tilt;
      gaze(tilt,-.18*sweep,.18*tilt,arc(.59,.63,.66,.7));
      return;
    }
    const raise = arc(0,.24,.77,1), contact = arc(.20,.33,.67,.80);
    const sweep = cos(TAU*beat(.29,.71));
    torso.rotation.y -= root.rotation.y*.85*raise;
    head.rotation.x += .08*contact;
    head.rotation.z += .052*contact*sweep;
    ant.rotation.z -= .09*contact*sweep;
    const x = .57*sweep, y = -.08+.08*sin(TAU*beat(.29,.71));
    const normal = V(x/1.34**2,y/1.035**2,project(x,y)/1.17**2).normalize();
    const face = visor(x,y,.105).addScaledVector(normal,.094);
    face.applyQuaternion(head.quaternion).add(head.position);
    const wrist = V(1.06,.39,1.18).lerp(V(.40+.33*sweep,.68,1.60),contact);
    aim(limbs[1].arm,wrist,raise);
    const hand = torso.worldToLocal(hands[1].getWorldPosition(V()));
    const show = arc(.13,.26,.74,.87);
    pad.visible = grip.visible = show > 0;
    pad.scale.setScalar(show);
    pad.position.copy(hand).add(V(.04,.32,.14)).lerp(face,contact);
    pad.quaternion.setFromUnitVectors(V(0,0,1),normal.applyQuaternion(head.quaternion));
    const end = pad.position.clone().addScaledVector(normal,.12*show);
    grip.position.lerpVectors(hand,end,.5);
    grip.scale.set(show,end.distanceTo(hand)*show,show);
    grip.quaternion.setFromUnitVectors(V(0,1,0),end.sub(hand).normalize());
    for (const {eye} of eyes) eye.scale.y *= 1-.87*contact;
  }
  const playtime = createPlaytime({ ease, pulse });
  globalThis.renderLeisure = (activity, kind, t) => {
    // Only gaze() may enable the open-eye lights for this frame.
    for (const lamp of lamps) lamp.visible = false;
    hands.forEach((hand,i) => hand.position.copy(restingHands[i]));
    pad.visible=grip.visible=false;
    driver.visible=pack.visible=plug.visible=false;
    for(const bead of cable) bead.visible=false;
    parcel.visible=false;
    for(const palm of palms) palm.visible=false;
    base((activity === "micro" && ["wipe","tune"].includes(kind)) || activity === "helper" || activity === "stand" || activity === "sport" || (activity === "paw" && kind.startsWith("stand")));
    playtime(activity, kind, t);
    laptop.visible = false;
    if (activity === "micro" || activity === "incident") micro(kind,t);
    else if (activity === "service") service(kind,t);
    else if (activity === "helper") helper(kind,t);
    else if (activity === "paw") paw(kind,t);
    else if (activity === "daydream") daydreamPose(kind, t, pulse, gaze);
    else if (activity === "life") life(kind, t);
    else if (activity === "stand") standing(kind, t);
    else if (activity === "read") reading(kind, t);
    else if (activity === "rest") lounging(kind, t);
    fitBoltLegs();
    if (eyes.some(({ eye }, i) => eye.visible && lamps[i].visible)) {
      throw new Error(`眼睛图层重叠 ${activity}/${kind} t=${t}`);
    }
    draw(scene, camera);
    return renderer.domElement;
  };
})();
