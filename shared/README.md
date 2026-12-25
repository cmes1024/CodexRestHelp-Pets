# 公共制作文件

catalog.js 按固定顺序读取各角色的 identity.json。asset-links.json 记录可从 assets 还原的图片，使用 npm run pets:dedupe 维护。

其余绘制脚本是公共模板，按角色类型放到 characters/<id>/tools/ 第一层后运行。更新模板后运行 `npm run pets:characters`，检查是否有本地编辑冲突。独立绘制时从角色文件夹使用 npm run render。不要直接在 shared 内运行重绘脚本。
