---
description: "将一项工作拆分给多个并行智能体，观察它们的工作，并在不离开当前会话的情况下引导或停止其中任何一个。子智能体是主智能体为一项任务启动的独立 omp 会话。"
---

<a id="subagents"></a>

# 子智能体

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/subagents) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 将一项工作拆分给多个并行智能体，观察它们的工作，并在不离开当前会话的情况下引导或停止其中任何一个。

子智能体是主智能体为一项任务启动的独立 omp 会话。它有自己的上下文窗口、模型和对话记录。完成后，它会将结果返回给主智能体，由主智能体整合这些工作。

当一项工作可以拆分为互不依赖的部分时，可以使用子智能体：例如研究代码库的三个部分、修改不同的软件包，或进行不应共享作者上下文的审查。小型工作或严格按顺序进行的工作应留在主会话中。如果你希望主会话只负责协调，请改用 [Vibe 模式](./vibe.md)。

<a id="delegate-work"></a>

## 委派工作

用自然语言提出要求。说明各个部分、各自负责哪些文件，以及哪些内容不得更改：

```text
Migrate the three packages under packages/ to the new logger API in parallel.
One subagent per package, each stays inside its own package directory.
When they finish, run the full test suite yourself.
```

主智能体会为每个子智能体编写一份独立完整的任务说明，启动它们，并在它们运行期间继续工作。结果会自行返回。

需要了解两点：

- **子智能体看不到你的对话。** 它会收到自己的任务说明、主智能体为整批任务编写的共享背景，以及你项目的上下文文件。如果某项约束很重要，请在提示词中说明，以便主智能体将其传达下去。
- **有些模型只有在明确要求时才会委派工作。** 要推动主智能体进行委派，请将 `task.eager` 设置为 `preferred` 或 `always`（`/settings`，**Tasks** 选项卡，**Prefer Task Delegation**）。

<a id="choose-an-agent"></a>

## 选择智能体

智能体是有名称的专门助手，包含指令、工具集和默认模型。在提示词中指定一个，或让主智能体选择。

| 智能体 | 用途 | 工具 | 默认模型 |
|---|---|---|---|
| `task` | 通用的多步骤工作。默认选择。 | 全部 | `task` 角色 |
| `sonic` | 不需要太多推理的机械性编辑和数据收集。 | 全部 | `smol` 角色 |
| `scout` | 快速研究代码库，并返回精简摘要。 | 读取、搜索和网页搜索。不能编辑。 | `smol` 角色 |
| `reviewer` | 针对质量和安全性的代码审查。 | 读取、搜索、shell 和语言服务器。没有编辑工具。 | `slow` 角色 |
| `security-reviewer` | 有证据支持的漏洞发现。 | 读取、搜索和语言服务器。不能编辑。 | 你会话的模型 |

例如：“让 scout 梳理我们读取 `AUTH_TOKEN` 的所有位置，然后让 reviewer 检查差异。”智能体名称区分大小写。

`smol` 和 `slow` 等角色指向你选择的模型。参见[模型与角色](./roles.md)。

<a id="run-a-subagent-on-a-specific-model"></a>

### 使用指定模型运行子智能体

在提示词中输入 `^`，选择模型，然后补完句子：

```text
Have ^ review this change while you keep fixing the tests.
```

输入 `^` 会打开模型选择器，并将所选模型作为标签插入。omp 会使用该模型运行一个通用子智能体。

<a id="watch-and-steer-subagents"></a>

## 观察和引导子智能体

子智能体运行时，提示词上方固定显示的 **Subagents** 列表会展示每个活动智能体。要查看完整情况，请打开 **Agent Hub**：

| 输入 | 作用 |
|---|---|
| `Alt+A` 或 `Ctrl+S` | 打开或关闭 Agent Hub。 |
| `/hub`（别名 `/subagents`） | 打开 Agent Hub 并显示其活动日志。 |
| 在空提示词中连按两次 `←` | 当会话有可显示的智能体时，打开 Agent Hub。 |

每一行显示智能体的状态、任务或当前活动、模型，以及费用、耗时、请求数、工具调用数和 token 数。

| 状态 | 含义 |
|---|---|
| **running** | 智能体正在执行一个轮次。 |
| **idle** | 其轮次已完成。它仍保留在内存中，可以继续处理后续消息。 |
| **parked** | 空闲一段时间后已保存到磁盘。打开它或向它发送消息时会恢复。 |
| **aborted** | 已被终止。其对话记录会保留，你可以将其恢复。 |

在 Hub 中：

| 按键 | 操作 |
|---|---|
| `j` / `k`、`↑` / `↓` | 选择智能体。 |
| `Enter` | 打开选中的智能体。 |
| `t` | 在平铺列表和父子树状视图之间切换。 |
| `/` | 按名称筛选智能体。 |
| `1` / `2` | 在智能体列表和活动日志之间切换。 |
| `Tab` | 在窄终端中显示详情面板。 |
| `r` | 恢复已停驻或已终止的智能体。 |
| `x` | 终止选中的智能体。立即生效。 |
| `Esc` | 清除筛选条件，然后关闭 Hub。 |

<a id="talk-to-one-subagent"></a>

### 与单个子智能体对话

在某个智能体上按 `Enter`，将焦点切换到它。此时，对话记录、状态行和提示词都属于该子智能体：

- 输入消息并按 `Enter`。正在运行的智能体会在下一步收到引导。空闲的智能体会开始一个后续轮次。已停驻的智能体会先恢复。
- 使用 `/switch` 或 `/effort` 更改其模型或思考级别。更改仅适用于该子智能体。
- `/tools`、`/context`、`/stats` 和 `/dump` 等会话命令会报告当前焦点子智能体的信息。
- 在提示词为空时按 `Esc`，或连按两次 `←`，返回主会话。这不会中断子智能体。

要在不离开主视图的情况下向子智能体发送消息，请以 `@` 开始撰写，选择智能体，然后在后面输入消息。

优先向同一个智能体发送后续消息，而不是启动新的智能体：它已经掌握了上下文。

<a id="adjust-the-pinned-list"></a>

### 调整固定列表

| 设置 | 默认值 | 作用 |
|---|---|---|
| `display.pinnedAgents` | `collapsed` | `collapsed` 显示少量行并提供展开控件，`full` 列出所有智能体，`off` 隐藏列表。 |
| `display.subagentLivePreview` | `false` | 在每行下方添加第二行，显示智能体当前的工具调用。 |
| `tui.mouse` | `false` | 允许点击子智能体卡片或固定行，将焦点切换到该智能体。启用时，使用 `Shift`+拖动来选择文本。 |

<a id="background-jobs-and-waiting"></a>

## 后台作业与等待

子智能体作为后台作业运行。主智能体会立即收到确认，继续处理其他工作，并在每个结果准备就绪时收到结果。当没有其他事情可做时，它会等待下一个结果，而不是轮询。耗时较长的 shell 命令也可以以同样的方式作为后台作业运行；参见[文件与 shell](./files.md)。

| 命令 | 作用 |
|---|---|
| `/jobs` | 显示正在运行和最近完成的后台作业。 |
| `/jobs full` | 同上，但显示完整命令行。 |
| `/jobs kill <id>` | 取消一个正在运行的作业。 |
| `/jobs kill all` | 取消所有正在运行的作业。 |
| `/pause` | 冻结所有智能体（主智能体、子智能体、advisor），直到你恢复运行。 |

要让每次委派都阻塞，直到其子智能体完成，请将 `async.enabled` 设置为 `false`。

<a id="see-which-model-ran-a-subagent"></a>

## 查看子智能体使用的模型

- Agent Hub 会显示每个智能体的角色及其最终解析到的模型。
- 主智能体收到的每个结果都会注明实际处理该任务的模型，以及该模型是否为回退模型，因此你可以询问“每个子智能体分别使用了哪个模型？”
- 要在对话记录中每个子智能体的状态行上显示模型 ID，请启用 `task.showResolvedModelBadge`（`/settings`，**Appearance** 选项卡，**Show Resolved Model Badge**）。

要更改某个智能体的模型，请打开 `/agents`，选择该智能体，然后设置其模型。该选择优先于智能体自身的默认值。

<a id="keep-parallel-edits-apart"></a>

## 隔离并行编辑

默认情况下，每个子智能体都与你在同一个检出目录中编辑。这很快，但两个智能体编辑同一个文件时，可能会相互覆盖。为每个智能体分配各自负责的文件。

要实现更强的隔离，可以让子智能体在仓库的隔离副本中工作：

1. 打开 `/settings`，转到 **Tasks** 选项卡，然后启用 **Allow Isolated Subagents**（`task.isolation.enabled`）。
2. 明确提出要求：“让这三个负责实现的子智能体以隔离方式运行。”

隔离按任务设置。主智能体会标记每个应使用独立副本的任务；其余任务仍使用共享检出目录。隔离的子智能体成功完成后，omp 会将其更改应用回你的检出目录。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `task.isolation.enabled` | `false` | 允许隔离任务。未标记为隔离的任务仍共享你的检出目录。 |
| `task.isolation.apply` | `true` | 将成功完成的隔离更改应用到你的检出目录。关闭后，将其保留为补丁或分支产物。 |
| `task.isolation.merge` | `patch` | `patch` 应用合并后的差异。`branch` 按任务提交并合并。 |
| `isolation.backend` | `auto` | 创建副本的方式。`auto` 会选择文件系统支持的最佳方法。 |
| `worktree.base` | 未设置 | 隔离副本的存放位置。未设置时使用 `~/.omp/wt`。 |

限制：

- 隔离需要 Git 仓库，并且在[计划模式](./plan.md)下不可用。
- 两个隔离子智能体如果更改了相同的行，在应用更改时仍会发生冲突。应先划分负责范围。
- 隔离将文件编辑分开。它不是安全沙箱：隔离子智能体仍然可以运行命令和访问网络。

<a id="let-subagents-start-their-own-subagents"></a>

## 允许子智能体启动自己的子智能体

默认情况下不允许。`task.maxRecursionDepth` 从你的会话开始计算代数：

| 值 | 效果 |
|---|---|
| `0` | 完全不允许子智能体。 |
| `1`（默认值） | 你的会话可以启动子智能体。它们不能启动自己的子智能体。 |
| `2`、`3` | 再增加一层或两层。 |
| `-1` | 不设限制。 |

只有在子智能体的工作确实是协调时，才提高该值。每增加一层都会成倍增加费用。

<a id="limits-and-cost"></a>

## 限制与费用

每个子智能体都是独立的模型会话，因此并行工作会成倍增加请求数和费用。Agent Hub 顶部会汇总所有智能体的用量。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `task.maxConcurrency` | `32` | 同时运行的子智能体数量。超出的子智能体会排队。`0` 表示不设限制。 |
| `task.softRequestBudget` | `200` | 在 omp 要求子智能体收尾之前，它可以发出的请求数。达到预算的 1.5 倍时，omp 会停止它并获取其部分发现。`0` 禁用此保护措施。`scout` 和 `sonic` 的上限为 100。 |
| `task.maxRuntimeMs` | `0` | 每个子智能体的实际运行时长上限，单位为毫秒。`0` 表示不设限制。 |
| `task.agentIdleTtlMs` | `420000` | 空闲子智能体在停驻前保留在内存中的时长（7 分钟）。`0` 使空闲智能体保持活动状态，直到退出。 |
| `task.maxRecursionDepth` | `1` | 允许的子智能体代数。 |
| `task.eager` | `default` | 推动主智能体委派工作的力度：`default`、`preferred` 或 `always`。 |
| `async.enabled` | `true` | 在后台运行子智能体和耗时较长的命令。 |

子智能体没有可向你提问的提示词输入区，因此不会为每次调用的审批而停下。请限定每项任务的范围，并优先使用 `scout` 等只读智能体进行研究。参见[工具审批](./approvals.md)。

<a id="work-with-agents-in-other-omp-sessions"></a>

## 与其他 omp 会话中的智能体协作

在同一台机器上运行的 omp 会话可以相互发现。你的智能体可以读取另一个会话的智能体输出，并向其发送消息，例如询问正在处理 API 的会话做了哪些更改。

在提示词中输入 `@`，可引用同一项目中的活动 omp 会话。输入 `@chat:` 可包含其他项目的会话，这些会话会标注其文件夹。

此功能默认启用。要关闭它，请将 `task.crossInstance` 设置为 `false`（`/settings`，**Tasks** 选项卡，**Cross-Instance Agent Messaging**）。

<a id="define-your-own-agents"></a>

## 定义你自己的智能体

智能体定义是一个 Markdown 文件：frontmatter 中包含名称、描述、工具和模型，后面是指令。

```md
---
name: release-auditor
description: Check release readiness and report concrete blockers.
tools: read, grep, glob, bash
model: "@slow"
---

Inspect the assigned release scope. Report evidence and blockers. Do not edit files.
```

| 位置 | 范围 |
|---|---|
| `.omp/agents/*.md` | 当前项目。 |
| `~/.omp/agent/agents/*.md` | 你的所有项目。 |

当两个定义同名时，项目文件优先于用户文件，而这两者都优先于内置智能体。因此，你可以为某个仓库替换 `reviewer`。

在 `/agents` 中管理智能体：

| 按键 | 操作 |
|---|---|
| `Space` | 启用或禁用选中的智能体。 |
| `Enter` | 设置智能体的模型、Prewalk 或 Advisor。 |
| `Ctrl+R` | 编辑文件后重新加载定义。 |
| **New agent…** | 起草一个新定义。 |

你在 `/agents` 中做出的选择会保存到设置中，并优先于文件的 frontmatter。[编写子智能体](./subagent-authoring.md)介绍了每个 frontmatter 字段。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| omp 自己完成工作，而不是委派。 | 明确要求（“使用三个子智能体，每个负责一个软件包”），或将 `task.eager` 设置为 `preferred` 或 `always`。 |
| 无法识别指定名称的智能体。 | 打开 `/agents`。检查名称是否完全一致（区分大小写），以及智能体是否已启用。编辑文件后按 `Ctrl+R`。 |
| 子智能体一直排队。 | 正在运行的智能体数量已达到 `task.maxConcurrency`，或提供商正在限流。请等待，或减少智能体数量。 |
| 子智能体无法启动自己的子智能体。 | `task.maxRecursionDepth` 默认值为 `1`。将其设置为 `2` 或更高。 |
| 主智能体无法隔离任务。 | 启用 `task.isolation.enabled`，在 Git 仓库中运行，并退出计划模式。 |
| **Isolated subagent execution could not be prepared: …** | 消息会说明原因：没有 Git 仓库，或未提交的更改过大，无法创建快照。提交或清理后重试。 |
| 结果不完整。 | 子智能体达到了请求预算或运行时长上限，或被停止。在 Agent Hub 中打开它，并发送后续消息，说明剩余工作。 |
| Agent Hub 为空。 | 它仅显示当前会话的智能体。请恢复启动这些智能体的会话。 |

<a id="related"></a>

## 相关内容

- [编写子智能体](./subagent-authoring.md)：编写和调优你自己的智能体定义
- [Vibe 模式](./vibe.md)：让主会话专职指挥持久运行的工作智能体
- [Advisor](./advisor.md)：为会话或某个智能体添加审查模型
- [模型与角色](./roles.md)：选择 `task`、`smol` 和 `slow` 背后的模型
