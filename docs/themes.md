---
description: "选择配色主题，编写自己的调色板，替换单个符号，并选择状态行显示的内容。主题设置 omp 绘制的所有内容的颜色：文本、边框、Markdown、语法高亮、差异和状态行。"
---

<a id="themes--status-line"></a>

# 主题与状态行

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/themes) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 选择配色主题，编写自己的调色板，替换单个符号，并选择状态行显示的内容。

主题设置 omp 绘制的所有内容的颜色：文本、边框、Markdown、语法高亮、差异和状态行。它还可以更改 omp 用于图标和按键提示的符号。状态行是提示符旁由多个区段组成的一行，显示模型、路径、git 状态、上下文使用量和费用。

<a id="choose-a-theme"></a>

## 选择主题

运行 `/settings`，打开 **Appearance**，然后选择 **Dark Theme** 或 **Light Theme**。在列表中移动时会预览各个主题。按 `Enter` 保留某个主题，或按 `Esc` 返回之前的主题。

omp 保留两个主题槽位，并使用与你的终端背景相匹配的槽位。当终端在深色和浅色之间切换时，omp 会随之切换。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `theme.dark` | `titanium` | 用于深色终端背景的主题。 |
| `theme.light` | `light` | 用于浅色终端背景的主题。 |
| `symbolPreset` | `unicode` | 符号集：`unicode`、`nerd`（需要 Nerd Font）或 `ascii`。 |
| `colorBlindMode` | `false` | 将差异中的新增内容显示为蓝色，而不是绿色。 |
| `tui.colorfulMarkdown` | `true` | 使用终端调色板为标题、粗体、斜体和行内代码着色。 |

你也可以在 `~/.omp/agent/config.yml` 中设置它们：

```yaml
theme:
  dark: dark-catppuccin
  light: light-solarized
```

omp 随附约一百个主题，包括 `dark-dracula`、`dark-nord`、`dark-gruvbox`、`dark-tokyo-night`、`light-github`，以及使用终端自身颜色的 `dark-terminal`。`/settings` 中的列表是完整目录。

如果 omp 无法判断终端是深色还是浅色，就会使用深色槽位。

<a id="write-your-own-theme"></a>

## 编写自己的主题

自定义主题是 `~/.omp/agent/themes/` 中的一个 JSON 文件。去掉 `.json` 后的文件名就是主题名称。使用命名配置文件时，文件夹为 `~/.omp/profiles/<name>/agent/themes/`。

将以下内容保存为 `~/.omp/agent/themes/ink.json`：

```json
{
  "name": "ink",
  "vars": {
    "fg": "#e6edf3",
    "muted": "#8b949e",
    "dim": "#6e7681",
    "accent": "#79c0ff",
    "green": "#56d364",
    "red": "#ff7b72",
    "yellow": "#e3b341",
    "purple": "#d2a8ff",
    "panel": "#161b22",
    "selected": "#26364a",
    "border": "#30363d"
  },
  "colors": {
    "accent": "accent",
    "border": "border",
    "borderAccent": "accent",
    "borderMuted": "border",
    "success": "green",
    "error": "red",
    "warning": "yellow",
    "muted": "muted",
    "dim": "dim",
    "text": "fg",
    "thinkingText": "muted",

    "selectedBg": "selected",
    "userMessageBg": "panel",
    "customMessageBg": "panel",
    "toolPendingBg": "panel",
    "toolSuccessBg": "#14251a",
    "toolErrorBg": "#2d1719",
    "statusLineBg": "panel",

    "userMessageText": "fg",
    "customMessageText": "fg",
    "customMessageLabel": "accent",
    "toolTitle": "fg",
    "toolOutput": "muted",

    "mdHeading": "accent",
    "mdLink": "accent",
    "mdLinkUrl": "muted",
    "mdCode": "yellow",
    "mdCodeBlock": "fg",
    "mdCodeBlockBorder": "border",
    "mdQuote": "muted",
    "mdQuoteBorder": "border",
    "mdHr": "border",
    "mdListBullet": "accent",

    "toolDiffAdded": "green",
    "toolDiffRemoved": "red",
    "toolDiffContext": "muted",

    "syntaxComment": "muted",
    "syntaxKeyword": "purple",
    "syntaxFunction": "accent",
    "syntaxVariable": "fg",
    "syntaxString": "green",
    "syntaxNumber": "yellow",
    "syntaxType": "accent",
    "syntaxOperator": "red",
    "syntaxPunctuation": "muted",

    "thinkingOff": "dim",
    "thinkingMinimal": "muted",
    "thinkingLow": "accent",
    "thinkingMedium": "green",
    "thinkingHigh": "yellow",
    "thinkingXhigh": "purple",
    "bashMode": "green",
    "pythonMode": "yellow",

    "statusLineSep": "dim",
    "statusLineModel": "purple",
    "statusLinePath": "accent",
    "statusLineGitClean": "green",
    "statusLineGitDirty": "yellow",
    "statusLineContext": "accent",
    "statusLineSpend": "muted",
    "statusLineStaged": "green",
    "statusLineDirty": "yellow",
    "statusLineUntracked": "red",
    "statusLineOutput": "fg",
    "statusLineCost": "yellow",
    "statusLineSubagents": "purple"
  }
}
```

然后打开 `/settings`，在 **Dark Theme** 下选择 `ink`。

自定义主题处于启用状态时，omp 会监视其文件。保存有效的更改后，屏幕会重新绘制。如果保存的文件有误，omp 会保留上一次成功加载的版本。

<a id="color-values"></a>

### 颜色值

上方 `colors` 中的每个键都是必需的。每个值可以是以下之一：

| 值 | 含义 |
|---|---|
| `"#RRGGBB"` | RGB 颜色。 |
| 从 `0` 到 `255` 的数字 | 终端 256 色调色板中的颜色。 |
| `vars` 中的名称 | 该变量的值。变量可以指向其他变量。 |
| `""` | 终端的默认前景色或背景色。 |

以下键是可选的：

| 键 | 省略时的行为 |
|---|---|
| `assistantMessageText` | 助手的正文使用终端的默认文本颜色。 |
| `mdExtensionLink` | omp 从 `mdLink` 派生出较柔和的版本。 |
| `thinkingMax` | 使用 `thinkingXhigh`。 |
| `btwMode` | 使用 `accent`。 |
| `subagent1` 到 `subagent6` | omp 选择与主题形成对比的子智能体名称颜色。 |

自定义主题不能与内置主题重名。重名时以内置主题为准。

<a id="override-symbols"></a>

## 覆盖符号

主题可以选择符号预设并替换单个符号。在 `colors` 旁添加一个 `symbols` 块：

```json
{
  "symbols": {
    "preset": "unicode",
    "overrides": {
      "key.esc": "esc",
      "key.enter": "↵",
      "mention.file": "▪",
      "status.success": "ok"
    },
    "spinnerFrames": [".", "o", "O", "o"]
  }
}
```

| 键组 | 更改内容 |
|---|---|
| `key.*` | 按键提示中的字形：`key.esc`、`key.enter`、`key.tab`、`key.space`、`key.backspace`、`key.delete`、`key.up`、`key.down`、`key.left`、`key.right`、`key.ctrl`、`key.alt`、`key.shift`、`key.super`，以及按键之间的 `key.joiner`。 |
| `mention.*` | `@` 提及菜单和提及标签中的图标：`mention.file`、`mention.folder`、`mention.model`、`mention.agent`、`mention.session`、`mention.git`、`mention.diff`、`mention.branch`、`mention.commit`、`mention.tag`、`mention.issue`、`mention.pr`、`mention.mcp`、`mention.ssh`、`mention.peer`。 |
| `status.*`、`nav.*`、`tree.*`、`icon.*`、`tool.*` | 状态标记、光标、树状连接线和图标。 |
| `boxRound.*`、`boxSharp.*` | 边框的角、边和交接处。 |

omp 会忽略不认识的键。设置 `symbolPreset` 后，它会覆盖主题的 `preset`。

<a id="configure-the-status-line"></a>

## 配置状态行

运行 `/settings`，打开 **Appearance**，然后选择一个 **Status Line Preset**：

| 预设 | 显示内容 |
|---|---|
| `default` | 模型、路径、git、上下文和费用。 |
| `minimal` | 路径和 git。 |
| `compact` | 模型、git、费用和上下文。 |
| `full` | 所有常见区段，包括 token 计数、用量限制和时间。 |
| `nerd` | 最详细的信息，带有 Nerd Font 图标。 |
| `ascii` | 不含特殊字符。 |
| `custom` | 你列出的区段。 |

要构建自己的状态行，请将预设设为 `custom`，并列出两侧各自的区段：

```yaml
statusLine:
  preset: custom
  leftSegments: [model, path, git, pr]
  rightSegments: [session_name, usage, cost, context_pct]
  segmentOptions:
    model:
      showProvider: true
    path:
      abbreviate: false
```

可用区段：`pi`、`status`、`model`、`mode`、`path`、`git`、`pr`、`subagents`、`token_in`、`token_out`、`token_total`、`token_rate`、`cost`、`context_pct`、`context_total`、`time_spent`、`time`、`session`、`session_name`、`hostname`、`cache_read`、`cache_write`、`cache_hit`、`cache`、`usage`、`collab`、`stream`、`vim`、`tree`。

部分区段接受 `statusLine.segmentOptions` 下的选项：

| 选项 | 默认值 | 作用 |
|---|---|---|
| `model.showProvider` | `false` | 在模型名称前加上其提供商，例如 `anthropic/Opus 4.8`。 |
| `model.display` | `name` | `name` 显示名称，`id` 显示确切的模型 ID，`full` 同时显示两者。 |
| `model.maxLength` | 无 | 将较长的模型标签截断为此列数。 |
| `path.abbreviate` | `true` | 将主目录缩写为 `~`。 |
| `usage.showResetCredits` | `true` | 在用量限制旁显示已保存重置次数的徽标。 |
| `pi.showProfile` | `true` | 在 omp 标志上附加当前配置文件的名称。 |

其他状态行设置：

| 设置 | 默认值 | 作用 |
|---|---|---|
| `statusLine.separator` | `powerline-thin` | 区段之间的分隔符：`powerline`、`powerline-thin`、`slash`、`pipe`、`block`、`none` 或 `ascii`。powerline 样式需要 Nerd Font。 |
| `statusLine.sessionAccent` | `true` | 使用会话颜色为提示符边框和状态行着色。 |
| `statusLine.transparent` | `false` | 使用终端背景，而不是主题的 `statusLineBg`。 |
| `statusLine.compactThinkingLevel` | `true` | 在模型名称上以图标而非文本显示思考级别。 |
| `statusLine.showHookStatus` | `true` | 在状态行下方显示扩展的状态消息。 |
| `composer.shape` | `band` | 提示符和状态行的布局。在 `/settings` 的 **Composer Shape** 下选择一种。 |

<a id="when-a-theme-fails-to-load"></a>

## 主题加载失败时

如果所选主题缺失或无效，omp 会使用内置的 `dark` 主题，并显示一条说明原因的警告：

**无法加载主题 "ink"；正在使用 "dark"。** 后面附有错误信息。

修复文件，或在 `/settings` 中选择另一个主题。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| 你的主题不在列表中 | 将扩展名为 `.json` 的文件直接放在 `~/.omp/agent/themes/` 中，然后关闭并重新打开 `/settings`。omp 不会从项目文件夹中读取主题。 |
| 显示的主题与你选择的不同 | 你设置的是终端未使用的槽位。同时设置 **Dark Theme** 和 **Light Theme**。 |
| 警告列出了缺失的颜色 | 添加上方示例中的所有必需键。 |
| 警告报告颜色或变量无效 | 使用 `#RRGGBB`、从 `0` 到 `255` 的数字、`""`，或在 `vars` 中定义的名称。检查是否存在相互指向的变量。 |
| 保存文件后未重新绘制 | 先选择该主题。omp 仅监视当前启用的自定义主题。 |
| 分隔符或图标显示为方框 | 你的字体缺少相应字形。将 `symbolPreset` 设为 `unicode` 或 `ascii`，并将 `statusLine.separator` 设为 `slash` 或 `pipe`。 |

<a id="related"></a>

## 相关内容

- [设置](./settings.md)：`config.yml` 的位置及其编辑方法。
- [使用 omp](./using.md)：主题所着色的提示符和对话记录。
- [按键绑定](./keybindings.md)：更改 `key.*` 符号所标示的按键。
