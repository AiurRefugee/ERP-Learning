# ERP 原理与应用

[在线阅读](https://aiurrefugee.github.io/ERP-Learning/) · [工作区书籍包](https://aiurrefugee.github.io/ERP-Learning/book.zip)

根据《ERP 原理与应用教程》第 3 版第 1–4 章（书页 1–44）重新编写。教材例号和自拟实验在各内容块的来源栏中标出。书页加 10 对应所用扫描版的 PDF 页码。原 PDF 未发布。

## 使用 DeepTutor 原版

在独立 Python 3.12 环境中执行以下命令。需要满足 [DeepTutor 1.7.7](https://github.com/HKUDS/DeepTutor/tree/1961fbe95a16f03c9e0b79834c4b9344454e42a0) 的完整安装条件。

```sh
python -m pip install "deeptutor[full]==1.7.7"
python launch.py
```

程序将书籍放入项目专属的 .deeptutor 单用户工作区，已有书籍不会被覆盖。打开 Books。使用原版 Page Chat、重写和重新生成前，在本机配置服务商和语言模型。使用外部模型会向对应服务发送相关内容。原教材没有被建成向量知识库。使用已有实例时请先停止服务，备份后将书籍包中的 book_bk_erp_foundations_v2 文件夹放入该用户实际的 workspace/book 下，避免覆盖已有书籍。这是文件级适配，不是官方导入接口。

## 生成公开阅读版

```sh
python -m pip install "pydantic>=2.10,<3" playwright
python kit/build.py book output
python -m playwright install chromium
python smoke.py
```

book 维护大纲、章节与独立实验，kit 负责生成。工作流先在两种宽度下测试，再发布 output 中的 index.html 与 book.zip。阅读版可离线使用，学习记录只在当前浏览器，提问功能复制上下文供外部对话使用。打包时不附带私人数据。旧站保留在 Git 历史中。

## 来源

[HKUDS / DeepTutor](https://github.com/HKUDS/DeepTutor) 的数据模型和中文提示词见 [出处](kit/upstream/ORIGIN.md) 与 [Apache 2.0 许可](kit/upstream/LICENSE)。静态阅读器与本书内容独立编写。
