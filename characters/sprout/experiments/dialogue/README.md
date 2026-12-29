# 芽芽 2.1.0

18 段活动各 16 秒。拔萝卜、尝果酱、叶床午睡来自 closeup 的 24 fps 版本，另外 15 段来自 meadow 的 16 fps 版本。每个活动以一张 112px Q90 WebP 图集发布，保留待机、行走和睡眠素材。需要插件 1.45.28。

素材仓库根目录运行 npm run pets:prepare 后进入 characters/sprout。重绘需要 Three.js、Playwright、Chrome、sharp 和 WebP 工具。

```sh
node experiments/meadow/render.cjs
node experiments/closeup/render.cjs
node experiments/closeup/hd.cjs
node experiments/dialogue/build.cjs
node experiments/dialogue/check.cjs
node experiments/dialogue/encode.cjs
```

lines.txt 每五行一个活动。首行是活动名，第二行是八句开场，后三行按秒标出动作节点，每组四句。score.cjs 从同一份台词生成预览与发行数据。打开 dist/dialogue/index.html 可逐句审阅。试片可同时预览开场和动作反应，正式调度在四组中只抽一个节点，遵守活泼模式和静默条件。动画首尾检查与气泡抽选测试不代替真实网页验收。
