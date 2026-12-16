# ERP Learning · 零运行时依赖静态教材

[在线阅读](https://aiurrefugee.github.io/ERP-Learning/)

## 使用

迁移完成后，直接打开 docs/index.html 即可阅读，也可以将 docs/ 整个目录上传到任意静态托管服务。不需要 Node、Python、npm、pip、数据库、构建命令或 CDN。原生 HTML、CSS、JavaScript、Web Components、MathML 与 SVG。

GitHub Pages 工作流直接发布 docs/；仅当 docs/index.html 不存在时运行一次迁移，将原扫描转写转换并提交到仓库。后续部署无需转换或安装任何依赖。Node 内置模块用于 CI 检查，不是网站依赖。

## 编辑约定

- docs/chapter-XX.html 是实际发布的教材 HTML；原文不得被 AI 改写。
- docs/images/ 为本地原图，Obsidian/ERP/ 和 images/ 保留作为原始扫描转写档案。
- 后续 AI 讲解直接编辑对应章节的 learning-note 元素，使用 data-anchor 标记原文标题 ID；不再依赖 Markdown 生成。
- learning-notes/ 保留先前学习记录的 Markdown 档案；新增内容以 HTML 为发布来源。
- docs/reader.js 实现原生弹层；docs/mrp.js 实现 MRP 模拟器；docs/reader.css 为公共样式。
- 公式转换为原生 MathML，并保留 TeX annotation；转换失败的公式保留原始 TeX，不静默丢失。
- 旧 DeepTutor 与旧构建脚本不参与日常发布；迁移脚本仅用于一次性迁移。
- 公开托管前请确认教材版权授权，扫描转写未逐页人工校勘。

## 持续学习维护

后续 AI 学习问答自动归档到对应教材位置；计算过程默认制作可逐步播放的原生 JS 演示。详细维护规则见 [AGENTS.md](AGENTS.md)。

## 手机桌面安装

使用 HTTPS 网站，iPhone 在 Safari 分享菜单选择“添加到主屏幕”，Android 在 Chrome 菜单选择“安装应用”或“添加到主屏幕”。应用采用 standalone 显示模式，使用本地图标及 manifest；没有 Service Worker、Cache API 或离线缓存功能，手机安装后仍需联网阅读。
