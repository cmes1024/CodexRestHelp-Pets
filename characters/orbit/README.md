# 星环 ｜ 独立制作目录 · 2.4.1

**给绘制 AI**　只使用本目录。先读 [角色稿](role.md)、[逐帧入口](frames/README.md)、[生活线](life.md) 和 [共同场景](repertoire.md)。指定场次按入口找同名表，未指定先校准移动，再按 [A 场](frames/crossing.tsv) 试画，之后按角色稿优先顺序制作。按每行画透明母版，交付静态 WebP、帧表及原速预览。新图放 output/，不要覆盖原图。候选设计尚未全部实装。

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

## 渡口夜航试片

在素材库根目录运行 `npm run pets:characters` 生成帧表，在本目录安装开发依赖后执行 `npm run harbor`。需要 Chrome 和 cwebp。打开 `dist/harbor/index.html`，默认从 D 场开始连续播放。可选单场、只看转折、逐帧、镜像和 80、120、240 像素。连续播放关闭后循环当前场。试片按帧表速度播放，压缩活动之间的等待。

| 场次 | 原画帧数 | 播放规则 |
| --- | ---: | --- |
| A 至 C | 各 160 | 静候之间插入试探和插曲，最后倒播入场。B 是备选，不替换现有 rest |
| D | 56 | 试航和回望之间、回望后各接一次 2.1.0 的 40 帧 move，预览页模拟水平位移和回航。保留原目录的 pet-assets |
| E 至 Q | 各 192 | 试探后再静候一轮，112 至 191 顺播至待机。只看转折时直接从 112 开始 |

`experiments/harbor/watch.js` 控制 D 至 Q 的关节、推进和轨道，`projection.js` 绘制跟随这些部件的投影和道具。渲染器核对无损母版的接点、归位及边缘，并校验原移动图集的哈希。只改某场时可执行 `npm run harbor -- tide` 等命令，缺失的图集会自动补画。共享模型和帧表有改动时全量重绘。

母版、透明图集与帧表仅供本地审片。预览不接入网页调度、对白和成长存档，不改发布清单。

## 零重力试飞 · 第二版动作实验

日常阅读时，原来的星点和纸船缩小后容易看不清。浏览器已经提供页面交互，这些试片只展示星环可以自己玩的太空活动，不需要点击触发，也不在网页弹出提示。先审动作，之后再决定哪些适合在空闲时偶尔播放。

沿用 2.1.0 的头壳、短臂、胸灯与喷口。试验中腰环在四颗卫星之间解锁，卫星留在各自的弧段上。四段绕各自的轴转到背部组成翼面，也可保持圆形独立悬浮。机身绕躯干中心翻转，收臂后穿环。远近变化和遮挡使用固定透视镜头。以上为新造型试验，未写入发布模型或通用标准。

在本目录安装开发依赖后执行 `npm run cosmos`，本地打开 `dist/cosmos/index.html`。八场独立试飞可连播、逐帧和慢放。回看初版需要已生成 `dist/harbor/index.html`。使用 `node experiments/cosmos/proof.cjs` 在本机 Chrome 核对首尾及上下边缘。额外传 `--reel` 时用 img2webp 输出 `dist/cosmos/flight.webp`，截取各场中间 5.6 秒。

宽画幅仅用于试飞，不等于插件的 240 像素方格。位移范围、频率、页面遮挡及真实浏览时的打扰程度尚未验收。初版 17 场保留供对照。

## 页角日常 · 第三版

[动作编排](experiments/corner/README.md) 从默认 64 像素的阅读场景出发。先在素材库根目录执行 `npm run pets:prepare`，本目录装好开发依赖后运行 `npm run corner`。需要 Chrome 和 cwebp。用 Chrome 打开 `dist/corner-motion/index.html`，可选逐场试看、自然陪伴、本场循环、只看持续动作。默认尺寸和边距与扩展一致，放大仅供查动作。运行 `node experiments/corner/proof.cjs` 检查 18 场预览并通过 img2webp 输出三组对照动图（six、garden、play）。原待机引用本目录 2.1.0 素材。试片不更改发布版本或扩展行为。

## 持续动作 2.3.0

[2.2.0 审核记录](review-2.2.md) 保留供对照。2.3.0 的 [调度和台词](tools/orbit/activities.js) 每项使用两个独立的 4 秒动作，随机选择起始段，之后交替。仓库根目录执行 `npm run pets:build` 可直接用已有 WebP 构建开发库。运行 npm run pets:characters 按当前清单还原 pet.json 和 asset-map.json。不要覆盖旧版描述或哈希资源。

重画时，在本目录执行 `npm run corner`、`node tools/orbit/encode.cjs`，再从素材仓库根目录执行 `npm run pets:dedupe` 与 `npm run pets:build`。校对新摘要和预览信息后，在本目录执行 `node tools/orbit/preview.cjs` 和 `node experiments/corner/proof.cjs --library`。打开 dist/corner-motion/library.html 快速审片，dist/corner-motion/everyday.webp 只看两段持续动作。预览压缩了等待时间，正式库按活动表控制等待与随机插曲。

## 轨道日常 2.4.0

正式库使用 [17 段日常](experiments/life/stories.js) 和 [失重花园](experiments/garden/story.js)。普通活动共 320 帧，花园共 496 帧。每段只加载一张图集，按进入、主体、收尾顺播。小睡只往返播放侧卧呼吸，输入时醒来。[活动表](tools/orbit/activities.js) 为每项清醒活动配置两句开场和两句按帧触发的回应。

从素材仓库根目录运行 `npm run pets:prepare`。需要重绘时，在本目录安装开发依赖，使用 Chrome、cwebp 和 img2webp，依次执行 `node experiments/garden/render.cjs`、`node experiments/life/render.cjs` 和 `node experiments/life/review.cjs`。用浏览器打开 experiments/life/index.html 审片。执行 `node experiments/life/encode.cjs` 从无损母版编码 112 像素 WebP Q90 单帧，再在仓库根目录运行 `npm run pets:dedupe`。旧版 corner 工具仅供查看历史版本。
