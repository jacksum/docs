---
description: "让 omp 跨多个轮次朝目标推进，按计划或条件重复提示词，或通过爬山优化改进可测量的指标。大多数任务只需一个轮次或简短的来回交互。"
---

<a id="goals--loops"></a>

# 目标与循环

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/goal) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 让 omp 跨多个轮次朝目标推进，按计划或条件重复提示词，或通过爬山优化改进可测量的指标。

大多数任务只需一个轮次或简短的来回交互。当工作需要多次迭代时，例如全仓库迁移、反复检查直到命令通过，或优化某项指标，请使用 omp 的一种自主循环，而不是手动重复发送提示词。

<a id="choose-the-right-autonomy-loop"></a>

## 选择合适的自主循环

| 你想要…… | 使用 | 如何决定停止 |
| --- | --- | --- |
| 完成具有明确终点的多步骤工程目标 | `/goal` 或 `/guided-goal` | omp 验证每项交付成果并完成目标、达到你的 token 预算，或你暂停/丢弃目标 |
| 按次数、持续时间，或在 shell 命令通过期间/直到其通过为止重复一条提示词 | `/loop` | 次数或持续时间耗尽、`--until`/`--while` 条件触发，或你再次运行 `/loop` |
| 为 LLM 流程构建评测，并基于留出测试用例改进它 | `/ratchet` | 评测关卡报告进入平台期或完成，或你将其停止 |
| 根据可重复执行的 `./autoresearch.sh` 基准指标优化代码 | `/autoresearch` | 达到分段迭代上限（`max_iterations`）、`/autoresearch off`，或某个轮次未记录新的运行 |

如果你只想稍后发送一条提示词（例如，在速率限制重置之后），请使用[会话](./sessions.md)页面中的 `/schedule`。如果你想指挥一组并行的持久工作会话，请参阅 [Vibe 模式](./vibe.md)。

<a id="goal-mode-goal-and-guided-goal"></a>

## 目标模式（`/goal` 和 `/guided-goal`）

目标模式让 omp 围绕存储在会话中的持久目标，逐轮持续工作。请预先说明交付成果、验证检查和边界，然后添加 token 预算作为安全护栏：

```text
/goal Migrate the importer to streaming. Update every caller and user-facing doc, keep error behavior unchanged, and finish only after importer tests and typecheck pass.
/goal budget 200000
```

你也可以在 shell 中使用 `omp --goal "<objective>"` 以目标模式启动，或在会话中单独运行 `/goal` 来打开多行编辑器。

如果终点仍不明确，请从 `/guided-goal` 开始：

```text
/guided-goal Make authentication safer before launch
```

`/guided-goal [rough objective]` 会在聊天中向你提问，将你的回答转化为具体目标，并为你启动目标模式。

<a id="steer-inspect-and-stop-a-goal"></a>

### 引导、检查和停止目标

目标处于活动状态时，omp 会在每个有实质进展的轮次后短暂停顿，然后自动继续。在输入框中键入内容、附加图片或按 `Escape`，都会在下一轮开始前接管控制权。你随时可以通过普通消息进行引导。

| 命令 | 作用 |
| --- | --- |
| `/goal` | 存在目标时打开目标菜单，没有活动目标时打开目标编辑器。 |
| `/goal show` | 输出目标、状态、已用和剩余 token，以及活动时长。 |
| `/goal pause` | 停止自动继续，同时保留目标和用量计数器。 |
| `/goal resume` | 恢复已暂停的目标，并安排下一次继续执行。 |
| `/goal budget <N>` | 设置正整数形式的 token 总上限（保留已消耗的用量）。 |
| `/goal budget off` | 移除 token 上限（保留已消耗的用量）。 |
| `/goal set <objective>` | 启动目标，或替换活动目标，重置计数器且不设预算。 |
| `/goal drop` | 确认后永久移除目标。不提供 `/goal stop`。 |

在活动目标的某个轮次中按 `Escape`，会中断该轮次，并将目标保存为**已暂停**。运行 `/goal resume` 前，请检查尚未完成的编辑。已暂停的目标必须先恢复，才能更改其预算；若要开始其他目标，则必须先丢弃当前目标。

<a id="token-budgets-and-completion"></a>

### Token 预算与完成

> **警告：**token 预算是安全护栏，不是成功的定义。用量达到上限时，状态会变为 `budget-limited`，omp 会发送一个收尾轮次，总结进度和剩余工作。切勿将 `budget-limited`、收尾回复或错误视为完成。

目标模式默认没有 token 上限。在 `/goal budget <N>` 中，`N` 是目标的**总**预算，而不是在剩余额度上追加的 token。用量统计包括输入、输出和缓存写入 token（不包括缓存读取 token），正在执行的轮次可能在停止前超出确切的上限数值。要继续执行状态为 `budget-limited` 的目标，请使用 `/goal budget <N>` 设置更高的总预算，或使用 `/goal budget off` 移除上限。

当 omp 验证所有交付成果并完成目标时，你会看到 **Goal mode completed**，自动继续随即停止。上下文压缩会保留活动目标。冷启动后重新打开已持久化的会话时，先前处于活动状态的目标会恢复为**已暂停**，因此绝不会在无人看管时恢复执行。

<a id="goal-settings"></a>

### 目标设置

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `goal.enabled` | `true` | 允许 `/goal` 和 `/guided-goal`。 |
| `goal.statusInFooter` | `true` | 在状态行的目标指示器旁显示目标 token 用量。 |
| `goal.continuationModes` | `["interactive"]` | 允许在轮次之间自动继续的运行模式（`interactive`、`rpc`）。 |

目标模式不能与[计划模式](./plan.md)或 [Vibe 模式](./vibe.md)同时运行。

<a id="repeat-prompts-with-loop"></a>

## 使用 `/loop` 重复提示词

循环模式会捕获一条提示词，并在每个轮次后重新提交。可用于重复处理队列，或持续修复失败问题，直到检查通过。

```text
/loop 5 Fix the next failing migration test
/loop 30m Process the next item in TODO.md
/loop --until 'bun test src/auth' Fix the remaining auth test failures
/loop --while 'grep -q TODO src/api.ts' Resolve the next TODO in src/api.ts
```

支持的形式：

- `/loop`：启用无限循环；你发送的下一条普通提示词会成为重复执行的提示词。
- `/loop <prompt>`：立即使用 `<prompt>` 启动无限循环。
- `/loop <count> [prompt]`：在第一轮**之后**自动重新提交 `<count>` 次。
- `/loop <duration> [prompt]`：到达挂钟时间截止点后停止重新提交（`s`、`m`、`h`、复数形式、`1h30m`、`10 minutes`）。
- `/loop --until '<cmd>' [prompt]` / `/loop --while '<cmd>' [prompt]`：根据 shell 命令的退出状态决定是否执行每次重放。

<a id="how---until-and---while-decide"></a>

### `--until` 和 `--while` 如何判断

只看退出码（忽略标准输出）：

- 退出码 `0`：条件为真；`--until` 将条件视为已满足并停止循环；`--while` 执行下一次迭代。
- 退出码 `1`：条件为假；`--until` 执行下一次迭代；`--while` 正常停止循环。
- 任何其他退出码（例如 `2` 或 `127`）或超时：omp 会将条件命令本身视为故障，禁用循环并报告错误，而不是假装工作已成功。

条件命令在隔离的 shell 会话中运行，因此检查中的 `cd` 不会改变你当前会话的工作目录。

<a id="steer-and-stop-a-loop"></a>

### 引导和停止循环

- 在轮次**期间**按 `Escape` 可中止该轮次；循环仍保持启用。
- 在轮次**之间**按 `Escape` 可暂停循环并丢弃已捕获的提示词；你的下一条普通提示词会成为新的循环提示词。
- 再次运行 `/loop` 可完全禁用循环。

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `loop.mode` | `prompt` | 在迭代之间：`prompt` 在同一对话中继续，`compact` 先进行上下文压缩，`reset` 开始新会话。 |
| `loop.conditionTimeoutMs` | `30000` | 在判定条件失败之前，等待 `--until`/`--while` 的最长毫秒数（`0` 表示无限等待）。 |

如果两者均处于活动状态，`/loop` 优先于目标模式的自动继续。`loop.mode: reset` 不能在 Vibe 模式中使用。

<a id="hill-climb-llm-flows-with-ratchet"></a>

## 使用 `/ratchet` 对 LLM 流程进行爬山优化

`/ratchet` 为代码库中的 LLM 流程构建（或复用）评测套件，然后在无人看管的情况下进行爬山优化，仅保留能提高留出测试得分的更改：

```text
/ratchet Improve JSON extraction accuracy in src/extract.ts
```

ratchet 运行方式：

1. omp 读取你的代码，并发送一份澄清表单，涵盖流程、输入来源、目标、可编辑路径和停止规则。
2. 你需要明确批准三个检查点：输入、评分器和计划。
3. omp 在获批路径内每轮迭代一项更改，分析器只能检查训练用例，而评测关卡负责评估留出测试用例。未能在留出用例上取得更好成绩的更改会被拒绝。
4. 当评测关卡报告进入平台期或完成，或你使用 `Escape` 中断时，循环停止。

`/ratchet` 要求启用 `eval` 和 `task` 工具。构建和批准新的 ratchet 流程需要交互式会话；无界面会话只能继续执行其批准仍然有效的流程。

<a id="optimize-a-benchmark-metric-with-autoresearch"></a>

## 使用 `/autoresearch` 优化基准指标

`/autoresearch` 将会话转变为基准驱动的优化循环。omp 编写一个 `./autoresearch.sh` 脚本，使其以 `0` 退出并输出 `METRIC <name>=<value>`，然后运行脚本、记录指标、编辑代码，并重复这一过程。

```text
/autoresearch Reduce p95 query latency in src/search.ts
```

| 命令或按键 | 作用 |
| --- | --- |
| `/autoresearch <goal>` | 使用 `<goal>` 进入 autoresearch 模式，并开始设置运行框架。 |
| `/autoresearch` | 若 autoresearch 处于活动状态，则将其关闭；否则重新进入并恢复当前分支的实验。 |
| `/autoresearch off` | 停止 autoresearch 模式，同时保留已存储的运行记录和历史。 |
| `/autoresearch clear [--keep-tree\|--reset-tree]` | 关闭实验，移除运行框架文件（`autoresearch.sh` 等），并将工作树重置到基线，除非传入 `--keep-tree`。 |
| `Ctrl+X` / `Ctrl+Shift+X` | 切换 autoresearch 仪表板组件的显示状态，并打开其浮层。 |

在 Git 仓库中，`/autoresearch` 会创建并检出一个 `autoresearch/<goal>-<date>` 分支（除非你已位于 `autoresearch/*` 分支上）。它会拒绝存在未提交更改的工作树，或没有 `.git/` 的纯 Jujutsu 工作区。在 `autoresearch/*` 分支上，保留的运行会自动提交，而被丢弃或崩溃的运行会将工作树重置到 `HEAD`。

发送任何提示词都会在该轮次暂停循环，但不会关闭 autoresearch；下一次记录实验时会恢复循环。要永久停止，请运行 `/autoresearch off`。

> **警告：**`/autoresearch` 没有内置的 token、费用或挂钟时间预算，且每个分段的迭代上限默认为无限。在 `autoresearch/*` 分支上，被丢弃的运行会还原已跟踪的更改和未跟踪且未被忽略的文件（`git reset --hard` 和 `git clean`）。

<a id="what-autonomy-loops-do-not-change"></a>

## 自主循环不会改变什么

- **审批和安全规则仍然适用。** 这些模式都不会绕过[工具审批](./approvals.md)或受限文件夹。
- **不会自动提交（`/autoresearch` 除外）。** `/goal`、`/loop` 和 `/ratchet` 会将更改留在工作树中，除非你的提示词要求提交。
- **不能替代人工审查。** 交付前，请自行检查差异并运行发布或生产检查。
- **`/loop` 本身不会判断质量。** 如果没有 `--until` 或 `--while`，它只会重新提交你的提示词，直到次数耗尽或计时结束。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
| --- | --- |
| 在 `Escape` 或重新打开 omp 后，目标显示为**已暂停** | 检查尚未完成的更改，然后运行 `/goal resume`。 |
| 目标显示为 **budget-limited** | 运行 `/goal show`，然后使用 `/goal budget <N>` 提高总上限，或运行 `/goal budget off`。 |
| 活动目标不再自动继续 | 清除输入框中尚未发送的草稿或图片，或发送一条普通消息以恢复。 |
| 循环仍在重复，但其状态徽标消失了 | 在模式区域中，Plan、Prewalk、Goal 和 Vibe 的显示优先级更高。在自动补全中键入 `/loop` 以检查其状态，或运行 `/loop` 将其停止。 |
| `/loop --until` 立即停止并报错 | `0` 和 `1` 以外的退出码（或超时）会被视为检查故障，从而停止循环。请先在 shell 中测试该命令，或提高 `loop.conditionTimeoutMs`。 |
| `/ratchet` 提示缺少必需工具 | 为会话启用 `eval` 和 `task` 工具，然后再次运行 `/ratchet`。 |
| `/autoresearch` 拒绝启动 | 先提交或暂存未提交的更改；autoresearch 需要干净的 Git 工作树才能创建其 `autoresearch/*` 分支。 |

<a id="related"></a>

## 相关内容

- [计划模式](./plan.md)：在自主实现之前审查并批准方案。
- [使用 omp](./using.md)：引导、排队以及中断活动轮次。
- [Vibe 模式](./vibe.md)：指挥一组并行的持久工作会话。
- [工具审批](./approvals.md)：控制 omp 在循环期间可以自行运行哪些内容。
