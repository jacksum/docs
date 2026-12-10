---
description: "部分 AI 提供方允许你通过已付费的订阅方案使用 Pi，无需通过 API 按量付费。用量计入订阅方案的限额。"
---

# 订阅 \{#subscriptions}

部分 AI 提供方允许你通过已付费的订阅方案使用 Pi，无需通过 API 按量付费。用量计入订阅方案的限额。

根据提供方不同，Pi 通过以下两种方式之一连接订阅：

- 使用账户登录：Pi 打开浏览器页面，或显示需要在提供方网站输入的代码。
- 使用订阅的 API 密钥：在提供方网站为订阅创建密钥，再交给 Pi。

[下表](#supported-subscriptions)列出各订阅的接入方式。

## 使用账户登录 \{#sign-in-with-your-account}

在 Pi 中运行 `/login`，选择 **Sign in with an account**，再选择订阅。

Pi 打开浏览器页面，或显示需要在提供方网站输入的代码。登录后，Pi 将凭据保存在 [`auth.json`](configuration.md#agent-directory)，并在提供方允许时自动续期。随后用 `/model` 选择模型。各订阅的模型带有提供方 ID 标签，例如 `[openai-codex]`。

在远程或无界面的机器上，可以在任何有浏览器的机器上打开登录链接。如果浏览器随后无法连接 Pi，将地址栏中的最终 URL（或页面显示的代码）粘贴到 Pi 中。

运行 `/logout` 退出登录。它只删除本机凭据，不撤销提供方的访问授权；撤销授权需使用提供方的账户设置。

## 使用订阅的 API 密钥 \{#use-the-plans-api-key}

在提供方网站为订阅创建 API 密钥。部分提供方为订阅提供独立于按量付费密钥的专用密钥，应使用订阅密钥。

在 Pi 中运行 `/login`，选择 **Sign in with an API key**，选择订阅方案并粘贴密钥。Pi 将其保存在 [`auth.json`](configuration.md#agent-directory)。

## 支持的订阅 \{#supported-subscriptions}

| 订阅 | 提供方 ID | 接入方式 |
|---|---|---|
| [ChatGPT 订阅](#chatgpt-plan) | `openai`, `openai-codex` | 账户登录 |
| [GitHub Copilot](#github-copilot) | `github-copilot` | 账户登录 |
| [Google AI Ultra 订阅](#google-ai-ultra-plan) | `google-ai-ultra` | 账户登录 |
| [Kimi Code](#kimi-code) | `kimi-coding` | 账户登录或 API 密钥 |
| [Meta Muse](#meta-muse) | `meta` | 账户登录 |
| [SuperGrok 或 X Premium](#supergrok-or-x-premium) | `xai` | 账户登录 |
| [OpenCode Go](#opencode-go) | `opencode-go` | API 密钥 |
| [Z.AI GLM Coding Plan](#zai-glm-coding-plan) | `zai`, `zai-coding-cn` | API 密钥 |
| [Qwen Token Plan](#qwen-token-plan) | `qwen-token-plan`, `qwen-token-plan-individual` 及其 `-cn` 变体 | API 密钥 |
| [Xiaomi MiMo Token Plan](#xiaomi-mimo-token-plan) | `xiaomi-token-plan-ams`, `xiaomi-token-plan-sgp`, `xiaomi-token-plan-cn` | API 密钥 |

哪些方案包含 API 使用权、可用模型和额度均由提供方决定。请查看提供方自己的条款。

### ChatGPT 订阅 \{#chatgpt-plan}

ChatGPT 订阅有两种使用方式：

- 通过 ChatGPT 登录（`openai`）：运行 `/login openai`，选择 **Sign in with ChatGPT**。Pi 使用 ChatGPT 订阅中的 OpenAI API 模型，支持 Go、Plus、Pro 和 Business 方案。此登录方式不提供决策模型。
- Codex（`openai-codex`）：运行 `/login openai-codex`，选择 **Sign in with an account**。Pi 通过 ChatGPT 使用 Codex 模型，调用与 Codex 应用相同的服务，并受订阅的 Codex 限额约束。见 OpenAI 的[通过 ChatGPT 订阅使用 Codex](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)。

ChatGPT Business 工作区有独立用量限制；达到限额时，请工作区管理员提高限额。

### GitHub Copilot \{#github-copilot}

运行 `/login github-copilot`。Pi 会询问 GitHub Enterprise 域名（使用 github.com 时留空），然后显示需要在 GitHub 输入的代码。模型列表取决于 Copilot 订阅包含的模型。

<a id="google-ai-ultra-plan"></a>

### Google AI Ultra 订阅

通过 Google AI Ultra 订阅使用 Gemini 模型。

1. 运行 `/login google-ai-ultra`，或依次选择 `/login`、**Sign in with an account**、**Google AI Ultra plan**。
2. 在浏览器中使用已订阅 AI Ultra 的 Google 账户继续，并允许访问。
3. Pi 显示 "Google AI Ultra plan connected"。使用 `/model` 选择模型。

模型：Gemini 4 Hydrogen、Gemini 4 Neon、Gemini 4 Carbon 和 Gemini 3.5 Flash-Lite。

使用限制与注意事项：

- 订阅包含在 Pi 中使用 Gemini 模型的月度额度，四个模型共用。额度用尽时，Pi 会停止并显示 Google 的提示；如果 Google 提供重置时间，也会一并显示。在额度重置前可改用 Gemini API 密钥。
- Google 会在 7 天后结束登录有效期，Pi 随后会要求重新运行 `/login`。
- 订阅请求遵循 Google 的[免费服务条款](https://ai.google.dev/gemini-api/terms#unpaid-services)：Google 可能记录和审查提示词及回复。
- 要改用 Gemini API 密钥，在 `/login` 的 API 密钥选项下选择 **Google**，或设置 `GEMINI_API_KEY`。这些请求按该密钥计费。

见 Google 指南：https://ai.dev/connect

### Kimi Code \{#kimi-code}

运行 `/login kimi-coding`，选择 **Sign in with Kimi Code**。Pi 显示需要在 kimi.com 输入的代码。也可以使用 Kimi Code 会员的 API 密钥：运行 `/login kimi-coding` 并选择 **Sign in with an API key**，或设置 `KIMI_API_KEY`。

### Meta Muse \{#meta-muse}

运行 `/login meta`，选择 **Sign in with Meta**。Pi 显示需要在 meta.com 输入的代码。Meta 登录无法自动续期；到期后，Pi 会要求重新登录。

### SuperGrok 或 X Premium \{#supergrok-or-x-premium}

运行 `/login xai`，选择 **Sign in with SuperGrok or X Premium**。Pi 显示需要在 x.ai 输入的代码。

### OpenCode Go \{#opencode-go}

在 [opencode.ai](https://opencode.ai) 创建密钥，然后运行 `/login opencode-go` 或设置 `OPENCODE_API_KEY`。同一变量也用于 OpenCode Zen（`opencode`），后者按量付费，不属于订阅方案。

### Z.AI GLM Coding Plan \{#zai-glm-coding-plan}

创建 GLM Coding Plan 的密钥（不要使用按量付费密钥）。国际服务使用 `zai` 与 `ZAI_API_KEY`，中国服务使用 `zai-coding-cn` 与 `ZAI_CODING_CN_API_KEY`。

### Qwen Token Plan \{#qwen-token-plan}

Token Plan 分为个人版和团队版。中国以外地区通过 [QwenCloud](https://docs.qwencloud.com/token-plan/overview) 销售，中国地区通过阿里云百炼销售。订阅后，在 Token Plan 页面生成方案专用的 API 密钥（QwenCloud 密钥以 `sk-sp-` 开头）。按量付费密钥不可用。根据版本及购买地区选择提供方：

| 方案 | 提供方 ID | 环境变量 |
|---|---|---|
| 团队版 | `qwen-token-plan` | `QWEN_TOKEN_PLAN_TEAM_API_KEY` |
| 团队版（中国） | `qwen-token-plan-cn` | `QWEN_TOKEN_PLAN_TEAM_CN_API_KEY` |
| 个人版 | `qwen-token-plan-individual` | `QWEN_TOKEN_PLAN_INDIVIDUAL_API_KEY` |
| 个人版（中国） | `qwen-token-plan-individual-cn` | `QWEN_TOKEN_PLAN_INDIVIDUAL_CN_API_KEY` |

### Xiaomi MiMo Token Plan \{#xiaomi-mimo-token-plan}

订阅后，从 [Token Plan 页面](https://platform.xiaomimimo.com/#/console/plan-manage)复制方案的 API 密钥（以 `tp-` 开头，团队方案以 `ttp-` 开头）。按量付费密钥（`sk-`）不可用。同一页面显示方案的 Base URL；请选择与其区域一致的提供方：

| 区域 | 提供方 ID | 环境变量 |
|---|---|---|
| 欧洲（`token-plan-ams`） | `xiaomi-token-plan-ams` | `XIAOMI_TOKEN_PLAN_AMS_API_KEY` |
| 新加坡（`token-plan-sgp`） | `xiaomi-token-plan-sgp` | `XIAOMI_TOKEN_PLAN_SGP_API_KEY` |
| 中国（`token-plan-cn`） | `xiaomi-token-plan-cn` | `XIAOMI_TOKEN_PLAN_CN_API_KEY` |
