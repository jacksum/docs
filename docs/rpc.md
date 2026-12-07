---
description: "将 omp 作为子进程启动，通过每行交换一个 JSON 对象，从任意语言驱动完整会话。RPC 模式将 omp 作为长期运行的进程运行，不提供终端 UI。"
---

# RPC

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/rpc) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 将 omp 作为子进程启动，通过每行交换一个 JSON 对象，从任意语言驱动完整会话。

RPC 模式将 omp 作为长期运行的进程运行，不提供终端 UI。你的程序向其 stdin 写入命令，并从其 stdout 读取响应和事件，每行一个 JSON 对象。任何能够启动进程并解析 JSON 的程序都可以使用它。

当你的程序需要保持会话开启时，请使用 RPC：例如发送多个提示词、流式输出、引导、取消、切换模型或回答审批请求。最接近的替代方案适用范围更窄：

| 你想要 | 使用 |
| --- | --- |
| 运行一个提示词并读取答案 | [无界面与 CI](./headless.md)：`omp -p` 或 `omp --mode json` |
| 在 Bun 应用的同一进程内调用 omp | [SDK](./sdk.md) |
| 连接支持 Agent Client Protocol 的编辑器 | [编辑器（ACP）](./acp.md) |
| 从任意语言驱动会话 | RPC，即本页内容 |

<a id="start-omp-in-rpc-mode"></a>

## 以 RPC 模式启动 omp

```sh
omp --mode rpc --no-session
```

`--no-session` 使对话不进入会话存储。省略它即可像其他会话一样保存此会话。常用启动标志在这里同样适用：`--model`、`--cwd`、`--config`、`--approval-mode`，以及 [CLI 参考](./cli.md)中的其余标志。

使用三个独立的管道启动进程：

- **stdin**：由你写入命令，每行一个 JSON 对象，每行均以换行符结束。
- **stdout**：omp 写入响应、事件和请求。这里不会出现其他内容。
- **stderr**：日志和诊断信息。不要将其送入 JSON 解析器。

omp 写入的第一行是一个 `ready` 帧。请等待该帧后再发送任何内容。

<a id="send-a-prompt-and-read-the-answer"></a>

## 发送提示词并读取答案

一次完整的交换如下所示。`→` 行是你发送的内容，其余则是 omp 写入的内容。

```text
  {"type":"ready","protocolVersion":1,"supportedProtocolVersions":[1,2],"maxFrameBytes":1048576,"maxReassembledFrameBytes":67108864,"supportsBashExcludeFromContext":true}
→ {"id":"p1","type":"prompt","message":"Reply with only the word ok"}
  {"id":"p1","type":"response","command":"prompt","success":true}
  {"type":"agent_start"}
  {"type":"message_update","messageId":"msg-2","assistantMessageEvent":{"type":"text_delta","contentIndex":0,"delta":"ok"},"message":{"role":"assistant","content":[]}}
  {"type":"agent_end","messages":[],"isTerminal":true,"yielded":true}
  {"type":"prompt_result","id":"p1","agentInvoked":true,"status":"completed","sessionSettled":true}
  {"type":"session_settled"}
```

每个提示词都会经历三件事：

1. **一个 `response`**，带有你的 `id`，表示提示词已被接受。这并不意味着工作已完成。
2. 智能体工作期间，**事件**会流式传入。
3. **一个 `prompt_result`**，带有你的 `id`，说明提示词如何结束。

以下客户端仅使用 Python 标准库，实现了同样的交换：

```python
import json
import subprocess

proc = subprocess.Popen(
    ["omp", "--mode", "rpc", "--no-session"],
    stdin=subprocess.PIPE,
    stdout=subprocess.PIPE,
    text=True,
    bufsize=1,
)

def send(frame):
    proc.stdin.write(json.dumps(frame) + "\n")
    proc.stdin.flush()

frames = (json.loads(line) for line in proc.stdout)

ready = next(frames)
if ready.get("type") != "ready":
    raise RuntimeError(f"expected ready, got {ready!r}")

send({"id": "p1", "type": "prompt", "message": "Reply with only the word ok"})

text = []
for frame in frames:
    kind = frame.get("type")

    if kind == "response" and frame.get("id") == "p1":
        if not frame["success"]:
            raise RuntimeError(frame["error"])
        if frame.get("data", {}).get("agentInvoked") is False:
            break  # a slash command handled it; no agent turn follows

    elif kind == "message_update":
        event = frame["assistantMessageEvent"]
        if event["type"] == "text_delta":
            text.append(event["delta"])

    elif kind == "prompt_result" and frame.get("id") == "p1":
        if frame["status"] != "completed":
            detail = frame.get("error", {}).get("message", frame["status"])
            raise RuntimeError(f"prompt failed: {detail}")
        break

proc.stdin.close()      # tells omp to shut down
for _ in frames:        # keep reading until omp closes stdout
    pass
proc.wait()

print("".join(text))
```

这个客户端只具备最低限度的功能。它会跳过 omp 可能发送给你的请求，而真正的宿主必须回答这些请求；请参阅[回答来自 omp 的请求](#answer-requests-from-omp)。

<a id="know-when-a-prompt-is-done"></a>

## 判断提示词何时完成

为每个命令指定一个 `id`。omp 会在 `response` 和 `prompt_result` 中回传它，这是将答案与问题匹配的唯一可靠方式。不要依赖帧的到达顺序。

提示词会以两种方式之一结束：

- `response` 携带 `"data": {"agentInvoked": false}`。某个斜杠命令已当场处理该提示词。之后不会再有 `prompt_result`。
- 收到一个带有相同 `id` 的 `prompt_result` 帧。

| `prompt_result` 字段 | 含义 |
| --- | --- |
| `status` | `completed`、`aborted` 或 `error`。 |
| `error` | 在 `status: "error"` 时存在：`message`、`retryable`，以及已知时的 `provider`、`model`、`httpStatus`。`code: "cost_cap"` 表示会话已达到支出限额。 |
| `agentInvoked` | 当提示词未经过智能体轮次便完成时，为 `false`。 |
| `sessionSettled` | 当没有任何内容仍在运行时，为 `true`。当后台任务或子智能体仍能唤醒智能体时，为 `false`。 |

提供商请求失败并不意味着命令失败。`response` 仍会显示 `success: true`；失败会体现为 `prompt_result.status: "error"`。

**已回答与已完成。** `prompt_result` 表示智能体已回答。如果智能体启动了后台任务或子智能体，它们的结果之后可能会启动更多轮次。当没有任何内容能够再次唤醒会话时，omp 会写入一个 `session_settled` 帧。在 `prompt_result` 时显示答案；在关闭或复用进程前，等待 `session_settled`。

<a id="follow-the-work-as-it-happens"></a>

## 实时跟踪工作

| 事件 | 用途 |
| --- | --- |
| `message_update` | 流式输出。`assistantMessageEvent.type` 是 `text_delta`、`thinking_delta` 或一个工具调用步骤。 |
| `message_start`、`message_end` | 获取每条完整消息。`message_end` 是权威版本。 |
| `tool_execution_start`、`tool_execution_update`、`tool_execution_end` | 显示正在运行的工具、进度及结果。 |
| `agent_start`、`agent_end` | 标记一次运行。带有 `isTerminal: false` 的 `agent_end` 表示运行仍在继续。 |
| `auto_retry_start`、`auto_compaction_start` | 说明暂停原因：omp 正在重试请求或缩减上下文。 |
| `queue_update` | 显示等待投递的消息。 |
| `notice` | 显示信息、警告或错误消息。 |

每个 `message_start`、`message_update` 和 `message_end` 都携带一个 `messageId`，同一条消息的该值保持不变。

保留你在 `message_end` 中收到的消息。不要将 `agent_end.messages` 视为完整对话记录：对于大型运行，omp 会省略已经发送给你的消息。

忽略你不认识的事件类型。新类型会不断添加。若要仅接收你处理的事件，请发送 `set_event_filter`，并附上事件名称列表。

<a id="send-more-input-while-the-agent-works"></a>

## 在智能体工作时发送更多输入

| 命令 | 作用 |
| --- | --- |
| `steer` | 在下一个安全点向正在运行的轮次投递消息。 |
| `follow_up` | 将消息加入队列，在智能体原本将要停止时投递。 |
| 带有 `streamingBehavior` 的 `prompt` | 与上述相同，按提示词选择：`"steer"` 或 `"followUp"`。 |

```json
{"id":"s1","type":"steer","message":"Skip the migration files."}
```

如果先前的提示词仍在运行，此时发送普通的 `prompt` 会失败，除非它带有 `streamingBehavior`。

`queue_update` 事件会列出等待中的内容。要撤回一条排队消息，请发送 `remove_queued_message`，并提供其文本和所属队列（`"steering"` 或 `"followUp"`）。

<a id="cancel-work"></a>

## 取消工作

| 命令 | 停止的内容 |
| --- | --- |
| `abort` | 正在运行的轮次。仍未结束的提示词以 `status: "aborted"` 结束。 |
| `abort_and_prompt` | 停止正在运行的轮次，然后启动一个新提示词，一步完成。 |
| `abort_and_restore_queue` | 正在运行的轮次，并返回已排队的消息，以便你将其放回输入框。 |
| `abort_retry` | 待执行的自动重试。 |
| `abort_bash` | 你使用 `bash` 命令启动的 shell 命令。 |

<a id="answer-requests-from-omp"></a>

## 回答来自 omp 的请求

stdout 上的某些帧是向宿主提出的问题。每个帧都有一个 `id`，omp 会等待你使用该 `id` 回复。在你自己的命令尚未完成时，也要持续读取 stdout，否则轮次可能会因一个你从未看到的问题而停滞。

<a id="approvals-and-dialogs"></a>

### 审批与对话框

当工具调用需要审批，或扩展打开对话框时，omp 会发送一个 `extension_ui_request`：

```json
{"type":"extension_ui_request","id":"ui_7","method":"confirm","title":"Confirm","message":"Continue?","timeout":30000}
```

通过 stdin 回复：

```json
{"type":"extension_ui_response","id":"ui_7","confirmed":true}
```

| `method` | 回复内容 |
| --- | --- |
| `select` | `value`：所选选项的标签。工具审批以 `select` 的形式到达，其选项就是审批选项。 |
| `confirm` | `confirmed`：`true` 或 `false`。 |
| `input`、`editor` | `value`：文本。 |
| `form` | `data`：按名称组织的已提交字段。请求在 `html` 中携带完整的 HTML 表单。 |
| `notify`、`setStatus`、`setWidget`、`set_editor_text`、`open_url` | 无需回复。这些仅用于通知。 |
| `cancel` | 无需回复。关闭 `targetId` 指定的对话框。 |

要关闭任何问题，请回复 `"cancelled": true`。

默认情况下，omp 会批准每次工具调用，因此只有用户设置或你的 `--approval-mode` 标志要求审批时，才会出现审批请求。请参阅[工具审批](./approvals.md)。

omp 会询问多少内容，取决于你如何启动它：

| 启动参数 | 你会收到的对话框 |
| --- | --- |
| `--mode rpc` | 工具审批和扩展对话框。 |
| `--mode rpc-ui` | 上述内容，加上智能体通过其 `ask` 工具向用户提出的问题，以 `form` 请求的形式发送。 |
| `--mode rpc --no-ui` | 无，除了你启动的 `login` 的登录步骤。扩展对话框采用默认答案，需要审批的工具调用会被拒绝。 |

只有当宿主能够渲染表单时，才选择 `rpc-ui`。未回答的 `form` 会阻塞轮次。

<a id="your-own-tools"></a>

### 你自己的工具

注册由宿主实现的工具，智能体就可以像调用其他工具一样调用它们：

```json
{"id":"t1","type":"set_host_tools","tools":[{"name":"lookup_ticket","description":"Fetch a support ticket by ID.","parameters":{"type":"object","properties":{"ticketId":{"type":"string"}},"required":["ticketId"],"additionalProperties":false}}]}
```

当智能体调用其中一个工具时，omp 会发送：

```json
{"type":"host_tool_call","id":"host_1","toolCallId":"toolu_123","toolName":"lookup_ticket","arguments":{"ticketId":"T-42"}}
```

运行工具，并使用相同的 `id` 回复：

```json
{"type":"host_tool_result","id":"host_1","result":{"content":[{"type":"text","text":"T-42 is open."}]}}
```

在顶层添加 `"isError": true` 以报告失败。可以先发送带有 `partialResult` 的 `host_tool_update` 帧来流式报告进度。如果 omp 发送 `host_tool_cancel`，请停止 `targetId` 指定的调用。

再次发送 `set_host_tools` 会替换整个集合。

<a id="your-own-url-schemes"></a>

### 你自己的 URL 方案

`set_host_uri_schemes` 让宿主能够提供虚拟文件。注册 `db` 这样的方案后，对 `db://users/42` 的读取会以 `host_uri_request` 的形式到达，你则使用携带 `content` 的 `host_uri_result` 回答。将方案标记为 `writable`，还可以接收写入。帧结构见[参考](#requests-from-omp-and-their-replies)。

<a id="read-and-change-session-state"></a>

## 读取和更改会话状态

| 你想要 | 发送 |
| --- | --- |
| 查看模型、思考级别、会话文件、队列和上下文用量 | `get_state` |
| 列出模型并切换 | `get_available_models`，然后发送带有 `provider` 和 `modelId` 的 `set_model` |
| 更改思考级别 | 带有 `level` 的 `set_thinking_level` |
| 在同一进程中开始新的对话 | `new_session` |
| 打开已保存的会话 | 带有 `sessionPath` 的 `switch_session` |
| 将进程绑定到一个会话目录，并继续最新的会话 | 带有 `sessionDir` 的 `open_session` |
| 读取对话记录 | `get_messages_page`，沿着 `nextCursor` 继续读取，直到它不再出现 |
| 立即压缩上下文 | `compact` |
| 列出用户可以输入的斜杠命令 | `get_available_commands` |
| 不经过模型运行 shell 命令 | 带有 `command` 的 `bash` |
| 登录提供商 | `get_login_providers`，然后发送带有 `providerId` 的 `login` |

`bash` 与其他命令并行运行，因此它的响应可能晚于你随后发送的命令的响应到达。

你通过 `set_model`、`set_thinking_level` 以及队列和重试命令所做的更改仅适用于此会话。它们不会编辑用户的设置文件。

<a id="handle-errors"></a>

## 处理错误

失败的命令会返回普通响应，进程则继续运行：

```json
{"id":"m1","type":"response","command":"set_model","success":false,"error":"Model not found: provider/model"}
```

| 情况 | 你会看到 |
| --- | --- |
| 某一行不是有效的 JSON | 一个带有 `"command":"parse"` 但没有 `id` 的失败响应。下一行会正常读取。 |
| 提供商请求失败 | 带有 `status: "error"` 的 `prompt_result`。 |
| 扩展抛出异常 | 一个 `extension_error` 帧，而不是响应。 |
| 你在启动时恢复的会话使用了已不可用的模型 | 一个带有 `source: "session-model-restore"` 的 `notice` 帧，然后 omp 在 `ready` 之前以退出码 `1` 退出。传入 `--model`，或者不带 `--resume` 启动，再使用 `open_session`。 |
| 会话无法写入磁盘 | 一个带有 `source: "session-persistence"` 的 `notice` 帧。 |
| omp 意外退出 | stdout 关闭。将每个尚未结束的请求视为状态未知。 |

有些失败会在 `error` 旁携带机器可读的 `code`，例如来自 `get_messages_page` 的 `session_busy` 和 `stale_cursor`。当 `code` 存在时，应根据它进行分支处理，而不是匹配消息文本。

<a id="shut-down"></a>

## 关闭

关闭 omp 的 stdin。omp 会完成已经接受的命令，拒绝所有正在等待回答的问题，保存会话，并以退出码 `0` 退出。持续读取 stdout，直到它关闭；omp 会等待你读取其最后的帧。

<a id="use-a-client-library"></a>

## 使用客户端库

你不必自行编写传输层。这些客户端会启动进程、将响应与请求匹配、处理大帧，并将每个命令作为方法提供。

| 语言 | 包 | 位置 |
| --- | --- | --- |
| Bun 上的 TypeScript | `@oh-my-pi/pi-coding-agent` 中的 `RpcClient` | `bun add @oh-my-pi/pi-coding-agent` |
| Python | `omp-rpc`，导入名为 `omp_rpc` | [omp 仓库](https://github.com/can1357/oh-my-pi)中的 `sdk/python/omp-rpc` |
| Rust | `omp-rpc` crate | 仓库中的 `sdk/rust/omp-rpc` |
| Go | `github.com/can1357/oh-my-pi/sdk/go/omp-rpc` | 仓库中的 `sdk/go/omp-rpc` |

在 TypeScript 中，告诉客户端要启动哪个命令：

```ts
import { RpcClient } from "@oh-my-pi/pi-coding-agent";

const client = new RpcClient({ command: ["omp"], args: ["--no-session"] });
await client.start();
try {
  await client.promptAndWait("Reply with just the word hello");
  console.log(await client.getLastAssistantText());
} finally {
  await client.stop();
}
```

在 Python 中：

```python
from omp_rpc import RpcClient

with RpcClient(provider="anthropic", model="claude-sonnet-4-5") as client:
    turn = client.prompt_and_wait("Reply with just the word hello")
    print(turn.require_assistant_text())
```

仓库还通过 JSON Schema 文件 `rpc-wire.schema.json` 描述了整个协议，可用于生成其他语言的客户端。它列出了每个命令和帧，包括本页省略的语音、听写和词语预测命令。

<a id="limits"></a>

## 限制

- 一个进程同一时间只服务一个会话。要运行多个并发会话，请运行多个进程。
- `@file` 启动参数会被拒绝。请将文件引用放在提示词文本中，或通过 `images` 字段附加图片。
- omp 在 RPC 模式下不会生成会话标题。请使用 `set_session_name` 设置标题。
- 通过 RPC 时，目标不会自行继续，除非 `goal.continuationModes` 设置包含 `rpc`。
- 在终端中绘制内容的扩展功能，例如自定义组件和编辑器，没有对应的 RPC 功能。

<a id="protocol-reference"></a>

## 协议参考

以下内容面向编写或调试客户端的人。如果你使用的是客户端库，可以读到这里为止。

<a id="framing-and-large-frames"></a>

### 分帧与大帧

每个帧都是单独一行上的一个 JSON 对象。启动时协议为版本 1：omp 写入的行绝不会超过 `maxFrameBytes`（1 MiB）。超过此长度的响应会以 `RPC response exceeded the transport limit` 失败，超大的事件则会省略部分字段。

要完整接收大帧，请在 `ready` 之后立即切换到版本 2：

```json
{"id":"protocol-1","type":"negotiate_protocol","protocolVersion":2}
```

成功响应之后，omp 会将任何超大帧拆分为一连串 `rpc_chunk` 帧：

```json
{"type":"rpc_chunk","chunkId":"rpc-1","index":0,"count":7,"byteLength":1600042,"data":"eyJ0eXBlIjoicmVzcG9uc2UiLC4uLn0="}
```

要重新组装一个帧：

1. 收集具有相同 `chunkId` 的分块，直到收集到 `count` 个。`index` 从 `0` 开始，且没有间断。其他帧不会插入这一连串分块。
2. 对每个 `data` 进行 Base64 解码，并按顺序拼接。总大小必须等于 `byteLength`，且不得超过 `maxReassembledFrameBytes`（64 MiB）。
3. 将字节解码为 UTF-8，并将其解析为一个 JSON 对象。像处理在单独一行上到达的对象一样处理该对象。

你发送的帧永远不会分块。请让每个帧都小于 `maxFrameBytes`。

对于较长的历史记录，请使用 `get_messages_page` 分页，而不是 `get_messages`。默认每次最多返回 100 条消息（`limit` 接受 1 到 256）。如果某页以 `code: "stale_cursor"` 失败，请不带游标重新开始。如果以 `code: "session_busy"` 失败，请等待会话停止流式输出。

<a id="envelope"></a>

### 封装

每个命令都接受可选的字符串 `id`。每个命令恰好收到一个响应：

```text
Success: { "id"?, "type": "response", "command": "<type>", "success": true, "data"? }
Failure: { "id"?, "type": "response", "command": "<type>", "success": false, "error": "<text>", "code"? }
```

命令按接收顺序逐个运行，但有三种例外会与其余命令并行：`bash`、对来自 omp 的请求的回复，以及 `prompt` 和 `steer_subagent` 的接纳处理。

<a id="commands"></a>

### 命令

`?` 表示可选字段。

**提示词与队列**

| `type` | 字段 | 响应 `data` |
| --- | --- | --- |
| `prompt` | `message`、`images?`、`streamingBehavior?` | 本地处理时为 `agentInvoked: false` |
| `steer` | `message`、`images?` | 无 |
| `follow_up` | `message`、`images?` | 无 |
| `abort` | 无 | 无 |
| `abort_and_prompt` | `message`、`images?` | 无 |
| `abort_and_restore_queue` | 无 | `steering`、`followUp`：撤回的消息 |
| `abort_and_deliver_queue` | 无 | `aborted` |
| `resume` | 无 | 无 |
| `remove_queued_message` | `message`、`queue` | `removed` |
| `promote_queued_message` | `message` | `promoted` |
| `set_steering_mode`、`set_follow_up_mode` | `mode`：`"all"` 或 `"one-at-a-time"` | 无 |
| `set_interrupt_mode` | `mode`：`"immediate"` 或 `"wait"` | 无 |

**会话**

| `type` | 字段 | 响应 `data` |
| --- | --- | --- |
| `get_state` | 无 | 会话状态对象 |
| `get_session_stats` | 无 | 消息数量、token 总数和费用 |
| `new_session` | `parentSession?` | `cancelled` |
| `clear_context` | 无 | `droppedCount` |
| `open_session` | `sessionDir`、`provider?`、`modelId?` | `cancelled`、`resumed`、`sessionId`、`sessionFile` |
| `switch_session` | `sessionPath`、`provider?`、`modelId?` | `cancelled` |
| `fork` | `entryId?` | `cancelled` |
| `branch` | `entryId` | `text`、`cancelled` |
| `navigate_tree` | `entryId`、`summarize?`、`customInstructions?` | `cancelled`、`editorText?` |
| `set_label` | `entryId`、`label?` | 无 |
| `set_session_name` | `name` | 无 |
| `get_messages` | 无 | `messages` |
| `get_messages_page` | `cursor?`、`limit?` | `messages`、`nextCursor?`、`totalMessages` |
| `get_entries` | `since?` | `entries`、`leafId` |
| `get_tree` | 无 | `tree`、`leafId` |
| `get_branch_messages` | 无 | `messages` |
| `get_last_assistant_text` | 无 | `text` |
| `export_html` | `outputPath?` | `path` |
| `compact` | `customInstructions?` | 上下文压缩结果 |
| `handoff` | `customInstructions?` | `savedPath?` 或 `null` |
| `set_auto_compaction`、`set_auto_retry` | `enabled` | 无 |
| `abort_retry` | 无 | 无 |
| `set_todos` | `phases` | `todoPhases` |
| `goal` | `op`：`get`、`create`、`resume`、`pause` 或 `drop`；`objective?`；`token_budget?` | `goal`、`state` |

**模型**

| `type` | 字段 | 响应 `data` |
| --- | --- | --- |
| `get_available_models` | 无 | `models` |
| `set_model` | `provider`、`modelId`、`thinkingLevel?`、`role?` | 所选模型 |
| `cycle_model` | 无 | `model`、`thinkingLevel`、`isScoped` 或 `null` |
| `get_available_thinking_levels` | 无 | `levels` |
| `set_thinking_level` | `level` | 无 |
| `cycle_thinking_level` | 无 | `level` 或 `null` |
| `set_fast_mode`、`set_slow_mode` | `enabled` | `enabled`（快速模式还包括 `active`） |
| `set_cache_warming` | `mode`：`"off"`、`"streaming"` 或 `"idle"` | `mode` |

**宿主集成**

| `type` | 字段 | 响应 `data` |
| --- | --- | --- |
| `negotiate_protocol` | `protocolVersion: 2` | `protocolVersion` |
| `set_event_filter` | `events`（事件名称列表，或用 `null` 表示全部）、`messageUpdates?` | `events`、`messageUpdates` |
| `set_host_tools` | `tools` | `toolNames` |
| `set_host_uri_schemes` | `schemes` | `schemes` |
| `set_ask_dialog` | `enabled` | `enabled` |
| `get_available_commands` | 无 | `commands` |
| `bash` | `command`、`excludeFromContext?` | 输出、退出码和截断详情 |
| `abort_bash` | 无 | 无 |
| `get_login_providers` | 无 | `providers` |
| `login` | `providerId` | `providerId` |
| `get_logout_accounts` | `providerId` | `accounts` |
| `logout` | `providerId`、`credentialId` | `remainingSource?` |

**子智能体与旁支问题**

| `type` | 字段 | 响应 `data` |
| --- | --- | --- |
| `set_subagent_subscription` | `level`：`"off"`、`"progress"` 或 `"events"` | `level` |
| `get_subagents` | 无 | `subagents` |
| `get_subagent_messages` | `subagentId?`、`sessionFile?`、`fromByte?` | `entries`、`messages`、`nextByte`、`reset` |
| `steer_subagent` | `subagentId`、`message` | 无 |
| `cancel_subagent` | `subagentId` | `cancelled` |
| `btw` | `question`、`recordId?` | `record` |
| `btw_cancel` | `recordId?` | `cancelled` |
| `get_btw_history` | 无 | `records` |

`images` 是一个对象列表，每个对象包含 `type: "image"`、base64 编码的 `data`，以及一个 `mimeType`，例如 `image/png`。

子智能体帧默认关闭。使用 `"progress"` 时，omp 会发送 `subagent_lifecycle` 和 `subagent_progress` 帧；使用 `"events"` 时，还会将每个子智能体自身的事件作为 `subagent_event` 转发。

<a id="frames-omp-writes"></a>

### omp 写入的帧

| `type` | 时机 | 主要字段 |
| --- | --- | --- |
| `ready` | 仅一次，最先发送 | `protocolVersion`、`supportedProtocolVersions`、`maxFrameBytes`、`maxReassembledFrameBytes` |
| `response` | 每个命令一次 | 参阅[封装](#envelope) |
| `prompt_result` | 每个提示词一次，除非其响应已表明 `agentInvoked: false` | `id`、`status`、`agentInvoked`、`sessionSettled`、`error?` |
| `session_settled` | 当没有任何内容能够再次唤醒会话时 | 无 |
| `agent_start`、`agent_end` | 一次运行开始或模型循环停止时 | `agent_end`：`messages`、`isTerminal`、`yielded`、`awaitingAsyncWork?` |
| `turn_start`、`turn_end` | 一次模型响应前后 | `turn_end`：`message`、`toolResults` |
| `message_start`、`message_update`、`message_end` | 一条消息的处理过程中 | `messageId`、`message`；更新时添加 `assistantMessageEvent` |
| `tool_execution_start`、`tool_execution_update`、`tool_execution_end` | 一次工具调用的处理过程中 | `toolCallId`、`toolName`，然后是 `args`、`partialResult`，或 `result` 和 `isError` |
| `auto_compaction_start`、`auto_compaction_end`、`manual_compaction_start`、`manual_compaction_end` | 一次上下文压缩的处理过程中 | `reason`、`action`、`result?`、`aborted` |
| `auto_retry_start`、`auto_retry_end` | 一次重试前后 | `attempt`、`maxAttempts`、`delayMs`、`errorMessage` |
| `retry_fallback_applied`、`retry_fallback_succeeded` | 重试切换了模型时 | `from`、`to`、`role` |
| `model_changed`、`thinking_level_changed` | 模型或思考级别更改时 | 使用 `get_state` 读取新值 |
| `queue_update` | 等待中的消息更改时 | `steering`、`followUp` |
| `goal_updated` | 目标状态更改时 | `goal`、`state?` |
| `notice` | 会话有消息要传达时 | `level`、`message`、`source?` |
| `available_commands_update` | 启动时以及斜杠命令更改时 | `commands` |
| `command_output` | 本地处理的斜杠命令输出了文本时 | `text` |
| `session_info_update`、`config_update` | 斜杠命令更改了标题、模型或思考级别时 | `title?`、`sessionId`；`model?`、`thinkingLevel?` |
| `extension_error` | 扩展抛出异常时 | `extensionPath`、`event`、`error` |
| `rpc_chunk` | 版本 2 中，针对超大帧 | 参阅[分帧与大帧](#framing-and-large-frames) |
| `rpc_frame_error` | 帧即使分块也无法容纳时 | `error`、`originalType?` |

`assistantMessageEvent.type` 是 `start`、`text_start`、`text_delta`、`text_end`、`thinking_start`、`thinking_delta`、`thinking_end`、`image_end`、`toolcall_start`、`toolcall_delta`、`toolcall_end`、`done` 或 `error` 之一。请注意拼写为 `toolcall`，不含下划线。

消息具有一个 `role`：`user`、`developer`、`assistant`、`toolResult`、`bashExecution`、`pythonExecution`、`custom`、`fileMention`、`branchSummary` 或 `compactionSummary`。助手消息包含一个 `content` 块列表，每个块具有 `type`，例如 `text`、`thinking`、`toolCall` 或 `image`，另外还有 `usage` 和 `stopReason`。如果你存储消息，请保留不认识的字段和块类型。[会话格式](./session-format.md#message-entries)描述了相同的消息结构。

<a id="requests-from-omp-and-their-replies"></a>

### 来自 omp 的请求及其回复

| omp 写入 | 你的回复 |
| --- | --- |
| 带有 `id`、`method` 及该方法对应字段的 `extension_ui_request` | 带有相同 `id`，以及 `value`、`confirmed`、`data`、`answers` 或 `cancelled: true` 之一的 `extension_ui_response` |
| 带有 `id`、`toolCallId`、`toolName`、`arguments` 的 `host_tool_call` | 可先发送带有 `id` 和 `partialResult` 的 `host_tool_update` 帧，然后发送带有 `id` 和 `result` 的 `host_tool_result` |
| 带有 `targetId` 的 `host_tool_cancel` | 无需回复。停止该调用。 |
| 带有 `id`、`operation`（`read` 或 `write`）、`url`，以及写入时的 `content` 的 `host_uri_request` | 带有 `id`，以及读取时的 `content` 的 `host_uri_result`；或者带有 `error` 的 `isError: true` |
| 带有 `targetId` 的 `host_uri_cancel` | 无需回复。停止该请求。 |

按 `method` 分类的对话框字段：

| `method` | 字段 |
| --- | --- |
| `select` | `title`、`options`（标签）、`optionDetails?`、`timeout?` |
| `confirm` | `title`、`message`、`timeout?` |
| `input` | `title`、`placeholder?`、`timeout?`、`secret?` |
| `editor` | `title`、`prefill?` |
| `form` | `html`、`timeout?` |
| `ask` | `questions`、`timeout?`。仅在 `set_ask_dialog` 启用后发送；使用 `answers` 回复。 |
| `notify` | `message`、`notifyType?` |
| `setStatus` | `statusKey`、`statusText?` |
| `setWidget` | `widgetKey`、`widgetLines?`、`widgetPlacement?` |
| `set_editor_text` | `text` |
| `open_url` | `url`、`launchUrl?`、`instructions?`。在 `login` 期间发送；存在 `launchUrl` 时打开它。 |
| `cancel` | `targetId` |

当请求具有 `timeout` 时，omp 会在相应毫秒数之后使用默认值回答，并发送一个 `cancel`，以便你关闭对话框。之后对该请求的回复会被忽略。

`form` 回复必须满足表单自身的约束，例如 `required` 和 `pattern`。无效回复会使提出请求的工具调用失败。

`set_host_tools` 的工具定义具有 `name`、`description`、`parameters`（JSON Schema 对象），以及可选的 `label` 和 `hidden`。`set_host_uri_schemes` 的方案定义具有 `scheme`（不含 `://`），以及可选的 `description`、`writable` 和 `immutable`。`local` 和 `skill` 等内置方案无法注册。

<a id="client-checklist"></a>

### 客户端检查清单

1. 为每个会话启动一个进程，并等待 `ready`。
2. 每行写入一个 JSON 对象，并在每次写入后刷新。
3. 持续读取 stdout，包括你的命令尚未完成时。
4. 为每个命令指定唯一的 `id`，并据此匹配。
5. 将 `prompt_result` 视为“已回答”，将 `session_settled` 视为“已完成”。
6. 如果可能出现大消息，请协商使用版本 2 并重新组装分块。
7. 回答每个需要回复的 `extension_ui_request`、每个 `host_tool_call`，以及每个 `host_uri_request`。
8. 忽略你不认识的帧类型和字段。
9. 要停止，请关闭 stdin，将 stdout 读取到末尾，并等待进程退出。

<a id="related"></a>

## 相关内容

- [SDK](./sdk.md)：Bun 进程内的同一个智能体，无需协议
- [无界面与 CI](./headless.md)：一个提示词和一个退出码，适用于脚本
- [工具审批](./approvals.md)：omp 何时会在运行工具前询问
- [会话格式](./session-format.md)：RPC 会话写入的已保存会话文件
