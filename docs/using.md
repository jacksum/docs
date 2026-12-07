---
description: "编写提示词、跟踪工具活动、引导正在运行的轮次、提出旁支问题，并始终掌控交互式会话。直接运行 omp 即可打开交互式终端 UI。"
---

<a id="using-omp"></a>

# 使用 omp

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/using) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 编写提示词、跟踪工具活动、引导正在运行的轮次、提出旁支问题，并始终掌控交互式会话。

直接运行 `omp` 即可打开交互式终端 UI。可将其用于日常编码：用自然语言描述期望的结果，观察 omp 检查和编辑项目，随时介入，并在同一段对话中完善结果。如果脚本或 CI 作业需要获取 omp 的输出，而不是由人在键盘前操作，请参阅[无界面与 CI](./headless.md)。

在项目目录中启动，并发送一个范围明确的请求：

```sh
cd my-project
omp
```

```text
Find the refresh-token race, fix only the implementation and its focused tests, show me the diff, and run those tests. Do not commit.
```

按 `Enter`。普通任务不需要斜杠命令或特殊的提示词格式。

<a id="a-complete-task-turn-by-turn"></a>

## 逐轮完成一项任务

1. **说明结果和边界。** 指明缺陷或功能、相关路径、必须保持不变的内容，以及应通过的检查。
2. **让 omp 展开调查。** 它会说明进度，并将每次读取、搜索、shell 命令或编辑以卡片形式显示在对话记录中。
3. **在它工作时进行引导或回答。** 在轮次进行中发送纠正信息，回答问题对话框，或拒绝不希望执行的操作。
4. **审查证据。** 展开工具卡片和差异，或打开 `/git`，使用完整的分栏差异查看器。检查已更改的文件、命令退出码和测试结果。
5. **完善或提交。** 在同一会话中要求进一步修复，或运行 `/commit`，仅提交 omp 及其子智能体所做的更改。

omp 工作时，编辑会直接应用到工作树；除非你提出要求，否则不会提交。

<a id="read-the-screen"></a>

## 了解屏幕布局

交互式屏幕包含三个区域：

- **对话记录**：你的提示词、助手回复、思考块、通知、问题和工具卡片。新输出显示在底部。
- **输入区**：用于输入下一条提示词的编辑器。自动补全菜单、附件标签、排队消息栏和选择器会显示在其周围。
- **状态栏**：显示当前模型和思考级别、工作模式、目录、Git 状态、上下文使用量、费用和会话名称。终端较窄时，部分内容会缩短或省略。

每当 omp 的行为不符合预期时，请先检查状态栏，例如是否启用了 **Plan**、**Goal**、**Vibe** 或 **Loop**。

默认情况下（`tui.screen: inline`），已完成的输出会滚入终端的常规滚动历史。将 `tui.screen` 切换为 `fullscreen`，可将输入区固定在底部，并使用 `PageUp`/`PageDown`、`Alt+PageUp`/`Alt+PageDown`（上一条/下一条提示词）、`Alt+/`（搜索）以及 `Ctrl+Home`/`Ctrl+End` 在 omp 内滚动。如果在 [Tern](./tern.md) 中运行，Tern 会提供自己的原生滚动历史、卡片和窗格。

<a id="compose-attach-and-submit"></a>

## 编写、附加和提交

| 你想要…… | 操作方式 |
| --- | --- |
| 发送提示词 | 按 `Enter`。 |
| 插入换行 | 按 `Shift+Enter`、`Ctrl+J` 或 `Alt+Enter`（在 Windows Terminal 中优先使用 `Alt+Enter`）。 |
| 附加项目文件 | 输入 `@` 并进行模糊搜索，然后选择路径。omp 会自动将 `@path` 引用的内容读入当前轮次。 |
| 标记用于委派的模型 | 输入 `^`，后接模型选择器（例如 `^opus` 或 `^provider/id:high`），以便在要求 omp 委派工作时引用某个模型。 |
| 补全文件路径 | 输入部分路径，然后按 `Tab` 接受高亮的匹配项。 |
| 附加图像 | 使用 `Ctrl+V` 粘贴（macOS 上为 `Super+V`，Windows 上为 `Alt+V`），拖入或粘贴图像路径，或引用 `@path/to/image.png`。 |
| 粘贴大段文本 | 正常粘贴可将大段文本折叠为带编号的标签，或按 `Ctrl+Shift+V` / `Alt+Shift+V` 粘贴可编辑的原始文本。 |
| 接受灰显文本预测 | 按 `Tab` 或 `Right`，将建议的下一条消息插入输入区，但不发送。 |
| 在编辑器中编辑长草稿 | 按 `Ctrl+G` 打开 `$VISUAL`（或 `$EDITOR`）；保存并关闭后，文本会返回输入区。 |
| 搜索提示词历史 | 按 `Ctrl+R`。在匹配项上按 `Delete`，可将其从历史中移除。 |
| 恢复已清空的草稿 | 使用 `Ctrl+C` 清空后，按 `Up`（由 `composer.recallClearedDrafts` 控制，默认为 `true`）。 |

你可以在一条提示词中混合使用文字、`@file` 引用、粘贴的文本和图像。请说明各个附件的用途：

```text
Compare @src/auth/refresh.ts with @test/auth/refresh.test.ts. The attached screenshot is the production error. Fix the race without changing the token format, then run the focused test.
```

**图像。** 支持视觉的模型会直接接收附加的图像。纯文本模型会接收可复用的描述，而 omp 可以通过 `read` 工具（`read path/to/image.png?q=...`）回答针对图像的具体问题。使用 `images.questionRouting` 控制由哪个模型回答图像问题：`auto`（默认值）使用你的 `vision` 角色、`default` 角色、当前模型或任何可用的视觉模型；`active` 则将图像问题限制为仅由当前模型回答，且绝不会将图像发送给其他提供商。

**输入区预测和 Vim 模式。** 下一条消息的灰显文本预测（`composer.predictions`）默认开启，会在每个轮次完成后额外发送一次请求；如果不希望产生任何额外调用，可在 `/settings` 的 **Interaction → Input** 下将其禁用。你也可以使用 `tui.vimMode: true`，在输入区启用 Vim 模态编辑。

<a id="tool-activity-and-transcript-display"></a>

## 工具活动和对话记录显示

工具卡片是从提示词到最终答案之间的审计记录。

- 按 `Ctrl+O` 展开或折叠工具输出和完整差异。
- 按 `Ctrl+Shift+O`，让 `display.toolActivity` 在以下三种模式之间循环切换：
  - `detailed`（默认）：显示完整工具卡片，包含参数和输出预览。
  - `concise`：每次调用显示一行状态，包含时间、状态、工具和意图。
  - `hidden`：隐藏模型的工具调用和结果，使对话记录仅显示文字。
- 按 `Ctrl+T` 显示或隐藏思考块。这只会改变显示方式，不会改变推理强度。
- 按 `Alt+O`，通过提示标签选择屏幕上的链接，或连按两次 `Alt+O` 打开全屏链接浏览器。运行 `/open`，在浏览器中打开对话中的最后一个链接。
- 运行 `/git` 检查仓库差异并暂存更改，或运行 `/hub`（`Alt+A`）查看正在运行的子智能体。

<a id="answer-approvals-and-questions"></a>

## 响应审批和问题

当审批策略要求确认时，omp 会在执行操作前暂停，并显示命令、路径或差异预览。

- 按 `Ctrl+Enter` 或 `Ctrl+Q` 批准，或使用屏幕选择器中的选项批准或拒绝。
- 按 `Escape` 取消，不予批准。
- 等待审批期间，输入区仍可使用。

默认的 **Yolo** 模式无需询问即可执行常规读取、编辑和 shell 命令。请参阅[工具审批](./approvals.md)，切换到 **Always ask** 或 **Ask and remember**。

当 omp 通过交互式表单提出澄清问题时：

- 对于单选问题，使用 `Up`/`Down` 和 `Enter`；对于多选问题，先使用 `Space` 切换选项的选中状态，再按 `Enter`。
- 选择 **Other** 输入自定义答案，或按 `n`（下拉列表中为 `Alt+N`）为高亮选项附加备注。
- 使用 `Tab`、`Shift+Tab` 或 `Left`/`Right` 在多个问题标签页之间切换。
- 按 `Alt+H` 暂时隐藏或显示对话框，以便阅读其背后的对话记录。
- 按 `Escape` 取消，改为在输入区说明你的约束。

<a id="steer-queue-pause-and-stop"></a>

## 引导、排队、暂停和停止

omp 工作时，你可以继续输入。提交方式决定了消息是改变当前轮次，还是等到该轮次结束后再处理。

| 操作 | 默认按键或命令 | 使用场景 |
| --- | --- | --- |
| 引导当前轮次 | `Enter` | 你想立即纠正当前做法：“保持公共签名不变。” |
| 将后续消息加入队列 | `Ctrl+Q`、`Ctrl+Enter` 或 `/queue <message>` | 你希望先完成当前轮次，再执行下一条指令。 |
| 将排队文本取回输入区 | `Alt+Up` 或 `Shift+Up` | 你想编辑或取消排队中的消息。 |
| 中断当前轮次 | `Escape` | 你想停止当前响应、工具调用、重试或本地 `!`/`$` 命令。 |
| 暂停所有智能体 | `/pause` | 你想冻结主会话、子智能体和顾问，直到恢复。 |
| 中断后继续 | 发送 `.` 或 `c` | 你在合适的检查点停下，希望 omp 从中断处继续。 |
| 重试失败的轮次 | `F5`、`Alt+R` 或 `/retry` | 提供商或工具轮次失败，你希望在原处重新运行。 |

默认情况下，排队中的引导消息和后续消息会逐条处理（`steeringMode: one-at-a-time`、`followUpMode: one-at-a-time`），且引导会立即中断工具执行（`interruptMode: immediate`）。如果希望正在运行的工具调用完成后引导才生效，请将 `interruptMode` 更改为 `wait`。

`Escape` 的行为取决于焦点：如果选择器、自动补全菜单或对话框处于打开状态，第一次按下会关闭该界面，而不是中断轮次。它绝不会退出 omp。

<a id="ask-side-questions-and-spin-off-tangents"></a>

## 提出旁支问题和派生支线任务

有时，你想快速提问，或派生出不相关的工作，而不打乱主对话。

<a id="side-questions-with-btw-or-"></a>

### 使用 `/btw` 或 `?` 提出旁支问题

在提示词前加上 `/btw` 或单个 `?`，即可基于当前对话上下文提出旁支问题。它的运行不会在主对话记录中增添干扰内容，即使主轮次正在流式输出时也可使用：

```text
? Why did we pick Postgres over SQLite for the queue earlier?
```

在 `/btw` 回答面板中：

- `c` 复制答案。
- `f` 在同一旁支对话中继续提问。
- `b` 将旁支回答分支转入主聊天。
- `Alt+I` 在启用 `btw.inject` 时（默认为 `false`），将拟好的引导提示词注入主会话。
- `Escape` 关闭面板。

直接运行 `/btw`，不附带问题，即可浏览此会话的旁支问题历史。

<a id="background-tangents-with-tan"></a>

### 使用 `/tan` 运行后台支线任务

运行 `/tan <work>`，即可派生一个完整的后台智能体来处理支线工作，例如修复刚发现的不稳定测试。它会以当前对话为上下文，并使用自动生成的智能体名称：

```text
/tan Investigate why test/retry.test.ts failed in the last run and fix it
```

支线任务在后台运行时，主会话仍可保持专注。打开 `/hub`（`Alt+A`）即可检查该智能体或与其交互。

<a id="switch-models-effort-and-one-shot-overrides"></a>

## 切换模型、推理强度和单次覆盖设置

在任务需要改变之前，使用默认设置即可。状态栏始终显示当前模型和推理强度。

| 控制项 | 作用 |
| --- | --- |
| `/model` 或 `Alt+M` | 打开模型中心，检查或更新持久化的角色分配。 |
| `/switch [model]` 或 `Alt+P` | 临时切换此会话的模型，不更改已保存的角色（接受 `provider/id`、模糊名称、`@role`、`:level`）。 |
| `Ctrl+P` / `Ctrl+Shift+P` | 按配置的模型轮换顺序向前或向后切换。 |
| `/effort [level]` 或 `Shift+Tab` | 设置或循环切换此会话的思考强度。 |
| `/modelpreset [save\|switch\|delete\|list] [name]` | 保存或应用一个具名的角色模型与思考级别组合。 |
| `/force <tool-name> [prompt]` | 将下一次模型调用限定到 `/tools` 中的一个启用工具，随后恢复正常轮次。 |

`/force` 也接受 `/force:<tool-name> [prompt]`。如果没有内联提示词，它会应用于你发送的下一条提示词。如果指定的工具未启用，它会失败而不是进行猜测，例如[计划模式](./plan.md)中的写入工具。

有关服务层级控制（`/fast`、`/ultrafast`、`/slow`），请参阅[速度、用量与费用](./usage.md)。有关持久化角色设置，请参阅[模型与角色](./roles.md)。

<a id="run-a-local-command-yourself"></a>

## 自行运行本地命令

在开头使用转义前缀，可直接从输入区运行命令，无需请求模型：

| 前缀 | 作用 |
| --- | --- |
| `! <command>` | 在 shell 中运行，在对话记录中流式显示输出，并将输出纳入模型上下文。 |
| `!! <command>` | 运行并显示输出，但不将其加入模型上下文。 |
| `$ <code>` | 在会话的共享 Python 内核中运行 Python，并将输出纳入模型上下文（`$` 后必须有空格，以便 `$HOME` 仍被视为普通文字）。 |
| `$$ <code>` | 运行 Python 并显示输出，但不将其加入模型上下文。 |

成功执行 `! cd <path>` 还会更新 omp 的工作目录。按 `Escape` 可取消正在运行的转义命令。`!!` 和 `$$` 不会将输出纳入模型上下文，但它们仍会以你的用户权限在本地执行。

<a id="exit-restart-and-recover"></a>

## 退出、重启和恢复

- **正常退出**：`/exit`、`/quit`、`/q` 或 `Ctrl+D`。`Ctrl+D` 会保存输入区中尚未发送的草稿，并在恢复会话时还原。在全新的空会话中，仅输入 `exit`、`quit` 或 `q` 也会退出（`input.bareExitOnEmptySession`，默认为 `true`）。
- **清空或连按两次退出**：`Ctrl+C` 会清空输入区；在半秒内再次按下即可退出。
- **原地重启**：`/restart` 使用相同的启动参数重新启动 omp，并恢复当前会话及其正在运行的子智能体。
- **录制屏幕**：`/record` 开始或停止录制，生成可使用 `omp play` 回放的文件。
- **稍后返回**：在同一项目目录中运行 `omp -c`，继续最近的会话，或运行 `omp -r` 打开会话选择器。

<a id="troubleshooting"></a>

## 故障排除

| 症状 | 解决方法 |
| --- | --- |
| 按键移动列表，而不是输入文字 | 选择器、自动补全菜单或对话框获得了焦点。按 `Escape` 将其关闭。 |
| 排队中的消息有误 | 按 `Alt+Up` 或 `Shift+Up` 将其取回输入区，编辑后重新提交。 |
| 工具输出或差异被截断 | 按 `Ctrl+O` 将其展开；如果工具活动设置为 `concise` 或 `hidden`，则按 `Ctrl+Shift+O`。 |
| 调整大小或重新连接后，终端显示混乱 | 按 `Alt+L` 重置并重绘显示。 |
| omp 读取文件，但拒绝编辑 | 检查状态栏是否处于 **Plan** 模式，或是否有待处理的审批提示。使用 `/plan` 退出 Plan，或批准该操作。 |
| 响应在轮次中途失败 | 阅读错误卡片，然后按 `F5` 或 `Alt+R`（或运行 `/retry`）重试。 |
| 上下文使用量接近 100% | 运行 `/compact` 或 `/handoff`。请参阅[上下文与上下文压缩](./context.md)。 |
| 忘记了快捷键 | 运行 `/hotkeys`，或查看[按键绑定](./keybindings.md)。 |

<a id="related"></a>

## 相关内容

- [计划模式](./plan.md)：以只读方式探索更改，并在编辑文件前批准计划。
- [目标与循环](./goal.md)：让 omp 跨轮次自主工作，朝着某个目标或指标推进。
- [会话](./sessions.md)：恢复、命名、置顶、移动、调度和共享会话。
- [按键绑定](./keybindings.md)：完整的快捷键参考，以及重新映射按键的方法。
