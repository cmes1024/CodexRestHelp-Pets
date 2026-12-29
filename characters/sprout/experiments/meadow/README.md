# 芽芽的林间小事

供阅读、写作时在页角偶尔看一眼的无声试片。无需触发、照料或阅读气泡。只用芽芽 2.0.0 的三维模型，保留木靴、橡果帽、两片不等长的叶子和针织围巾。每项 256 帧，16 fps。单次试片在待机姿势进出，尚未加入正式调度。

- 花圃和小厨房从弯腰、抓握、后仰、落座入手，给短手留出可及的空间。
- 林间来客让芽芽先观察，再给动物留出位置，最后才把手收回来。
- 顺着风去玩用蘑菇、船、风筝和秋千提供支撑和动力。侧卧时用叶片盖住躯干，保留帽叶和鞋尖。

在素材仓库根目录执行 `npm run pets:prepare`，进入 characters/sprout，使用本目录的 Playwright 和 Three.js 依赖、Chrome、cwebp 和 img2webp。

```sh
node experiments/meadow/render.cjs
node experiments/meadow/review.cjs
```

渲染器可加场景名重绘单段，例如 `node experiments/meadow/render.cjs ferry swing`。它比对当前待机、睡眠、移动图集的摘要，检查每段首尾相同、靴底中心高度和画面边缘。打开 index.html 对照 40、64 和 120 像素，切换背景、方向和逐帧进度。预览及同屏动图依赖 dist/meadow 下的本地输出。道具和身体接触需要目视检查，自动检查没有覆盖所有网格碰撞。未进行真实网站陪伴测试。
