# 芽芽 2.2.1

18 项活动分别有 8 句开场、3 组各 8 句动作反应，另有 16 句待机闲聊，共 592 句。需要插件 1.45.32。木雕版沿用 2.2.0 的图集和动作节点。每组前四句保留旧顺序，已说过的台词按原索引继承。每次活动仍只抽一个节点，沿用原有静默条件。

修改 lines.txt 后在 characters/sprout 运行下方的 dialogue/build.cjs 和 dialogue/check.cjs 检查逐句显示。该预览沿用早期模型，正式动作时序以 carved/repertoire.cjs 和素材包集成测试为准。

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

## 芽芽 2.1.1

完成上述编码后，在 characters/sprout 内运行以下步骤。拔萝卜、尝果酱和叶床午睡各增加 40 帧进场与 72 帧收尾，共 496 帧，动作台词随进场顺延。日常休眠的双向过渡需要插件 1.45.29。

```sh
node experiments/closeup/bookends.cjs
node experiments/closeup/transitions.cjs
node experiments/closeup/check-transitions.cjs
for id in jam siesta turnip; do
  cp "dist/transitions/$id.webp" "pet-assets/pet-motion-sprout-joined-$id.webp"
done
```

打开 dist/transitions/index.html 可半速查看日常睡醒与 18 项活动的衔接。
