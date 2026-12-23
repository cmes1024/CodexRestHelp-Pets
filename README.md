# CodexRestHelp 在线伙伴素材

[CodexRestHelp](https://github.com/cmes1024/CodexRestHelp) v1.30.0 起可通过伙伴素材库检查和安装小蓝。当前包含小蓝 2.18.0 和所需的共享资源。

[在线清单](https://raw.githubusercontent.com/cmes1024/CodexRestHelp-Pets/main/index.json) 中的版本描述文件包含原版清单。图片按 SHA-256 存放于 assets，复用时无需再次下载。

## 维护

在主项目运行 `npm run pets:online`。核对 dist/online-pets 中的 index.json、新版本描述文件和新增图片后一起发布。保留历史摘要文件，避免旧清单失效。原版伙伴须通过插件的清单摘要和引擎兼容性校验，新摘要应先纳入相应版本的插件并更新最低兼容版本。
