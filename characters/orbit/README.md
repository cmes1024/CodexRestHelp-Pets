# 星环 ｜ 独立制作目录 · 2.1.0

请先读 [故事、性格与动作编排](role.md)。再读 [六项自主活动与十四种共同场景](repertoire.md) 和 [制作约定和验收要求](production.md)。角色稿属于设计提案，先确认试画场次，别把所有分镜当成已完成的动作。

## 形象参照

下图来自同一版实际播放图集，依次为待机首帧、睡眠中间帧和移动中间帧。以它们确定比例、朝向和支点，另见 [完整姿势图](pet-assets/orbit.png)。

![待机](references/idle.png) ![睡眠](references/sleep.png) ![移动](references/move.png)

## 查找文件

- [现行动作及分段](pet.json) 保留发行清单中的逻辑路径。用 [素材对照表](asset-map.json) 将 asset 键定位到本目录的 pet-assets 文件。base 帧率和布局见 [帧表](layouts.json)。例如待机取自 pet-assets/pet-motion-orbit-0.webp。
- pet-assets 包含本角色的制作输入和旧图，优先采用对照表指向的版本。identity.json 提供基础互动台词。运行时调度及发布工作留在主项目。
- 三维模型与基础动作位于 tools/orbit/，灯光和镜头见 tools/studio.js。

## 可选重绘

查看文稿及参考图无需安装依赖。重绘请在工作副本根目录使用 Node.js 22.12+、Chrome 和 libwebp 命令行工具，先执行 npm install。npm run render 会覆盖本目录的基础图集和肖像。新动作另存，切勿覆盖原版参考。

星环现有的低空休息与跟球动作由 npm run quiet 单独重绘。

交回改过的源文件、透明母版、WebP 图集、帧表和原速预览，注明修改内容和未验证项。无需发布、改插件或发送 node_modules。避免带入个人数据。
