---
description: "让强大的模型规划任务并开始执行，然后将剩余工作交给更快、更便宜的模型。许多任务需要在前期集中进行深入思考：找到正确的文件、理解设计、决定实现方案。"
---

# Prewalk

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/prewalk) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 让强大的模型规划任务并开始执行，然后将剩余工作交给更快、更便宜的模型。

许多任务需要在前期集中进行深入思考：找到正确的文件、理解设计、决定实现方案。在此之后，剩余的编辑工作就比较常规了。Prewalk 在这个节点拆分任务。当前模型读取代码、编写待办列表，并进行首次编辑。随后 omp 将会话切换到更快的模型，由它逐项完成列表中的工作。

每个任务只交接一次，并且始终在同一会话中进行，因此更快的模型可以看到规划模型所做的一切。

Prewalk 不同于[计划模式](./plan.md)，后者要求你在进行任何编辑之前批准计划；它也不同于回退机制，后者只在模型失败时才切换模型。Prewalk 默认关闭。

<a id="try-it-on-one-task"></a>

## 在单个任务上试用

发送任务之前，运行：

```text
/prewalk
```

omp 会确认目标模型：

```text
Prewalk on: switching to openai/gpt-5-mini at the next edit/write (todo-gated).
```

现在发送提示词。当前模型会进行规划并编写待办列表。在它首次编辑文件时，omp 会切换模型并告知你：

```text
Prewalk: switched to openai/gpt-5-mini after first edit call.
```

目标默认为你的 `smol` 角色。要为本次交接选择其他目标，请指定模型名称，或使用 `@` 指定角色：

```text
/prewalk openai/gpt-5-mini
/prewalk @task
```

<a id="when-the-handoff-happens"></a>

## 何时进行交接

必须依次发生以下两件事：

1. 规划模型创建待办列表。omp 会提示它先进行规划。
2. 规划模型首次编辑或写入文件。

omp 会在该步骤结束时切换模型。读取文件、搜索和运行命令都不会触发交接。

切换后，本次 prewalk 即告用尽。会话会继续使用目标模型，直到你更改模型或运行 `/prewalk restart`。

如果你在切换过程中自行选择模型或思考级别，将以你的选择为准，omp 会报告 **Prewalk：已取消切换 …**。

<a id="prewalk-commands"></a>

## Prewalk 命令

| 命令 | 作用 |
|---|---|
| `/prewalk` | 启用从当前模型到 `prewalk.into` 的待触发交接。 |
| `/prewalk <model-or-role>` | 改为启用到该目标的待触发交接。 |
| `/prewalk restart` | 交接后，返回规划模型（`prewalk.from`），并再次启用待触发交接。在下一个大型任务之前使用。 |
| `/prewalk restart <from> <into>` | 作用相同，但仅为本次命令指定规划模型和目标。 |
| `/prewalk off` | 取消待触发的交接。当前模型不变。 |

<a id="use-prewalk-for-every-session"></a>

## 为每个会话使用 prewalk

在 `/settings` 的 **Model** 选项卡中打开 **Enable Prewalk**，或从 shell 中设置：

```sh
omp config set prewalk.enabled true
```

此后，每个新会话都会在启动时启用待触发交接。要在一个模型上规划、在另一个模型上实现，请在 `~/.omp/agent/config.yml` 中设置交接两端的模型：

```yaml
prewalk:
  enabled: true
  from: "@slow"
  into: "@default"
```

`/new` 会开始新一轮流程：omp 返回规划模型，并再次启用待触发交接。恢复旧会话不会重新启用它。

对于单次启动，改用标志：

| 标志 | 作用 |
|---|---|
| `--prewalk` | 为本次会话启用待触发的 prewalk。 |
| `--prewalk-into <model-or-role>` | 使用此目标启用待触发的 prewalk。 |
| `--no-prewalk` | 启动时不启用 prewalk，即使 `prewalk.enabled` 已打开。 |

<a id="let-omp-decide-per-task"></a>

## 让 omp 按任务决定

并非所有任务都适合 prewalk。单行修复没有值得交接的规划阶段，而微妙的并发错误则需要强大的模型全程参与。使用 `prewalk.auto` 时，omp 会评估你发送的每个新任务，并仅在任务适合时启用待触发交接。

| `prewalk.auto` | 作用 |
|---|---|
| `off`（默认） | 从不评估任务。 |
| `suggest` | 评估每个任务并显示判定结果。不做任何更改。 |
| `on` | 任务适合时，启用从当前模型到 `prewalk.autoTarget` 的待触发交接。 |
| `escalate` | 任务适合时，先将任务转到 `prewalk.from` 进行规划，再从那里交接。 |

先使用 `suggest`，看看 omp 如何评估你的提示词：

```text
Auto-prewalk: prewalk 0.84
Auto-prewalk: primary (prewalk 0.18)
Auto-prewalk: direct (prewalk 0.06)
Auto-prewalk: prewalk 0.55 (below threshold)
```

| 判定结果 | 含义 |
|---|---|
| `prewalk` | 深入思考集中在前期，剩余工作范围明确。适合交接。 |
| `primary` | 全程都需要强大的推理能力。继续使用当前模型。 |
| `direct` | 无需规划：只是一个问题，或一项要求完整明确的小改动。 |

只有当 `prewalk` 以至少 0.70 的分数胜出时，omp 才会启用待触发交接。存在疑问时，它不会采取行动，因为错误交接的代价高于错过一次交接。

自动交接只属于一个任务。当你发送下一个任务时，omp 会返回该任务开始时使用的模型，并重新评估。如果你在交接后自行选择模型，会话会继续使用你选择的模型。

`prewalk.autoTarget` 用于设置自动交接的目标。默认为你的 `smol` 角色。

> **注意：** 自动模式需要评判模型：这是一种专门用于返回带评分判定结果的模型，需分配给 `judge` 角色。将聊天模型分配给该角色不算满足要求。没有评判模型时，omp 不会进行任何评估，也不会显示任何结果。参见[模型与角色](./roles.md)。

<a id="escalate-hard-tasks-to-a-stronger-model"></a>

## 将困难任务升级到更强大的模型

使用 `escalate`，你可以在日常工作中使用快速模型，仅在需要时借助更强大的模型规划任务：

```yaml
prewalk:
  auto: escalate
  from: "anthropic/claude-opus-4-5"
  autoTarget: "@initial"
```

当任务适合时：

1. omp 会在任务开始前切换到 `prewalk.from` 中的模型。
2. 该模型进行规划并完成首次编辑。
3. omp 交接给 `prewalk.autoTarget`。特殊值 `@initial` 表示“此任务开始时使用的模型和思考级别”，因此会话最终会回到你的日常模型。

不适合的任务会全程使用你的日常模型。

`@initial` 仅适用于 `escalate`。在 `on` 下，omp 会警告一次，然后改为交接给你的 `smol` 角色。

<a id="use-prewalk-in-subagents"></a>

## 在子智能体中使用 prewalk

子智能体有自己的 prewalk 开关，与会话的开关相互独立。打开 `/agents`，在某个智能体上按 `Enter`，然后将其 prewalk 设置为开启、关闭或某个目标模型。要仅为通用 `task` 智能体开启此功能，请在 `/settings` 中启用 **Generic Task Prewalk**（`task.prewalk`）。参见[子智能体](./subagents.md)。

<a id="settings"></a>

## 设置

以下所有设置都位于 `/settings` 的 **Model** 选项卡中，在 **Prewalk** 下。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `prewalk.enabled` | `false` | 在每个新会话中启用待触发的 prewalk。 |
| `prewalk.into` | `@smol` | `/prewalk`、`--prewalk` 和 `prewalk.enabled` 交接到的模型或角色。 |
| `prewalk.from` | `@default` | 规划模型或角色。`/prewalk restart` 会返回该模型或角色，`escalate` 则使用它进行规划。 |
| `prewalk.auto` | `off` | 评估每个任务：`off`、`suggest`、`on` 或 `escalate`。 |
| `prewalk.autoTarget` | `@smol` | 自动交接的目标模型或角色。`@initial` 会交还给起始模型（仅限 `escalate`）。 |

以 `@` 开头的值表示角色。其他值都表示模型，例如 `openai/gpt-5-mini`。

<a id="limits"></a>

## 限制

- **每个任务只交接一次。** Prewalk 不会在一个任务内来回切换。
- **以你的选择为准。** 通过 `/prewalk`、`--prewalk` 或 `prewalk.enabled` 启用的待触发交接，绝不会被自动交接替换。`/prewalk off` 和 `--no-prewalk` 也会阻止自动模式介入会话，直到 `/new`。
- **只评估你自己的任务。** 自动模式会跳过引导消息、“ok”之类的简短回复、计划模式和子智能体。
- **目标必须可用。** 如果目标模型没有可用的登录凭据，omp 会发出警告并继续使用当前模型。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| **Prewalk 未启用待触发交接：…** | 目标未能解析为可用模型。检查 `/model` 中的 `smol` 角色，或使用 `/prewalk <model-or-role>` 指定目标。 |
| **自动 prewalk 未启用待触发交接：目标 …** | `prewalk.autoTarget` 未能解析为可用模型。修正该设置或它所指向的角色。 |
| **Prewalk：目标 … 已与当前模型和思考级别一致；无需切换。** | 规划模型和目标相同。先切换到更强大的模型，或选择不同的目标。 |
| **Prewalk：已为 … 启用待触发交接，正在等待首次编辑/写入。** | 已有交接等待触发。发送任务，或运行 `/prewalk off` 取消它。 |
| `prewalk.auto` 已开启，但从未报告任何结果。 | 未向 `judge` 角色分配评判模型。 |
| 模型始终不切换。 | 交接会等待待办列表创建完成，然后等待首次编辑。只读取内容或回答问题的任务永远不会触发交接。 |
| 恢复的会话未启用待触发的 prewalk。 | `prewalk.enabled` 仅为新会话启用待触发交接。在恢复的会话中运行 `/prewalk`。 |
| 下一个任务仍然使用快速模型。 | 你自行启用的交接不会被撤销。运行 `/prewalk restart`，以返回规划模型并启用下一次待触发交接。 |

<a id="related"></a>

## 相关内容

- [模型与角色](./roles.md)：设置 prewalk 使用的 `default`、`smol`、`slow` 和 `judge` 角色
- [计划模式](./plan.md)：在进行任何编辑之前审阅并批准计划
- [速度、用量与成本](./usage.md)：权衡速度与成本的其他方式
- [子智能体](./subagents.md)：在 `/agents` 中为每个智能体设置 prewalk
