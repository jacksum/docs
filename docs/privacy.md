---
description: "了解 omp 会向模型提供商和外部服务发送哪些数据、哪些数据保留在磁盘上，以及如何限制出站流量。omp 在你的机器上本地运行。"
---

<a id="what-leaves-your-machine"></a>

# 哪些数据会离开你的机器

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/privacy) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 了解 omp 会向模型提供商和外部服务发送哪些数据、哪些数据保留在磁盘上，以及如何限制出站流量。

omp 在你的机器上本地运行。当你发送提示词时，omp 会**直接**与你选择的模型提供商通信，模型请求不会经过 omp 中继，除非你自行配置了中继。

有两点值得提前了解：

- **omp 没有后台使用情况分析或崩溃报告遥测。** 与 omp/Stencil 服务器通信的功能（Auto-QA 错误报告、会话分享、协作、直播、Spotlight）要么会提示你授权，要么需要主动启用，只有启动时的更新检查和模型目录获取例外，这两项都可以关闭。
- **关闭 omp 服务不会改变发送给模型提供商的内容。** 你在提示词、上下文文件或工具结果中包含的任何内容，都会发送到当前启用的模型端点（如果这些内容不得离开你的机器，请使用本地模型或密钥脱敏）。同样，`--offline` 会将辅助模型调用限制在当前启用的提供商范围内，它**不是**网络防火墙。

<a id="during-a-normal-session"></a>

## 正常会话期间

以下是普通交互式会话期间可能发生的网络数据流：

| 数据及目的地 | 为何发送到外部 | 如何控制 |
|---|---|---|
| 提示词、附加文件/图片、上下文文件（`AGENTS.md`、`CLAUDE.md`）和工具结果 → 当前启用的模型提供商（`api.anthropic.com`、`api.openai.com`、`generativelanguage.googleapis.com` 或自定义 `baseUrl`） | 生成响应所必需。 | 使用本地引擎（`ollama`、`llama.cpp`、`lm-studio`、`apple`）、启用密钥脱敏（`secrets.enabled: true`），或传入 `--no-context-files`。 |
| 提供商 API 密钥或 OAuth 访问令牌（以及 OAuth 续期时的刷新令牌）→ 你的模型提供商（或自定义 `baseUrl`/代理） | 对请求进行身份验证。 | 使用 `omp auth-broker` 或 `omp auth-gateway`，避免在开发者机器上保存刷新令牌或访问令牌。 |
| 匿名安装 ID（`~/.omp/install-id`，随机 UUID v4）→ 需要设备/会话请求头的提供商（Codex、Anthropic 使用的派生设备 ID、OpenCode）、你的身份验证代理/网关，以及主动启用的 Auto-QA 报告 | 用于协议兼容和去重。不包含主机名、用户名或硬件 ID。 | 删除 `~/.omp/install-id` 可生成新的随机 UUID。 |
| 模型元数据请求 → 已完成身份验证的提供商的 `/models` 端点和 `https://catalog.stencil.so/models.json.zstd` | 使模型列表、上下文限制和价格保持最新。 | 在本地缓存；使用 `disabledProviders` 隐藏不需要的提供商。 |
| 版本检查（仅版本字符串和更新通道）→ `https://build.stencil.so`（独立二进制文件）或发布注册表（通过包安装） | 在有更新的 omp 版本可用时通知你。 | 设置 `startup.checkUpdate: false`（默认值为 `true`）。后台自动安装（`update.auto`）默认为 `false`。 |
| 插件更新检查（仅在安装了市场插件时）→ 已配置的插件注册表 | 通知你有插件更新。 | 设置 `marketplace.autoUpdate: off`（默认值为 `notify`）。 |

<a id="opt-in-and-tool-triggered-services"></a>

## 主动启用和工具触发的服务

这些数据流仅在你启用某项功能、授予许可，或调用需要联网的工具时发生：

| 功能 | 目的地 | 默认状态 | 发送的内容及控制方式 |
|---|---|---|---|
| **网页搜索与 URL 获取**（`web_search`、`read <url>`） | 已配置的搜索/获取提供商，或无需密钥的第三方服务（Parallel、Exa、Firecrawl、Keenable、Perplexity、Jina reader、搜索引擎） | `providers.webKeyless: true`、`providers.fetch: auto` | 搜索查询或请求的 URL。设置 `providers.webKeyless: false` 可仅使用你配置的服务，设置 `providers.fetch: local` 可直接获取页面，而不使用第三方阅读器 API。 |
| **Auto-QA 工具错误报告**（`report_issue`） | `https://qa.omp.sh/v1/grievances` | 在记录或推送前询问一次 | 只有在你在许可弹窗中选择 Yes **之后**，才会发送简短的工具错误描述（主目录路径改写为 `~`，用户名改写为 `<user>`）和安装 ID。选择 No 会将其关闭（`dev.autoqaConsent: denied`）。使用 `dev.autoqa: false` 或 `PI_AUTO_QA=0` 可直接禁用。 |
| **会话分享**（`/share`、`omp share`） | `https://my.omp.sh/s`（`share.store: blob`）或私密 GitHub Gist（`share.store: gist`） | 主动启用（仅限手动命令） | 上传端到端加密的会话快照；解密密钥保留在 URL 的 `#fragment` 中。在 `secrets.enabled: true` 时遵循 `share.redactSecrets: true`。设置 `share.serverUrl` 可自行托管。 |
| **实时协作**（`/collab`） | `wss://my.omp.sh`（`collab.relayUrl`） | 主动启用（`collab.autoStart: off`） | 会话流量使用端到端 AES-256-GCM 加密；中继只能看到房间控制封装消息，绝不会看到明文提示词或代码。设置 `collab.relayUrl` 可自行托管。 |
| **直播与片段**（`omp stream`、`omp clip`） | `https://live.omp.sh`（需要登录 Stencil） | 主动启用（仅限手动命令） | 发送渲染后的终端屏幕行（不含已脱敏的密钥和 `stream.redactPatterns`）及直播聊天内容，而非原始会话 JSONL。 |
| **Stencil Spotlight**（`spotlight.experiment.enabled`） | `https://cloud.stencil.so/v1/spotlight` | 关闭（`false`） | 实验性的工具输出整形/排序功能。除非你主动启用，否则始终关闭；`--no-spotlight` 或 `--offline` 也会对其加以限制。 |
| **MCP 服务器、GitHub/GitLab、Browser、LSP/语法、`agy`** | 已配置的服务器、GitHub/GitLab API、访问的 URL、语法/二进制文件下载 | 仅在配置或调用时 | 使用 `--no-tools`、`--no-lsp` 或 `tools.approval.<tool>: deny` 禁用外部工具和扩展。 |

<a id="what-stays-on-your-machine"></a>

## 哪些数据会留在你的机器上

除非你明确进行分享、直播、协作，或将这些内容放入提示词发送给远程模型，否则以下内容会保留在本地磁盘上：

- **会话记录：** `~/.omp/agent/sessions/`（JSONL 对话历史）。
- **凭据与本地状态：** `~/.omp/agent/agent.db`（以及用于“询问并记住”授权的 `approval-cache.db`）。
- **临时文件与溢出输出：** `local://` 会话临时目录。
- **记忆数据库与统计信息：** 本地记忆后端和 `/stats`（`omp stats`）仪表板（通过本地回环地址提供服务）。
- **项目文件：** 只有在你或工具查看磁盘上的文件时才会读取它们；只有实际放入某个轮次的内容才会发送给模型提供商。

<a id="redact-secrets-before-they-leave-your-machine"></a>

## 在密钥离开机器前对其脱敏

启用内置密钥混淆（`secrets.enabled: true`，默认关闭），在提示词、工具结果和重放文本发送给任何模型提供商或通过 `/share` 上传之前，清除其中的凭据：

```yaml
# ~/.omp/agent/config.yml
secrets:
  enabled: true
```

启用后，omp 会自动检测：

- 名称匹配常见密钥模式（`KEY`、`SECRET`、`TOKEN`、`PASSWORD`、`PASS`、`AUTH`、`CREDENTIAL`、`PRIVATE`、`OAUTH`）且值长度至少为 8 个字符的环境变量，以及连接 URL 中嵌入的密码（例如 `DATABASE_URL`）；
- 内置凭据格式（GitHub、GitLab、OpenAI、Anthropic、AWS、Google、Slack、npm、Stripe、Hugging Face、SendGrid、JWT、Bearer 令牌和 PEM 私钥）；以及
- `~/.omp/agent/secrets.yml`（全局）和 `.omp/secrets.yml`（项目）中的自定义条目。

自定义条目支持两种模式：

- `obfuscate`（默认）：在发送给提供商的文本中，将密钥替换为确定性占位符，例如 `$$GITHUBTOKEN_3P8W5JH1TK2Q:L$$`，并在执行前于本地工具参数中以及本地显示时还原真实值。
- `replace`：使用固定字符串进行单向替换（永不还原）。

```yaml
# .omp/secrets.yml
- type: plain
  content: github_pat_abc123def456
  friendlyName: GitHub Token
- type: regex
  content: "postgres://[^\\s]+"
  mode: replace
  replacement: "postgres://***"
```

> **注意：** 密钥混淆**不会**扫描静态系统提示词、静态工具定义，或图片和 PDF 等二进制载荷。有关凭据存储和身份验证代理，请参阅[凭据与密钥](./secrets.md)。

<a id="restrict-outbound-traffic---offline-and-air-gapped-setups"></a>

## 限制出站流量（`--offline` 和物理隔离环境）

三个启动标志（及对应设置）可阻止辅助功能在后台调用*第二个*提供商，这些功能包括 `find` 评判、Spotlight、技能压缩、任务小组件和记忆辅助功能：

| 标志 | 设置 | 默认值 | 效果 |
|---|---|---|---|
| `--no-judge` | `models.noJudge` | `false` | 将评判调用限制在当前启用模型的提供商范围内。 |
| `--no-spotlight` | `models.noSpotlight` | `false` | 将 Spotlight 调用限制在当前启用模型的提供商范围内。 |
| `--offline` | `models.offline` | `false` | 同时应用上述两项限制。 |

> **警告：** `--offline` 仅约束辅助模型路由。它**不会**阻止 `bash`、`eval`、`web_search`、`read <url>` 或 MCP 服务器建立网络连接。

对于使用本地模型引擎（例如 `ollama` 或 `llama.cpp`）的严格受限本地环境或物理隔离环境，请在 `~/.omp/agent/config.yml` 中组合使用以下设置：

```yaml
startup:
  checkUpdate: false
update:
  auto: false
marketplace:
  autoUpdate: off
models:
  offline: true
providers:
  webKeyless: false
  fetch: local
dev:
  autoqa: false
tools:
  approval:
    web_search: deny
    browser: deny
```

<a id="verify-what-leaves-your-machine"></a>

## 验证哪些数据会离开你的机器

你可以直接在自己的机器上验证 omp 的网络行为：

1. 使用 `omp config get startup.checkUpdate`、`omp config get providers.webKeyless` 和 `omp config get secrets.enabled` 检查实际生效的设置。
2. 让测试启动的流量经过本地检查代理（`HTTPS_PROXY=http://127.0.0.1:8080 omp -p "hello"`），或使用操作系统防火墙（`lsof -i`、Little Snitch 或 `tcpdump`）监控连接。
3. 检查 `~/.omp/agent/`，查看 omp 在本地持久化了哪些内容。

<a id="related"></a>

## 相关内容

- [凭据与密钥](./secrets.md)：如何存储和加密 API 密钥及 OAuth 令牌，以及如何通过身份验证代理或网关将其隔离。
- [工具审批](./approvals.md)：对 shell 命令、受限文件夹和具备联网能力的工具设置审批关卡。
- [自定义与本地模型](./custom-models.md)：使用 Ollama、llama.cpp 或 LM Studio 完全在本地运行模型。
- [协作与直播](./collab.md)：自行托管协作中继，或了解实时会话如何加密流量。
