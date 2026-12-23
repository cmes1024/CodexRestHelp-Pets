# CodexRestHelp 在线伙伴素材

[CodexRestHelp](https://github.com/cmes1024/CodexRestHelp) v1.31.0 起可在「宠物设置 → 伙伴管理」中按需安装和更新全部伙伴。

| 伙伴 | 素材版本 |
| --- | --- |
| 小蓝 | 2.21.0（插件 v1.34.0 起） |
| 星环、芽芽、云朵 | 2.0.0 |
| 钟羽、幼龙、发条 | 2.0.1（插件 v1.31.1 起） |

[完整在线清单](https://raw.githubusercontent.com/cmes1024/CodexRestHelp-Pets/main/catalog.json) 中的版本描述文件包含原版清单。图片按 SHA-256 存放于 assets，复用时无需再次下载。保留 [v1.30.0 小蓝清单](https://raw.githubusercontent.com/cmes1024/CodexRestHelp-Pets/main/index.json) 兼容旧版插件。

## 维护

在主项目运行 `npm run pets:online`。核对 dist/online-pets 中的 catalog.json、index.json、新版本描述文件和新增图片后一起发布。保留历史摘要文件，避免旧清单失效。原版伙伴须通过插件的清单摘要和引擎兼容性校验，新摘要应先纳入相应版本的插件并更新最低兼容版本。
