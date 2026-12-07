---
description: "让队友加入你的实时会话，向观众直播你的终端，或录制会话以便稍后回放。omp 提供三种向他人展示会话的方式。"
---

<a id="collab--streaming"></a>

# 协作与流式直播

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/collab) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 让队友加入你的实时会话，向观众直播你的终端，或录制会话以便稍后回放。

omp 提供三种向他人展示会话的方式。它们的区别在于谁可以操作，以及哪些内容会离开你的机器。

| 你想要 | 使用 |
|---|---|
| 共同处理一个会话。队友可以发送提示词和中断操作。 | `/collab` |
| 让他人跟随查看会话，但不进行操作。 | `/collab view` |
| 向观众直播你的终端，并提供聊天功能。 | `omp stream` |
| 录制会话，稍后回放或发布。 | `/record`，然后使用 `omp play` 或 `omp clip` |

要发送对话快照而非实时视图，请使用 `/share`。参见[会话](./sessions.md)。

<a id="share-a-live-session"></a>

## 共享实时会话

在你要共享的会话中运行：

```text
/collab
```

omp 会输出两种加入方式，以及浏览器链接的二维码：

```text
Collab session started!
 • Join from another terminal: omp join "mgAYTZwEnpRQtca0CTgn-Q.gdJUbTovD94ofDaa8YvhY0-ty16w4fn8PgB6PLnoA30"
 • or any web browser: my.omp.sh/#mgAYTZwEnpRQtca0CTgn-Q.gdJUbTovD94ofDaa8YvhY0-ty16w4fn8PgB6PLnoA30
```

将其中一种发送给队友。他们可以通过三种方式加入：

- **从 shell 加入：** `omp join "<link>"`
- **从正在运行的 omp 会话加入：** `/join <link>`
- **从浏览器加入：** 打开网页链接。无需安装 omp。

omp 中的访客会在自己的终端中看到同一个会话，包括实时输出、工具调用和状态栏。智能体和所有工具仍在你的机器上运行。当访客运行 `/leave`，或你停止共享时，他们之前的会话就会恢复。

要停止共享，请运行 `/collab stop`。

<a id="choose-what-guests-can-do"></a>

## 选择访客可以执行的操作

链接决定访问权限级别。

| 链接来源 | 访客可以 |
|---|---|
| `/collab` | 阅读整个会话、发送提示词、使用 `Esc` 中断智能体、回答智能体提出的问题，以及在 Agent Hub 中引导、终止或恢复你的子智能体。 |
| `/collab view` | 实时阅读所有内容，包括子智能体的对话记录。他们无法发送提示词、中断或控制智能体。 |

访客的提示词会以其姓名显示在所有人的对话记录中。使用 `collab.displayName` 设置你的姓名；默认为你的操作系统用户名。

访客无法更改模型、执行上下文压缩、恢复会话，或在你的机器上运行 shell 命令。这些操作仍由主持人掌控。使用仅查看链接的访客尝试操作时，会看到 **This collab link is read-only（此协作链接为只读）**。

在仅查看房间处于活动状态时运行 `/collab`，会将其替换为具有完整控制权限的房间。使用旧链接的访客需要获取新链接。

<a id="collab-commands"></a>

## 协作命令

| 命令 | 作用 |
|---|---|
| `/collab` | 开始具有完整控制权限的共享，或再次显示当前链接。 |
| `/collab view` | 开始只读共享，或输出当前房间的只读链接。 |
| `/collab <relay>` | 通过指定的中继服务器开始共享。 |
| `/collab status` | 显示链接和已连接的人员。 |
| `/collab list` | 列出此机器上所有正在共享的 omp 会话。不显示链接。 |
| `/collab stop` | 停止共享。 |
| `/join <link>` | 以访客身份加入共享会话。 |
| `/leave` | 以访客身份离开，或以主持人身份停止共享。 |

一个链接只属于一个会话。如果运行 `/new`、`/resume` 或 `/fork`，房间会关闭，访客会断开连接。他们绝不会通过旧链接看到另一个会话。

<a id="share-every-session-automatically"></a>

## 自动共享每个会话

设置 `collab.autoStart`，即可在每个交互式会话启动时托管该会话，无需运行 `/collab`：

| 值 | 效果 |
|---|---|
| `off`（默认） | 仅在运行 `/collab` 时共享。 |
| `view` | 托管每个会话。只能分发只读链接。 |
| `control` | 托管每个会话。可以分发允许向会话发送提示词的链接。 |

要获取自动启动的会话的链接，请在该会话中运行 `/collab`，或从另一个终端请求链接：

```sh
omp collab list
omp collab link <instanceId>
omp collab link <instanceId> --view
```

`omp collab list` 会显示每个共享会话及其实例 ID、PID、目录和模型。`omp collab link` 会输出其中一个会话的浏览器链接；`--view` 会请求只读链接。两者都接受 `--json`。

<a id="livestream-your-terminal"></a>

## 直播你的终端

`omp stream` 会将你的 omp 会话直播到 `live.omp.sh/<username>` 上的公开页面，并提供聊天栏。观众看到的内容与你的终端显示的内容相同。他们无法向会话中输入内容。

直播需要 Stencil 账户，目前仅限受邀用户使用。只需登录一次：在 omp 中运行 `/login`，然后选择 **Stencil (invite only)**。你的 Stencil 用户名就是你的频道。

1. 在项目目录中启动直播：

   ```sh
   omp stream --title "Refactoring the parser"
   ```

2. 在另一个终端中，于同一目录下启动 `omp`。在直播运行期间启动的每个交互式会话，都会作为独立窗格加入直播。其状态栏会显示 **● LIVE** 和观众人数。

3. 在直播终端中按 `Ctrl+C` 即可下线。

启动 `omp stream` 时已经在运行的会话不会加入直播。请重新启动这些会话。

直播终端是一个聊天控制台。输入消息并按 `Enter`，即可以频道所有者身份聊天。`/title <text>` 可更改标题，`/quit` 可停止直播。

| 标志 | 默认值 | 作用 |
|---|---|---|
| `--title <text>` | 目录名 | 直播标题，最多 120 个字符。 |
| `--server <url>` | `stream.serverUrl` | 要使用的直播服务器。 |
| `--no-tui` | 关闭 | 使用普通逐行日志，而不是全屏控制台。 |

<a id="record-and-replay-a-session"></a>

## 录制和回放会话

在任意交互式会话中运行 `/record`，即可开始录制屏幕。状态栏会显示 **● REC**。再次运行 `/record` 即可停止。omp 会输出文件的保存位置：

```text
Saved 4m12s recording to /tmp/omp-recordings/2026-09-22T10-00-00-1a2b3c4d.ompcast · replay: omp play · share: omp clip
```

录制文件保存在系统临时目录内的 `omp-recordings` 文件夹中。录制无需账户，也可与直播同时进行。

在终端中回放：

```sh
omp play                      # newest recording
omp play <file> -s 2 -i 1     # 2x speed, pauses capped at 1 second
```

播放期间，`Space` 用于暂停和继续。`q`、`Esc` 或 `Ctrl+C` 用于退出。

将录制内容作为片段发布到 `live.omp.sh`：

```sh
omp clip -t "Streaming the lexer" -d "Rewrote the tokenizer live"
```

`omp clip` 会上传最新的录制文件或你指定的文件，并输出片段页面地址。它需要与 `omp stream` 相同的 Stencil 登录。

<a id="privacy"></a>

## 隐私

**协作。** 会话数据在发送前会先在你的机器上加密。中继服务器在你和访客之间传递消息，但无法读取消息。密钥是链接的一部分，因此链接是保护会话的唯一凭据：

- 任何拥有完整权限链接的人都可以读取会话并操控你的智能体，而智能体会在你的机器上运行工具。请像对待密码一样分享该链接。
- 任何拥有仅查看链接的人都可以读取会话中的所有内容，包括智能体显示的文件内容。
- 访客加入时会收到之前的对话，而不只是加入后发生的内容。
- Advisor 对话记录不会发送给访客。

**直播和录制。** 观众接收的是渲染后的屏幕，而不是会话数据。在某一行内容离开会话之前，omp 会使用 `••••••` 遮蔽其中的机密信息：

- 名称看起来涉及机密信息的环境变量的值，以及该目录的 `.env` 文件中的每个值；
- `.omp/secrets.yml` 和 `~/.omp/agent/secrets.yml` 中的条目；
- 常见的凭据格式，例如提供商 API 密钥、JWT 和私钥块；
- 与你添加到 `stream.redactPatterns` 的模式匹配的任何内容。

> **警告：** 脱敏只能捕获 omp 能识别的机密信息。如果某个令牌使用了 omp 从未见过的特殊格式，它就会被显示出来。直播是公开的，已经发送的行无法撤回。你在直播控制台中输入的聊天消息不会经过脱敏。

屏幕上的其他所有内容对观众都可见：你的提示词、文件内容、命令输出和路径。录制时也会采用相同的脱敏方式，因此上传的片段内容与录制文件保存的内容完全一致。

参见[哪些内容会离开你的机器](./privacy.md)。

<a id="settings"></a>

## 设置

| 设置 | 默认值 | 作用 |
|---|---|---|
| `collab.relayUrl` | `wss://my.omp.sh` | 未指定中继服务器时，`/collab` 使用的中继服务器。 |
| `collab.webUrl` | 空 | `/collab` 链接使用的浏览器页面。为空时根据中继服务器推导。 |
| `collab.displayName` | 操作系统用户名 | 向其他参与者显示的姓名。 |
| `collab.autoStart` | `off` | 托管每个交互式会话：`off`、`view` 或 `control`。 |
| `stream.serverUrl` | `https://live.omp.sh` | `omp stream` 和 `omp clip` 使用的服务器。 |
| `stream.redactPatterns` | 空 | 用于在直播和录制中遮蔽内容的额外正则表达式。 |

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
|---|---|
| **This collab link is read-only（此协作链接为只读）** | 你通过仅查看链接加入。请让主持人运行 `/collab` 并发送完整权限链接。 |
| **Collab ended: …（协作已结束：…）** | 中继服务器关闭了房间，或连接落后太多。再次运行 `/collab`，并向访客发送新链接。启用 `collab.autoStart` 时，omp 会自行托管一个替代房间。 |
| 访客的链接失效。 | 主持人切换了会话或停止了共享。链接不会沿用到另一个会话。 |
| `omp collab link` 失败并显示 `stale_generation`。 | 自你列出该会话以来，会话已启动了新房间。再次运行 `omp collab list`。 |
| **stream: a stencil.so account is required: run omp and use /login → Stencil, or set STENCIL_API_KEY（stream：需要 stencil.so 账户：运行 omp 并使用 /login → Stencil，或设置 STENCIL_API_KEY）** | 使用 `/login` 登录，并选择 **Stencil (invite only)**。 |
| 会话未出现在直播中。 | 它在 `omp stream` 之前启动，或在不同目录中启动。请在直播所在目录中重新启动它。 |
| **no recordings in …; start one with /record（… 中没有录制文件；使用 /record 开始录制）** | `omp play` 和 `omp clip` 未找到可用内容。请先录制会话，或传入文件路径。 |
| **omp play needs an interactive terminal（omp play 需要交互式终端）** | 直接在终端中运行 `omp play`，不要通过管道运行。 |

<a id="related"></a>

## 相关内容

- [会话](./sessions.md)：将已完成的对话作为链接共享或导出
- [哪些内容会离开你的机器](./privacy.md)：全面了解 omp 会发送哪些内容以及发送到哪里
- [子智能体](./subagents.md)：协作访客可以使用的 Agent Hub
- [CLI 参考](./cli.md)：`omp join`、`omp collab`、`omp stream`、`omp play` 和 `omp clip` 的所有标志
