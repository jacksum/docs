---
title: 翻译说明
description: Pi 中文译文的来源版本与上游许可证。
---

# 翻译说明

本站译自 [Pi v1.9.0](https://github.com/earendil-works/pi/releases/tag/v1.9.0) 的官方文档，原文固定到[上游提交 `1a6ac0bd`](https://github.com/earendil-works/pi/tree/1a6ac0bd5f435e21e35f1f9314ac24765664820d/packages/coding-agent/docs)。译文以该版本原文为准，与[官方最新文档](https://docs.pi.dev/latest/)可能不同。

[原文快照和校验清单](https://github.com/jacksum/docs/blob/main/projects/pi/source-manifest.json)记录版本、完整提交 ID、页面路径和原文 SHA-256。译文由 AI 辅助翻译，并核对结构、代码和链接；这些检查不能代替逐句人工审校。快速上手页保留了中文任务示例，RPC 页的 Python 示例补充了命令确认处理。其余代码示例保留原样。已有译文的段落拆分、行内代码格式、链接锚点，以及命令确认说明等差异，逐项记录在该清单的 `structureAdaptation` 中。如有歧义，请以该版本官方原文为准。

## 安装对应版本

正文中的默认安装命令不会将 Pi 固定到译文对应的版本。需要使用本文档对应版本时，可通过 npm 显式指定版本：

```bash
npm install -g --ignore-scripts @earendil-works/pi-coding-agent@1.9.0
```

运行 `pi --version` 核对，输出应为 `1.9.0`。

## 上游许可证

许可证以[该版本上游文件](https://github.com/earendil-works/pi/blob/1a6ac0bd5f435e21e35f1f9314ac24765664820d/LICENSE)为准，同时保留已有译文中的早期上游版权声明。

```text
MIT License

Copyright (c) 2026 Earendil Inc.
Copyright (c) 2025 Mario Zechner

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
