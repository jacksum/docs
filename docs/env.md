---
description: "查找用于提供密钥、更改目录、路由流量或开启调试输出的变量。当某个值来自 omp 外部时，环境变量是合适的工具：例如来自密钥管理器的 API 密钥、企业网络中的代理，或不得向主目录写入内容的 CI 任务。"
---

<a id="environment-variables"></a>

# 环境变量

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/env) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 查找用于提供密钥、更改目录、路由流量或开启调试输出的变量。

当某个值来自 omp 外部时，环境变量是合适的工具：例如来自密钥管理器的 API 密钥、企业网络中的代理，或不得向主目录写入内容的 CI 任务。对于设置一次后长期保留的偏好，请使用[设置](./settings.md)。对于单次运行，[启动标志](./cli.md)通常更简便。

```sh
# One run with a key and a proxy
ANTHROPIC_API_KEY=sk-ant-... PI_PROXY=http://proxy.internal:8080 omp -p "Summarize the last commit"
```

本页列出了大多数人需要的变量，不包括各提供商专用的调优参数和内部开关。

<a id="where-omp-reads-variables-from"></a>

## omp 从哪里读取变量

omp 首先读取 shell 环境。对于 shell 中未设置的变量，它会依次在以下文件中查找：

1. 启动 omp 所在目录中的 `.env`
2. `~/.omp/agent/.env`
3. `~/.omp/.env`
4. `~/.env`

找到的第一个值生效。shell 中导出的值始终优先于文件中的值。

当变量、设置和标志控制同一项功能时，优先级依次为：标志、变量、设置文件。

<a id="provider-keys"></a>

## 提供商密钥

设置密钥后，该提供商的模型就会出现在 `/model` 中。对于通过 `/login` 登录的提供商，无需设置变量。已存储的登录信息和密钥详见[提供商](./providers.md)。

| 变量 | 提供商 |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic（Claude）。 |
| `ANTHROPIC_OAUTH_TOKEN` | Anthropic，使用 OAuth 令牌。优先于 `ANTHROPIC_API_KEY`。 |
| `OPENAI_API_KEY` | OpenAI。 |
| `GEMINI_API_KEY` | Google Gemini。 |
| `XAI_API_KEY` | xAI（Grok）。 |
| `OPENROUTER_API_KEY` | OpenRouter。 |
| `GROQ_API_KEY` | Groq。 |
| `MISTRAL_API_KEY` | Mistral。 |
| `DEEPSEEK_API_KEY` | DeepSeek，用于模型和 DeepSeek 网页搜索。 |
| `COPILOT_GITHUB_TOKEN` | GitHub Copilot。 |
| `MOONSHOT_API_KEY` | Moonshot。 |
| `KIMI_API_KEY` | Kimi Code，中国大陆账户。 |
| `KIMI_CODE_GLOBAL_API_KEY` | Kimi Code，全球账户。 |

大多数其他提供商也遵循相同模式，使用各自的变量。`omp --help` 列出了更多此类变量。

<a id="cloud-platforms"></a>

### 云平台

| 变量 | 作用 |
|---|---|
| `AZURE_OPENAI_API_KEY` | Azure OpenAI 的密钥。 |
| `AZURE_OPENAI_RESOURCE_NAME` | 你的 Azure 资源名称。omp 根据它构建端点地址。 |
| `AZURE_OPENAI_BASE_URL` | 完整的 Azure 端点地址，用于代替资源名称。 |
| `AWS_PROFILE` | Amazon Bedrock 的 AWS 配置文件。也可以将 `AWS_ACCESS_KEY_ID` 与 `AWS_SECRET_ACCESS_KEY` 配合使用。 |
| `AWS_REGION` | Bedrock 的 AWS 区域。 |
| `AWS_BEARER_TOKEN_BEDROCK` | Bedrock bearer 令牌。设置后将代替配置文件使用。 |
| `GOOGLE_CLOUD_PROJECT` | Vertex AI 的 Google Cloud 项目。 |
| `GOOGLE_CLOUD_LOCATION` | Vertex AI 的 Google Cloud 区域。 |
| `GOOGLE_APPLICATION_CREDENTIALS` | Vertex AI 的服务账户文件路径。 |

<a id="web-search-and-github"></a>

### 网页搜索和 GitHub

| 变量 | 作用 |
|---|---|
| `EXA_API_KEY` | Exa 网页搜索。 |
| `BRAVE_API_KEY` | Brave 网页搜索。 |
| `TAVILY_API_KEY` | Tavily 网页搜索。 |
| `PERPLEXITY_API_KEY` | Perplexity 网页搜索。 |
| `FIRECRAWL_API_KEY` | Firecrawl 网页搜索和页面读取。 |
| `GITHUB_TOKEN`, `GH_TOKEN` | omp 读取 GitHub 页面和仓库时使用的令牌。优先检查 `GITHUB_TOKEN`。 |

有关 omp 如何选择搜索提供商，请参阅[网页与浏览器](./web.md)。

<a id="endpoints-and-local-models"></a>

## 端点和本地模型

| 变量 | 默认值 | 作用 |
|---|---|---|
| `OPENAI_BASE_URL` | 无 | OpenAI 请求的端点，例如网关。在模型或提供商上设置的基础 URL 优先。 |
| `ANTHROPIC_BASE_URL` | `https://api.anthropic.com` | Anthropic 请求的端点，例如网关。 |
| `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` | omp 查找 Ollama 的地址。未设置时使用 `OLLAMA_HOST`。 |
| `LM_STUDIO_BASE_URL` | `http://127.0.0.1:1234/v1` | omp 查找 LM Studio 的地址。 |
| `LLAMA_CPP_BASE_URL` | `http://127.0.0.1:8080` | omp 查找 llama.cpp 服务器的地址。 |
| `LITELLM_BASE_URL` | `http://localhost:4000/v1` | LiteLLM 代理的地址。 |

如需改为在文件中定义端点和模型，请参阅[自定义与本地模型](./custom-models.md)。

<a id="model-roles"></a>

## 模型角色

| 变量 | 作用 |
|---|---|
| `PI_SMOL_MODEL` | 本次运行中 `smol` 角色使用的模型。与 `--smol` 相同。 |
| `PI_SLOW_MODEL` | 本次运行中 `slow` 角色使用的模型。与 `--slow` 相同。 |
| `PI_PLAN_MODEL` | 本次运行中 `plan` 角色使用的模型。与 `--plan` 相同。 |

<a id="profiles-and-directories"></a>

## 配置档案和目录

| 变量 | 默认值 | 作用 |
|---|---|---|
| `OMP_PROFILE` | 无 | 具名配置档案，拥有独立的登录信息、会话、设置和缓存。与 `--profile` 相同。 |
| `PI_CONFIG_DIR` | `.omp` | 主目录中 omp 文件夹的名称。 |
| `PI_CODING_AGENT_DIR` | `~/.omp/agent` | 存放设置、登录信息和会话的文件夹的完整路径。仅适用于默认配置档案。 |
| `PI_CODING_AGENT_SESSION_DIR` | 无 | 会话文件所在的文件夹。与 `--session-dir` 相同。 |
| `PI_CONFIG_FILES` | 无 | 要加载的额外设置文件，以 `:` 分隔（Windows 上为 `;`）。在任何 `--config` 文件之前加载。 |
| `OMP_WORKTREE_DIR` | `~/.omp/wt` | omp 创建的 git 工作树所在的文件夹。必须是绝对路径或以 `~` 开头。 |

<a id="network-proxies-and-certificates"></a>

## 网络、代理和证书

| 变量 | 作用 |
|---|---|
| `PI_PROXY` | omp 向提供商发送的所有内容所使用的代理，包括登录和用量检查。 |
| `PI_PROXY_<PROVIDER>` | 单个提供商的代理。提供商 ID 转为大写，其他字符替换为 `_`：`PI_PROXY_GITHUB_COPILOT`。对于该提供商的模型请求，优先于 `PI_PROXY`。 |
| `HTTPS_PROXY`, `HTTP_PROXY`, `ALL_PROXY` | 标准代理变量，在没有适用的 `PI_PROXY` 变量时使用。 |
| `NO_PROXY` | 绕过代理的主机。本地地址和私有地址始终绕过代理。 |
| `NODE_EXTRA_CA_CERTS` | 额外 CA 证书包的路径，用于执行 TLS 检查的网络。 |

<a id="interface-and-behavior"></a>

## 界面和行为

| 变量 | 作用 |
|---|---|
| `VISUAL`, `EDITOR` | `Ctrl+G` 和 `/todo edit` 等命令打开的编辑器。优先使用 `VISUAL`。 |
| `PI_NO_TITLE` | 任意值都会关闭自动会话标题。与 `--no-title` 相同。 |
| `PI_NO_PTY` | `1` 在不使用伪终端的情况下运行 shell 命令。与 `--no-pty` 相同。 |
| `PI_MOTION` | 动画预设：`full`、`reduced` 或 `none`。与 `--motion` 相同。 |
| `PI_NOTIFICATIONS` | `off`、`0` 或 `false` 会关闭桌面通知。 |
| `PI_FORCE_IMAGE_PROTOCOL` | 强制指定图像绘制方式：`kitty`、`iterm2`、`sixel` 或 `none`。 |
| `OMP_SKIP_SETUP` | 除 `0`、`false` 或 `no` 之外的任意值都会跳过首次运行设置界面。 |
| `OMP_AUTH_ENCRYPT` | `1` 加密存储凭据；`0` 以未加密形式存储凭据。请参阅[凭据与密钥](./secrets.md)。 |

<a id="mcp-servers"></a>

## MCP 服务器

| 变量 | 默认值 | 作用 |
|---|---|---|
| `OMP_MCP_TIMEOUT_MS` | `30000` | 向 MCP 服务器发送单个请求的时间限制，单位为毫秒。`0` 取消此限制。 |
| `OMP_MCP_STARTUP_TIMEOUT_MS` | `250` | 交互式启动时等待 MCP 服务器连接的时长，单位为毫秒。`0` 会等待，直到每台服务器都已连接或连接失败。 |
| `OMP_MCP_REQUIRE_READY` | 关闭 | 当某个已配置的 MCP 服务器仍在等待连接或已连接失败时，`1` 会使打印模式在第一个轮次之前以状态码 1 退出。未设置时，打印模式会发出警告并继续。 |

请参阅 [MCP 服务器](./mcp.md)。

<a id="install-and-update"></a>

## 安装与更新

| 变量 | 默认值 | 作用 |
|---|---|---|
| `PI_INSTALL_DIR` | `~/.local/bin` | 安装脚本放置 `omp` 二进制文件的位置。 |
| `PI_BUILD_URL` | `https://build.stencil.so` | 安装程序和 `omp update` 下载二进制文件所用的服务器，用于配置镜像。 |

请参阅[安装与更新](./install.md)。

<a id="debugging"></a>

## 调试

| 变量 | 作用 |
|---|---|
| `OMP_LOG_LEVEL` | 写入日志文件的最详细级别：`error`、`warn`、`info` 或 `debug`。默认值：`debug`。 |
| `PI_DEBUG_STARTUP` | 任意值都会在每个启动阶段开始和结束时向标准错误输出一行信息。当 omp 在提示符出现前卡住时使用。 |
| `PI_TIMING` | 任意值都会将 omp 自身工作的耗时输出到标准错误。 |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | 将 OpenTelemetry 跟踪、日志和指标发送到此收集器。 |

日志文件位于 `~/.omp/logs`。有关如何收集完整报告，请参阅[故障排查](./troubleshooting.md)。

<a id="variables-omp-sets-for-commands-it-runs"></a>

## omp 为其运行的命令设置的变量

omp 运行的 shell 命令可以读取这些变量。可在钩子和脚本中使用它们。

| 变量 | 值 |
|---|---|
| `PI_SESSION_ID` | 当前会话的 ID。 |
| `PI_SESSION_FILE` | 会话文件的路径。会话未保存时为空。 |
| `PI_TOOL_CALL_ID` | 启动该命令的工具调用的 ID。 |

<a id="keep-keys-safe"></a>

## 确保密钥安全

- shell 配置文件中的密钥对你启动的每个程序都可见。`~/.omp/agent/.env` 中的密钥由 omp 读取，不会在 shell 中导出。
- omp 会从其运行的 shell 命令环境中移除来自项目 `.env` 文件的凭据。
- 如果提供商支持，优先使用 `/login`。登录信息由 omp 存储，并为你刷新。

<a id="related"></a>

## 相关内容

- [提供商](./providers.md)：所有提供商及其连接方式
- [设置](./settings.md)：设置文件及其优先级
- [CLI 参考](./cli.md)：在单次运行中覆盖这些变量的标志
- [凭据与密钥](./secrets.md)：密钥和登录信息的存储方式
