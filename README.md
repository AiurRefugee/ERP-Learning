# ERP Learning · 原版教材阅读器

[在线阅读](https://aiurrefugee.github.io/ERP-Learning/)

以 Obsidian/ERP 中 21 个扫描转写 Markdown 为唯一教材正文来源，保留原文、公式、表格、图像及章节次序。未做逐页人工 OCR 校勘。旧 DeepTutor 改写版废弃，不再参与构建或发布；可通过 Git 历史恢复。

## 本地构建

```sh
python -m pip install -r reader/requirements.txt
python reader/build.py
python reader/smoke.py
node reader/mrp.test.cjs
python -m http.server 8000 --directory output
```

访问 http://localhost:8000/。output 是完整静态网站，可部署到任何静态主机。公式使用 MathJax CDN，离线时显示原始 TeX。其余资源本地化。GitHub Pages 由工作流自动生成 HTML。

## 学习笔记约定

- 教材原文：Obsidian/ERP/，不将 AI 讲解写入教材文件。
- 原版插图：images/。
- 学习笔记：learning-notes/<章号>/<小节锚点>__<主题>.md。
- 例如 learning-notes/02/s-2-2-3__mrp-calculation.md 对应 2.2.3。有明确数字编号的标题使用 s-2-2-3，其他标题使用 h-N（章节内标题序号）。
- 构建时在小节标题旁插入 learning-note Web Component 标签；点击后从右向左打开覆盖正文的弹层，原文布局不变；右上角可隐藏标签。2.2.3 内含独立 mrp-demo 组件，可编辑输入并逐时区计算。若锚点不存在，构建失败而不是静默丢失。
- 后续问答更新独立 Markdown 文件，先核实目标小节；原文错误在笔记中指出，不擅自修订扫描转写。
- 原文的 OCR 错误、缺失图片等保留并报告，不自动补写。请确认教材公开托管所需授权。
