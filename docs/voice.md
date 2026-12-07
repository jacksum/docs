---
description: "与 omp 进行语音对话，通过口述而非打字输入提示词，并让回复朗读出来。omp 有三项语音功能。它们彼此独立：按需开启即可。"
---

<a id="voice"></a>

# 语音

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/voice) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 与 omp 进行语音对话，通过口述而非打字输入提示词，并让回复朗读出来。

omp 有三项语音功能。它们彼此独立：按需开启即可。

| 你想要 | 使用 | 所需条件 |
| --- | --- | --- |
| 免手操作，与 omp 交谈 | 实时语音，`/live` | 登录 ChatGPT，或使用自己的实时语音服务器 |
| 口述提示词，而不是打字输入 | 听写 | `stt.enabled`，以及由 omp 一次性下载的语音模型 |
| 听取 omp 的回复 | 语音输出 | `speech.enabled`，以及由 omp 一次性下载的小型语音模型 |

听写和语音输出默认在你的计算机上运行。实时语音会将你的音频发送到语音服务。

<a id="talk-to-omp-live"></a>

## 与 omp 实时交谈

输入 `/live` 或按 `Ctrl+L`。输入框会被通话面板替换，omp 随即开始聆听。

```text
/live
```

像打字时一样，说出你的需求。实时语音模型会聆听并出声回答。当你的请求需要在项目中执行实际工作时，它会将请求交给你的常规 omp 会话，使用相同的模型、工具和审批，然后告诉你结果。通话期间，omp 会用便于说出口的普通句子撰写回答，而不是使用表格或代码。

| 按键 | 通话期间的作用 |
| --- | --- |
| `Space` | 将麦克风静音或取消静音 |
| `Esc` 或 `Ctrl+C` | 结束通话 |
| `Ctrl+L` | 结束通话 |

实时语音使用你的 ChatGPT 账户。使用 `/login openai-codex` 登录。参见[提供商](./providers.md)。

<a id="change-the-voice"></a>

### 更改音色

设置 `live.voice`。默认值为 `sol`。其他音色包括 `arbor`、`aube`、`breeze`、`bubbie`、`cove`、`ember`、`haetsal`、`hanul`、`himari`、`juniper`、`leher`、`maple`、`marin`、`miko`、`neer`、`porto`、`rindo`、`rio`、`rivage`、`selva`、`sonna`、`spruce`、`tinta`、`vale` 和 `viola`。

```sh
omp config set live.voice maple
```

<a id="use-your-own-voice-server"></a>

### 使用自己的语音服务器

实时语音可以连接到任何通过 WebRTC 使用 OpenAI Realtime 协议的服务器。这不需要 ChatGPT 账户，而且使用本地服务器时可以离线运行。

```yaml
live:
  endpoint: http://127.0.0.1:8080/v1
  apiKey: MY_VOICE_KEY
  voice: alloy
```

`live.apiKey` 接受密钥本身、环境变量名称，或输出密钥的 `!command`。密钥只会发送到该端点。使用自定义端点时，`live.voice` 接受服务器支持的任何音色名称。

<a id="dictate-a-prompt"></a>

## 听写提示词

听写会将语音转换为输入框中的文本。只需开启一次：

```sh
omp config set stt.enabled true
```

然后在输入框中按住 `Space`。omp 录音时，光标会变成麦克风。松开按键后，omp 会将你说的话转写到草稿中。像往常一样编辑内容并按 `Enter`。

轻按一下 `Space` 仍会输入空格。omp 通过按住按键时持续发送的重复按键事件来识别长按，因此你的终端必须发送重复按键事件。

首次录音会下载语音模型。要选择模型并提前下载，请运行：

```sh
omp setup speech
```

在 [Tern](./tern.md) 中，输入框还带有麦克风按钮，因此你也可以通过点击来听写。

<a id="send-without-pressing-enter"></a>

### 无需按 Enter 即可发送

`stt.submitTrigger` 决定听写是否会替你发送提示词。

| 值 | 行为 |
| --- | --- |
| `never`（默认） | 插入文本并停留在输入框中。 |
| `release` | 如果你说了两个或更多单词，则在松开按键时发送。 |
| `release-complete` | 如果文本以句末标点结尾，则在松开按键时发送。 |
| `say-submit` | 当你以单词“submit”结尾时发送。该单词会被移除。 |

<a id="choose-a-dictation-model"></a>

### 选择听写模型

听写模型对应 `dictation` [角色](./roles.md)。使用 `modelRoles.dictation` 设置：

```yaml
modelRoles:
  dictation: local/parakeet-tdt-0.6b-v2
```

| 模型 | 下载大小 | 适用场景 |
| --- | --- | --- |
| `local/fluid-speech-pro`（默认） | 约 800 MB | 25 种欧洲语言。即使房间里有噪声或音乐，也能保持良好表现。 |
| `local/parakeet-tdt-0.6b-v2` | 约 650 MB | 准确度最高的英语听写。 |
| `local/nemotron-streaming-en-0.6b` | 约 630 MB | 英语，文字会在你说话时出现在草稿中。 |
| `local/whisper-large-v3-turbo` | 约 600 MB | 99 种语言。 |
| `local/whisper-small` | 约 190 MB | 多种语言，内存占用更少。 |
| `local/whisper-base` | 约 60 MB | 下载大小最小。 |

本地模型会将你的音频保留在你的计算机上。听写也支持 `xai-oauth/grok-voice-transcribe-2.0` 等 xAI 语音转文本模型，这些模型会将录音发送到 xAI。

运行 `omp models --kind stt` 可列出你能使用的听写模型。

<a id="change-the-dictation-key"></a>

### 更改听写按键

按住说话和切换开关是两个独立的[快捷键绑定](./keybindings.md)。要停止使用 `Space` 录音，改用切换按键，请将以下内容放入 `~/.omp/agent/keybindings.yml`：

```yaml
app.stt.pushToTalk: []
app.stt.toggle: Ctrl+Shift+S
```

<a id="hear-replies"></a>

## 听取回复

开启 `speech.enabled`，omp 就会在回复流式输出的同时将其朗读出来。

```yaml
speech:
  enabled: true
  mode: yield
  voice: edwin
```

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `speech.enabled` | `false` | 朗读回复。 |
| `speech.mode` | `assistant` | 朗读内容：`assistant`（回复）、`all`（回复和思考），或 `yield`（仅朗读一个轮次的最终回复）。 |
| `speech.voice` | `harper` | 音色。 |
| `speech.speed` | `1` | 语速，范围从 `0.8` 到 `1.3`。 |
| `speech.enhanced` | `false` | 先用小型模型将每条回复改写为自然的口语文本。它会描述代码，并去掉链接和格式。 |
| `speech.cloud` | `false` | 使用 `speech` 角色中的云端语音模型发声，而不是使用本地音色。每段朗读内容都会发送到该提供商。 |

本地音色包括 `harper`、`hadley`、`delia` 和 `everly`（美式女声）；`easton`、`preston`、`miles` 和 `trevor`（美式男声）；`maeve` 和 `bryony`（英式女声）；以及 `edwin` 和 `hugh`（英式男声）。本地语音模型使用英语，下载大小约为 68 MB。

实时通话期间，语音输出会暂停。

<a id="speak-text-from-the-shell"></a>

## 从 shell 朗读文本

`omp say` 使用本地音色朗读文本，或将其写入 WAV 文件。

```sh
omp say "hello world"
omp say --file notes.md --voice edwin --speed 1.2
omp say "hello world" --out /tmp/hello.wav
```

<a id="let-omp-create-audio-files"></a>

## 让 omp 创建音频文件

开启 `speechgen.enabled`，为 omp 提供一个将语音写入音频文件的工具。用自然语言提出请求：

```text
Read the release notes in CHANGELOG.md and save a one-minute spoken summary to summary.wav.
```

该工具使用 `speech` 角色。默认使用本地音色，写入 WAV 文件。云端语音模型也可以写入 MP3。`tts.localVoice` 和 `tts.localSpeed` 为此工具及 `omp say` 设置本地音色和语速。

<a id="settings"></a>

## 设置

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `live.voice` | `sol` | 实时通话的音色。 |
| `live.endpoint` | 未设置 | 你自己的实时语音服务器。未设置时使用 ChatGPT。 |
| `live.apiKey` | 未设置 | 发送到 `live.endpoint` 的密钥。 |
| `stt.enabled` | `false` | 开启听写。 |
| `stt.submitTrigger` | `never` | 听写发送提示词的时机。 |
| `stt.language` | `en` | 要转写的语言。 |
| `speechgen.enabled` | `false` | 允许 omp 将语音写入音频文件。 |
| `tts.localVoice` | `harper` | 用于音频文件和 `omp say` 的本地音色。 |
| `tts.localSpeed` | `1` | 用于音频文件和 `omp say` 的语速，范围从 `0.8` 到 `1.3`。 |

`speech.*` 设置列在[听取回复](#hear-replies)下。

<a id="keybindings"></a>

## 快捷键绑定

| 操作 | 默认按键 | 作用 |
| --- | --- | --- |
| `app.live.toggle` | `Ctrl+L` | 启动或停止实时语音 |
| `app.stt.pushToTalk` | `Space`（按住） | 按住时录音，松开时转写 |
| `app.stt.toggle` | 未绑定 | 开始或停止录音 |

`Ctrl+L` 在 omp 中不会清屏。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
| --- | --- |
| **没有可用于实时通话的 Codex OAuth 凭据。** | 使用 `/login openai-codex` 登录，或设置 `live.endpoint`。 |
| **离线模式下，实时音频需要 openai-codex 会话提供商或 live.endpoint。** | 在离线模式下，实时语音需要 ChatGPT 会话模型或你自己的端点。设置 `live.endpoint`。 |
| **语音转文本已禁用。请在设置中启用：stt.enabled** | 开启 `stt.enabled`。 |
| **请先结束实时模式，再使用按住说话语音输入。** | 先结束通话。听写和实时语音不能同时运行。 |
| 按住 `Space` 会输入空格 | 你的终端不发送重复按键事件。绑定 `app.stt.toggle` 并改用该按键。 |
| **未检测到语音。** | 靠近麦克风说话，或检查系统使用的是哪个输入设备。 |
| 首次录音启动延迟 | 语音模型正在加载。后续录音会立即开始。 |

<a id="related"></a>

## 相关内容

- [Tern](./tern.md)：麦克风按钮和通话面板
- [模型与角色](./roles.md)：`speech` 和 `dictation` 角色
- [快捷键绑定](./keybindings.md)：如何更改按键
- [哪些内容会离开你的计算机](./privacy.md)：云端语音功能会发送哪些内容
