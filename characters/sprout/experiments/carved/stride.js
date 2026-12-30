// 96 帧内先分两次换脚转向，再走六个步距，最后一步并脚。
// 左右行走需扣除相机的偏航角，两次转身都从同一正面姿态出发。
function walkPose(frame, direction = 1) {
  const yaw = direction * 1.14 - .27;
  const length = .56;
  const clock = Math.max(0, Math.min(7, (frame - 16) / 9));
  const turn = smooth((frame - 1) / 14) - smooth((frame - 80) / 14);
  const angle = yaw * turn;
  const stepIndex = Math.min(6, Math.floor(clock));
  const phase = clock - stepIndex;
  // 起步从静止加速，收步时对称减速，支撑期的脚在地面坐标中保持不动。
  const path = clock < 1 ? .5 * clock ** 2 :
    clock > 6 ? 6 - .5 * (7 - clock) ** 2 : clock - .5;
  const distance = path * length;
  const feet = [-1, 1].map((side, i) => {
    const pivot = i ? 1 : 8;
    const toeIn = smooth((frame - pivot) / 7);
    const toeOut = smooth((frame - (88 - pivot + 1)) / 7);
    const orientation = yaw * (toeIn - toeOut);
    const pivotLift = sin(PI * (toeIn - toeOut));
    const active = stepIndex % 2 === i;
    const swing = active ? smooth((phase - .06) / .88) : 0;
    const land = Math.min(6, stepIndex + (active ? 1 : 0));
    const start = active ? Math.max(0, stepIndex - 1) : land;
    const along = mix(start, land, swing) * length - distance;
    const width = side * (.393 + .06 * pivotLift);
    const height = sin(PI * swing);
    return {
      x: width * cos(orientation - angle) + along * sin(yaw - angle),
      z: -width * sin(orientation - angle) + along * cos(yaw - angle),
      y: .126 * height + .078 * pivotLift,
      yaw: orientation - angle + side * .16,
      pitch: .08 * sin(tau * swing),
      load: height + .65 * pivotLift
    };
  });
  const weight = feet[0].load - feet[1].load;
  const stride = (feet[0].z - feet[1].z) / length;
  const moving = smooth(clock) * smooth(7 - clock);
  const follow = sin(PI * (clock - .19)) * moving;
  return {
    feet, angle, weight, stride, moving, follow,
    // 与正交镜头的水平投影一致，返回值以整张图集单帧的宽度为单位。
    travel: {offset:distance * sin(yaw + .27) / 5.92, span:6 * length * sin(yaw + .27) / 5.92}
  };
}
