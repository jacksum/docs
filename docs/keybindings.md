---
description: "了解 omp 各个部分的默认快捷键，并按需重新映射。快捷键取决于当前焦点所在的位置：提示词输入框、对话记录、选择器或对话框。"
---

<a id="keybindings"></a>

# 快捷键

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/keybindings) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 了解 omp 各个部分的默认快捷键，并按需重新映射。

快捷键取决于当前焦点所在的位置：提示词输入框、对话记录、选择器或对话框。本页按位置列出默认快捷键，然后介绍如何更改它们。

在会话中，`/hotkeys` 会显示同一份列表，其中包含你应用的重新映射，并使用当前平台的按键名称。

<a id="the-shortcuts-to-learn-first"></a>

## 优先掌握的快捷键

| 按键 | 功能 |
|---|---|
| `Enter` | 发送提示词。 |
| `Shift+Enter`, `Ctrl+J`, `Alt+Enter` | 插入换行。 |
| `Esc` | 关闭菜单，或在 omp 工作时中断它。 |
| `Ctrl+Q`, `Ctrl+Enter` | 将后续消息加入队列，在当前轮次结束后发送。 |
| `Ctrl+O` | 展开或折叠工具输出。 |
| `Ctrl+R` | 搜索提示词历史记录。 |
| `Shift+Tab` | 循环切换思考级别。 |
| `Ctrl+P` | 在各角色模型之间循环切换。 |
| `Ctrl+C` | 清空提示词。再次按下可退出。 |
| `Ctrl+D` | 提示词为空时退出。 |

<a id="prompt-box"></a>

## 提示词输入框

**ID** 列中的名称用于重新映射快捷键。标记为*固定*的行无法重新映射。

<a id="send-and-steer"></a>

### 发送与引导

| 按键 | 功能 | ID |
|---|---|---|
| `Enter` | 发送提示词。 | *固定* |
| `Shift+Enter`, `Ctrl+J` | 插入换行。`Alt+Enter` 也可使用，且为固定快捷键。 | `tui.input.newLine` |
| `Ctrl+Q`, `Ctrl+Enter` | 将后续消息加入队列。 | `app.message.followUp` |
| `Alt+Up`, `Shift+Up` | 将队列中的最后一条消息取回提示词输入框。 | `app.message.dequeue` |
| `Esc` | 关闭自动补全，或中断正在运行的轮次。 | `app.interrupt` |
| `Esc` `Esc` | 提示词为空时，回退到较早的消息。通过 `doubleEscapeAction` 设置（`rewind`、`tree` 或 `none`）更改此行为。 | *固定* |
| `F5`, `Alt+R` | 重试上一个失败的轮次。 | `app.retry` |
| `Ctrl+C` | 清空提示词；再次按下可退出。清空后按 `Up` 可恢复草稿。 | `app.clear` |
| `Ctrl+D` | 提示词为空时退出。提示词中有文本时，删除下一个字符。 | `app.exit` |
| `Ctrl+Z` | 将 omp 挂起到后台。使用 `fg` 恢复。 | `app.suspend` |

<a id="edit-text"></a>

### 编辑文本

| 按键 | 功能 | ID |
|---|---|---|
| `Up`, `Down` | 移动光标。提示词为空时，浏览之前的提示词。 | `tui.editor.cursorUp`, `tui.editor.cursorDown` |
| `Left`, `Right` (`Ctrl+B`, `Ctrl+F`) | 移动一个字符。 | `tui.editor.cursorLeft`, `tui.editor.cursorRight` |
| `Alt+Left`, `Alt+Right` (`Ctrl+Left`, `Ctrl+Right`, `Alt+B`, `Alt+F`) | 移动一个单词。 | `tui.editor.cursorWordLeft`, `tui.editor.cursorWordRight` |
| `Home`, `Ctrl+A` | 跳到行首。 | `tui.editor.cursorLineStart` |
| `End`, `Ctrl+E` | 跳到行尾。 | `tui.editor.cursorLineEnd` |
| `Ctrl+W`, `Alt+Backspace`, `Ctrl+Backspace` | 删除上一个单词。 | `tui.editor.deleteWordBackward` |
| `Alt+D`, `Alt+Delete`, `Ctrl+Delete` | 删除下一个单词。 | `tui.editor.deleteWordForward` |
| `Ctrl+U` | 删除到行首。 | `tui.editor.deleteToLineStart` |
| `Ctrl+K` | 删除到行尾。 | `tui.editor.deleteToLineEnd` |
| `Ctrl+Y` | 粘贴回最近删除的文本。`Alt+Y` 可循环切换更早删除的内容。 | `tui.editor.yank`, `tui.editor.yankPop` |
| `Ctrl+-` | 撤销。 | `tui.editor.undo` |
| `Ctrl+]` | 向前跳转到你接下来输入的字符。`Ctrl+Alt+]` 则向后跳转。 | `tui.editor.jumpForward`, `tui.editor.jumpBackward` |
| `Ctrl+.` | 显示拼写建议。 | `tui.editor.spellingSuggestions` |
| `Tab` | 补全路径或接受高亮显示的建议。 | `tui.input.tab` |
| `Ctrl+G` | 在 `$VISUAL` 或 `$EDITOR` 中编辑草稿。 | `app.editor.external` |
| `Ctrl+R` | 搜索提示词历史记录。 | `app.history.search` |

<a id="copy-and-paste"></a>

### 复制与粘贴

| 按键 | 功能 | ID |
|---|---|---|
| `Ctrl+V` | 从剪贴板粘贴。如果是图片，则作为附件添加；否则粘贴文本。macOS 上也可使用 `Cmd+V`，Windows 上也可使用 `Alt+V`。 | `app.clipboard.pasteImage` |
| `Ctrl+Shift+V`, `Alt+Shift+V` | 原样粘贴文本，不折叠大段粘贴内容。 | `app.clipboard.pasteTextRaw` |
| `Alt+Shift+L` | 复制提示词的当前行。 | `app.clipboard.copyLine` |
| `Alt+Shift+C` | 复制整个提示词。 | `app.clipboard.copyPrompt` |

<a id="characters-that-start-something"></a>

### 触发操作的起始字符

这些字符需作为提示词的第一个字符输入，或在注明的位置内联输入。

| 输入 | 功能 |
|---|---|
| `/` | 打开[斜杠命令](./slash.md)菜单。 |
| `!` | 运行 shell 命令。`!!` 运行命令，但不将输出添加到对话中。 |
| `$` | 在共享内核中运行 Python。`$$` 运行代码，但不将输出添加到对话中。 |
| `#` | 打开提示词操作：复制、撤销或移动光标。 |
| `#123` | 通过编号引用 GitHub 议题或拉取请求。 |

<a id="models-thinking-and-modes"></a>

## 模型、思考与模式

| 按键 | 功能 | ID |
|---|---|---|
| `Ctrl+P` | 正向循环切换各角色模型（`slow`、`default`、`smol`）。 | `app.model.cycleForward` |
| `Shift+Ctrl+P` | 反向循环切换。 | `app.model.cycleBackward` |
| `Alt+P` | 仅为当前会话选择模型。 | `app.model.selectTemporary` |
| `Alt+M` | 打开模型选择器并分配角色。 | `app.model.select` |
| `Shift+Tab` | 循环切换思考级别。 | `app.thinking.cycle` |
| `Ctrl+T` | 显示或隐藏思考块。 | `app.thinking.toggle` |
| `Alt+Shift+P` | 切换计划模式。 | `app.plan.toggle` |

<a id="transcript"></a>

## 对话记录

| 按键 | 功能 | ID |
|---|---|---|
| `Ctrl+O` | 展开或折叠工具输出。 | `app.tools.expand` |
| `Ctrl+Shift+O` | 循环切换工具活动的显示详略：详细、简洁、隐藏。 | `app.tools.toggleVisibility` |
| `Alt+O` | 为屏幕上的链接添加标记，以便通过输入标记来选择链接。再次按下可浏览对话记录中的所有链接。 | `app.links.hint` |
| `Alt+L` | 重绘屏幕。 | `app.display.reset` |

以下按键在全屏模式（`tui.screen: fullscreen`）下生效。在默认的内联模式下，对话记录由终端滚动，这些按键会传递给提示词输入框。

| 按键 | 功能 | ID |
|---|---|---|
| `PageUp`, `PageDown` | 滚动一页。 | `app.transcript.pageUp`, `app.transcript.pageDown` |
| `Ctrl+Up`, `Ctrl+Down` | 滚动一行。`Ctrl+Shift+Up` 和 `Ctrl+Shift+Down` 也可使用。 | `app.transcript.lineUp`, `app.transcript.lineDown` |
| `Ctrl+Home`, `Ctrl+End` | 跳到开头，或跳到末尾并跟随新输出。 | `app.transcript.top`, `app.transcript.bottom` |
| `Alt+PageUp`, `Alt+PageDown` | 跳到你发送的上一条或下一条提示词。 | `app.transcript.previousPrompt`, `app.transcript.nextPrompt` |
| `Alt+/` | 在对话记录中查找文本。 | `app.transcript.search` |
| `Alt+C`, `Ctrl+Shift+C`, `Cmd+C` | 复制选中的文本。 | `app.transcript.copySelection` |

<a id="pickers-and-menus"></a>

## 选择器与菜单

所有列表都使用相同的按键：命令菜单、模型选择器、设置和对话框。

| 按键 | 功能 | ID |
|---|---|---|
| `Up`, `Down` | 移动选中项。 | `tui.select.up`, `tui.select.down` |
| `PageUp`, `PageDown` | 移动一页。 | `tui.select.pageUp`, `tui.select.pageDown` |
| `Enter` | 确认。 | `tui.select.confirm` |
| `Esc`, `Ctrl+C` | 取消。 | `tui.select.cancel` |

在大多数列表中，输入文本即可筛选。

<a id="resume-picker"></a>

## 会话恢复选择器

这些按键适用于通过 `/resume` 和 `omp --resume` 打开的会话列表。

| 按键 | 功能 | ID |
|---|---|---|
| `Enter` | 打开选中的会话。 | `tui.select.confirm` |
| `Tab` | 在此文件夹的会话与所有项目的会话之间切换。 | *固定* |
| `F2` | 重命名选中的会话。 | *固定* |
| `Alt+K` | 将选中的会话置顶。 | `app.session.pin` |
| `Alt+Shift+K` | 取消置顶。 | `app.session.unpin` |
| `Backspace`, `Delete` | 确认后删除选中的会话。输入搜索内容时，`Backspace` 会改为编辑搜索内容。 | `app.session.delete` |
| `Esc` | 关闭选择器。 | `app.interrupt` |

在会话树（`/tree`）中，`Alt+Up` 和 `Alt+Down` 可在轮次之间跳转，`Ctrl+O` 可循环切换筛选条件。参见[会话树](./session-tree.md)。

<a id="questions-and-approvals"></a>

## 问题与审批

| 按键 | 功能 | ID |
|---|---|---|
| `Ctrl+Enter`, `Ctrl+Q` | 批准待审批的工具调用。`Esc` 可拒绝该调用。 | `app.approval.approve` |
| `Alt+H` | 将 omp 提出的待回答问题收起为一行，或重新展开。 | `app.ask.hide` |
| `N`, `Alt+N` | 为高亮显示的答案添加备注。 | `app.ask.note` |

<a id="agents"></a>

## 智能体

| 按键 | 功能 | ID |
|---|---|---|
| `Alt+A`, `Ctrl+S` | 打开 Agent Hub，即子智能体视图。 | `app.agents.hub`, `app.session.observe` |
| `Left` `Left` | 提示词为空时，也可打开 Agent Hub。 | *固定* |
| `Alt+G` | 选择会话中的一个 `local://` 临时文件，并在编辑器中打开。 | `app.local.open` |
| `Alt+I` | 将 `/btw` 回答中建议的后续消息发送到主会话。需要启用 `btw.inject` 设置。 | `app.btw.inject` |

<a id="voice"></a>

## 语音

| 按键 | 功能 | ID |
|---|---|---|
| 按住 `Space` | 按住时录音，松开时转写。启用 `stt.enabled` 时生效。快速轻按仍会输入空格。 | `app.stt.pushToTalk` |
| 未绑定 | 按一次即可开始或停止听写。 | `app.stt.toggle` |
| `Ctrl+L` | 开始或停止实时语音模式，与 `/live` 相同。 | `app.live.toggle` |

参见[语音](./voice.md)。

<a id="change-a-shortcut"></a>

## 更改快捷键

快捷键保存在独立的文件中，而不是设置文件中：

```text
~/.omp/agent/keybindings.yml
```

每一行将上表中的一个 ID 映射到一个按键、一个按键列表或一个空列表：

```yaml
# One key
app.plan.toggle: f7

# Several keys
app.message.followUp: [ctrl+q, f6]

# Turn a shortcut off
app.history.search: []
```

重启 omp，然后运行 `/hotkeys` 检查结果。

- **重新映射会替换默认快捷键。** 请列出所有想要保留的按键。
- **按键名称不区分大小写。** 使用 `+` 连接按键：`ctrl+p`、`alt+shift+p`、`shift+enter`。修饰键的顺序不影响结果。
- **修饰键**包括 `ctrl`、`shift`、`alt` 和 `super`。在 macOS 上，`alt` 对应 Option，`super` 对应 Command。
- **命名按键**包括 `enter`、`escape`、`tab`、`space`、`backspace`、`delete`、`home`、`end`、`pageUp`、`pageDown`、方向键 `up` `down` `left` `right`，以及 `f1` 到 `f12`。`esc` 和 `return` 也可使用。
- **不支持按键序列。** 快捷键是带有修饰键的一次按键操作。
- **命名配置档**会先读取默认配置档的文件，再读取自身的文件，并逐行以自身的配置为准。

<a id="shortcuts-with-no-default-key"></a>

### 没有默认按键的快捷键

这些操作在绑定按键之前不会生效。

| ID | 功能 |
|---|---|
| `app.session.new` | 开始新会话。 |
| `app.session.resume` | 打开会话恢复选择器。 |
| `app.session.tree` | 打开会话树。 |
| `app.session.fork` | 创建会话分支。 |
| `app.tree.previousBranch`, `app.tree.nextBranch` | 在 `/tree` 中的分支之间跳转。 |
| `app.stt.toggle` | 开始或停止听写。 |
| `app.transcript.halfPageUp`, `app.transcript.halfPageDown` | 将全屏对话记录滚动半页。 |
| `app.transcript.selectLeft`, `selectRight`, `selectUp`, `selectDown`, `selectLineStart`, `selectLineEnd`, `clearSelection` | 使用键盘更改或清除全屏文本选区。每个 ID 都以 `app.transcript.` 开头。 |

示例：通过切换来控制听写，而不是按住 `Space`。

```yaml
app.stt.pushToTalk: []
app.stt.toggle: ctrl+shift+s
```

<a id="use-vim-keys-in-the-prompt"></a>

## 在提示词中使用 Vim 按键

Vim 编辑默认关闭。在 `/settings` 中启用 **Vim Editing Mode**，或设置 `tui.vimMode: true`。之后，提示词输入框会以插入模式启动，`Esc` 可切换到普通模式。`Ctrl` 快捷键、`Enter` 和 `Tab` 在所有模式下都仍然有效。

<a id="fix-a-shortcut-that-does-not-work"></a>

## 修复不生效的快捷键

| 现象 | 解决方法 |
|---|---|
| `Shift+Enter` 触发发送而不是换行 | 终端未上报该按键。请使用 `Ctrl+J` 或 `Alt+Enter`。 |
| `Ctrl+Enter` 在 Windows Terminal 中无反应 | 使用 `Ctrl+Q`。 |
| `Ctrl+V` 在 Windows 上无法粘贴图片 | 终端拦截了该按键。请使用 `Alt+V`。 |
| `Alt+Up` 在 macOS Terminal 中无反应 | Terminal 使用 Option 输入特殊字符。请使用 `Shift+Up`。 |
| 重新映射无效 | 检查文件是否为 `~/.omp/agent` 中的 `keybindings.yml`、ID 是否与上表完全一致，以及是否已重启 omp。 |
| 按键执行了其他操作 | 焦点位于其他界面。按 `Esc` 将其关闭，然后重试。 |
| 按键始终无法传递到 omp | 终端、多路复用器或桌面环境占用了该按键。请更改对应的绑定，或在 omp 中选择其他按键。 |

<a id="related"></a>

## 相关内容

- [斜杠命令](./slash.md)：执行相同操作的命令
- [使用 omp](./using.md)：提示词、对话记录以及轮次引导
- [设置](./settings.md)：此处提到的设置，例如 `tui.screen` 和 `tui.vimMode`
- [语音](./voice.md)：设置听写和实时语音
