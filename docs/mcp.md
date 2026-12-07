---
description: "通过 Model Context Protocol 服务器，将 omp 连接到问题跟踪系统、数据库和其他外部工具。"
---

<a id="mcp-servers"></a>

# MCP 服务器

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/mcp) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 通过 Model Context Protocol 服务器，将 omp 连接到问题跟踪系统、数据库和其他外部工具。

MCP 服务器是通过 Model Context Protocol 发布工具的程序或托管服务。如果某个服务已经提供了 MCP 服务器，而你希望 omp 使用它，就可以将其添加进来。只需配置一次服务器，之后便可用自然语言提出工作要求。

MCP 用于接入他人已经构建的工具。要封装自己的提示词或脚本，请使用[技能](./skills.md)。要添加用 TypeScript 编写的工具，请参阅[编写扩展](./extension-authoring.md)。

<a id="add-your-first-server"></a>

## 添加你的第一个服务器

在会话中运行引导式设置：

```text
/mcp add
```

向导会询问服务器名称、omp 连接服务器的方式（**Local command（本地命令）**、**Remote server（远程服务器）**或 **Server-sent events（服务器发送事件）**）、身份验证方式，以及保存位置：**Every project（所有项目）**或 **This project（当前项目）**。

如果你已经知道具体配置，可以用一行命令添加服务器：

```text
/mcp add filesystem -- npx -y @modelcontextprotocol/server-filesystem /Users/alice/Documents
/mcp add acme --url https://mcp.example.com/mcp
```

然后检查能否连接：

```text
/mcp test filesystem
```

现在就可以提出工作要求。你不需要指定服务器工具的名称：

> 总结我的 Documents 文件夹中的 Markdown 文件。

单行命令形式支持以下标志：

| 标志 | 作用 |
|---|---|
| `--scope project` 或 `--scope user` | 为当前项目或所有项目保存。 |
| `--url <url>` | 添加远程服务器。 |
| `--transport http` 或 `--transport sse` | 选择远程传输方式。默认值为 `http`。 |
| `--token <token>` | 向远程服务器发送 bearer 令牌。需要 `--url`。 |
| `-- <command...>` | 添加通过此命令启动的本地服务器。 |

<a id="edit-the-config-file"></a>

## 编辑配置文件

`/mcp add` 会写入一个 JSON 文件，你也可以手动编辑它：

| 作用域 | 文件 |
|---|---|
| 当前项目 | `.omp/mcp.json` |
| 所有项目 | `~/.omp/agent/mcp.json` |
| 具名配置档案 | `~/.omp/profiles/<name>/agent/mcp.json` |

包含一个本地服务器和一个远程服务器的文件：

```json
{
  "$schema": "https://raw.githubusercontent.com/can1357/oh-my-pi/main/packages/coding-agent/src/config/mcp-schema.json",
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/Users/alice/Documents"]
    },
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/"
    }
  }
}
```

编辑文件后，运行 `/mcp reload`。

| 字段 | 适用于 | 作用 |
|---|---|---|
| `command`、`args`、`env`、`cwd` | 本地服务器 | omp 启动的程序及其参数、环境和工作目录。 |
| `type` | 全部 | `stdio`（本地，默认值）、`http`（Streamable HTTP）或 `sse`（较旧的远程服务器）。 |
| `url`、`headers` | 远程服务器 | 端点和请求头。 |
| `oauth` | 远程服务器 | OAuth 客户端和回调设置。请参阅[使用 OAuth 登录](#sign-in-with-oauth)。 |
| `enabled` | 全部 | 设为 `false` 可保留条目但不连接。 |
| `timeout` | 全部 | 请求超时时间，单位为毫秒。`0` 可关闭超时。工具调用的默认超时时间为 10 分钟，其他所有请求为 30 秒。 |
| `instructions` | 全部 | 设为 `false` 可防止将服务器自身的指令加入系统提示词。其工具仍然可用。 |

服务器只能使用 `command` 或 `url` 中的一个，不能同时使用两者。

<a id="where-omp-finds-servers"></a>

## omp 从哪里查找服务器

omp 按照优先级从高到低的顺序，从以下位置读取服务器定义：

1. 项目中的 `.omp/mcp.json`，然后是用户的 `mcp.json`。
2. 已安装的 omp 扩展包。
3. 项目中的 `.claude/mcp.json` 或 `.claude/.mcp.json`。
4. 声明了 MCP 服务器的已安装[插件](./plugins.md)，以及项目中的 `.codex/config.toml`。
5. 项目中的 `opencode.json` 或 `opencode.jsonc`。
6. 项目根目录中的 `mcp.json` 或 `.mcp.json`。

当两个来源定义了同一个服务器时，以第一个为准。定义不会合并。`/mcp list` 会显示每个服务器及其来源文件。

omp 仅从项目目录读取其他工具的配置。它绝不会读取这些工具在主目录中的配置，也绝不会写入它们的文件。要停止加载所有项目级来源，请将 `mcp.enableProjectConfig` 设为 `false`。

<a id="pass-tokens-and-api-keys"></a>

## 传递令牌和 API 密钥

将本地服务器的凭据放在 `env` 中，将远程服务器的凭据放在 `headers` 中。使用变量引用，而不是将密钥提交到版本库：

```json
{
  "mcpServers": {
    "acme": {
      "type": "http",
      "url": "https://mcp.example.com/mcp",
      "headers": { "Authorization": "Bearer ${ACME_TOKEN}" }
    }
  }
}
```

omp 通过三种方式解析值：

| 你填写的内容 | omp 使用的值 |
|---|---|
| 服务器条目中任意位置的 `${VAR}` 或 `${VAR:-default}` | 变量的值或默认值。 |
| 完全等于变量名的 `env` 或 `headers` 值，例如 `"GITHUB_TOKEN"` | 该变量已设置时的值。 |
| 以 `!` 开头的 `env` 或 `headers` 值 | 后续 shell 命令的输出，并去除首尾空白。服务器重新连接或返回 401、403 时，omp 会再次运行该命令，因此短期令牌可以持续生效。 |

<a id="sign-in-with-oauth"></a>

## 使用 OAuth 登录

对于使用 OAuth 的远程服务器，不要填写令牌，而是运行：

```text
/mcp reauth acme
```

omp 会打开登录页面，并将凭据与其他登录凭据一起存储，而不是存储在 `mcp.json` 中。运行 `/mcp unauth acme` 可将其移除。

凭据与你的配置档案和服务器 URL 绑定。团队可以将服务器定义提交到 `.omp/mcp.json`，每个人使用自己的身份登录。

如果提供商要求注册客户端或指定权限范围，请添加 `oauth` 块：

```json
{
  "mcpServers": {
    "acme": {
      "type": "http",
      "url": "https://mcp.example.com/mcp",
      "oauth": {
        "clientId": "${ACME_CLIENT_ID}",
        "scope": "read:issues write:issues"
      }
    }
  }
}
```

| `oauth` 字段 | 作用 |
|---|---|
| `clientId`、`clientSecret` | 在提供商处注册的 OAuth 应用。 |
| `scope` | omp 请求的确切权限范围，以空格分隔。它会替换服务器声明的权限范围。如果服务器请求了客户端无权请求的权限范围，导致登录失败，请设置此项。 |
| `redirectUri`、`callbackPort`、`callbackPath` | 登录后提供商将你重定向到的位置。本地监听器默认使用端口 `3000` 和路径 `/callback`。 |
| `prompt` | OAuth 的 `prompt` 参数，例如 `consent` 或 `select_account`。 |

你自行设置的 `Authorization` 请求头优先于已存储的 OAuth 凭据。运行 `/mcp reauth` 之前，请移除过期的请求头。

<a id="manage-servers"></a>

## 管理服务器

| 命令 | 作用 |
|---|---|
| `/mcp list` | 显示所有服务器、其来源文件及其状态。 |
| `/mcp test <name>` | 尝试连接并报告结果。按 `Esc` 取消。 |
| `/mcp reload` | 重新读取所有配置文件并重新连接。 |
| `/mcp reconnect <name>` | 重启一个服务器。 |
| `/mcp enable <name>` | 启用服务器。 |
| `/mcp disable <name>` | 禁用服务器，包括来自其他工具配置的服务器。 |
| `/mcp remove <name> [--scope project\|user]` | 从 omp 配置文件中删除服务器。默认作用域为 `project`。 |
| `/mcp reauth <name>` | 使用 OAuth 重新登录。 |
| `/mcp unauth <name>` | 移除已存储的 OAuth 凭据。 |
| `/mcp resources` | 列出已连接服务器发布的资源。 |
| `/mcp prompts` | 列出已连接服务器发布的提示词。每个提示词都是一个名为 `/<server>:<prompt>` 的斜杠命令。 |
| `/mcp notifications` | 显示哪些服务器会发送资源更新。 |
| `/mcp help` | 显示命令列表。 |

`/mcp list` 会将每个服务器标记为 **connected（已连接）**、**connecting（正在连接）**、**not connected（未连接）**、**inactive（未活动）**或 **disabled（已禁用）**。

服务器工具在模型中显示为 `mcp__<server>_<tool>`。你可以在 `/tools` 中查看它们。

<a id="share-servers-across-sessions"></a>

## 跨会话共享服务器

omp 不会为每个会话分别启动每个服务器的独立副本。后台服务 omp 守护进程会托管 MCP 服务器，每个会话都连接到该服务。服务器在会话首次调用它时启动，而不是在 omp 启动时启动。

服务器的共享方式取决于服务器本身：

- 无状态服务器只运行一个实例，为所有配置匹配的会话提供服务。闲置五分钟后会停止，下次调用时会再次启动。
- 按连接维护状态的服务器会为每个会话分配一个进程，该进程在会话结束时停止。

omp 会检测服务器属于哪一种类型。`/mcp list` 会显示每个服务器的状态，例如 **running, pid 4821, shared by 3 sessions（运行中，pid 4821，由 3 个会话共享）**。

只有当命令、参数、工作目录和 `env` 的值都匹配时，两个会话才会共享本地服务器。未设置 `cwd` 的服务器按项目共享。对于不依赖项目的服务器，请设置 `cwd`，让所有项目共享一个进程。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `mcp.shared` | `true` | 在守护进程中托管服务器，并在会话间共享。设为 `false` 时，每个 omp 进程运行自己的服务器。 |
| `mcp.idleStopMinutes` | `5` | 共享服务器闲置这么多分钟后将停止。 |
| `mcp.startupTimeoutMs` | `250` | 启动时等待服务器报告其工具的时长。`0` 会等待所有连接都进入确定状态。 |

<a id="servers-omp-replaces-with-its-own-tools"></a>

## omp 用自身工具替代的服务器

对于内置工具已能完成其工作的部分服务器，omp 会跳过它们：

- Codex 的 `node_repl` 服务器，当 omp 自身的 `eval` 工具可以运行 JavaScript 时。
- Playwright 和 Puppeteer 等浏览器自动化服务器，当内置[浏览器](./web.md)已启用时。

`/mcp list` 会在 **Replaced by built-ins（已由内置工具替代）**下显示被跳过的 `node_repl`。要仍然连接它：

```text
/mcp enable node_repl
```

将 `mcp.builtinTransforms` 设为 `false`，可停止替代 `node_repl`。要使用浏览器 MCP 服务器而不是内置浏览器，请将 `browser.enabled` 设为 `false`。

<a id="when-a-server-asks-you-a-question"></a>

## 当服务器向你提问时

服务器可以在工具调用过程中请求你提供输入，例如选择工作区或确认操作。omp 会将请求显示为表单。你可以提交、拒绝或取消该表单。如果你在表单打开时发送新消息，omp 会将该表单视为已取消，工具调用则会继续。

表单需要交互式会话。在打印模式和其他无界面运行方式下，omp 会告知服务器无法提问。

<a id="let-omp-connect-a-server-mid-session"></a>

## 让 omp 在会话中途连接服务器

你可以要求 omp 连接服务器，而无需编辑任何文件：“将位于 `https://mcp.example.com/mcp` 的 MCP 服务器挂载为 `acme`。”omp 会为当前会话连接该服务器，连接成功后，其工具即可使用。如果服务器需要 OAuth，omp 会打开登录页面并等待你完成登录。挂载的服务器会出现在 `/mcp list` 中，并在会话结束时消失。使用 `/mcp add` 可将其保留。

<a id="other-settings"></a>

## 其他设置

| 设置 | 默认值 | 作用 |
|---|---|---|
| `mcp.enableProjectConfig` | `true` | 从项目级文件加载服务器。 |
| `mcp.evalNamespaces` | `false` | 将每个服务器作为 `eval` 工具内的命名空间提供给模型，而不是作为独立工具。在服务器发布大量工具时很有用。 |
| `mcp.renderMarkdownResults` | `true` | 在会话记录中将文本结果渲染为 Markdown。 |
| `mcp.notifications` | `false` | 将服务器的资源更新添加到对话中。 |
| `mcp.notificationDebounceMs` | `500` | omp 在添加资源更新前，将其归组收集的时长。 |

`OMP_MCP_TIMEOUT_MS` 会在单个 omp 进程内覆盖所有服务器各自的 `timeout`。

<a id="stay-safe"></a>

## 确保安全

- 本地服务器以你的用户权限运行。打开仓库之前，请检查其中的 MCP 文件。
- 远程服务器会接收每次调用的参数。请使用你信任的端点。
- 仅授予完成工作所需的最小目录根路径、权限范围和 API 权限。
- 已存储的 OAuth 凭据与服务器 URL 关联。任何签出目录只要定义了位于该 URL 的服务器，就会使用此凭据。对于你不信任的项目，请使用单独的配置档案。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
|---|---|
| `/mcp list` 中缺少服务器 | 检查 JSON 能否解析，以及是否包含顶层 `mcpServers` 对象，然后运行 `/mcp reload`。用户 `mcp.json` 中的 `disabledServers` 条目也会按名称隐藏服务器。 |
| **服务器 "name"：stdio 服务器需要 "command" 字段** | 该条目是一个未指定类型的远程服务器。添加 `"type": "http"`。 |
| **服务器 "name"：同时设置了 "command" 和 "url" …** | 只保留一个。`command` 用于本地服务器，`url` 用于远程服务器。 |
| **服务器 "name" 已禁用。请先运行 /mcp enable name。** | 运行 `/mcp enable <name>`。 |
| 本地服务器无法连接 | 运行 `/mcp test <name>`。检查程序是否已安装，以及启动 omp 的 shell 中是否设置了它所需的变量。 |
| 服务器返回 401 或 403 | 运行 `/mcp reauth <name>`。对于请求头身份验证，请检查变量是否已设置。 |
| OAuth 登录因权限范围问题失败 | 将 `oauth.scope` 设为客户端可以请求的权限范围。 |
| 调用超时 | 增大服务器条目中的 `timeout`，然后运行 `/mcp reload`。 |
| `node_repl` 或浏览器服务器始终未加载 | 请参阅[omp 用自身工具替代的服务器](#servers-omp-replaces-with-its-own-tools)。 |

<a id="related"></a>

## 相关内容

- [插件与市场](./plugins.md)：安装将 MCP 服务器与技能和命令打包在一起的软件包。
- [编写 MCP 服务器](./mcp-authoring.md)：构建与 omp 良好配合的服务器。
- [凭据与密钥](./secrets.md)：OAuth 登录凭据的存储位置。
- [设置](./settings.md)：更改 `mcp.*` 设置。
