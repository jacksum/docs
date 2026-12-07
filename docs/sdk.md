---
description: "在你自己的 Bun 应用程序中运行 omp 会话，流式接收会话事件，并为智能体提供调用你代码的工具。"
---

# SDK

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/sdk) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 在你自己的 Bun 应用程序中运行 omp 会话，流式接收会话事件，并为智能体提供调用你代码的工具。

SDK 是以库形式提供的 omp 智能体。你的应用程序创建会话、发送提示词并接收事件，所有操作都在同一个进程中完成。它与 CLI 运行的是同一个智能体，使用相同的工具、设置和凭据。

当宿主是运行在 Bun 上的 TypeScript 或 JavaScript 程序时，请使用 SDK。对于其他语言，或者当你希望 omp 在独立进程中运行时，请使用 [RPC](./rpc.md)。如果只需从 shell 脚本发送单个提示词，请使用[无界面模式](./headless.md)。

<a id="install"></a>

## 安装

```sh
bun add @oh-my-pi/pi-coding-agent
```

此包需要 Bun 1.4.4 或更新版本。它不能在 Node.js 上运行。

会话使用 omp 已有的凭据。在发送第一个提示词之前，请先使用 `omp` 和 `/login` 登录一次，或者设置提供商 API 密钥，例如 `ANTHROPIC_API_KEY`。参见[提供商](./providers.md)。

<a id="run-one-prompt"></a>

## 运行一个提示词

创建 `embed.ts`：

```ts
import { createAgentSession } from "@oh-my-pi/pi-coding-agent";

const { session, modelFallbackMessage } = await createAgentSession({
  cwd: process.cwd(),
});

if (modelFallbackMessage) {
  console.error(modelFallbackMessage);
}

const unsubscribe = session.subscribe((event) => {
  if (
    event.type === "message_update" &&
    event.assistantMessageEvent.type === "text_delta"
  ) {
    process.stdout.write(event.assistantMessageEvent.delta);
  }
});

try {
  await session.prompt("Summarize this repository in three bullets.");
  process.stdout.write("\n");
} finally {
  unsubscribe();
  await session.dispose();
}
```

在你希望 omp 处理的项目中运行它：

```sh
bun run embed.ts
```

回答会在生成时流式输出到终端。当智能体完成其轮次时，`prompt()` 才会兑现，包括该轮次中执行的每一次工具调用。

<a id="what-a-session-picks-up-on-its-own"></a>

## 会话会自行获取哪些内容

`createAgentSession()` 无需任何选项即可工作。对于你未提供的内容，它会像 CLI 一样自动发现：

- 你的凭据及其可用的模型；
- 你的全局和项目[设置](./settings.md)；
- 项目的[上下文文件](./context-files.md)、[技能](./skills.md)、规则、提示词模板和斜杠命令；
- 扩展、[MCP 服务器](./mcp.md)和语言服务器；
- 设置中启用的内置工具；
- omp 常规会话存储中的已保存会话文件。

因此，在你已经使用 omp 的项目中创建会话时，其行为与该项目中的 omp 一致。仅对应用程序需要自行控制的部分传入选项。

| 选项 | 默认值 | 传入此选项可用于 |
| --- | --- | --- |
| `cwd` | 进程工作目录 | 处理其他项目。 |
| `additionalDirectories` | 无 | 添加更多工作区目录。 |
| `sessionManager` | `cwd` 的已保存会话 | 将会话保留在内存中，或恢复已保存的会话。 |
| `model` | 先从会话中选择，再从设置中选择 | 使用某个特定的模型对象。 |
| `modelPattern` | 无 | 像 `--model` 一样按名称选择模型，例如 `"opus"` 或 `"openai/gpt-5.2"`。 |
| `thinkingLevel` | 来自设置 | 设置思考级别，例如 `"low"` 或 `"high"`。 |
| `settings` | 你的设置文件 | 使用在代码中构建的设置。 |
| `systemPrompt` | omp 的系统提示词 | 替换提示词，或传入一个修改默认提示词的函数。 |
| `appendSystemPrompt` | 无 | 向默认提示词添加长期有效的指令。 |
| `toolNames` | 设置中启用的工具 | 按名称请求特定的内置工具。 |
| `restrictToolNames` | `false` | 使 `toolNames` 成为完整的工具列表。 |
| `customTools` | 无 | 为智能体提供由你的应用程序实现的工具。 |
| `extensions` | 无 | 加载在代码中定义的扩展。 |
| `additionalExtensionPaths` | 无 | 加载额外的扩展文件。 |
| `disableExtensionDiscovery` | `false` | 跳过用户和项目的扩展。 |
| `enableMCP` | `true` | 关闭 MCP 服务器发现。 |
| `enableLsp` | `true` | 关闭语言服务器。 |
| `autoApprove` | `false` | 批准每次工具调用，如同 `--auto-approve`。 |
| `deadline` | 无 | 在指定的实际时钟时间停止会话，以 Unix 毫秒时间戳表示。 |

`createAgentSession()` 返回的不只是会话。大多数宿主会使用的字段是 `session`、`modelFallbackMessage`（当 omp 无法使用所请求的模型时设置，并附带原因）以及 `mcpManager`。

<a id="keep-a-session-in-memory-or-on-disk"></a>

## 将会话保留在内存中或磁盘上

默认情况下，对话会被保存，之后你可以使用 `omp --resume` 在终端 UI 中打开它。对于不应留下任何内容的请求级工作，可将其保留在内存中：

```ts
import { createAgentSession, SessionManager } from "@oh-my-pi/pi-coding-agent";

const { session } = await createAgentSession({
  sessionManager: SessionManager.inMemory(),
});
```

要继续之前的工作，请为会话提供一个指向该工作的管理器：

```ts
// The most recent session for this project
const recent = await SessionManager.continueRecent(process.cwd());

// Or pick one from the list
const sessions = await SessionManager.list(process.cwd());
const chosen = await SessionManager.open(sessions[0].path);

const { session } = await createAgentSession({ sessionManager: chosen });
```

`session.sessionFile` 是已保存文件的路径；对于内存中的会话，则为 `undefined`。有关已保存会话包含的内容，请参见[会话](./sessions.md)；有关文件布局，请参见[会话格式](./session-format.md)。

<a id="choose-the-model-and-settings-in-code"></a>

## 在代码中选择模型和设置

让 omp 自动发现凭据，然后自行选择模型和设置：

```ts
import {
  createAgentSession,
  discoverAuthStorage,
  ModelRegistry,
  SessionManager,
  Settings,
} from "@oh-my-pi/pi-coding-agent";

const authStorage = await discoverAuthStorage();
const modelRegistry = new ModelRegistry(authStorage);
await modelRegistry.refresh();

const model = modelRegistry.getAvailable()[0];
if (!model) {
  throw new Error("No model is available. Sign in with omp first.");
}

const settings = Settings.isolated({
  "compaction.enabled": true,
  "retry.enabled": true,
});

const { session } = await createAgentSession({
  authStorage,
  modelRegistry,
  model,
  thinkingLevel: "medium",
  settings,
  sessionManager: SessionManager.inMemory(),
  enableMCP: false,
});
```

`Settings.isolated()` 仅使用你传入的键构建设置，不会包含其他内容，因此用户的设置文件不会影响你的应用程序。`getAvailable()` 仅返回具有可用凭据的模型。

如果同时传入 `authStorage` 和 `modelRegistry`，请使用同一个 `authStorage` 对象构建注册表。会话创建会拒绝不匹配的组合。

<a id="react-to-events"></a>

## 响应事件

`session.subscribe(listener)` 返回一个用于移除监听器的函数。以下是大多数宿主会处理的事件：

| 事件 | 用途 |
| --- | --- |
| `message_update` | 流式输出。`assistantMessageEvent.type` 可以是 `text_delta`、`thinking_delta`、`toolcall_start` / `toolcall_delta` / `toolcall_end` 步骤、`done` 或 `error`。 |
| `message_start`, `message_end` | 获取每条完整的用户消息、助手消息和工具结果消息。 |
| `tool_execution_start`, `tool_execution_update`, `tool_execution_end` | 显示工具进度。结束事件携带 `result` 和 `isError`。 |
| `turn_start`, `turn_end` | 标记一次模型响应及其工具结果。 |
| `agent_start`, `agent_end` | 标记一次运行。`agent_end` 会在没有任何内容能继续此次运行时触发一次。 |
| `agent_pause` | 获知模型已停止，但运行仍未结束，例如后台作业或子智能体仍在工作时。 |
| `auto_compaction_start`, `auto_compaction_end` | 显示 omp 正在缩减上下文。 |
| `auto_retry_start`, `auto_retry_end` | 显示 omp 正在重试失败的提供商请求。 |
| `queue_update` | 显示等待投递的消息。 |
| `notice` | 呈现来自会话的提示、警告或错误消息。 |

会话不会等待你的监听器。如果监听器执行耗时或异步工作，且执行顺序很重要，请自行将这些工作排入队列。

<a id="send-more-input-while-the-agent-works"></a>

## 在智能体工作时发送更多输入

| 调用 | 作用 |
| --- | --- |
| `session.prompt(text, options?)` | 发送提示词。传入 `{ images }` 可附加图片。 |
| `session.steer(text)` | 在正在运行的轮次到达下一个安全点时向其投递消息。 |
| `session.followUp(text)` | 将消息排入队列，在智能体原本会停止时投递。 |
| `session.abort()` | 取消正在运行的轮次，并等待智能体空闲。 |

在轮次运行期间调用 `prompt()`，需要在其选项中包含 `streamingBehavior: "steer"` 或 `"followUp"`。直接调用 `steer()` 或 `followUp()` 能更清楚地表达相同的意图。

当扩展中的斜杠命令处理了文本而未调用模型时，`prompt()` 返回 `false`；否则返回 `true`。

<a id="wait-for-background-work"></a>

## 等待后台工作

智能体可以启动持续时间超出其轮次的后台作业和子智能体。它们的结果会唤醒会话并开始另一个轮次。在读取最终回答或释放会话之前，请等待整个运行完成：

```ts
await session.prompt("Run the test suite in the background and fix what fails.");
await session.waitForRunEnd();

console.log(session.getLastAssistantText());
```

`session.isRunActive` 无需等待即可告知你运行是否仍未结束。

<a id="give-the-agent-a-tool-from-your-application"></a>

## 为智能体提供来自应用程序的工具

自定义工具是一个包含名称、描述、参数模式和 `execute` 函数的对象。使用包导出的 `z` 构建参数模式。

```ts
import {
  createAgentSession,
  type CustomTool,
  z,
} from "@oh-my-pi/pi-coding-agent";

const lookupTicket: CustomTool = {
  name: "lookup_ticket",
  label: "Lookup ticket",
  description: "Fetch a support ticket by its public ticket ID.",
  parameters: z.object({ ticketId: z.string() }),

  async execute(_toolCallId, { ticketId }, _onUpdate, _context, signal) {
    const response = await fetch(
      `https://support.example.test/tickets/${encodeURIComponent(ticketId)}`,
      { signal },
    );

    if (!response.ok) {
      return {
        content: [{ type: "text", text: `Ticket lookup failed (${response.status}).` }],
        isError: true,
      };
    }

    return {
      content: [{ type: "text", text: JSON.stringify(await response.json()) }],
    };
  },
};

const { session } = await createAgentSession({
  customTools: [lookupTicket],
});
```

以下三点可确保工具行为良好：

- 将 `signal` 传给任何可取消的操作。`session.abort()` 会通过它传递到你的代码。
- 对于模型可以作出响应的失败，例如“未找到”，返回 `isError: true`。仅在取消或出现程序缺陷时抛出异常。
- 在 `execute` 内检查权限。参数模式验证的是参数的结构，而不是该用户是否有权读取那张工单。

要将工具、钩子和命令打包，以便在应用程序之外复用，请改为编写扩展。参见[编写扩展](./extension-authoring.md)。

<a id="limit-what-the-agent-can-do"></a>

## 限制智能体可以执行的操作

`toolNames` 用于请求工具；单独使用它并不会移除其他工具。要使其成为完整列表，请添加 `restrictToolNames: true`。受限会话还会排除 MCP 服务器、扩展、自定义命令和语言服务器，除非你明确请求它们。

```ts
const { session } = await createAgentSession({
  toolNames: ["read", "grep", "glob"],
  restrictToolNames: true,
});
```

你自己的 `customTools` 也会被排除在受限会话之外，除非你在 `toolNames` 中列出它们的名称并设置 `allowRestrictedCustomTools: true`。

工具审批遵循用户的 `tools.approvalMode` 设置，该设置默认批准所有操作。如果该设置或某个工具的策略要求确认，而宿主无法显示确认提示，则调用会被拒绝，模型也会获知原因。传入 `autoApprove: true` 可批准每次调用，或使用 `Settings.isolated({ "tools.approvalMode": "write" })` 在代码中设置模式。参见[工具审批](./approvals.md)。

<a id="compact-the-context-or-hand-off"></a>

## 压缩上下文或移交

长会话会自动进行上下文压缩。要在你选择的时机执行：

```ts
// Summarize older history in place
await session.compact("Keep the decisions about the importer.");

// Write a handoff document and continue from it
await session.compact("Focus on what is left to do.", { mode: "handoff" });
```

调用 `session.abortCompaction()` 可取消其中任一操作。有关每种方法会保留哪些内容，请参见[上下文与上下文压缩](./context.md)。

<a id="run-several-sessions-in-one-process"></a>

## 在一个进程中运行多个会话

每个顶层会话都会以名称 `Main` 注册自身，而一个注册表只允许一个 `Main`。要并行运行独立会话，请为每个会话提供各自的注册表：

```ts
import { AgentRegistry, createAgentSession } from "@oh-my-pi/pi-coding-agent";

const { session } = await createAgentSession({
  agentRegistry: new AgentRegistry(),
});
```

<a id="clean-up"></a>

## 清理

始终释放会话，即使发生错误后也不例外。`dispose()` 会停止正在运行的工作，关闭会话的后台作业、浏览器标签页和 MCP 连接，并关闭会话文件。调用两次也是安全的。

如果宿主有自己的异步关闭步骤，请先调用 `session.beginDispose()`。它会立即禁止会话接收新工作，确保关闭过程中不会启动任何工作：

```ts
session.beginDispose();
await closeMyOwnResources();
await session.dispose();
```

导入 SDK 不会安装任何信号处理程序。你的应用程序决定收到 `SIGINT` 和 `SIGTERM` 时如何处理。

<a id="handle-failures"></a>

## 处理失败

| 失败情况 | 表现方式 |
| --- | --- |
| 会话创建：选项无效，或 `authStorage` 与 `modelRegistry` 不匹配 | `createAgentSession()` 被拒绝。 |
| 恢复的会话中保存的模型已不可用 | `createAgentSession()` 被拒绝，并带有 `Could not restore model <provider/id>`。传入 `model` 可选择模型。 |
| 没有模型或凭据 | `session.prompt()` 被拒绝。使用 `omp` 登录，设置 API 密钥变量，或传入你自己的 `authStorage`。 |
| 先前的提示词仍在运行时发送第二个提示词 | `session.prompt()` 被拒绝，除非你传入 `streamingBehavior`。 |
| 提供商请求 | 一个 `message_update` 事件，其 `assistantMessageEvent.type` 为 `"error"`，以及一条带有 `stopReason: "error"` 的最终助手消息。 |
| 工具调用 | 带有 `isError: true` 的 `tool_execution_end`。模型会看到错误，通常会尝试其他方式。 |
| 未找到所请求的模型 | `modelFallbackMessage` 会被设置，并说明 omp 改为采取了什么操作。请将其展示给用户。 |

<a id="choose-between-the-sdk-and-rpc"></a>

## 在 SDK 和 RPC 之间选择

| | SDK | RPC |
| --- | --- | --- |
| 宿主语言 | Bun 上的 TypeScript 或 JavaScript | 任何能够启动进程并解析 JSON 的语言 |
| omp 的运行位置 | 你的进程内 | 子进程中 |
| 你的工具 | 直接调用的函数 | 宿主通过 stdio 回应的请求 |
| omp 崩溃时 | 你的进程会受到影响 | 只有子进程退出 |

此包还导出 `RpcClient`，这是 RPC 协议的 TypeScript 客户端，适用于你希望 omp 在子进程中运行，但宿主仍然是 Bun 的情况。参见 [RPC](./rpc.md#use-a-client-library)。

<a id="related"></a>

## 相关内容

- [RPC](./rpc.md)：通过 JSON 行从任意语言驱动 omp
- [编写扩展](./extension-authoring.md)：打包工具、钩子和命令以供复用
- [无界面与 CI](./headless.md)：从脚本发送一个提示词，无需编写代码
- [设置](./settings.md)：可传给 `Settings.isolated()` 的键
