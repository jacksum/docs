---
description: "在不修改文件的情况下探索变更，审阅计划并添加批注，然后选择如何将其交接给实施阶段。规划模式将决定构建什么与编辑代码分开。"
---

<a id="plan-mode"></a>

# 规划模式

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/plan) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 在不修改文件的情况下探索变更，审阅计划并添加批注，然后选择如何将其交接给实施阶段。

规划模式将决定构建**什么**与编辑代码分开。适用于跨文件重构、不熟悉的代码库、存在顺序约束的迁移，或任何你希望在变更写入磁盘前先行审阅的设计。在规划期间，omp 以只读方式检查项目，并将 Markdown 计划写入会话产物；未经批准就退出，不会改变工作树中的任何内容。

对于简单明确的小改动，跳过规划模式，使用普通轮次即可。如果你希望由强大的模型进行规划，然后自动交接给更快的模型，而不经过人工审阅界面，请改用 [Prewalk](./prewalk.md)。

带上你的目标和约束启动规划模式：

```text
/plan Replace the in-memory job queue with Postgres. Preserve the public API, include a rollback path, and call out every migration step.
```

你也可以直接运行不带参数的 `/plan`，或按 `Alt+Shift+P`，在输入请求之前进入规划模式。状态行会显示 **Plan**；如果配置了 `plan` 模型角色，omp 会切换到该角色；下一个轮次将进行调查并起草计划，而不是编辑文件。

<a id="from-request-to-reviewed-plan"></a>

## 从请求到经过审阅的计划

1. **描述预期结果和约束。** 说明不可妥协的行为、关键文件，以及如何验证是否成功。
2. **让 omp 进行调查。** 它会读取代码、运行只读检查，并起草结构化的 Markdown 计划。
3. **审阅草稿。** 计划准备好后，omp 会打开全屏的 **Plan Review（计划审阅）**界面。如果 `completion.notify` 为 `on`（默认值），omp 还会通知你有一份计划等待批准。计划审阅期间会暂停自动上下文压缩，因此它绝不会打断你。
4. **批注、编辑或批准。** 为特定章节或行添加评论以完善计划，直接编辑 Markdown，或批准计划以开始实施。

在规划模式下，你随时可以使用 `/plan-review` 重新打开最新草稿。

<a id="review-and-approve-the-plan"></a>

## 审阅并批准计划

你的批准选项决定有多少规划上下文会带入实施阶段。它不会改变已批准的计划本身。

| 选项 | 会发生什么 | 适用情况 |
| --- | --- | --- |
| **Approve and execute（批准并执行）** | 退出规划模式，启动一个新会话，并且只将已批准的计划交给执行模型。 | 计划本身已包含完整信息，你希望为实施留出尽可能多的上下文空间。 |
| **Approve and compact context（批准并压缩上下文）** | 退出规划模式，将规划讨论压缩为以计划为重点的摘要，然后在当前会话中实施。 | 某些探索细节很重要，但完整对话记录会带来噪声或较高开销。 |
| **Approve and keep context（批准并保留上下文）** | 退出规划模式，在当前会话中实施，并完整保留规划对话记录。显示执行模型的大致上下文用量。 | 决策依赖讨论中的细微差别，而计划文本并未包含这些内容。 |
| **Refine plan（完善计划）** | 将你的评论和批注发回，进行另一个规划轮次。不执行任何操作。 | 方案、范围或顺序需要进一步推敲。 |
| **Save（保存）** | 提示输入文件路径，将当前计划（包括在审阅中所做的编辑）写入磁盘，并保持 Plan Review 打开。 | 你希望先在磁盘上保存一份持久的计划副本，再决定下一步做什么。 |

只有当对话已经超过执行模型上下文窗口的 95% 时，**Approve and keep context（批准并保留上下文）**才会被禁用；此时请改选 **Approve and compact context（批准并压缩上下文）**或 **Approve and execute（批准并执行）**。

批准后会立即开始实施。如果会话尚未命名，omp 会根据计划标题为其命名；你自行设置的名称会被保留。

<a id="choose-the-implementation-model"></a>

### 选择实施模型

当至少有两个已配置的角色模型可用时，Plan Review 会显示 **continue with（使用此模型继续）**模型选择器（初始选择为 `default`）。当焦点位于操作区时，按 `Left`/`Right`，或在 Tern 中点击模型菜单，即可选择由哪个角色执行计划。如果只能解析到一个角色，则隐藏选择器，omp 会恢复进入规划模式前使用的模型。

<a id="annotate-comment-and-edit-in-plan-review"></a>

## 在 Plan Review 中添加批注、评论和编辑

你可以直接针对计划提供反馈，而不必在聊天中概述行号。只要添加了至少一条评论或批注，主要操作就会切换为 **Refine plan（完善计划）**，这样按 `Enter` 就会将所有备注一并发回。

- **在普通终端中**：将焦点移至 Contents（目录）侧边栏中的某个章节，或计划正文中的某一行，然后按 `a` 添加备注，或按 `e` 编辑现有备注。
- **在 [Tern](./tern.md) 中**：双击计划文档以直接编辑 Markdown，或选中任意文本以附加页边评论。

| 控件 | 作用 |
| --- | --- |
| `Up`/`Down`、`Enter` | 在各项之间移动，并确认高亮显示的选项。 |
| `Tab` / `Shift+Tab` | 在 Contents 侧边栏、计划正文和操作区之间移动焦点。 |
| `Left` / `Right` | 更改 **continue with** 执行模型（焦点位于操作区时），或在 Contents 与正文之间移动。 |
| `PageUp` / `PageDown`、`Shift+Up` / `Shift+Down` | 滚动浏览较长的计划。 |
| `a` | 为当前聚焦的章节或可见的计划行添加批注。 |
| `e` | 编辑或删除现有批注（保存空备注会将其删除）。 |
| `d` 或 `Delete` | 删除 Contents 侧边栏中选中的章节。 |
| `u` | 撤销最近一次章节删除或批注更改。 |
| `c` | 将当前计划复制到剪贴板。 |
| `Ctrl+G` | 在 `$VISUAL` 或 `$EDITOR` 中打开计划（使用你的 `app.editor.external` 绑定）。 |
| `Escape` | 关闭 Plan Review，但不批准计划，也不退出规划模式。 |

当计划至少包含两个标题时，Contents 侧边栏会出现（在 Tern 中，当页边显示行内评论时会隐藏）。按 `Escape` 后再用 `/plan-review` 重新打开时，章节编辑、外部编辑器中的更改和批注都会保留。

如果你希望通过普通聊天消息而不是批注来完善计划，请按 `Escape` 关闭 Plan Review，然后在输入框中输入后续请求：

```text
Keep the database schema, but revise the rollout so old and new workers can run together for one deploy.
```

<a id="pause-resume-or-leave"></a>

## 暂停、恢复或退出

`/plan` 是一个有状态的切换命令：

1. 规划模式处于活动状态时，再次运行 `/plan` 可将其暂停。如果已有草稿，omp 会要求确认。状态行会变为 **Plan paused**，恢复普通工具和你之前使用的模型，不会执行任何操作。
2. 暂停期间，运行 `/plan <follow-up>` 可重新进入规划模式，并立即提交该后续请求。
3. 暂停期间，再运行一次不带参数的 `/plan`，即可完全关闭规划模式并清除暂停状态。

规划模式不能与 [Goal 模式](./goal.md)或 [Vibe 模式](./vibe.md)同时运行。切换之前，请先退出当前处于活动状态或暂停状态的模式。

<a id="configure-the-planner-and-autosave"></a>

## 配置规划模型和自动保存

规划模式默认已启用，但启动时不处于开启状态。进入时，omp 会临时切换到你的 `modelRoles.plan` 模型（包括其配置的思考级别），并在退出时恢复之前的模型，除非你在 Plan Review 中选择了执行角色。

```yaml
plan:
  enabled: true
  defaultOnStartup: false
  autosave: true
  autosaveDir: .omp/plans

modelRoles:
  plan: anthropic/claude-opus-4-5:high
```

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `plan.enabled` | `true` | 启用 `/plan` 和规划模式。 |
| `plan.defaultOnStartup` | `false` | 在规划模式下启动每个新的交互式会话（不影响恢复的会话）。 |
| `plan.autosave` | `false` | 规划模式完成时，自动将已批准的计划写入磁盘。 |
| `plan.autosaveDir` | 未设置（`<project>/.omp/plans/`） | 自动保存计划的目录。支持 `~`、绝对路径和相对于项目的路径。 |
| `modelRoles.plan` | 未设置 | 规划时使用的模型及可选的思考级别。未设置时保留当前模型。 |
| `completion.notify` | `on` | 在轮次结束或计划准备好等待批准时发送通知。 |

在 shell 中，`omp --plan <model-id>` 或 `PI_PLAN_MODEL=<model-id>` 会为本次启动选择 `plan` 角色模型，但不会进入规划模式。对于无需审阅界面即可规划并执行的无界面自动化，请使用 `omp --plan-yolo`（参见[无界面与 CI](./headless.md)）。

<a id="limits-and-troubleshooting"></a>

## 限制与故障排除

> **注意：** 规划对 omp 而言是只读的，对你则不是。你自行运行的本地 `!` shell 命令仍然可以修改文件。

| 现象 | 解决方法 |
| --- | --- |
| **Plan mode is disabled（规划模式已禁用）** | 在 `/settings` 或 `config.yml` 中设置 `plan.enabled: true`，然后运行 `/plan`。 |
| **Exit goal mode first（请先退出 Goal 模式）**或 **Exit vibe mode first（请先退出 Vibe 模式）** | 先完成或放弃有冲突的模式。进入 Goal 模式之前，也必须完全清除暂停的计划状态。 |
| **No plan to review yet（尚无可审阅的计划）** | 等待规划轮次生成草稿，然后运行 `/plan-review`。 |
| **Approve and keep context（批准并保留上下文）**显示为灰色 | 对话用量超过执行模型上下文窗口的 95%。请选择压缩上下文或在新会话中执行。 |
| 批准后上下文压缩被取消 | 计划保持已批准状态，但不会开始执行。发送一条消息，即可从已批准的计划继续。 |
| `Ctrl+G` 未打开编辑器 | 在环境中设置 `$VISUAL` 或 `$EDITOR`，或使用行内批注和后续聊天消息。 |
| `plan.defaultOnStartup` 在 `-p` 或 JSON 模式下未触发 | 启动时进入规划模式仅适用于交互式会话，因为无界面运行没有审阅 UI。使用 `--plan-yolo` 可在无人值守的情况下先规划再执行。 |

<a id="related"></a>

## 相关内容

- [使用 omp](./using.md)：日常交互式工作流、引导和审批。
- [Prewalk](./prewalk.md)：无需暂停审阅，自动将模型从规划交接到构建。
- [目标与循环](./goal.md)：明确想要构建的内容后，开展自主多轮工作。
- [代码审查](./review.md)：审查差异、拉取请求和计划。
