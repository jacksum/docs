---
description: "了解设置位于何处，从会话或 shell 中修改设置，并确定哪个值优先。omp 无需配置文件即可运行。"
---

<a id="settings"></a>

# 设置

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/settings) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 了解设置位于何处，从会话或 shell 中修改设置，并确定哪个值优先。

omp 无需配置文件即可运行。每项设置都有内置默认值，你只需记录要更改的设置。

有两种方式可以更改设置：会话内的 `/settings` 面板，以及 shell 中的 `omp config` 命令。两者都保存到同一个 YAML 文件 `~/.omp/agent/config.yml`。项目可以通过自己的 `.omp/config.yml` 覆盖它。

```sh
omp config set theme.dark catppuccin-macchiato   # change a value
omp config get theme.dark                        # read the value in effect
omp config reset theme.dark                      # go back to the default
```

<a id="change-a-setting-in-a-session"></a>

## 在会话中更改设置

运行 `/settings`。面板将设置分为十个选项卡：**Appearance（外观）**、**Model（模型）**、**Interaction（交互）**、**Context（上下文）**、**Memory（记忆）**、**Files（文件）**、**Shell**、**Tools（工具）**、**Tasks（任务）** 和 **Providers（提供商）**。直接输入即可按名称搜索所有选项卡中的设置。

更改会立即应用于正在运行的会话，并保存到你的全局配置。每个选项卡都会显示你更改了多少个值，更改过的行会显示其默认值。

面板并不列出所有设置。对于列表以及没有预设选项的数字，需要使用 `omp config` 或直接在 YAML 文件中编辑。

<a id="change-a-setting-from-the-shell"></a>

## 从 shell 更改设置

在你希望纳入其项目设置的目录中运行 `omp config`。

| 命令 | 作用 |
|---|---|
| `omp config list` | 输出每项设置及其当前生效的值，以及类型或允许的值。 |
| `omp config list --scope global` | 仅输出全局文件中设置的内容。对于项目文件，使用 `--scope project`。 |
| `omp config get <key>` | 输出一个当前生效的值。 |
| `omp config set <key> <value>` | 将一个值保存到全局配置。 |
| `omp config reset <key>` | 从全局配置中移除该键，以便应用默认值或其他层的值。 |
| `omp config path` | 输出存放 `config.yml` 的目录。 |

向 `list`、`get`、`set` 或 `reset` 添加 `--json`，可获得机器可读的输出。不带操作的 `omp config` 等同于 `omp config list`。

键是完整的点分路径：使用 `theme.dark`，而不是 `theme`。值按照设置的类型解析：

| 类型 | 应传入的内容 |
|---|---|
| 开/关 | `true`、`false`、`yes`、`no`、`on`、`off`、`1` 或 `0` |
| 数字 | 一个普通数字 |
| 选项 | `omp config list` 为该键显示的值之一 |
| 列表 | JSON 数组，例如 `omp config set disabledProviders '["ollama"]'` |
| 映射 | JSON 对象，例如 `omp config set tools.approval '{"bash":"prompt"}'` |
| 文本 | 该行的剩余内容 |

`set` 和 `reset` 始终写入全局文件。如果当前生效的值仍由项目文件、覆盖文件或环境变量提供，`set` 会告知你具体来源。

> **注意：** `omp config list` 会遮蔽已保存的凭据。`omp config get` 则会不加遮蔽地输出你请求的那个值。

<a id="where-settings-live"></a>

## 设置存放位置

| 作用域 | 位置 | 写入方式 |
|---|---|---|
| 全局 | `~/.omp/agent/config.yml` | `/settings`、`omp config set`、`omp config reset` 或编辑器 |
| 配置档案 | `~/.omp/profiles/<name>/agent/config.yml` | 在 `omp --profile <name>` 下运行相同的命令 |
| 项目 | 启动 omp 的目录中的 `.omp/config.yml` | 编辑器 |
| 单次运行 | 通过 `--config <file>` 传入的任意 YAML 文件 | 从不保存 |
| 单次运行 | `--approval-mode` 和 `--motion` 等命令行标志 | 从不保存 |

这些文件都是纯 YAML。点分键会转换为嵌套映射：

```yaml
# ~/.omp/agent/config.yml
theme:
  dark: titanium
tools:
  approvalMode: write
defaultThinkingLevel: medium
```

配置档案是一套独立的配置，拥有自己的设置、登录信息和会话。它会取代全局作用域，而不会继承全局作用域。要查看某个配置档案，请将标志放在命令之前：`omp --profile work config list`。

<a id="which-value-wins"></a>

## 哪个值优先

优先级从低到高：

1. 内置默认值
2. 全局配置（或当前活动配置档案的配置）
3. 项目配置
4. `--config` 覆盖文件，按给定顺序
5. 设置所声明的环境变量
6. 本次运行的命令行标志

各层逐键合并。列表是例外：较高层中的列表会替换较低层的列表，而不是向其追加内容。

```yaml
# ~/.omp/agent/config.yml
tools:
  approvalMode: write
disabledProviders: [anthropic, openai]

# <repo>/.omp/config.yml
tools:
  approval:
    bash: prompt
disabledProviders: [groq]
```

在仓库内，`tools.approvalMode` 仍为 `write`，bash 会先询问，并且仅禁用 `groq`。有三个规则列表的行为不同：`bash.patterns`、`bashInterceptor.patterns` 和 `toolInterceptor.rules` 中的项目条目会放在全局条目之前，而不是替换它们。

<a id="settings-most-people-change"></a>

## 大多数人会更改的设置

下面的默认值均为内置值。`omp config get <key>` 会显示对你当前生效的值。

<a id="models-and-thinking"></a>

### 模型与思考

| 设置 | 默认值 | 作用 |
|---|---|---|
| `modelRoles` | 未设置 | 将 `default`、`smol` 或 `slow` 等角色映射到模型。参见[模型与角色](./roles.md)。 |
| `defaultThinkingLevel` | `high` | 支持思考的模型使用的推理量。 |
| `hideThinkingBlock` | `false` | 隐藏回复中的思考块。 |
| `disabledProviders` | `[]` | 要从模型选择中移除的提供商，即使你已经登录。 |
| `advisor.enabled` | `false` | 配对第二个模型，用于审查每个轮次。参见 [Advisor](./advisor.md)。 |

<a id="approvals-and-safety"></a>

### 审批与安全

| 设置 | 默认值 | 作用 |
|---|---|---|
| `tools.approvalMode` | `yolo` | 哪些工具调用无需询问即可运行：`always-ask`、`always-ask-cached`、`write` 或 `yolo`。参见[工具审批](./approvals.md)。 |
| `tools.approval` | 空 | 按工具设置的覆盖项，例如 `bash: prompt`。 |
| `secrets.enabled` | `false` | 在内容发送给提供商之前，隐藏已配置的秘密信息和形似凭据的文本。参见[凭据与秘密信息](./secrets.md)。 |

<a id="input-and-session-behavior"></a>

### 输入与会话行为

| 设置 | 默认值 | 作用 |
|---|---|---|
| `steeringMode` | `one-at-a-time` | 你在轮次期间发送的消息如何递交：`one-at-a-time` 或 `all`。 |
| `followUpMode` | `one-at-a-time` | 轮次结束后如何递交排队中的后续消息。 |
| `interruptMode` | `immediate` | 引导消息是中断正在运行的工具（`immediate`），还是等待（`wait`）。 |
| `doubleEscapeAction` | `rewind` | 连按两次 Escape 的作用：`rewind`、`tree` 或 `none`。 |
| `tui.vimMode` | `false` | 在提示词输入区中使用 Vim 风格编辑。 |
| `composer.predictions` | `true` | 以幽灵文本形式建议你的下一条消息。 |
| `completion.notify` | `on` | 在轮次结束或计划就绪时通知你。 |
| `autoResume` | `false` | 启动时重新打开当前目录中最近的会话。 |
| `plan.defaultOnStartup` | `false` | 每个会话均以计划模式启动。 |
| `startup.quiet` | `false` | 跳过欢迎屏幕和启动消息。 |
| `update.auto` | `false` | 启动时在后台安装更新。 |

<a id="appearance"></a>

### 外观

| 设置 | 默认值 | 作用 |
|---|---|---|
| `theme.dark` | `titanium` | 深色终端背景下使用的主题。 |
| `theme.light` | `light` | 浅色终端背景下使用的主题。 |
| `symbolPreset` | `unicode` | 图标集：`unicode`、`nerd` 或 `ascii`。 |
| `statusLine.preset` | `default` | 状态行布局。参见[主题与状态行](./themes.md)。 |
| `tui.screen` | `inline` | `inline` 在 shell 提示符下方绘制；`fullscreen` 接管终端。 |
| `display.toolActivity` | `detailed` | 工具调用在会话记录中的显示方式：`detailed`、`concise` 或 `hidden`。 |
| `tui.motion` | `full` | 动画级别：`full`、`reduced` 或 `none`。 |
| `terminal.showImages` | `true` | 在终端中内联渲染图像。 |

<a id="context-and-memory"></a>

### 上下文与记忆

| 设置 | 默认值 | 作用 |
|---|---|---|
| `compaction.enabled` | `true` | 对话变大时自动进行上下文压缩。参见[上下文与上下文压缩](./context.md)。 |
| `compaction.thresholdPercent` | `-1` | 触发上下文压缩的上下文窗口使用百分比。`-1` 表示由 omp 决定。 |
| `memory.backend` | `off` | omp 保存跨会话记忆的位置。参见[记忆](./memory.md)。 |
| `contextFiles.extra` | `[]` | 要加载的额外指令文件名，例如 `AGENTS.local.md`。参见[上下文文件](./context-files.md)。 |

<a id="tools-and-agents"></a>

### 工具与智能体

| 设置 | 默认值 | 作用 |
|---|---|---|
| `edit.mode` | `hashline` | 模型获得的编辑工具变体。 |
| `lsp.enabled` | `true` | 语言服务器：写入后的诊断，以及 `lsp` 工具。 |
| `lsp.formatOnWrite` | `false` | 在 omp 写入文件后对其进行格式化。 |
| `web_search.enabled` | `true` | 网页搜索工具。 |
| `github.enabled` | `false` | GitHub 工具。 |
| `computer.enabled` | `false` | 桌面控制。参见[桌面控制](./computer.md)。 |
| `task.maxRecursionDepth` | `1` | 允许运行多少代子智能体。`0` 会关闭子智能体。 |

<a id="find-any-other-setting"></a>

## 查找其他设置

上面的表格仅涵盖列表中的一小部分。要查找其余设置：

- 在 `/settings` 中搜索。每行都有说明。
- 运行 `omp config list` 并过滤结果：`omp config list | grep -i compaction`。
- 如果需要每个键及其类型和说明，运行 `omp config list --json`。

各功能页面会在所控制行为的说明旁记录相应设置。键盘快捷键不是设置；参见[按键绑定](./keybindings.md)。

<a id="use-different-settings-in-one-project"></a>

## 在某个项目中使用不同的设置

在启动 omp 的目录中创建 `.omp/config.yml`：

```yaml
# <repo>/.omp/config.yml
modelRoles:
  default: anthropic/claude-sonnet-4-5

tools:
  approvalMode: write

compaction:
  thresholdPercent: 80
```

omp 仅从启动它的目录读取项目设置，不会搜索父目录。

不要将凭据放入已提交的项目文件。请改用登录、环境变量或未跟踪的覆盖文件。

要在不使用项目文件的情况下让列表因目录而异，请向 `disabledProviders` 或 `enabledModels` 添加一个带有 `path` 的条目：

```yaml
# ~/.omp/agent/config.yml
disabledProviders:
  - ollama                     # everywhere
  - path: ~/clients/acme
    providers: [openai]        # only under this directory
```

<a id="try-settings-for-one-run"></a>

## 为单次运行试用设置

通过 `--config` 传入 YAML 文件。它仅应用于该次运行，且不会保存。

```sh
omp --config ./ci.yml "diagnose this failure"
omp --config ./base.yml --config ./experiment.yml
```

后面的文件优先于前面的文件。覆盖文件必须存在，并且必须是 YAML 映射，否则 omp 会在启动时停止。脚本也可以将 `PI_CONFIG_FILES` 设置为路径列表；这些文件会在任何 `--config` 文件之前加载。

<a id="when-edits-take-effect"></a>

## 编辑何时生效

正在运行的交互式会话会监视全局文件、项目文件和所有覆盖文件。在编辑器中或通过另一终端中的 `omp config set` 所做的编辑，会在短暂延迟后应用于会话。如果编辑后的文件无效，omp 会保留该文件上一次有效的值，并记录一条警告。

某些工作仅在启动时进行，例如加载扩展。如果更改某项此类设置后似乎没有效果，请重启 omp。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| 项目值未生效。 | 在包含 `.omp/config.yml` 的目录中启动 omp。然后在该目录运行 `omp config get <key>`，查看当前生效的值。 |
| `omp config set` 输出了 **此处的项目设置覆盖了该值；请在那里编辑或移除它，使已保存的值生效。** | 项目文件设置了相同的键。编辑 `.omp/config.yml`。 |
| `omp config set` 提示环境变量覆盖了该值。 | 取消设置它所指出的变量，或接受该变量在此 shell 中优先。 |
| 全局配置中的某个列表在项目中消失了。 | 项目列表替换了它。在项目文件中重复添加你仍想保留的条目。 |
| `Unknown setting: <key>` | 运行 `omp config list` 并复制完整的点分键。 |
| 某个值被拒绝。 | 使用该键所显示的值之一。命令行中的列表和映射必须是有效的 JSON。 |
| omp 在启动时停止，并报告一个以 `.broken-` 和一个数字结尾的文件。 | 你的 `config.yml` 不是有效的 YAML。omp 已将其移至别处。修复该副本，然后将其移回 `config.yml`。 |
| `omp config set` 更改了错误的配置。 | 它会写入当前活动的配置档案。运行 `omp config path` 查看具体是哪个目录。 |

<a id="related"></a>

## 相关内容

- [扩展 omp 的方式](./extend.md)：当设置不足以满足需求，需要指令、技能或插件时
- [模型与角色](./roles.md)：选择每个角色背后的模型
- [工具审批](./approvals.md)：决定哪些操作无需询问即可运行
- [环境变量](./env.md)：覆盖设置或更改设置存放位置的变量
