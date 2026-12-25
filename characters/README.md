# 伙伴制作目录

日常修改和对外交付使用同一个目录。直接选 [小蓝](bolt/)、[星环](orbit/)、[芽芽](sprout/)、[钟羽](owl/)、[幼龙](draco/) 或 [发条](tick/)。旧版云朵保留下载兼容，不列入制作目录。

## 编辑一只伙伴

- 在角色的 role.md 编辑故事、性格和动作编排，identity.json 保存角色标识和基础台词。保持现有 id。
- 在角色的 pet-assets/ 编辑原画和图集。根目录的构建工具直接读这里。小蓝的台词、关节分片和制作实验也在自己的目录。
- 三维模型与动作在各自的 tools/英文名/。通用画室、二维步态与绘制入口模板在 ../shared/。各自 tools/ 第一层的公共脚本是可独立运行的工作文件，公共改动请合回 shared/。跨角色编排表和绘制标准见[设计总册](../docs/characters/README.md)。
- 修改素材后在仓库根目录运行 `npm run pets:dedupe`，再检查 shared/asset-links.json 和各自 pet-assets/.gitignore。发布同步按[仓库说明](../README.md)操作。

## 交给绘制方

新电脑上并排检出主仓库和素材仓库，准备 Node.js 22.12+、libwebp，然后从素材仓库运行 `npm run pets:characters`。单只可用 `npm run pets:characters -- owl`。命令补齐按哈希复用的图、公共绘制脚本和参考帧。要发送的是本地完整角色文件夹，Git 网页只展示受版本控制的部分。收到目录的绘制方无需插件或其他角色。

角色目录的 README、role.md、identity.json、专属工具与源图都是制作输入，刷新不会用旧版副本覆盖它们。pet.json、layouts.json、asset-map.json 和 references/ 来自发布清单。未发布图与清单不符时刷新会报错，保留原有参考帧。工作文件被改过时请先对比和保留编辑。交付前排除 node_modules、dist 和个人文件。
