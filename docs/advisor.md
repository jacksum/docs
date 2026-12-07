---
description: "为会话配备第二个模型，审查每一步操作，在错误造成高昂代价之前提醒主智能体。Advisor 是一个在会话运行期间持续观察的第二模型。"
---

# Advisor

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/advisor) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 为会话配备第二个模型，审查每一步操作，在错误造成高昂代价之前提醒主智能体。

Advisor 是一个在会话运行期间持续观察的第二模型。每一步结束后，它都会读取主智能体刚刚完成的操作，可以打开文件核查相关说法，并发回简短的意见：遗漏的要求、不存在的 API，或无法证明任何问题的测试。主智能体会权衡每条意见，并决定如何处理。

对于耗时较长或风险较高的工作、不熟悉的代码，或任何值得付出额外成本来获得独立意见的情况，都可以使用 Advisor。它不同于[代码审查](./review.md)，后者是在更改完成后运行一次；Advisor 则会在工作仍在进行时持续审查。

Advisor 默认关闭。

<a id="turn-it-on"></a>

## 启用

1. 运行 `/model`，为 **Advisor** 角色分配一个模型。
2. 运行 `/advisor on`。
3. 运行 `/advisor status`，确认它正在运行：

```text
Advisor is enabled (anthropic/claude-sonnet-4-5). Context: 12,400 / 200,000 tokens (6%). Spend: 11,900 input, 480 output, $0.0412.
```

`/advisor on` 仅对当前会话有效。要在每个会话中启用 Advisor，请在 `/settings`（**Model** 选项卡）中开启 **Enable Advisor**，或将以下内容添加到 `~/.omp/agent/config.yml`：

```yaml
modelRoles:
  advisor: anthropic/claude-sonnet-4-5:medium

advisor:
  enabled: true
```

如果未给 `advisor` 角色分配模型，omp 会使用 `slow` 角色，再使用其内置的高能力模型列表。Advisor 默认以 `medium` 级别思考，除非模型选择器指定了其他级别。

<a id="read-the-advisors-notes"></a>

## 阅读 Advisor 的意见

意见会显示在会话记录中，每条意见都有一个严重级别：

| 严重级别 | 含义 | 处理方式 |
|---|---|---|
| `nit` | 清理事项或低风险的边界情况。 | 在下一步静默添加。绝不中断。 |
| `concern` | 确实存在的风险、遗漏的约束，或很可能错误的方向。 | 引导主智能体。如果智能体已经给出最终回答，它会继续处理这条意见。 |
| `blocker` | 继续下去会浪费工作成果或产生有问题的结果。 | 立即中断主智能体，即使它正在执行某一步。 |

意见是建议，而不是来自你的指令。主智能体会被告知，要结合你的请求来权衡意见。

有三种情况会将意见作为卡片保留在会话记录中，而不立即采取行动。这条意见会随你的下一条消息一起发送给智能体。

- **你按下了 `Esc`。** Advisor 绝不会重新启动被你停止的智能体。
- **计划模式。** 只有你能推进计划。
- **智能体已完成，且意见低于继续执行阈值。** 请参阅下文的 `advisor.continueSeverity`。

<a id="control-the-advisor"></a>

## 控制 Advisor

| 命令 | 作用 |
|---|---|
| `/advisor` | 切换此会话中 Advisor 的启用状态。 |
| `/advisor on` | 在此会话中启用它，并重新加载其配置。 |
| `/advisor off` | 在此会话中停止它。 |
| `/advisor status` | 显示每个 Advisor 的状态、模型、上下文用量和成本。 |
| `/advisor dump` | 将 Advisor 的会话记录复制到剪贴板。 |
| `/advisor configure` | 打开多 Advisor 编辑器。 |

单独使用 `/advisor` 会切换启用状态，而不是查询状态。这些命令都不会更改已保存的设置。

对于单次无界面运行，传入 `--advisor`：

```sh
omp -p --advisor "Audit this migration plan and report the safest rollout."
```

运行会等待 Advisor 完成最终审查后才退出，因此可能比普通的 `-p` 运行更晚结束。请参阅[无界面与 CI](./headless.md)。

<a id="tune-how-often-it-speaks"></a>

## 调整发言频率

这些设置位于 `/settings` 的 **Model** 选项卡中，在 **Advisor** 下。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `advisor.enabled` | `false` | 在每个会话中启动 Advisor。 |
| `advisor.reviewMode` | `turn` | `turn` 会审查每一步。`agent-end` 会在智能体给出最终回答时审查一次。 |
| `advisor.reviewInterval` | `1` | 每隔 N 步审查一次。跳过的步骤会包含在下一次审查中。 |
| `advisor.continueSeverity` | `concern` | 使已完成的智能体继续执行的最低严重级别。`nit` 会在收到任何意见时继续执行。`blocker` 仅在存在阻断性问题时继续执行。 |
| `advisor.immuneTurns` | `3` | 中断后，在此数量的步骤内，后续问题会静默送达。阻断性问题仍会触发中断。 |
| `advisor.maxNotesPerUpdate` | `4` | 一次审查最多接受的非阻断性意见数量。 |
| `advisor.syncBacklog` | `off` | 主智能体是否等待 Advisor 跟上进度。`1`、`3` 或 `5` 会在 Advisor 落后相应次数的审查时，最多等待 30 秒。`strict` 会等待每一次计划的审查。 |
| `tier.advisor` | `none` | Advisor 请求的服务层级。`inherit` 跟随主模型，包括 `/fast`。 |

两种常见配置：

- **更省钱、更安静：** 将 `advisor.reviewMode` 设为 `agent-end`，并将 `advisor.continueSeverity` 设为 `blocker`。Advisor 会对每个已完成的回答审查一次，只有发现严重问题时才会重新开启处理。
- **先审查，再展示回答：** 将 `advisor.reviewMode` 设为 `agent-end`，并将 `advisor.syncBacklog` 设为 `strict`。智能体的最终回答会等待审查完成。

<a id="tell-the-advisor-what-to-watch-for"></a>

## 告诉 Advisor 要关注什么

将审查重点写入 `WATCHDOG.md` 文件。只有 Advisor 会读取它，因此不会占用主智能体的上下文。

```markdown
# Review priorities

Especially watch for:

- Writes that bypass the durable queue in `src/jobs/`.
- User-controlled text rendered without escaping.
- Schema changes without a backwards-compatible rollout.
- Claims of success that no test or command output supports.
```

omp 会加载在以下位置找到的每一个 `WATCHDOG.md`：

| 位置 | 范围 |
|---|---|
| `~/.omp/agent/WATCHDOG.md` | 你的所有项目。 |
| 当前目录及其逐级向上直到仓库根目录的每个父目录中的 `WATCHDOG.md` 或 `.omp/WATCHDOG.md` | 此项目。 |

各文件的内容会累加；距离最近的文件不会替换其他文件。像 `@docs/security-review.md` 这样的行会导入另一个文件。

列表内容要具体。“编写好代码”只会消耗 token，不会带来任何改变。

<a id="run-several-advisors"></a>

## 运行多个 Advisor

对于大多数工作，一个 Advisor 就足够了。如果你需要专业分工，例如一个负责架构，另一个负责安全，请运行 `/advisor configure`。编辑器会将名单保存到 `WATCHDOG.yml`，可以放在仓库根目录中，仅用于此项目，也可以放在 `~/.omp/agent/` 中，用于你的所有项目。

名单中的每个 Advisor 都有名称、独立的指令，还可以选择配置独立的模型、工具和审查频率：

```yaml
advisors:
  - name: Architecture
    model: anthropic/claude-sonnet-4-5:medium
    instructions: |
      Watch module boundaries and public API growth.

  - name: Final check
    reviewMode: agent-end
    instructions: |
      Review the complete answer. Stay silent unless you have concrete evidence of a problem.
```

未设置 `model` 的 Advisor 会使用 `advisor` 角色。在编辑器中保存的更改会立即生效。手动编辑文件后，请先运行 `/advisor off`，再运行 `/advisor on`。

默认情况下，Advisor 的工具是只读的：它可以读取和搜索文件。名单条目可以授予更多工具，包括编辑文件或运行命令的工具。

> **警告：** 拥有 `edit`、`write` 或 `bash` 的 Advisor 可以更改你的项目。你的审批设置仍然适用于它，但请仅向你信任的模型授予这些工具，并且仅在 Advisor 需要时才授予。

<a id="advise-a-subagent"></a>

## 为子智能体配备 Advisor

除非你主动启用，否则子智能体运行时不会配备 Advisor。打开 `/agents`，在某个智能体上按下 `Enter`，并将其 Advisor 设为开启、关闭或指定模型。此后，该类型的每个子智能体都会拥有自己的 Advisor。请参阅[子智能体](./subagents.md)。

<a id="cost-and-privacy"></a>

## 成本与隐私

- **成本。** Advisor 会发起自己的模型请求，并单独计费。`/advisor status` 会显示它已花费的金额。多个 Advisor 会使这部分成本成倍增加。
- **它能看到什么。** 你的提示词、主智能体的输出和推理、工具调用及其结果、项目的上下文文件，以及它打开的任何文件。在 omp 遮蔽其已知的秘密信息后，所有这些内容都会发送给 Advisor 模型的提供商。如果 Advisor 使用的供应商与主模型不同，你的代码就会发送给两家供应商。
- **会保留什么。** Advisor 的会话记录会随会话一起保存。它们在 Agent Hub 中显示为只读行。

请参阅[哪些内容会离开你的机器](./privacy.md)。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| **已启用 Advisor 设置，但未给 'advisor' 角色分配模型。** | 在 `/model` 中分配 **Advisor** 角色，并检查是否已登录提供商。然后运行 `/advisor on`。 |
| `/advisor status` 将某个 Advisor 显示为 `quota exhausted`。 | 其提供商已达到使用限额。为该角色选择其他模型，或为 `advisor` 角色添加回退模型（请参阅[模型与角色](./roles.md)），然后运行 `/advisor off` 和 `/advisor on`。 |
| `/advisor status` 将某个 Advisor 显示为 `error`。 | 连续请求失败导致它停止，以便主智能体能够继续执行。检查模型，然后运行 `/advisor off` 和 `/advisor on`。 |
| 较晚提出的问题没有重新启动智能体。 | 在你按下 `Esc` 后、在计划模式下，以及意见低于 `advisor.continueSeverity` 时，这都是预期行为。意见会随你的下一条消息一起发送。 |
| Advisor 中断得过于频繁。 | 提高 `advisor.immuneTurns`，将 `advisor.reviewMode` 切换为 `agent-end`，或缩小 `WATCHDOG.md` 的范围。 |
| 手动编辑 `WATCHDOG.yml` 后没有效果。 | 先运行 `/advisor off`，再运行 `/advisor on`。YAML 无效的文件会被跳过，并显示警告。 |

<a id="related"></a>

## 相关文档

- [代码审查](./review.md)：对已完成的更改运行一次性审查
- [模型与角色](./roles.md)：分配 `advisor` 角色及其回退模型
- [子智能体](./subagents.md)：为各个智能体配备自己的 Advisor
- [速度、用量与成本](./usage.md)：查看 Advisor 为会话增加的成本
