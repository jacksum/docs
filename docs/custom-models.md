---
description: "在本地模型服务器、公司网关或任何支持受支持 API 的端点上运行 omp。omp 内置了一份托管提供商目录。"
---

<a id="custom--local-models"></a>

# 自定义与本地模型

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/custom-models) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 在本地模型服务器、公司网关或任何支持受支持 API 的端点上运行 omp。

omp 内置了一份托管提供商目录。本页介绍目录以外的各种情况：在你自己的机器上运行的模型、网络中的 OpenAI 兼容服务器、位于托管提供商前端的公司网关，或 omp 未列出的模型。

对于本地引擎，通常无需配置。对于其他情况，只需在名为 `models.yml` 的文件中描述一次端点。若要登录内置提供商，请参阅[提供商](./providers.md)。

<a id="use-a-local-engine"></a>

## 使用本地引擎

启动服务器，然后在 omp 中打开 `/model`。omp 会在默认端口上查找以下引擎，并列出它们提供的模型：

| 引擎 | omp 查找的位置 | 用于更改地址的配置 |
|---|---|---|
| Ollama | `http://127.0.0.1:11434` | `OLLAMA_BASE_URL` 或 `OLLAMA_HOST` |
| llama.cpp | `http://127.0.0.1:8080`，然后是 `http://127.0.0.1:9931` | `LLAMA_CPP_BASE_URL` |
| LM Studio | `http://127.0.0.1:1234/v1` | `LM_STUDIO_BASE_URL` |
| Apple Foundation Models | 在设备上，适用于已启用 Apple Intelligence 的 Apple 芯片 Mac | 不适用 |

无需密钥。在 `/model` 中选择模型，或直接使用指定模型启动 omp：

```sh
omp --model ollama/qwen3-coder:30b
```

在 shell 中检查 omp 发现了哪些模型：

```sh
omp models ollama
```

各引擎的注意事项：

- **Ollama。** omp 从 Ollama 读取每个模型的上下文大小。设置 `OLLAMA_CONTEXT_LENGTH` 可告知 omp 使用不同的大小。这不会更改 Ollama 实际加载模型时使用的上下文大小；请在 Ollama 中进行配置。
- **LM Studio 和 llama.cpp。** omp 读取模型加载时使用的上下文大小，并在首次响应加载模型后刷新该值。
- **Apple Foundation Models。** 该模型显示为 `apple/on-device`。omp 从不会自动为你选择它，因为它的上下文窗口可能比 omp 自身的指令还小。请明确选择后再使用。
- **其他 OpenAI 兼容的本地服务器。** 如果某个服务器不是 LM Studio，但提供 `/v1/models`，则可以使用 LM Studio 的配置位：将 `LM_STUDIO_BASE_URL` 设置为该服务器的地址。

如果服务器需要密钥，请运行 `/login` 并选择引擎，例如 **Ollama (Local OpenAI-compatible)**，然后粘贴密钥。

### vLLM

omp 不会自动探测 vLLM。请使用以下方式之一：

- 运行 `/login`，选择 **vLLM (Local OpenAI-compatible)**，对于无需身份验证的服务器，将密钥留空。omp 使用 `http://127.0.0.1:8000/v1`。
- 对于位于其他地址的服务器，将其添加到 `models.yml`：

```yaml
providers:
  vllm:
    baseUrl: http://192.168.5.3:8085/v1
    auth: none
```

omp 会列出服务器报告的模型，并使用 vLLM 声明的上下文大小。

> **注意：** 小型本地模型通常难以处理 omp 的工具和较长的指令。如果模型能够进行聊天，但无法完成编码任务，请先尝试更大的模型，再考虑更改配置。

<a id="add-a-custom-provider"></a>

## 添加自定义提供商

创建 `~/.omp/agent/models.yml`。对于实现 OpenAI Chat Completions API 且无需密钥的服务器，以下是最简配置：

```yaml
providers:
  lab:
    baseUrl: http://127.0.0.1:8000/v1
    api: openai-completions
    auth: none
    models:
      - id: Qwen/Qwen2.5-Coder-32B-Instruct
```

- `lab` 是提供商名称，由你自行选择。
- `id` 是服务器预期的确切模型 ID。
- `api` 指定服务器使用的协议。请参阅 [API 类型](#api-types)。

检查 omp 是否已加载该配置，然后发送一条提示词：

```sh
omp models lab
omp -p --model lab/Qwen/Qwen2.5-Coder-32B-Instruct "Reply with only OK"
```

若要日常使用该模型，请打开 `/model` 并将其分配给某个角色。请参阅[模型与角色](./roles.md)。

<a id="let-omp-discover-the-model-list"></a>

### 让 omp 发现模型列表

如果服务器会列出自己的模型，可以跳过 `models` 部分，让 omp 获取列表：

```yaml
providers:
  lab:
    baseUrl: http://127.0.0.1:8000/v1
    api: openai-completions
    auth: none
    discovery:
      type: openai-models-list
```

运行 `omp models refresh lab` 以立即获取列表。

| `discovery.type` | 适用场景 |
|---|---|
| `openai-models-list` | 任何具有 `/v1/models` 端点的 OpenAI 兼容服务器。 |
| `ollama` | 使用非默认地址的 Ollama 服务器。 |
| `llama.cpp` | 使用非默认地址的 llama.cpp 服务器。 |
| `lm-studio` | 使用非默认地址的 LM Studio 服务器。 |
| `litellm` | LiteLLM 网关。 |
| `openrouter` | 通过自身 URL 提供 OpenRouter API 的网关。 |
| `proxy` | 同时提供 OpenAI 风格和 Anthropic 风格模型的代理。 |

不要对通用的 OpenAI 兼容服务器使用 `ollama`。Ollama 发现功能会调用 Ollama 自身的端点。

响应缓慢或位于远程的服务器可能需要更多时间。将 `discovery.timeoutMs` 设置为更大的毫秒数。

<a id="add-a-key"></a>

### 添加密钥

将 `apiKey` 指向一个环境变量：

```yaml
providers:
  myco:
    baseUrl: https://llm.internal.example/v1
    api: openai-completions
    apiKey: MYCO_LLM_API_KEY
    models:
      - id: myco-large
        name: MyCo Large
        reasoning: true
        input: [text, image]
        contextWindow: 200000
        maxTokens: 32000
```

omp 按以下顺序读取 `apiKey`：

1. 以 `!` 开头的值是 shell 命令。其输出就是密钥，例如 `apiKey: "!op read op://team/llm/key"`。
2. 否则，omp 会查找同名环境变量。
3. 如果未设置这样的变量，omp 会将文本本身用作密钥。

> **警告：** 由于规则 3，拼写错误或未设置的变量名会作为密钥发送到服务器。如果收到 401，请检查该变量是否已在启动 omp 的 shell 中导出。

| `auth` | 含义 |
|---|---|
| `apiKey`（默认） | 提供商需要 `apiKey`。 |
| `none` | 无密钥。适用于无需身份验证的本地服务器。 |

有些网关无论使用哪种 API，都要求将密钥放在 `Authorization: Bearer` 标头中。对于这些网关，请添加 `authHeader: true`。其他固定标头可添加到 `headers` 下。

<a id="describe-the-model"></a>

### 描述模型

只有 `id` 是必填项。omp 会为其余字段填入默认值，但这些默认值只是推测。请设置实际值，以确保上下文用量指示器、上下文压缩和费用显示正确。

| 字段 | 作用 |
|---|---|
| `id` | 服务器预期的模型 ID。必填。 |
| `name` | `/model` 中显示的标签。默认为 ID。 |
| `contextWindow` | 模型接受的 token 总数。 |
| `maxTokens` | 模型单次回复最多可输出的 token 数。 |
| `input` | `[text]` 或 `[text, image]`。 |
| `reasoning` | 如果模型支持思考级别，则为 `true`。 |
| `cost` | 每百万 token 的价格：`input`、`output`、`cacheRead`、`cacheWrite`。 |
| `maxContextWindow` | 端点也接受的更大上下文窗口。`/extended-context on` 可切换到该窗口。 |
| `api`、`baseUrl`、`headers` | 为此模型覆盖提供商的值。 |

如果你没有说明模型是否支持思考，且 omp 无法从模型名称判断，omp 会在你首次使用思考级别时进行探测。它会发送几个小型测试请求，其中只包含一道固定的算术题，不包含对话中的任何内容，并记住结果。

<a id="change-a-built-in-provider"></a>

## 更改内置提供商

不含 `models` 的提供商条目用于调整 omp 已知的提供商。可用它将内置提供商的请求路由到公司网关，或修正某个模型的详细信息：

```yaml
providers:
  openai:
    baseUrl: https://gateway.internal.example/v1
    apiKey: COMPANY_OPENAI_KEY
    headers:
      X-Team: coding
    modelOverrides:
      gpt-5.4:
        contextWindow: 400000
```

`modelOverrides` 接受与模型条目相同的字段，但不包括 `id`，并且只更改你列出的字段。

<a id="api-types"></a>

## API 类型

| `api` | 端点使用的协议 |
|---|---|
| `openai-completions` | OpenAI Chat Completions（`/v1/chat/completions`）。这是本地和第三方服务器最常用的选择。 |
| `openai-responses` | OpenAI Responses（`/v1/responses`）。 |
| `azure-openai-responses` | Azure OpenAI Responses。 |
| `anthropic-messages` | Anthropic Messages（`/v1/messages`）。 |
| `google-generative-ai` | Google Gemini API。 |
| `google-vertex` | Vertex AI 上的 Gemini。 |
| `bedrock-converse-stream` | Amazon Bedrock Converse。 |

在提供商上设置 `api`；如果同一提供商混用多种协议，则在每个模型上分别设置。不使用上述任何协议的端点需要扩展；请参阅[编写扩展](./extension-authoring.md)。

<a id="fix-compatibility-problems"></a>

## 修复兼容性问题

“OpenAI 兼容”服务器在细节上有所差异。omp 会自行检测大多数差异。当请求因 400 错误而失败时，找到对应行，并在提供商或单个模型的 `compat` 下添加相应选项：

```yaml
providers:
  lab:
    baseUrl: http://127.0.0.1:8000/v1
    api: openai-completions
    auth: none
    compat:
      maxTokensField: max_tokens
      supportsDeveloperRole: false
    models:
      - id: my-model
```

| 服务器的情况 | 设置 |
|---|---|
| 拒绝 `max_completion_tokens` | `compat.maxTokensField: max_tokens` |
| 拒绝 `developer` 角色 | `compat.supportsDeveloperRole: false` |
| 拒绝 `tool_choice` | `compat.supportsToolChoice: false` |
| 拒绝 `store` | `compat.supportsStore: false` |
| 拒绝 `stream_options`，或不报告 token 用量 | `compat.supportsUsageInStreaming: false` |
| 拒绝 `reasoning_effort` | `compat.supportsReasoningEffort: false` |
| 要求以其他格式提供思考内容 | `compat.thinkingFormat`：`openai`、`openrouter`、`zai`、`qwen` 或 `qwen-chat-template` |
| 在其他字段中返回思考内容 | `compat.reasoningContentField`：`reasoning_content`、`reasoning` 或 `reasoning_text` |
| 每个请求都需要额外字段 | `compat.extraBody`，一个合并到请求体中的映射 |
| 使用 Anthropic API，但拒绝工具上的 `strict` | 在提供商上设置 `disableStrictTools: true`（不要放在 `compat` 下） |
| 在本地运行且无法解码 WebP 图像 | 在模型上设置 `imageInputDecoder: stb`（不要放在 `compat` 下） |

每次只更改一个选项，并且只针对你实际遇到的错误进行更改。从其他地方复制的 `compat` 块可能会关闭服务器本来支持的功能。

模型的 `compat` 会合并到其提供商的配置之上。omp 不认识的键会产生一条指明该键的警告，文件的其余部分仍会加载。

<a id="limits"></a>

## 限制

- `models.yml` 是用户级文件。不存在项目级的 `models.yml`。
- 它配置的是端点，而不是登录流程。需要浏览器登录的提供商必须是内置提供商，或由扩展提供。
- 角色分配和其他设置不应放在这里。它们应放在 `config.yml` 中；请参阅[设置](./settings.md)。
- 发现所得的详细信息取决于服务器报告的准确程度。如果上下文用量指示器看起来不正确，请自行在模型条目或 `modelOverrides` 中设置 `contextWindow` 和 `maxTokens`。

<a id="troubleshooting"></a>

## 故障排除

| 症状 | 解决方法 |
|---|---|
| **警告：models.yml 验证失败，自定义提供商已禁用** | 文件存在错误。内置提供商仍可正常工作。运行 `omp models` 查看哪个字段未通过验证。具有 `models` 的提供商需要 `baseUrl`、一个 `api`，以及 `apiKey` 或 `auth: none`。 |
| `/model` 中缺少本地引擎的模型。 | 检查服务器是否在默认端口运行，或设置上表中的地址变量。然后运行 `omp models refresh`。 |
| 你的提供商没有出现。 | 运行 `omp models <provider>`。检查顶层键是否为 `providers`，文件是否为 `~/.omp/agent/models.yml`。 |
| 请求返回 401 或 403。 | 密钥未能解析。检查 `apiKey` 中指定的变量是否已导出。如果网关要求 Bearer 标头，请添加 `authHeader: true`。 |
| 请求返回 404。 | `api` 和 `baseUrl` 与服务器不匹配。`openai-completions` 需要 Chat Completions 端点，基础 URL 通常以 `/v1` 结尾。 |
| 发现功能未返回任何模型。 | 确认服务器正在运行，且 `discovery.type` 与其匹配，然后运行 `omp models refresh <provider>`。对于响应缓慢的服务器，请增大 `discovery.timeoutMs`。 |
| 工具调用或思考因 400 错误而失败。 | 请参阅[修复兼容性问题](#fix-compatibility-problems)。 |
| 模型过早耗尽上下文，或用量指示器不正确。 | 设置实际的 `contextWindow` 和 `maxTokens`。对于 Ollama，还需在 Ollama 本身中增大上下文大小。 |

<a id="related"></a>

## 相关内容

- [提供商](./providers.md)：登录内置提供商和网关
- [模型与角色](./roles.md)：将自定义模型分配给 `default`、`smol` 和其他角色
- [环境变量](./env.md)：omp 读取的所有变量，包括本地引擎地址
- [哪些内容会离开你的机器](./privacy.md)：本地模型会将哪些内容保留在你的机器上，以及哪些内容仍会发送出去
