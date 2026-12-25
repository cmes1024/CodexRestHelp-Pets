# 幼龙 ｜ 独立制作目录 · 2.0.1

**给绘制 AI**　只使用本目录。先读 [角色稿](role.md)、[逐帧入口](frames/README.md)、[生活线](life.md) 和 [共同场景](repertoire.md)。指定场次按入口找同名表，未指定先校准移动，再按 [A 场](frames/loan.tsv) 试画，之后按角色稿优先顺序制作。按每行画透明母版，交付静态 WebP、帧表及原速预览。新图放 output/，不要覆盖原图。候选设计尚未全部实装。

## 形象参照

下图来自同一版实际播放图集，依次为待机首帧、睡眠中间帧和移动中间帧。移动帧仅作旧版问题样本。腿脚以待机、睡眠和原姿势为准，先读角色稿的步态校准要求，另见 [完整姿势图](pet-assets/draco.png)。

![待机](references/idle.png) ![睡眠](references/sleep.png) ![移动](references/move.png)

旧步态核对（从 0 计帧）。请勿沿用旧移动腿型。原工具直接重跑仍会复现问题。

![旧移动 0](references/move-0.png) ![旧移动 6](references/move-6.png) ![旧移动 12](references/move-12.png) ![旧移动 18](references/move-18.png) ![旧移动 24](references/move-24.png) ![旧移动 28](references/move-28.png) ![旧移动 31](references/move-31.png) ![旧移动 32](references/move-32.png) ![旧移动 39](references/move-39.png)

## 查找文件

- [现行动作及分段](pet.json) 保留发行清单中的逻辑路径。用 [素材对照表](asset-map.json) 将 asset 键定位到本目录的 pet-assets 文件。base 帧率和布局见 [帧表](layouts.json)。例如待机取自 pet-assets/pet-motion-draco-0.webp。
- pet-assets 包含本角色的制作输入和旧图，优先采用对照表指向的版本。identity.json 提供基础互动台词。运行时调度及发布工作留在主项目。
- 二维源画为 pet-assets/draco.png。基础动作和步态分别在 tools/companion-frames.js 和 tools/walk-frames.js。制作入口已限定为本角色。现存源画是合层姿势图，不包含分层工程。

## 可选重绘

查看文稿及参考图无需安装依赖。重绘请在工作副本根目录使用 Node.js 22.12+、Chrome 和 libwebp 命令行工具，先执行 npm install。npm run render 会覆盖本目录的基础图集和肖像。新动作另存，切勿覆盖原版参考。

交回改过的源文件、透明母版、WebP 图集、帧表和原速预览，注明修改内容和未验证项。无需发布、改插件或发送 node_modules。避免带入个人数据。
