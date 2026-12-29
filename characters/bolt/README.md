# 小蓝 ｜ 独立制作目录 · 2.24.2

请先读 [故事、性格与动作编排](role.md)。小蓝作为现行参照，未指定修改时保留原样。

## 形象参照

下图来自同一版实际播放图集，依次为待机首帧、睡眠中间帧和移动中间帧。以它们确定比例、朝向和支点，另见 [完整姿势图](pet-assets/bolt.png)。

![待机](references/idle.png) ![睡眠](references/sleep.png) ![移动](references/move.png)

## 查找文件

- [现行动作及分段](pet.json) 保留发行清单中的逻辑路径。用 [素材对照表](asset-map.json) 将 asset 键定位到本目录的 pet-assets 文件。base 帧率和布局见 [帧表](layouts.json)。例如待机取自 pet-assets/pet-motion-bolt-0.webp。
- pet-assets 包含本角色的制作输入和旧图，优先采用对照表指向的版本。identity.json 提供基础互动台词。运行时调度及发布工作留在主项目。
- 三维模型与基础动作位于 tools/bolt/，灯光和镜头见 tools/studio.js。

## 可选重绘

查看文稿及参考图无需安装依赖。重绘请在工作副本根目录使用 Node.js 22.12+、Chrome 和 libwebp 命令行工具，先执行 npm install。npm run render 会覆盖本目录的基础图集和肖像。新动作另存，切勿覆盖原版参考。

另外可依次运行 npm run leisure、npm run explore 和 npm run joints，分别生成活动分片、探索、关节与拾取素材。以 tools/bolt/atlas-parts.json 为分片依据。

交回改过的源文件、透明母版、WebP 图集、帧表和原速预览，注明修改内容和未验证项。无需发布、改插件或发送 node_modules。避免带入个人数据。

## 走神试片（未发布）

首次检出后在 Pets 仓库根目录执行 `npm run pets:characters -- bolt`，补齐制作工具和 `pet.json`。按上面的环境要求在本目录安装依赖，执行 `npm run daydream`，再打开 [原速预览](experiments/daydream/preview.html)。

追视、伸手接和看靴子各 64 帧，每秒 24 帧。预览按顺序连播，可单独循环。三段均从坐姿第 30 帧进入并回到同一支撑姿势。`dist/daydream.json` 是试验用的活动配置片段，引用本次图集及现有坐姿和惊醒素材。生成文件只存放在本地 dist，不改发布清单。
