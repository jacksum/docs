---
description: "了解每个内置工具能让 omp 做什么、是否已启用，以及如何启用或禁用。工具是 omp 可以执行的一项操作：读取文件、运行命令、搜索网页、启动子智能体。"
---

<a id="built-in-tools"></a>

# 内置工具

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/tools) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 了解每个内置工具能让 omp 做什么、是否已启用，以及如何启用或禁用。

工具是 omp 可以执行的一项操作：读取文件、运行命令、搜索网页、启动子智能体。你不需要自己调用工具。你只需描述想要的结果，omp 就会选择工具。

本页介绍 omp 自带的工具。MCP 服务器、扩展和插件可以添加更多工具；参见[扩展 omp 的方式](./extend.md)。

<a id="see-which-tools-are-active"></a>

## 查看哪些工具已启用

在会话中运行：

```text
/tools
```

它会列出 omp 当前可以使用的工具。该列表取决于你的设置、启动标志、已安装的程序以及已连接的 MCP 服务器。

<a id="turn-a-tool-on-or-off"></a>

## 启用或禁用工具

| 你的需求 | 操作方法 |
|---|---|
| 永久更改工具设置 | 打开 `/settings`，进入 **Tools**，使用 **Available Tools** 下的开关。也可以设置下方表格中的配置键：`omp config set github.enabled true`。 |
| 将单个会话限制为仅使用少数工具 | 使用 `omp --tools read,grep,glob` 启动。在设置中已禁用的工具仍会保持禁用。 |
| 仅使用内置工具运行 | 添加 `--no-tools`。仅加载 `--tools` 中指定的工具：不加载 MCP 服务器、语言服务器、扩展、自定义工具或记忆。 |
| 保留工具，但要求先询问 | 将 `tools.approval.<tool>` 设为 `prompt`，或设为 `deny` 以阻止使用。参见[工具审批](./approvals.md)。 |

启用工具不会跳过审批。omp 是否在使用工具前询问，由另一个设置 `tools.approvalMode` 控制。

<a id="files-and-search"></a>

## 文件与搜索

| 工具 | 它能让 omp 做什么 | 默认值 | 设置 |
|---|---|---|---|
| `read` | 读取文件、目录、网页、PDF 和办公文档、归档文件、图像及 SQLite 数据库。 | 启用 | 始终可用。`fetch.enabled` 控制是否读取 URL（已启用）。 |
| `glob` | 按名称模式查找文件。 | 启用 | `glob.enabled` |
| `grep` | 使用正则表达式搜索文件内容。 | 启用 | `grep.enabled` |
| `find` | 用自然语言描述代码的功能来查找代码。 | 自动 | `find.enabled`：`auto`、`on` 或 `off`。`auto` 会在有合适的评判模型可用时启用它。 |
| `ast_grep` | 按语法结构而非文本搜索代码。 | 禁用 | `astGrep.enabled` |

参见[文件与 shell](./files.md)。

<a id="editing"></a>

## 编辑

| 工具 | 它能让 omp 做什么 | 默认值 | 设置 |
|---|---|---|---|
| `edit` | 就地修改现有文件。 | 启用 | `edit.mode: none` 会移除它。 |
| `write` | 创建或覆盖文件。 | 启用 | 始终可用。 |
| `ast_edit` | 按语法模式跨文件重写代码。 | 启用 | `astEdit.enabled` |

参见[编辑代码](./editing.md)。

<a id="running-code"></a>

## 运行代码

| 工具 | 它能让 omp 做什么 | 默认值 | 设置 |
|---|---|---|---|
| `bash` | 运行 shell 命令：构建、测试、git 和一次性程序。 | 启用 | `bash.enabled` |
| `eval` | 在调用之间保留状态的内核中运行 Python 或 JavaScript。 | 启用 | `eval.py` 和 `eval.js` |
| `lsp` | 向语言服务器查询定义、引用、诊断信息并请求重命名。 | 启用 | `lsp.enabled`，或使用 `--no-lsp` 仅对单次运行生效 |
| `debug` | 在调试器下运行程序：断点、单步执行和变量。 | 启用 | `debug.enabled` |

参见[文件与 shell](./files.md)和[代码智能与调试](./code-intelligence.md)。

<a id="capabilities-inside-eval"></a>

### `eval` 中的能力

有三项能力并非独立工具。omp 通过 `eval` 使用它们，因此需要启用 `eval`。

| 能力 | 它能让 omp 做什么 | 默认值 | 设置 |
|---|---|---|---|
| 浏览器 | 在真实浏览器中打开页面、点击、填写表单和截图。 | 启用 | `browser.enabled` |
| 桌面控制 | 查看屏幕，并使用鼠标和键盘操作应用。 | 禁用 | `computer.enabled`，或使用 `/computer` 仅对单个会话生效 |
| 二进制分析 | 通过 IDA、Ghidra 或 Binary Ninja 检查已编译的程序。 | 自动 | `disassembler.backend`：`auto`、`ghidra`、`ida`、`binja` 或 `none` |

参见[网页与浏览器](./web.md)和[桌面控制](./computer.md)。

<a id="web"></a>

## 网页

| 工具 | 它能让 omp 做什么 | 默认值 | 设置 |
|---|---|---|---|
| `web_search` | 搜索网页并返回附有来源的结果。 | 启用 | `web_search.enabled` |

读取已知 URL 属于 `read` 的功能。参见[网页与浏览器](./web.md)。

<a id="delegation-and-background-work"></a>

## 委派与后台工作

| 工具 | 它能让 omp 做什么 | 默认值 | 设置 |
|---|---|---|---|
| `task` | 启动并行工作并汇报结果的子智能体。 | 启用 | `task.maxRecursionDepth`（默认值为 `1`）：主会话可以启动子智能体；子智能体不能再启动自己的子智能体。 |
| `wait` | 暂停，直到后台作业或子智能体完成。 | 启用 | 遵循 `async.enabled` |
| `todo` | 为多步骤工作维护可见的任务列表。 | 启用 | `todo.enabled` |
| `ask` | 无法独自决定时，向你提出带有选项的问题。仅限交互式会话。 | 启用 | `ask.enabled` |

参见[子智能体](./subagents.md)。

<a id="github-and-gitlab"></a>

## GitHub 和 GitLab

| 工具 | 它能让 omp 做什么 | 默认值 | 设置 |
|---|---|---|---|
| `github` | 查看仓库和文件，搜索议题、拉取请求和代码，创建、更新、检出和推送拉取请求，以及监看 Actions 运行。使用 `gh` 命令行工具。 | 禁用 | `github.enabled` |
| `gitlab` | 读取项目、议题、合并请求和流水线，并对其执行操作。使用 `glab` 命令行工具。 | 禁用 | `gitlab.enabled` |

参见[GitHub 与 GitLab](./github.md)。

<a id="context"></a>

## 上下文

| 工具 | 它能让 omp 做什么 | 默认值 | 设置 |
|---|---|---|---|
| `checkpoint` | 在开展探索性工作前标记对话中的某个位置。 | 禁用 | `checkpoint.enabled` |
| `rewind` | 将对话恢复到某个检查点，仅保留一份简短报告，说明该检查点之后发生的事情。它不会撤销文件更改。 | 禁用 | `checkpoint.enabled` |
| `context_notes` | 读取或替换会话的持久笔记。实验性功能。 | 禁用 | `compaction.experimentalContextManagement` |
| `new_context` | 请求在当前轮次结束后使用新的上下文窗口。实验性功能。 | 禁用 | `compaction.experimentalContextManagement` |

参见[上下文与上下文压缩](./context.md)。

<a id="memory-and-learning"></a>

## 记忆与学习

在你使用 `memory.backend` 选择后端之前，记忆功能处于禁用状态。

| 工具 | 它能让 omp 做什么 | 可用条件 |
|---|---|---|
| `recall` | 搜索长期记忆。 | `memory.backend` 为 `hindsight` 或 `mnemopi` |
| `retain` | 将事实存入长期记忆。 | `memory.backend` 为 `hindsight` 或 `mnemopi` |
| `reflect` | 根据记忆中保存的内容回答问题。 | `memory.backend` 为 `hindsight` 或 `mnemopi` |
| `memory_edit` | 编辑或遗忘已存储的记忆。 | `memory.backend` 为 `mnemopi` |
| `learn` | 保存可复用的经验。 | `autolearn.enabled` 已启用，且 `memory.backend` 为 `local`、`hindsight` 或 `mnemopi` |
| `manage_skill` | 创建、更新或删除由 omp 自行维护的技能。 | `autolearn.enabled` 已启用 |

参见[记忆](./memory.md)和[技能](./skills.md)。

<a id="security-and-media"></a>

## 安全与媒体

| 工具 | 它能让 omp 做什么 | 默认值 | 设置 |
|---|---|---|---|
| `security_scan` | 对项目运行安全扫描。 | 禁用 | `security.enabled` |
| `generate_image` | 根据描述创建或编辑图像。 | 禁用 | `generate_image.enabled` |
| `tts` | 将文本转换为语音音频文件。 | 禁用 | `speechgen.enabled` |

参见[安全扫描](./security.md)和[语音](./voice.md)。

<a id="tools-run-as-commands"></a>

## 以命令形式运行的工具

启用 `tools.commands` 时（默认启用），omp 会保持最常用的工具处于加载状态，并将较少使用的工具作为 shell 命令运行。这会在每次请求中节省上下文。它改变的是工具的调用方式，而不是允许执行的操作：审批规则仍以相同方式适用。

这会带来两个结果：

- 较少使用的工具，例如 `github` 或 `debug`，会在对话记录中显示为 shell 命令。
- 这些工具需要启用 `bash`。禁用 `bash` 时，omp 会以常规方式加载它们。

将 `tools.commands` 设为 `false`，即可直接加载所有已启用的工具。

<a id="add-more-tools"></a>

## 添加更多工具

| 来源 | 工作方式 |
|---|---|
| MCP 服务器 | 连接的服务器会添加其自身的工具。参见[MCP 服务器](./mcp.md)。 |
| 扩展和插件 | 你安装的代码可以注册工具。参见[插件与市场](./plugins.md)和[编写扩展](./extension-authoring.md)。 |
| SDK、RPC 和编辑器 | 宿主应用可以为其会话提供工具。参见[SDK](./sdk.md)。 |

<a id="fix-a-missing-tool"></a>

## 排查工具缺失问题

| 现象 | 解决方法 |
|---|---|
| 某个工具未出现在 `/tools` 中 | 检查上方表格中对应的设置。确认启动时没有使用 `--tools` 或 `--no-tools`。 |
| 缺少 `find` | 当 `find.enabled` 设为 `auto` 时，只有在存在合适的评判模型时它才会出现。将 `find.enabled` 设为 `on`，即可始终启用它，并使用 `judge` 角色所用的模型，无论该模型是什么。参见[模型与角色](./roles.md)。 |
| `github` 或 `gitlab` 失败 | 先安装 `gh` 或 `glab` 并登录。 |
| `lsp` 或 `debug` 对某种语言不起作用 | 尚未安装该语言的语言服务器或调试适配器。参见[代码智能与调试](./code-intelligence.md)。 |
| 子智能体无法启动子智能体 | 这是默认行为。调高 `task.maxRecursionDepth`。 |
| 缺少记忆工具 | 设置 `memory.backend`。参见[记忆](./memory.md)。 |
| omp 在每次工具调用前都会询问 | 这是审批模式，而不是工具开关。参见[工具审批](./approvals.md)。 |

<a id="related"></a>

## 相关内容

- [工具审批](./approvals.md)：选择哪些操作可以自行运行，哪些操作需要先询问
- [设置](./settings.md)：本页配置键所在的位置
- [扩展 omp 的方式](./extend.md)：添加你自己的工具
- [omp 的工作原理](./how-it-works.md)：工具如何融入一个轮次
