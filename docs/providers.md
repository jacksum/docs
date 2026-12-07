---
description: "连接账户、API 密钥、本地引擎或自定义端点，让 omp 能够通过它们运行模型。提供商是处理请求的账户或后端，例如 anthropic、openai-codex 或 ollama。"
---

<a id="providers"></a>

# 提供商

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/providers) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 连接账户、API 密钥、本地引擎或自定义端点，让 omp 能够通过它们运行模型。

**提供商**是处理请求的账户或后端，例如 `anthropic`、`openai-codex` 或 `ollama`。**模型**以 `provider/model-id` 的形式选择，例如 `anthropic/claude-opus-5-5`。

对大多数人来说，连接提供商最快的方式是在会话中操作：

1. 启动 `omp`。
2. 运行 `/model`。
3. 选择标记为 **not configured（未配置）**的提供商，然后按 `Enter`，在有登录流程可用时启动该流程。
4. 登录完成后选择模型。

你也可以在启动会话之前从 shell 登录：

```sh
omp login
omp models
```

<a id="choose-the-route-that-fits"></a>

## 选择适合的方式

| 方式 | 最适用于 | 第一步操作 |
|---|---|---|
| OAuth 或编程订阅 | ChatGPT Plus/Pro、Claude Pro/Max、Google AI Ultra、GitHub Copilot、Kiro、Kimi Code 及类似套餐 | 使用套餐的提供商 ID 运行 `/login`（或 `/login <provider>`），不要使用 API 提供商 ID |
| API 密钥 | 按用量计费的 API、CI 和非交互式 shell | 导出提供商的环境变量，或在支持引导式密钥输入时运行 `/login <provider>` |
| 本地引擎 | 使用 Ollama、llama.cpp、LM Studio 或 Apple Foundation Models 进行私有或离线推理 | 启动引擎；omp 会自动发现它，无需登录 |
| 自定义端点 | 团队网关、自托管 API 和非内置提供商 | 将端点添加到 `~/.omp/agent/models.yml` |

账户订阅和开发者 API 通常是独立的产品，具有不同的提供商 ID。下文分别设有 Google、OpenAI 和 Anthropic 的专门章节。

## Google

Google 有四种方式。每种方式都有自己的提供商 ID，因此模型的前缀决定了由哪一种方式处理请求。

| 方式 | 提供商 ID | 设置 | 默认模型 |
|---|---|---|---|
| Google AI Ultra 套餐 | `google-ai-ultra` | `/login google-ai-ultra` | `gemini-4-neon` |
| Gemini API 密钥 | `google` | `GEMINI_API_KEY`，或 `/login google` | `gemini-4-neon` |
| Antigravity CLI | `antigravity-cli` | `/login antigravity-cli` | `gemini-4-carbon` |
| Vertex AI | `google-vertex` | Google Cloud 凭据、项目和位置 | `gemini-4-neon` |

在 `/login` 中，套餐和 API 密钥共用一个条目：**Google (Google AI Ultra plan or Gemini API key)**。

<a id="google-ai-ultra-plan"></a>

### Google AI Ultra 套餐

使用 Google 账户登录，即可通过你的 Google AI Ultra 套餐运行 Gemini。请求会计入套餐中各模型的每日限额，而不是按 token 计费，模型浏览器会将套餐中的模型标记为 **included（已包含）**。用于登录的账户必须具有有效的 Google AI Ultra 订阅。

**登录**

1. 运行 `/login`，选择 **Google (Google AI Ultra plan or Gemini API key)**，然后选择 **Sign in with Google (AI Ultra)**。`/login google-ai-ultra` 可直接进入该流程；从 shell 操作时，运行 `omp login google-ai-ultra`。
2. 在浏览器中选择拥有该套餐的 Google 账户，并批准访问权限。如果 Google 单独列出各项权限，请保持 Gemini 权限处于选中状态：没有该权限时，你仍会保持登录，但套餐会处于关闭状态。
3. omp 最多等待 10 分钟，为你留出在 Google 升级套餐的时间。登录后，它会提示请求遵循 Gemini API 无偿服务条款。
4. 使用 `/model google-ai-ultra/gemini-4-neon` 选择套餐模型，或使用 `omp --model google-ai-ultra/gemini-4-neon` 启动。

登录后，omp 会将该账户列为 **Google AI Ultra plan**，并在套餐模型为会话提供服务时显示 **Using your Google AI Ultra plan（正在使用你的 Google AI Ultra 套餐）**。

**模型**

| 模型 | 选择器 | 思考级别 | 默认级别 |
|---|---|---|---|
| Gemini 4 Neon | `google-ai-ultra/gemini-4-neon` | `low`、`medium`、`high`、`xhigh` | `high` |
| Gemini 4 Hydrogen | `google-ai-ultra/gemini-4-hydrogen` | `low`、`medium`、`high`、`xhigh` | `high` |
| Gemini 4 Carbon | `google-ai-ultra/gemini-4-carbon` | `low`、`medium`、`high` | `medium` |
| Gemini 3.5 Flash-Lite | `google-ai-ultra/gemini-3.5-flash-lite` | `minimal`、`low`、`medium`、`high` | `low` |

每个模型都接受文本和图像输入，具有 1,048,576 token 的上下文窗口，最多可输出 65,536 token。Flash-Lite 无法关闭思考。该套餐仅提供这四个模型；使用其他模型时，请使用 Gemini API 密钥。

如果没有此前的 `smol` 默认值可用，后台工作会在套餐的 Flash-Lite 上运行，从而将 Gemini 4 的限额留给你的主会话。

**每日限额**

每个模型都有独立的每日额度池。当某个模型的额度耗尽时，omp 会提示：

> 你已达到 `<model>` 今日的每用户配额上限；将在 `<time>` 后重置。

你可以切换到另一个具有独立额度池的套餐模型；登录另一个拥有该套餐的 Google 账户，让 omp 在这些账户之间轮换；使用 Gemini API 密钥；或等待重置。Google 不公布该套餐的用量数据，因此 `/usage` 无法显示其用量。

**同时使用套餐和 API 密钥**

`google-ai-ultra/*` 模型通过套餐运行，`google/*` 模型通过你的 API 密钥运行。omp 绝不会自行将套餐请求转到你的密钥。要允许这样做，请添加[重试回退链](./roles.md#configure-retry-fallback-chains)：

```yaml
retry:
  fallbackChains:
    "google-ai-ultra/*":
      - google/*
```

**从另一台计算机登录**

Google 会将浏览器重定向回运行浏览器的计算机上的 `127.0.0.1`。当 omp 在其他位置运行时，例如通过 SSH 运行，该页面无法加载；这是预期情况。复制页面的完整地址，并将其粘贴到提示 **Paste the address from your browser (or the code it shows)（粘贴浏览器中的地址，或页面显示的代码）**处。该提示也接受仅输入代码。

Google 会将每次登录绑定到登录计算机上创建的密钥。因此，即使使用身份验证代理，登录信息也会保留在该计算机的 `agent.db` 中，复制的登录信息无法使用。请在每台计算机上分别登录。

**保持登录**

当 Google 终止一次登录时，omp 会将该账户退出登录，并要求你重新登录：

> Sign in with Google (AI Ultra) 账户 `<email>` 已自动退出登录。运行 /login 重新登录。

**退出登录或断开连接**

运行 `/logout google-ai-ultra` 并选择账户：

- **Sign out on this device（在此设备上退出登录）**（`Enter`）仅从本计算机移除登录信息。
- **Disconnect Google Account（断开 Google 账户连接）**（`F5`）还会在 Google 撤销 omp 在所有设备上的访问权限。
- **Google Account Connections（Google 账户连接）**（`F6`）会打开 Google 的页面，你也可以在该页面移除 omp。

如果 Google 当时无法撤销访问权限，omp 仍会移除登录信息，并引导你前往 Google 账户连接页面。

**错误**

| omp 提示 | 应对方法 |
|---|---|
| 在 omp 中使用 Google AI Ultra 套餐需要有效的 Google AI Ultra 订阅。 | 检查是否使用了正确的账户登录，通过 omp 显示的链接升级，或使用 Gemini API 密钥。 |
| 此 Google 账户的 Google AI Ultra 套餐处于关闭状态 | 登录时拒绝了 Gemini 权限，或在 Google 账户连接页面移除了该权限。运行 `/login google-ai-ultra` 并批准该权限。 |
| 模型 `<model>` 不支持每用户配额请求 | 套餐没有为该模型提供每日额度。选择另一个套餐模型，或使用 Gemini API 密钥。 |
| Google 目前已关闭此次登录的 Gemini 访问权限 | 重新登录无济于事。请稍后重试，或使用 Gemini API 密钥。 |

**隐私**

登录信息保留在你的计算机上，封存在 `agent.db` 中；如果操作系统提供钥匙串密钥，则使用该密钥保护。omp 会将套餐请求直接发送给 Google。套餐请求遵循 Google 的 [Gemini API 无偿服务条款](https://ai.google.dev/gemini-api/terms#unpaid-services)；如需适用付费服务的数据条款，请使用 Gemini API 密钥。[隐私政策](https://stencil.so/legal/privacy)说明了 omp 如何处理 Google 用户数据。

<a id="gemini-api-key"></a>

### Gemini API 密钥

1. 在 [Google AI Studio](https://aistudio.google.com/apikey) 中创建密钥。
2. 导出 `GEMINI_API_KEY`，或运行 `/login`，选择 **Google (Google AI Ultra plan or Gemini API key)**，然后选择 **Gemini API key**，并粘贴密钥。`/login google` 可直接进入该流程。
3. 使用 `omp models google` 检查所用方式。

omp 保存粘贴的密钥时不会发送测试请求，因此密钥输入错误会在第一次请求时显现。使用密钥时，omp 会获取 Google 当前的模型列表，因此新的 Gemini 模型无需更新 omp 即可出现。

### Antigravity CLI

`antigravity-cli` 使用你的 Antigravity 登录信息，通过 Agent Client Protocol 运行 Google 的 Antigravity CLI（`agy`），从而提供你的 Antigravity 账户可用的 Gemini、Claude 和 GPT-OSS 模型。使用 `omp models antigravity-cli` 列出这些模型。

- `/login antigravity-cli` 首先会显示一条关于 Google 第三方智能体指导原则的通知。接受通知，使用 Google 登录，然后粘贴代码或回调 URL。
- omp 会从 Google 下载 `agy` 并保持更新；设置 `PI_AGY_PATH` 可使用你自己的二进制文件。`nc`（netcat）必须位于 `PATH` 中。
- omp 维护自己的 `agy` 登录信息，与 Antigravity 安装所使用的登录信息相互独立。

### Vertex AI

`google-vertex` 会向你的 Google Cloud 项目计费。它需要凭据、项目和位置：

- 凭据：`GOOGLE_APPLICATION_CREDENTIALS`、`gcloud auth application-default login`，或 GCE 或 Cloud Run 服务账户。`GOOGLE_CLOUD_API_KEY` 可替代这三种方式。
- 项目：`GOOGLE_CLOUD_PROJECT`。位置：`GOOGLE_CLOUD_LOCATION`。

目录可能在凭据能够正常使用之前就列出 Vertex 模型，因此请使用 `omp models google-vertex` 验证。Vertex 也提供 Claude 模型。所有接受的变量名称均列在[环境变量](./env.md)中。

## OpenAI

| 方式 | 提供商 ID | 设置 | 默认模型 |
|---|---|---|---|
| ChatGPT 订阅 | `openai-codex` | `/login openai-codex` | `gpt-5.5` |
| ChatGPT，无界面登录 | `openai-codex-device`，存储为 `openai-codex` | `/login openai-codex-device` | `gpt-5.5` |
| API 密钥 | `openai` | `OPENAI_API_KEY` | `gpt-5.5` |
| Azure OpenAI | `azure` | `AZURE_OPENAI_API_KEY` 和一个端点 | `gpt-5.5` |

<a id="chatgpt-subscription"></a>

### ChatGPT 订阅

1. 运行 `/login` 并选择 **ChatGPT Plus/Pro (Codex Subscription)**，或运行 `/login openai-codex`。
2. 在浏览器中登录并选择工作区。
3. 浏览器会返回 `localhost:1455`。OpenAI 仅接受该地址，因此该端口必须空闲；如果端口被占用，omp 会在打开浏览器之前停止。

在远程计算机上，或浏览器回调失败时，请使用设备登录：选择 **ChatGPT Plus/Pro (Codex, headless/device)** 或运行 `/login openai-codex-device`，打开 `https://auth.openai.com/codex/device`，然后输入 omp 显示的代码。它会存储为同一个 `openai-codex` 账户。

有些模型需要付费套餐（不能是 Free 或 Go），而 `-spark` 模型需要 Pro。如果有多个账户，omp 会将每个模型的请求发送到套餐允许使用该模型的账户。

**多个工作区。** 每个 ChatGPT 工作区都是独立的账户。再次运行 `/login openai-codex` 并选择另一个工作区；当某个账户达到限额时，omp 会轮换到下一个账户。Spark 模型有独立的用量计量，因此耗尽其额度不会阻止使用其他模型。

**用量和限额**

- 达到套餐限额时，omp 会提示：**You have hit your ChatGPT usage limit (plus plan). Try again in ~N min.（你已达到 ChatGPT 用量上限，Plus 套餐。请约 N 分钟后重试。）**
- `/usage` 和 `omp usage` 会显示 5 小时和每周用量窗口、Spark 用量计量，以及工作区设有支出上限时的支出上限。
- `omp usage reset` 列出各账户已保存的速率限制重置时间；`omp usage reset codex/<id>` 会消耗其中一个。
- `/fast` 和 `/ultrafast` 会在模型支持时请求 OpenAI 更快的服务层级；它们会更快地消耗你的套餐额度。如果处理某轮次的账户拒绝该层级，omp 会以标准速度重试该轮次。

`/logout openai-codex` 会从本计算机移除登录信息。

<a id="api-key"></a>

### API 密钥

导出 `OPENAI_API_KEY`；`openai` 中没有 `/login` 条目。`OPENAI_BASE_URL` 可覆盖基础 URL。

### Azure OpenAI

设置 `AZURE_OPENAI_API_KEY` 和一个端点：

- `AZURE_OPENAI_BASE_URL`，或 `AZURE_OPENAI_RESOURCE_NAME`，后者会构建 `https://<resource>.openai.azure.com/openai/v1`。
- 当部署名称与模型 ID 不同时，设置 `AZURE_OPENAI_DEPLOYMENT_NAME_MAP`，例如 `gpt-5.5=my-deployment`。
- 当需要使用 `v1` 以外的版本时，设置 `AZURE_OPENAI_API_VERSION`。

如果没有端点，omp 会停止并提示 **Azure OpenAI base URL is required.（必须提供 Azure OpenAI 基础 URL。）** 使用 `omp models azure` 检查所用方式。

## Anthropic

| 方式 | 提供商 ID | 设置 |
|---|---|---|
| Claude 订阅 | `anthropic` | `/login anthropic` |
| Claude 订阅，1 年期令牌 | `anthropic-long-lived`，存储为 `anthropic` | `/login anthropic-long-lived` |
| API 密钥 | `anthropic` | `ANTHROPIC_API_KEY` |
| Microsoft Foundry | `anthropic` | `CLAUDE_CODE_USE_FOUNDRY=1`、`ANTHROPIC_FOUNDRY_API_KEY` 和 `FOUNDRY_BASE_URL` |
| Amazon Bedrock | `amazon-bedrock` | AWS 凭据和区域 |
| Vertex AI | `google-vertex` | Google Cloud 凭据，如 Google 章节所述 |

`anthropic` 的默认模型为 `claude-opus-5-5`。

<a id="claude-subscription"></a>

### Claude 订阅

使用 Claude Pro、Max、Team 或 Enterprise 套餐。

1. 运行 `/login` 并选择 **Anthropic (Claude Pro/Max)**，或运行 `/login anthropic`。
2. 在浏览器中批准访问权限。如果你属于多个组织，请在授权同意页面选择一个。
3. 如果浏览器无法访问本计算机，请在 omp 提示时粘贴最终重定向 URL 或授权码。

浏览器会返回本计算机的 54545 端口；`PI_ANTHROPIC_OAUTH_CALLBACK_PORT` 可更改该端口。

**保持登录。** Anthropic 会在登录后 30 天终止订阅登录，刷新不会延长有效期。`omp usage` 会在最后 7 天发出警告；届时请再次运行 `/login anthropic`。如果希望登录持续一年，请改为选择 **Anthropic (Claude Pro/Max, 1-year token)**。它不会刷新，也无法通过 Anthropic 的 Files API 上传文件。两种登录方式会相互替换。

**多个账户。** 每个组织都是独立的账户，因此同一电子邮件地址下的 Team 席位和个人 Max 套餐会被视为两个账户。再次运行 `/login anthropic` 并选择另一个组织。omp 会根据剩余额度在账户之间分配工作，`/logout` 会列出各账户及其组织名称。

**用量和限额**

- `/usage` 和 `omp usage` 会显示你的套餐，例如 Max 20x，以及 5 小时、每周、各模型每周和额外用量的计量。
- `omp usage reset` 列出各账户已保存的速率限制重置时间；`omp usage reset <provider>/<id>` 会消耗其中一个。
- 当订阅达到会话限额且 Anthropic 提供此选项时，`/slow on` 可让你以低优先级继续工作。每周限额仍然适用，响应可能会在等待空闲容量时暂停。
- `/fast` 会为支持的 Claude 模型开启 Anthropic 的快速模式。它不适用于 Bedrock 或 Vertex。

`/logout anthropic` 会从本计算机移除登录信息。

<a id="api-key-1"></a>

### API 密钥

导出 `ANTHROPIC_API_KEY`。`/login anthropic` 仅执行订阅登录，不会提示输入密钥。`ANTHROPIC_OAUTH_TOKEN` 接受的是订阅令牌，且优先于 API 密钥。已存储的订阅登录信息优先于这两个变量，而在 `models.yml` 中固定的密钥优先于登录信息；请参阅[凭据与机密](./secrets.md#which-credential-wins)。

### Microsoft Foundry

设置 `CLAUDE_CODE_USE_FOUNDRY=1`，将 Foundry 密钥放入 `ANTHROPIC_FOUNDRY_API_KEY`，并将 `FOUNDRY_BASE_URL` 指向你的 Foundry 端点。如需双向 TLS，请同时设置 `CLAUDE_CODE_CLIENT_CERT` 和 `CLAUDE_CODE_CLIENT_KEY`；`NODE_EXTRA_CA_CERTS` 可添加 CA。请参阅[环境变量](./env.md)。

<a id="connect-other-providers"></a>

## 连接其他提供商

<a id="sign-in-with-oauth-or-a-coding-plan"></a>

### 使用 OAuth 或编程套餐登录

在会话中运行 `/login`，浏览所有支持登录的提供商。具有多个套餐或区域的厂商共用一个菜单条目（例如，**Kimi** 包含 Kimi Code Global、Kimi Code China 和 Moonshot API）。也可以直接跳转到某个提供商：

```text
/login kiro
```

从 shell 运行 `omp login`（或 `omp login <provider>`）。如果浏览器回调无法访问远程主机，omp 会提示你将最终重定向 URL 或代码粘贴回来，作为 `/login <value>`。再次运行 `/login <provider>` 可添加更多账户或工作区；omp 会自动在它们之间轮换。

登录后验证并选择模型：

```sh
omp models kiro
omp --model kiro/auto
```

使用 `/logout` 或 `/logout <provider>` 移除已存储的凭据。

<a id="use-an-api-key"></a>

### 使用 API 密钥

在启动 omp 之前导出提供商的密钥：

```sh
OPENROUTER_API_KEY=sk-or-... omp --model openrouter/openai/gpt-5.5
```

许多基于密钥的提供商也会出现在 `/login` 中，提供引导式密钥输入和验证。为避免编辑 shell 启动文件，可将密钥放入 `.env` 文件（`<project>/.env`、`~/.omp/agent/.env`、`~/.omp/.env` 或 `~/.env`）。切勿提交含有机密的 `.env` 文件。

当同一提供商有多个凭据时（例如同时存在 `/login` 会话和环境变量），omp 会遵循固定的优先级顺序。完整优先级规则、`.env` 加载顺序和凭据存储方式，请参阅[凭据与机密](./secrets.md#which-credential-wins)。

<a id="use-a-local-engine"></a>

### 使用本地引擎

omp 会自动探测以下本地运行时，无需登录或配置文件：

| 提供商 ID | 默认端点 | 覆盖设置 | 说明 |
|---|---|---|---|
| `ollama` | `http://127.0.0.1:11434` | `OLLAMA_BASE_URL`，然后是 `OLLAMA_HOST` | 默认无需密钥 |
| `llama.cpp` | `http://127.0.0.1:8080` | `LLAMA_CPP_BASE_URL` | 除非服务器要求身份验证，否则无需密钥 |
| `lm-studio` | `http://127.0.0.1:1234/v1` | `LM_STUDIO_BASE_URL` | 默认无需密钥 |
| `apple` | 在 macOS arm64 上进程内运行 | 无 | 启用 Apple Intelligence 时提供 `apple/on-device`；通过 `--model apple/on-device` 或 `/model` 选择启用 |

先启动本地引擎并加载模型，然后检查 omp 发现了什么：

```sh
omp models ollama
omp --model ollama/<model-id>
```

`vllm` 也是内置提供商；如果你的服务器不是以无需身份验证的本地端点形式提供服务，请对其进行配置或身份验证。在 `models.yml` 中添加具有相同 ID 的提供商会替代自动发现。

<a id="add-a-custom-endpoint"></a>

### 添加自定义端点

将兼容 OpenAI、兼容 Anthropic 或自托管的端点添加到 `~/.omp/agent/models.yml`：

```yaml
providers:
  my-gateway:
    baseUrl: https://gateway.example.com/v1
    api: openai-completions
    apiKey: MY_GATEWAY_API_KEY
    models:
      - id: fast-chat
        name: Fast Chat
        contextWindow: 128000
        maxTokens: 8192
```

`apiKey` 会先读取同名环境变量，找不到时回退为字面文本；加上 `!` 前缀可运行 shell 命令。对于无需密钥的端点，使用 `auth: none`。有关通信 API、动态发现、请求头和模型覆盖设置，请参阅[自定义与本地模型](./custom-models.md)。

<a id="hide-or-restrict-providers"></a>

## 隐藏或限制提供商

在 `~/.omp/agent/config.yml` 或 `<project>/.omp/config.yml` 的 `disabledProviders` 中列出提供商 ID，即可隐藏这些提供商的所有模型，而无需删除其凭据：

```yaml
disabledProviders:
  - ollama
  - path: ~/work/client-a
    providers:
      - openrouter
```

项目中的 `disabledProviders` 数组会完整替换全局数组，而不是追加到其中；如果希望两者都生效，请在项目文件中重复列出全局条目。

> **注意：** `disabledProviders` 与配置发现源（`native`、`claude`、`codex`、`agents`、`opencode`）共用同一个 ID 列表。禁用 `claude` 会停止发现 `.claude/` 文件，而不是禁用 Anthropic 模型（`anthropic`）。

检查可用模型时可使用以下检查命令：

```sh
omp models                 # all currently selectable models
omp models find sonnet     # search by provider, model ID, or name
omp models refresh         # force fresh online discovery
```

<a id="supported-providers"></a>

## 支持的提供商

登录后运行 `omp models`，可获取本计算机上的实时列表。下表按类别列出了所有内置模型提供商 ID：

| 类别 | 提供商 ID | 常用设置 |
|---|---|---|
| 主要 API | `anthropic`、`openai`、`google`、`deepseek`、`groq`、`mistral`、`openrouter`、`xai` | API 密钥；`anthropic`、`google`、`mistral`、`openrouter`、`deepseek` 和 `xai` 也有 `/login` 流程 |
| 订阅和 OAuth | `openai-codex`、`google-ai-ultra`、`antigravity-cli`、`github-copilot`、`cursor`、`kiro`、`devin`、`factory-droid`、`cline-pass`、`commandcode`、`firepass`、`kimi-code-global`、`kimi-code`、`muse-code`、`ollama-cloud`、`qwen-portal`、`xai-oauth` | `/login <provider>`（其中一些也接受 API 密钥；请参阅下文的注意事项） |
| 编程和 token 套餐 | `aiand`、`alibaba-coding-plan`、`alibaba-token-plan`、`minimax-code`、`minimax-code-cn`、`umans`、`xiaomi`、`xiaomi-token-plan-ams`、`xiaomi-token-plan-cn`、`xiaomi-token-plan-sgp`、`zai`、`zhipu-coding-plan` | `/login <provider>` 或套餐的环境变量 |
| Git 托管平台助手 | `gitlab-duo`、`gitlab-duo-agent` | `/login <provider>` 或 `GITLAB_TOKEN` |
| 托管推理 API | `abliteration`、`aimlapi`、`arkanecloud`、`baseten`、`cerebras`、`charm-hyper`、`chutes`、`coralbricks`、`coreweave`、`deepinfra`、`fireworks`、`gmi-cloud`、`helmcode`、`huggingface`、`inception`、`meta`、`minimax`、`modal`、`modular`、`moonshot`、`nanogpt`、`novita`、`nvidia`、`otari`、`qianfan`、`refuseless`、`sakana`、`sambanova`、`scaleway`、`siliconflow`、`siliconflow-cn`、`singularityapi-dev`、`singularityapi-tech`、`snowflake`、`stepfun`、`synthetic`、`together`、`venice`、`verda`、`wafer-serverless`、`yolo-auto` | 提供商 API 密钥；大多数也支持引导式 `/login <provider>` |
| 决策（评判）提供商 | `cloudflare-workers-ai`、`liquid`、`nace`、`typesafe` | `/login <provider>` 或 API 密钥；将模型分配给 `judge` 角色 |
| 网关和聚合器 | `bifrost`、`cloudflare-ai-gateway`、`kilo`、`litellm`、`opencode-go`、`opencode-zen`、`vercel-ai-gateway`、`zenmux` | 网关密钥，以及所需的基础 URL 或账户/网关 ID |
| 云身份方式 | `amazon-bedrock`、`bedrock-mantle`、`azure`、`google-vertex` | 云凭据，以及区域、项目或端点变量 |
| 本地和设备端 | `apple`、`llama.cpp`、`lm-studio`、`ollama`、`vllm` | 启动本地运行时（或在 macOS arm64 上选择启用 `apple/on-device`） |

每个提供商的确切环境变量名称均列在[环境变量](./env.md)中。

<a id="provider-caveats"></a>

## 提供商注意事项

| 提供商或系列 | 须知 |
|---|---|
| Kimi / Moonshot | 三种独立的方式，使用不同的密钥：`kimi-code-global`（Kimi Code 全球版，`KIMI_CODE_GLOBAL_API_KEY` 或设备登录）、`kimi-code`（中国大陆版，`KIMI_API_KEY` 或设备登录）和 `moonshot`（Moonshot API，`MOONSHOT_API_KEY`）。三者都出现在 `/login` 的 **Kimi** 下。 |
| Kiro | `/login kiro` 支持 AWS IAM Identity Center（包括 GovCloud）、AWS Builder ID、Google/GitHub 设备登录（可通过 SSH 使用），以及 `ksk_…` API 密钥（`KIRO_API_KEY`）。如果 API 密钥无法自动解析到某个区域，请设置 `KIRO_API_REGION`。模型按账户发现；默认选择器为 `kiro/auto`。 |
| Devin | `/login` 将浏览器登录（`devin`）、CLI 凭据（`devin-cli`）和 Windsurf Enterprise（`devin-windsurf`）归为一组。每个组织都算作独立账户。 |
| Mistral | `MISTRAL_API_KEY` 使用按需付费的控制台额度。`/login mistral` 会执行浏览器登录，并生成与 Mistral Vibe Code 套餐配额绑定的密钥。 |
| xAI | `xai` 是付费 API 密钥方式（`XAI_API_KEY`）。`xai-oauth` 是 SuperGrok / X Premium+ 账户方式（`XAI_OAUTH_TOKEN` 或 `/login xai-oauth`）。 |
| GitHub Copilot | 使用 GitHub 的设备流程。Enterprise 用户必须向其 Enterprise 主机进行身份验证；omp 会将该主机与凭据一同存储。 |
| GitLab Duo | `gitlab-duo` 是非智能体方式；`gitlab-duo-agent` 是 Duo Agent 方式。两者都接受 `GITLAB_TOKEN`，但目录和请求路径不同。 |
| Z.AI / Zhipu | `/login zai` 验证全球版编程套餐密钥；`zai-coding-plan` 将其生成的凭据存储在 `zai` 下（`zai/<model>`）。`zhipu-coding-plan` 是国内版编程套餐。对于标准 BigModel 账户余额密钥（`https://open.bigmodel.cn/api/paas/v4`），请在 `models.yml` 中定义自定义提供商。 |
| SingularityAPI | `singularityapi-dev` 是按需付费网关（`SINGULARITYAPI_DEV_API_KEY`）。`singularityapi-tech` 是预留 DeepSeek 通道网关（`SINGULARITYAPI_TECH_API_KEY`），在没有有效预留时段时会返回 `403`。密钥不可互换。 |
| Amazon Bedrock | `amazon-bedrock` 使用 AWS 凭据链和区域（或 `AWS_BEARER_TOKEN_BEDROCK`）。`bedrock-mantle` 是独立方式，接受 `AWS_BEARER_TOKEN_BEDROCK` 或 SigV4 凭据。 |
| Snowflake | `/login snowflake` 使用你的账户标识符进行浏览器 OAuth 登录。如需通过环境变量进行身份验证，请同时设置 `SNOWFLAKE_PAT` 和 `SNOWFLAKE_ACCOUNT`。 |
| Cloudflare | `cloudflare-ai-gateway` 需要网关令牌、`CLOUDFLARE_ACCOUNT_ID` 和 `CLOUDFLARE_GATEWAY_ID`（`/login cloudflare-ai-gateway` 会存储这三项）。`cloudflare-workers-ai` 提供 Clef `judge` 模型，需要 `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`。 |
| Factory Droid | 仅支持设备代码登录（`/login factory-droid`）；不支持环境变量 API 密钥。 |
| ClinePass 与 Command Code | `/login cline-pass`（`CLINE_API_KEY`）会发现免费和订阅模型，并在 `/usage` 中报告配额窗口。`/login commandcode`（`COMMAND_CODE_API_KEY`）会自动将 Claude、GPT 和其他模型的请求路由到各自匹配的通信端点。 |
| 本地引擎 | 如果在 `models.yml` 中配置了相同的提供商 ID，或在 `disabledProviders` 中列出了该 ID，则会跳过自动发现。`apple/on-device` 永远不会被自动选中，因为它的上下文窗口小于完整的默认提示词。 |

<a id="troubleshooting"></a>

## 故障排除

| 现象 | 解决方法 |
|---|---|
| 提供商被锁定，或未出现在 `omp models` 中 | 在 `/login` 中验证凭据，并检查 `omp config get disabledProviders`。即使身份验证有效，被禁用的提供商仍会保持隐藏。 |
| 登录成功，但模型缺失或未更新 | 运行 `omp models refresh`，然后运行 `omp models <provider>`。动态目录会因套餐、工作区和区域而异。 |
| 使用了错误的密钥或账户 | 检查[凭据优先级](./secrets.md#which-credential-wins)：`models.yml` 密钥或已存储的 `/login` 账户优先于环境变量。使用 `/logout <provider>` 移除已存储的账户。 |
| `Kiro API key did not resolve to one region` | 导出 `KIRO_API_REGION`（例如 `us-east-1`），然后运行 `/login kiro` 并选择 **API key**。 |
| 本地引擎未返回任何模型 | 确认服务器正在预期的 URL（`OLLAMA_BASE_URL`、`LLAMA_CPP_BASE_URL` 或 `LM_STUDIO_BASE_URL`）上监听，加载至少一个模型，然后运行 `omp models refresh`。 |
| `models.yml` 中的自定义提供商未加载 | 运行 `omp models` 查看验证错误。带有 `models` 的自定义提供商需要 `baseUrl`、一个 `api` 值，以及 `apiKey`（或 `auth: none`）。 |

<a id="related"></a>

## 相关内容

- [模型与角色](./roles.md)：为角色分配模型、设置思考强度、保存预设以及配置回退链。
- [凭据与机密](./secrets.md)：凭据优先级、`.env` 加载、加密存储和身份验证代理。
- [自定义与本地模型](./custom-models.md)：配置 `models.yml` 提供商、通信 API 和本地引擎。
- [环境变量](./env.md)：提供商 API 密钥和端点环境变量的完整列表。
