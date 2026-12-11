---
description: "OMP 官网文档的非官方简体中文翻译说明，包含翻译范围、术语约定、原文快照与来源清单，以及 MIT 许可证和官方图标来源。译文由 AI 辅助生成，使用时如有歧义请以官网原文为准。"
---

# 翻译说明

本站是 [omp 官网文档](https://omp.sh/docs)的非官方简体中文翻译，与 omp 项目及其维护者没有官方隶属关系。使用命令、配置或 API 时如有歧义，请以官网原文为准。

## 翻译版本

当前译文基于 **2026-12-07（UTC）的 OMP 官网文档快照**。抓取时间见[来源清单](https://github.com/jacksum/docs/blob/main/projects/omp/source-manifest.json)的 `fetchedAt` 字段；各页译文对应的原文 SHA-256 见[翻译版本清单](https://github.com/jacksum/docs/blob/main/projects/omp/translation-manifest.json)。

此处的版本标识是官网文档快照日期，不是 OMP 软件发布版本号。来源清单未记录对应的软件版本号，无法据此确认译文适用于某个特定发行版。官网后续内容可能与此快照不同。

## 翻译范围与来源

翻译范围以官网的[文档目录](https://omp.sh/llms.txt)和[站点地图](https://omp.sh/sitemap.xml)为准。正文来自官网提供的 Markdown 页面，按官网的分组与顺序组织。

每页保留原文的章节、段落、列表、表格、代码示例和链接。代码块与行内代码保留原样，示例中的英文注释、提示词和输出也保留原样。文档间的链接指向中文页面，并保留原文标题锚点，便于章节跳转。

译文由 AI 辅助生成，经过结构、代码、链接和构建检查，尚未经逐句人工审校。结构检查不能保证语义完全准确。

[原文快照](https://github.com/jacksum/docs/tree/main/projects/omp/upstream)保存在仓库中。来源清单还记录每页的官网地址与原文 SHA-256。官网变更后，需核对差异并同步译文。

## 术语

产品名、工具名、命令、配置键和协议名保留英文。常用术语采用以下译法：

| 原文 | 译法 |
|---|---|
| agent | 智能体 |
| subagent | 子智能体 |
| provider | 提供商 |
| harness | 运行框架 |
| session | 会话 |
| turn | 轮次 |
| steering | 引导 |
| compaction | 上下文压缩 |
| context window | 上下文窗口 |
| worktree | 工作树 |
| tool approvals | 工具审批 |
| prompt template | 提示词模板 |
| stream rules | 流式规则 |
| headless | 无界面 |
| skills | 技能 |
| fallback | 回退 |

## 许可证与署名

omp 上游项目采用 [MIT 许可证](https://github.com/can1357/oh-my-pi/blob/5499cf379e5db359deb901200e3e24c4e6ee1137/LICENSE)。本站保留其版权声明与许可文本，见[许可证全文](https://github.com/jacksum/docs/blob/main/LICENSE)。译文作为衍生文档同样按 MIT 许可证分发。

站点图标使用 [OMP 官网的官方图标](https://omp.sh/favicon.svg)。

上游版权声明：

```text
Copyright (c) 2025 Mario Zechner
Copyright (c) 2025-2026 Can Bölük
Copyright (c) 2026 Stencil Labs, Inc.
```
