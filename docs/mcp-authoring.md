---
description: "构建 MCP 服务器，将其连接到 omp，并设计其工具、结果和错误，让 omp 能够有效地使用它们。"
---

<a id="authoring-mcp-servers"></a>

# 编写 MCP 服务器

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/mcp-authoring) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 构建 MCP 服务器，将其连接到 omp，并设计其工具、结果和错误，让 omp 能够有效地使用它们。

MCP 服务器通过 Model Context Protocol 暴露工具。如果集成需要在 omp 进程之外运行、使用任意语言编写，或作为托管服务供团队共享，就可以构建 MCP 服务器。如果某个工具只有 omp 需要，而且一个 TypeScript 文件就能容纳，那么使用[扩展](./extension-authoring.md)更轻量。

本页介绍 omp 对服务器的要求。有关用户如何连接服务器，请参阅 [MCP 服务器](./mcp.md)。

<a id="build-a-minimal-server"></a>

## 构建最小服务器

官方 SDK 负责处理协议。在项目中安装它：

```sh
npm install @modelcontextprotocol/server zod
```

将以下内容保存为 `mcp/hello.mjs`：

```js
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

function createServer() {
  const server = new McpServer({ name: "hello", version: "1.0.0" });

  server.registerTool(
    "greet",
    {
      description: "Greet one person by name.",
      inputSchema: z.object({ name: z.string().min(1).describe("The person's name") }),
    },
    async ({ name }) => ({ content: [{ type: "text", text: `Hello, ${name}!` }] }),
  );

  return server;
}

void serveStdio(createServer);
console.error("hello server running");
```

从同一项目中的会话连接它，然后进行测试：

```text
/mcp add hello --scope project -- node ./mcp/hello.mjs
/mcp test hello
```

`/mcp test` 会连接服务器并列出其工具，但不会调用工具。要运行处理函数，请提出工作请求：

> 使用 hello 服务器向 Ada 问好。

修改服务器代码后，运行 `/mcp reconnect hello`。

<a id="how-omp-presents-your-tools"></a>

## omp 如何呈现你的工具

| 你定义的内容 | omp 如何处理 |
|---|---|
| 工具名称 | 转换为 `mcp__<server>_<tool>`，转为小写，并将 `a-z`、`0-9` 和 `_` 以外的每个字符替换为 `_`。如果工具名称以 `<server>_` 开头，则移除一次该前缀。超过 64 个字符的名称会被截断，并添加哈希后缀。 |
| 工具描述 | 展示给模型。模型在查找工具之前通常只能看到第一行，因此应在这一行说明工具的作用。 |
| 输入模式 | 用于在调用到达你这里之前验证参数。 |
| 服务器指令 | 添加到系统提示词中，每台服务器最多 4,000 个字符。用户可以针对每台服务器将其关闭。 |
| `readOnlyHint` 等注解 | 随工具一起记录。它们不会改变审批方式：所有 MCP 工具都被视为写入操作。请参阅[工具审批](./approvals.md)。 |

如果两个工具的名称规范化后得到相同字符串，就会发生冲突，omp 只保留其中一个。请使用简短、互不相同的小写名称，例如 `search_issues` 和 `create_invoice`。

<a id="write-schemas-that-survive-the-trip"></a>

## 编写能适应传递过程的模式

omp 在发送参数之前会对其进行清理：

- 值为空字符串或空对象的可选字段会被省略。必填字段、`0`、`false`、`null` 和数组会按原样发送。
- 可选字段上的 `null` 会被移除，除非模式允许该字段使用 `null`。
- omp 自身的文件地址，例如 `local://` 路径，会被替换为真实的文件系统路径。

因此，请验证收到的内容，不要指望模型留空的字段会带有占位值。

良好的模式也有助于模型正确调用你的工具：

- 为每个属性提供描述，并在适用时使用枚举和边界限制。
- 只有当调用缺少某个字段就无法正常工作时，才将其标记为 `required`。
- 在处理函数中检查权限。模式不等于授权。
- 一旦有人开始依赖这些名称，就应保持名称稳定。

<a id="return-results-and-errors"></a>

## 返回结果和错误

每次调用都应返回 `content`。文本的通用性最好：

```js
return { content: [{ type: "text", text: "Created invoice INV-1042." }] };
```

| 你返回的内容 | omp 的处理方式 |
|---|---|
| 文本内容 | 传递给模型。在对话记录中渲染为 Markdown。 |
| 图像内容 | 将图像传递给模型。 |
| 嵌入的资源内容 | 将其与文本合并。 |
| `structuredContent` | 保留它，并以 JSON 块的形式添加到结果中，除非你的文本中已经包含相同的 JSON。 |
| `isError: true` | 将调用标记为失败，并将你的文本展示给模型。 |

对于模型可以采取行动处理的失败，使用 `isError: true`：

```js
return { content: [{ type: "text", text: "Customer C-17 does not exist." }], isError: true };
```

协议错误应保留给真正的故障：依赖项不可用或程序缺陷。不要在任何一种错误中放入机密信息或堆栈跟踪。

<a id="handle-long-calls"></a>

## 处理长时间调用

| 情况 | omp 的处理方式 |
|---|---|
| 工具调用耗时较长 | 默认最多等待 10 分钟。用户可以使用 `timeout` 针对每台服务器更改此设置。 |
| 你发送进度通知 | 将通知显示为工具调用的实时更新。每条通知都会重新开始计算超时期限，总时长最多为一小时。 |
| 用户按下 `Esc` | 发送 `notifications/cancelled`。请停止工作。 |
| 其他请求，例如列出工具 | 30 秒后超时。 |

对于任何耗时超过几秒的操作，都应发送进度。

<a id="support-stateless-requests"></a>

## 支持无状态请求

omp 使用 MCP 修订版 `2026-07-28`，并可回退到 `2025-11-25` 及更早版本的 `initialize` 握手方式。它会检测服务器使用哪一种方式，并记住结果。

这种差异会影响你的用户：

| 你的服务器 | omp 如何运行它 |
|---|---|
| 无状态，`2026-07-28` | 一个进程或一个远程端点为所有配置匹配的 omp 会话提供服务。首次使用时启动，空闲时停止。 |
| 需要 `initialize` 握手 | 每个 omp 会话对应一个进程，在该会话运行期间持续运行。 |

当前版本的 SDK 提供无状态修订版。应尽量避免在内存中保留每个连接的状态。共享服务器可能会在空闲时停止，并在下一次调用时重新启动。

omp 会缓存你的工具、提示词和资源列表，因此无需启动服务器就能显示它们。如果列表发生变化，请声明 `listChanged`，并发送相应的 `notifications/tools/list_changed`、`notifications/prompts/list_changed` 或 `notifications/resources/list_changed`。随后 omp 就会刷新，无需重启。

<a id="ask-the-user-for-input"></a>

## 请求用户输入

使用 `2026-07-28` 修订版的服务器可以在工具调用、提示词处理或资源读取过程中向用户提问。omp 会将你请求的模式显示为表单。用户可以提交、拒绝或取消。

- omp 仅支持表单请求，不支持 URL 请求。
- omp 仅在有人可以回答时才声明此能力。在打印模式和其他无界面运行方式中，不会声明此能力。提问前请检查请求的能力，并准备回退方案。
- 使用简单字段：字符串、数字、布尔值和选项。为每个必填字段提供定义。

omp 还会使用会话的项目目录来响应 `roots/list`。

<a id="offer-prompts-and-resources"></a>

## 提供提示词和资源

- **提示词**会变成名为 `/<server>:<prompt>` 的斜杠命令。已声明的参数会根据用户在命令后输入的内容填充。
- **资源**会列在 `/mcp resources` 中。当用户启用 `mcp.notifications` 时，omp 会订阅资源更新，并将其添加到对话中。

<a id="run-over-http"></a>

## 通过 HTTP 运行

本地 stdio 服务器适用于单台机器。对于托管服务或共享服务，请提供 Streamable HTTP，并让用户使用 `"type": "http"` 和你的 URL 添加服务。

- 对每个请求进行身份验证。对于 OAuth，请使用标准的 `WWW-Authenticate` 质询响应 `401`，以便 omp 找到你的授权服务器。用户通过 `/mcp reauth <name>` 登录。
- 如果某个工具需要的权限超出了会话现有权限，请返回包含 `_meta["mcp/www_authenticate"]` 的错误结果。omp 会重新授权，并重试该调用一次。
- omp 会设置自己的 `MCP-Protocol-Version` 请求头。在 `2026-07-28` 修订版中，它还会发送 `Mcp-Method` 和 `Mcp-Name`。
- 新服务器不应使用旧的 HTTP+SSE 传输方式。omp 仅为现有服务器保留对此方式的支持。

<a id="local-server-details"></a>

## 本地服务器细节

- 除非用户设置了 `cwd`，否则 omp 会在项目目录中启动 stdio 服务器。参数中的相对路径会以该目录为基准解析。
- 向 stdout 写入 JSON-RPC 消息，每行一条。将日志发送到 stderr。
- 当进程退出或启动失败时，omp 会在错误中显示 stderr 的末尾部分。退出前，请在那里输出清晰的消息。
- 关闭时，omp 会先关闭 stdin，然后发送 `SIGTERM`，再发送 `SIGKILL`。请在 stdin 关闭时退出。
- 同时接受数字和字符串形式的请求 ID。omp 默认发送数字。

<a id="ship-it"></a>

## 发布

为用户提供一条可运行的命令：

```text
/mcp add hello -- npx -y @you/hello-mcp
```

或者将定义作为 `.omp/mcp.json` 提交到仓库，让项目中的所有人都能使用该服务器：

```json
{
  "mcpServers": {
    "hello": {
      "command": "npx",
      "args": ["-y", "@you/hello-mcp"]
    }
  }
}
```

要将服务器与技能和命令一起打包，请将 `.mcp.json` 放入[插件](./extension-authoring.md#package-an-extension-as-a-plugin)中。

<a id="debug-a-server"></a>

## 调试服务器

1. 在不使用 omp 的情况下运行它。MCP Inspector 可以列出并调用你的工具：`npx @modelcontextprotocol/inspector node ./mcp/hello.mjs`。
2. 运行 `/mcp test hello`，检查 omp 能否连接并列出工具。
3. 请求 omp 执行工作，并在对话记录中查看工具结果。
4. 每次修改代码后运行 `/mcp reconnect hello`，每次修改配置后运行 `/mcp reload`。

| 症状 | 检查项 |
|---|---|
| `ENOENT`，或找不到命令 | 检查 `command`、`args` 中的路径以及 `cwd`。 |
| 测试挂起或超时 | 服务器必须响应第一个请求。查看它向 stderr 输出了什么。 |
| 服务器立即断开连接 | 它在启动时崩溃了。错误中包含其最后的 stderr 输出。 |
| 测试通过，但实际调用失败 | `/mcp test` 不会调用工具。在 Inspector 中复现该调用。 |
| 某个工具缺失 | 两个名称规范化后得到相同字符串，或者另一个同名服务器定义优先。运行 `/mcp list`。 |
| 新工具未显示 | 运行 `/mcp reconnect <name>`，或发送 `notifications/tools/list_changed`。 |
| 服务器返回 401 或 403 | 检查令牌，或运行 `/mcp reauth <name>`。 |
| 你的问题始终未呈现给用户 | 会话没有表单 UI，或者服务器使用的是较旧的修订版。 |

<a id="related"></a>

## 相关内容

- [MCP 服务器](./mcp.md)：用户如何添加、验证身份和管理你的服务器。
- [编写扩展](./extension-authoring.md)：改为编写进程内工具，或将服务器打包到插件中。
- [工具审批](./approvals.md)：用户如何控制工具何时运行。
- [MCP 规范](https://modelcontextprotocol.io/specification/2026-07-28)：你的服务器所实现的协议。
