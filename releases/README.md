# 版本描述与发布

开发分支 `dev` 按 `releases/<伙伴 ID>/<SHA-256>.json` 归档，根目录两份开发清单使用对应的相对路径。运行 `node tools/sync-dev.js` 可从已审核的构建结果更新开发清单和描述，不会推送或修改发布分支。

发布分支 [main](https://github.com/cmes1024/CodexRestHelp-Pets/tree/main) 保持插件原有下载地址。[legacy.json](legacy.json) 固定记录 18 份旧描述的文件名，在 main 根目录永久保留。新描述使用 `releases/<SHA-256>.json`。图片始终使用 `assets/`。两个分支的布局由 [release-path.js](../tools/release-path.js) 区分。

## 发布步骤

1. 在 dev 完成 [README](../README.md) 的构建和校验。确认 main 没有未纳入本次构建的新版本。
2. 在独立、干净、最新的 main 工作目录中，从 dev 的 `dist/online-pets/` 按原路径补入新增图片和描述。已有同名文件须逐字节相同。保留所有历史资源，不要清空目标目录。
3. 最后用同一构建目录的 `catalog.json` 和 `index.json` 更新 main 根目录。不要复制 dev 根目录清单、开发脚本或插件预览。检查变更仅包含上述发布文件，再一次性提交并推送 main。不要整分支合并或强推。
4. 核对线上两份清单、描述和图片的路径及摘要，确认旧地址仍可访问。
