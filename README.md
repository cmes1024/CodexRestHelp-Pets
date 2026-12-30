# CodexRestHelp 在线伙伴素材

## 从哪里开始

- **做伙伴或交给其他 AI**　进入 [characters](characters/README.md)，一只伙伴一个文件夹。新检出后运行 `npm run pets:characters` 补齐可独立交付的文件。
- **改公共绘制逻辑**　进入 [shared](shared/)，角色编排对照见 [docs/characters](docs/characters/README.md)。
- **构建与检查**　工具在 [tools](tools/)，测试在 [tests](tests/)，输出在 dist，旧试验归入 archive。
- **查发布版本**　见 [releases](releases/README.md)。开发分支 dev 按伙伴归档描述，插件固定从发布分支 main 加载。图片仍按哈希保存在 assets。

## 安装与版本

[CodexRestHelp](https://github.com/cmes1024/CodexRestHelp) v1.31.0 起可在「宠物设置 → 伙伴管理」中按需安装和更新全部伙伴。

| 伙伴 | 素材版本 |
| --- | --- |
| 小蓝 | 2.24.1（插件 v1.45.9 起） |
| 星环 | 2.4.1（插件 v1.45.27 起） |
| 芽芽 | 2.2.0（插件 v1.45.31 起） |
| 云朵 | 2.0.0 |
| 钟羽、幼龙、发条 | 2.0.1（插件 v1.31.1 起） |

[完整在线清单](https://raw.githubusercontent.com/cmes1024/CodexRestHelp-Pets/main/catalog.json) 中的版本描述文件包含原版清单。图片按 SHA-256 存放于 assets，复用时无需再次下载。保留 [v1.30.0 小蓝清单](https://raw.githubusercontent.com/cmes1024/CodexRestHelp-Pets/main/index.json) 兼容旧版插件。

小蓝 2.22.0 的 17 张动作图集采用已验收的 WebP Q90。保持原始分辨率、帧率和透明度。仅在制作源图变更时运行 `npm --prefix characters/bolt run leisure`，从源图重建无损分片后编码，避免重复压缩已发布的 Q90 图片。

## 小蓝 2.24 的动作制作与检查

所有动作共用 `characters/bolt/tools/bolt/model.js` 中的髋、膝、踝和护甲。修改模型后，在本仓库使用 Chrome、Playwright、Three r180 和 libwebp 重新渲染。活动分片由本轮生成的无损 PNG 编码，不使用旧 WebP 作为输入。下面的渲染命令会改写本地素材，仅在修改模型时执行。

```sh
npm run pets:prepare
npm --prefix characters/bolt run render
npm --prefix characters/bolt run leisure
npm --prefix characters/bolt run explore
npm --prefix characters/bolt run joints
npm run pets:dedupe
npm run pets:build
node tools/bolt/check-joints.cjs
node tools/bolt/preview-joints.cjs
```

用浏览器打开 `dist/bolt-2.24.html`，核对站立、坐下、躺卧、睡醒及各项活动的接缝。数值检查仅筛查相邻画面的明显跳变。正式发布前仍需同步新清单摘要和预览、运行发行校验。

## 开发

本仓库管理伙伴制作、测试和发布。安装已发布伙伴不需要克隆代码。开发时使用 Node.js 22 或更高版本，按以下目录名并排检出两个仓库。构建和集成测试直接读取插件的动作定义、图标、解析器及校验规则，不维护第二份引擎。

```sh
git clone -b dev https://github.com/cmes1024/CodexRestHelp.git
git clone -b dev https://github.com/cmes1024/CodexRestHelp-Pets.git
cd CodexRestHelp-Pets
npm run pets:prepare
npm test
npm run verify
```

- `characters/<id>/pet-assets/` 保存各角色台词、原图和动作图集。参阅[动作设计](docs/pet-motion-design.md)、[验收标准](docs/pet-standards.md)和[格式规范](https://github.com/cmes1024/CodexRestHelp/blob/dev/docs/pet-pack-format.md)。
- `tools/` 保存生成和检查脚本。`archive/experiments/` 为过往试验，制作使用各角色目录内的脚本。
- `npm run pets:build` 生成 dist 内的离线库。`npm run pets:package` 使用 zip 生成独立压缩包。`npm run pets:online` 输出 dist/online-pets，构建不会直接修改插件或线上文件。
- 需要浏览器检查时，安装 Chrome 和 Playwright。构建后运行 `node tools/check-pet-library.cjs` 或 `ALL_PETS=1 node tools/check-online-pets.cjs 旧版离线库目录`。三维渲染使用 three@0.180.0。

## 素材去重和发布

1. 线上 `assets/` 文件按 SHA-256 命名，旧文件不可覆盖或删除。`shared/asset-links.json` 将同内容的制作文件映射到线上文件。`pets:prepare` 按需还原可写副本并校验，不覆盖已有编辑。构建和测试会自动执行这一步。拉取新版本后若提示冲突，先把旧副本移到仓库外备份，再重新准备。
2. 渲染或编辑图片后运行 `npm run pets:dedupe`。未发布的新图会退出忽略名单，提交前检查 git status，连同映射和各角色的 pet-assets/.gitignore 一起提交。若已有跟踪的源图新近被映射，使用 `git rm --cached -- 该源图路径` 仅从索引移除重复项，保留工作副本。
3. 发布新版本前，审核清单摘要和最低插件版本。先在主仓库适配原版清单校验，并审核同步 dist/online-pets/pet-previews.js 到插件的 extension 目录。插件兼容后再更新线上目录。
4. 在 dev 运行 `npm run pets:online`，检查产物后，将新增图片从 dist/online-pets/assets/ 补入 assets/，运行 `node tools/sync-dev.js` 按伙伴归档描述并更新开发清单。执行 `npm run pets:dedupe`、`npm test` 和 `npm run verify`。核对差异并提交到 dev。
5. 获准发布时，在独立的 main 检出目录按[发布说明](releases/README.md)同步产物。禁止将 dev 整体合并到 main。
