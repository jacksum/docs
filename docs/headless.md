---
description: "从脚本或流水线运行 omp，将其答案输出到 stdout，并控制它在无人值守时可以执行哪些操作。传入 -p 时，omp 会在不启动终端 UI 的情况下运行。"
---

<a id="headless--ci"></a>

# 无界面与 CI

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/headless) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 从脚本或流水线运行 omp，将其答案输出到 stdout，并控制它在无人值守时可以执行哪些操作。

传入 `-p` 时，omp 会在不启动终端 UI 的情况下运行。它接收提示词，持续工作直到任务完成，打印答案，然后退出。可用于 shell 脚本、cron 作业、git 钩子和 CI。

一次无界面运行接收一个提示词，输出一个答案。如果你的程序需要保持会话打开并发送多个提示词、取消工作或回应审批请求，请使用 [RPC](./rpc.md)。如果你的程序是 Bun 应用程序，[SDK](./sdk.md) 可在同一进程中运行 omp。

```sh
omp -p "Summarize the last commit in two sentences"
```

答案输出到 stdout。进度和诊断信息输出到 stderr，以 `Working...` 开头。不会向 stdout 写入其他内容，因此你可以直接通过管道传递或捕获答案：

```sh
summary=$(omp -p "Summarize the last commit in two sentences")
```

<a id="choose-a-way-to-run-omp-without-the-ui"></a>

## 选择不使用 UI 运行 omp 的方式

| 你想要 | 使用 |
| --- | --- |
| 获取一个纯文本答案 | `omp -p "prompt"` |
| 记录进度、工具调用和 token 用量 | `omp --mode json "prompt"` |
| 保持一个会话打开并从程序中驱动它 | `omp --mode rpc`；参见 [RPC](./rpc.md) |
| 从 Bun 应用程序调用 omp | [SDK](./sdk.md) |
| 在编辑器内使用 omp | `omp acp`；参见[编辑器（ACP）](./acp.md) |

以下任一条件成立时，omp 都会以无界面方式运行：传入了 `-p`（`--print`）、传入了 `--mode`，或者 stdin 不是终端。在终端中仅运行 `omp "prompt"` 仍会打开交互式 UI。

<a id="give-omp-its-input"></a>

## 向 omp 提供输入

**提示词参数。** 用引号将其括起来，以便 shell 将其作为单个参数传递。

```sh
omp -p "List every TODO under src with its file and line"
```

**管道文本。** omp 将 stdin 读取到末尾，然后将你的提示词放在其后。仅使用管道就足以让运行采用无界面方式，但仍建议传入 `-p`，让脚本的意图清晰易读。

```sh
git diff main...HEAD | omp -p "Review this diff for bugs. Be specific."
```

**文件。** 在路径前加上 `@` 以附加文件。文本文件会添加到提示词中，图像则作为图像发送。

```sh
omp -p @error.log @screenshot.png "Why does the upload fail?"
```

**多个提示词。** 额外的参数会在同一会话中依次运行，因此后续提示词可以看到之前的答案。在文本模式下，只打印最后一个答案。

```sh
omp -p "Find the slowest test in tests/api" "Now explain why it is slow"
```

如果某个提示词参数是 `/compact`、`/handoff`、`/retry` 或 `/mcp reauth <name>`，它会作为对应命令运行，而不会发送给模型；如果提示词参数以 `/skill:<name>` 开头，则会运行对应技能。通过 stdin 或 `@file` 传入的文本绝不会被视为命令，其后的第一个提示词参数也始终会发送给模型。

<a id="choose-an-output-mode"></a>

## 选择输出模式

| `--mode` | stdout 包含的内容 | 适用场景 |
| --- | --- | --- |
| `text` | 纯文本形式的最终答案。这就是 `-p` 提供的内容。 | 需要答案的脚本 |
| `json` | 每行一个 JSON 对象：先是会话头，然后是每个事件 | 日志、仪表板、提取工具调用或用量 |
| `rpc`、`rpc-ui` | 双向协议，而非一次性运行 | 参见 [RPC](./rpc.md) |
| `acp` | Agent Client Protocol | 参见[编辑器（ACP）](./acp.md) |

<a id="text"></a>

### 文本

文本模式仅打印助手最终消息的文本。工具调用、中间消息和思考内容均不包含在内。添加 `--print-thoughts` 可包含思考块。

stderr 承载监看作业的人会想了解的信息：

- 第一轮开始时输出 `Working...`。
- 提供商请求失败且 omp 重试时输出 `Retrying (1/3): <reason>`。
- `Warning: ...` 行，例如 MCP 服务器未能连接时。
- 运行失败时的错误消息。在这种情况下，stdout 保持为空。

<a id="json-event-stream"></a>

### JSON 事件流

JSON 模式会在每个事件发生时将其打印出来。将其重定向到文件，并使用 `jq` 读取：

```sh
omp --mode json "Find every TODO under src" > run.jsonl
```

事件流如下所示。这里的消息仅保留了主要字段，`agent_end` 的 `messages` 数组留空。

```json
{"type":"session","version":3,"id":"019c625b-b900-7000-8000-000000000001","timestamp":"2026-11-18T10:12:03.000Z","cwd":"/home/me/api"}
{"type":"agent_start"}
{"type":"turn_start"}
{"type":"message_end","message":{"role":"assistant","content":[{"type":"toolCall","id":"toolu_01","name":"grep","arguments":{"pattern":"TODO","path":"src"}}],"stopReason":"toolUse"}}
{"type":"tool_execution_start","toolCallId":"toolu_01","toolName":"grep","args":{"pattern":"TODO","path":"src"}}
{"type":"tool_execution_end","toolCallId":"toolu_01","toolName":"grep","result":{"content":[{"type":"text","text":"src/app.ts:14: // TODO retry"}]}}
{"type":"turn_start"}
{"type":"message_update","assistantMessageEvent":{"type":"text_delta","contentIndex":0,"delta":"There is one TODO"}}
{"type":"message_end","message":{"role":"assistant","content":[{"type":"text","text":"There is one TODO: src/app.ts:14."}],"stopReason":"stop"}}
{"type":"agent_end","messages":[],"isTerminal":true,"yielded":true}
```

| 行 `type` | 它传达的信息 |
| --- | --- |
| `session` | 第一行。包含会话的 `id`、`cwd` 和格式 `version`。将 `id` 与 `--resume` 配合使用。 |
| `agent_start`、`agent_end` | 一次运行已开始或停止。`agent_end` 带有 `isTerminal: false` 表示运行会继续，例如在重试后或后台作业返回结果时。最后一个 `agent_end` 带有 `isTerminal: true`。 |
| `turn_start`、`turn_end` | 一次模型响应及其后的工具结果。 |
| `message_start`、`message_end` | 一条完整的用户消息、助手消息或工具结果消息。助手消息上的 `message_end` 包含 `usage` 和 `stopReason`。 |
| `message_update` | 仅包含流式增量：`text_delta`、`thinking_delta`，或一个 `toolcall_start` / `toolcall_delta` / `toolcall_end` 步骤。完整消息会在 `message_end` 中到达。 |
| `tool_execution_start`、`tool_execution_update`、`tool_execution_end` | 工具调用已开始、报告了进度或已完成。结束事件包含 `result` 和 `isError`。 |
| `auto_retry_start`、`auto_retry_end` | omp 正在重试失败的提供商请求。 |
| `auto_compaction_start`、`auto_compaction_end` | omp 正在缩减上下文以继续运行。 |
| `notice` | 一条信息、警告或错误消息，包含 `level` 和 `message`。 |

新的事件类型会陆续出现。忽略你不处理的类型即可。

下面两个 `jq` 示例可满足大多数脚本的需求：

```sh
# The final answer
jq -rs '[.[] | select(.type == "message_end" and .message.role == "assistant")]
        | last | .message.content[] | select(.type == "text") | .text' run.jsonl

# Every tool call, in order
jq -r 'select(.type == "tool_execution_start") | "\(.toolName) \(.args | tojson)"' run.jsonl
```

<a id="check-the-exit-code"></a>

## 检查退出码

文本模式和 JSON 模式的退出码相同。

| 代码 | 含义 |
| --- | --- |
| `0` | 运行已完成，答案已打印。 |
| `1` | 运行失败：模型请求以错误结束、运行被中止、`--max-time` 已耗尽、没有可用的模型或凭据，或无法保存会话。 |
| `2` | 用法错误：未知标志、无效的标志值，或者既没有提示词也没有终端。 |
| `3` | 运行因达到 `--max-cost` 限制而停止。 |
| `129`、`130`、`143` | 进程收到了 SIGHUP、SIGINT 或 SIGTERM。 |

<a id="decide-what-omp-may-do-unattended"></a>

## 决定 omp 在无人值守时可以做什么

在终端 UI 中，omp 可以在工具运行前停下来询问。无界面运行时无人可问，因此需要审批的工具调用会被拒绝。模型会看到拒绝结果，并在不使用该工具的情况下继续。

默认审批模式为 `yolo`，它会批准所有操作。这意味着仅运行 `omp -p` 就可以编辑文件和执行 shell 命令。对于不应拥有这些权限的作业，请缩小权限范围：

| 作业应当 | 运行时使用 |
| --- | --- |
| 仅读取仓库 | `--no-tools --tools read,grep,glob` |
| 读取和编辑文件，但不执行命令 | `--approval-mode write` |
| 执行任何操作，包括 shell 命令 | 使用默认值，或用 `--auto-approve` 覆盖更严格的设置 |

`--no-tools` 将运行限制为仅使用你在 `--tools` 中指定的内置工具。它还会跳过 MCP 服务器、扩展、语言服务器和记忆，因此作业无法访问你未列出的任何内容。

`--approval-mode` 接受 `always-ask`、`always-ask-cached`、`write` 或 `yolo`。在无界面运行中，“询问”意味着“拒绝”。对于单个工具或单条 shell 命令的规则，请将其放入配置文件，并通过 `--config` 加载：

```yaml
# ci.yml
tools:
  approvalMode: write
  approval:
    bash: deny
```

```sh
omp -p --config ci.yml "Update the changelog for the commits since the last tag"
```

有关模式和各工具策略，请参见[工具审批](./approvals.md)。

> **警告：** 审批模式决定哪些工具调用可以运行。它们不是沙箱。可以执行 shell 命令的作业能够执行其用户账户有权执行的任何操作，因此请在容器或一次性运行器中运行不可信的提示词。

<a id="limit-time-and-cost"></a>

## 限制时间和费用

| 标志 | 作用 |
| --- | --- |
| `--max-time <duration>` | 在经过指定时长后停止运行，例如 `600`、`10m` 或 `1h`。运行以 `1` 退出。 |
| `--max-cost <usd>` | 会话花费达到指定美元金额后，停止发送模型请求。运行以 `3` 退出。 |
| `--warn-cost <usd>` | 花费达到此金额时，向 stderr 打印一次警告。 |

如果运行启动了后台作业或子智能体，omp 会在退出前等待它们完成，并将每个结果返回给模型。将 `async.printWake` 设置为 `false`，可改为在最后一个提示词完成后退出；`--wait-async` 则会强制本次运行等待。使用 `--max-time` 时，等待会在截止时间结束，正在运行的作业会被取消。

<a id="continue-or-discard-the-session"></a>

## 继续或丢弃会话

无界面运行会保存为普通会话。你可以稍后在脚本或终端 UI 中继续该会话。

```sh
omp -p "Find the flaky test in tests/api and explain the cause"
omp -p -c "Now fix it and run that test"
```

| 标志 | 作用 |
| --- | --- |
| `-c`、`--continue` | 继续此目录中最近的会话。 |
| `--resume <id>` | 按 ID 前缀或文件路径恢复特定会话。 |
| `--no-session` | 不保存本次运行。 |
| `--session-dir <dir>` | 在此目录中存储和查找会话，而不是使用默认目录。 |

在 CI 中，除非后续步骤需要这段对话，否则请使用 `--no-session`。有关已保存会话的其他所有操作，请参见[会话](./sessions.md)。

<a id="pin-the-model-and-settings"></a>

## 固定模型和设置

脚本不应依赖你上次在 UI 中选择的模型。请明确指定模型：

```sh
omp -p --model anthropic/claude-sonnet-4-5 --thinking low "Write a commit message for the staged changes"
```

| 标志 | 作用 |
| --- | --- |
| `--model <name>` | 要使用的模型。仅提供名称时进行宽松匹配；`provider/id` 则为精确匹配。 |
| `--thinking <level>` | 本次运行的思考级别。 |
| `--config <file>` | 在常规设置之上加载额外的设置文件。可重复使用。 |
| `--append-system-prompt <text>` | 为本次运行添加持续生效的指令。 |
| `--cwd <dir>` | 在此目录中工作，而不是当前目录。 |
| `--no-context-files`、`--no-skills`、`--no-rules`、`--no-extensions` | 跳过相应类型的项目或用户自定义配置。 |

[CLI 参考](./cli.md)列出了所有标志。

<a id="provide-credentials-in-ci"></a>

## 在 CI 中提供凭据

omp 在无界面运行中绝不会打开登录提示。没有可用凭据时，它会打印 `No models available.`，并以 `1` 退出。

**API 密钥。** 通过机密设置提供商的环境变量：`ANTHROPIC_API_KEY`、`OPENAI_API_KEY`、`GEMINI_API_KEY` 等。[提供商](./providers.md)列出了每个提供商对应的变量。请在运行 omp 的步骤中设置，而不是在整个作业上设置，以免其他步骤读取它。

**订阅登录。** 通过 `/login` 完成的登录保存在你计算机上的 omp 凭据存储中。要在运行器上使用它，请先导出一次，再在作业中导入：

```sh
# On your machine. The output contains live credentials.
omp auth export > credentials.json

# In the job, with the file's contents stored as a secret
printf '%s' "$OMP_CREDENTIALS" | omp auth import -
```

> **警告：** 导出内容包含 omp 存储的所有凭据。请将其保存在机密管理器中，切勿存入仓库；如果可以改用 API 密钥，请仅向作业提供其所需提供商的凭据。

有关 omp 如何存储和解析凭据，请参见[凭据与机密](./secrets.md)。

**MCP 服务器。** 如果配置的 MCP 服务器在第一个提示词运行时尚未就绪，omp 会打印警告，并在不使用其工具的情况下继续。设置 `OMP_MCP_REQUIRE_READY=1` 可改为让运行失败，退出码为 `1`。

<a id="example-review-pull-requests-in-github-actions"></a>

## 示例：在 GitHub Actions 中审查拉取请求

此工作流会审查每个拉取请求，并将结果发布为评论。omp 步骤只能读取仓库，设有时间和费用限制，并且是唯一能够访问 API 密钥的步骤。

```yaml
name: omp review

on:
  pull_request:
    types: [opened, synchronize]

permissions:
  contents: read
  pull-requests: write

jobs:
  review:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Install omp
        run: |
          curl -fsSL https://omp.sh/install | sh
          echo "$HOME/.local/bin" >> "$GITHUB_PATH"

      - name: Review the diff
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          BASE_REF: ${{ github.base_ref }}
        run: |
          git diff "origin/$BASE_REF...HEAD" | omp -p \
            --model anthropic/claude-sonnet-4-5 \
            --no-tools --tools read,grep,glob \
            --no-session \
            --max-time 10m \
            --max-cost 2 \
            "Review this pull request diff. Read surrounding code when you need context. Report only real bugs and risky changes, each with file and line. If you find none, say so in one line." \
            > review.md

      - name: Post the review
        env:
          GH_TOKEN: ${{ github.token }}
          PR_NUMBER: ${{ github.event.pull_request.number }}
        run: gh pr comment "$PR_NUMBER" --body-file review.md
```

此工作流中的几个做法值得借鉴：

- 差异内容作为数据通过管道传入。拉取请求内容不可信，而管道文本绝不会作为 omp 命令运行。
- `--no-tools --tools read,grep,glob` 意味着通过差异内容注入的提示词无法让 omp 编辑文件或执行命令。
- 当 omp 以非零退出码退出时，该步骤会失败，因此提供商服务中断或费用限制会表现为检查失败，而不是一条空评论。
- 由分叉仓库中的 `pull_request` 触发的工作流不会获得机密。仅在维护者批准后，才对分叉仓库运行审查。
- 为确保运行可复现，请固定 omp 版本：`curl -fsSL https://omp.sh/install | sh -s -- --binary --ref v<version>`。

要让 omp 在 CI 中修改代码，请移除 `--no-tools --tools ...`，授予作业 `contents: write`，并在之后由你控制的步骤中提交。有关在会话内处理拉取请求，请参见 [GitHub 与 GitLab](./github.md)。

<a id="what-headless-runs-do-not-do"></a>

## 无界面运行不会做什么

- 不会提问。工具审批、计划审查和登录提示都无处显示。
- 不会以计划模式启动。`plan.defaultOnStartup` 会被忽略；使用 `--plan-yolo` 可在一次运行中先制定计划再实施。参见[计划模式](./plan.md)。
- 不会运行目标。`--goal` 需要终端 UI。
- 不会在运行开始后接收新输入。要从程序中引导或取消运行，请使用 [RPC](./rpc.md)。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
| --- | --- |
| `Error: interactive mode requires a terminal, but stdin is not a TTY.` | omp 启动时既没有终端也没有提示词。通过 `-p "..."` 传入提示词，或通过管道将其传入 stdin。 |
| 运行没有任何输出，也始终没有开始 | omp 仍在读取 stdin。确保向管道提供输入的命令会退出，或者在将提示词作为参数传入时，将 stdin 重定向自 `/dev/null`。 |
| `No models available.` | 进程未收到任何凭据。在运行 omp 的步骤中设置提供商的 API 密钥变量，或导入凭据导出文件。 |
| `Tool "bash" requires approval but no interactive UI available.` | 审批模式或某个工具策略要求确认。通过 `--approval-mode`、`tools.approval.<tool>: allow` 条目或 `--auto-approve` 为此作业允许该工具，或继续拒绝它。 |
| `Could not restore model <provider/id>`，同时带有 `-c` 或 `--resume` | 已保存会话的模型在此计算机上不可用。传入 `--model` 以选择一个模型。 |
| `Error: --max-time reached before the run ended; any running jobs were cancelled.` | 截止时间已到，但后台作业仍在运行。增大 `--max-time`，或减少作业要执行的工作。 |
| `Note: plan.defaultOnStartup is ignored in print mode ...` | 仅为提示信息。如果需要规划步骤，请使用 `--plan-yolo`。 |
| `--goal requires an interactive terminal (not --print or --mode).` | 目标需要终端 UI。请改为将目标写入提示词。 |
| stdout 为空且退出码为 `1` | 运行失败。原因位于 stderr；使用 `2> omp.log` 捕获它。 |

<a id="related"></a>

## 相关文档

- [CLI 参考](./cli.md)：所有启动标志和子命令
- [工具审批](./approvals.md)：审批模式和各工具策略
- [RPC](./rpc.md)：通过 JSON 行驱动的长期运行会话
- [会话格式](./session-format.md)：会话头和已保存消息中的字段
