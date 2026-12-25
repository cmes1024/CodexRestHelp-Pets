# 版本描述与旧地址

新版本的描述文件保存在此目录，文件名为内容的 SHA-256 加 `.json`。插件从仓库根目录的 catalog.json 或旧版 index.json 读取相对地址。图片仍从根目录 assets/ 下载。

[legacy.json](legacy.json) 固定记录结构调整前 18 个根目录文件名。旧清单可能仍引用这些路径，不能移动、重命名、删除或覆盖。新版本不往这个列表里添加。构建与验证都使用 tools/release-path.js 选择位置。

在 macOS 本机执行 `node tools/finder.js hidden` 可隐藏这 18 个旧文件，`node tools/finder.js nohidden` 恢复。只影响本机访达，不改变 Git 内容或线上路径。访达可用 ⌘⇧. 临时切换隐藏文件显示。
