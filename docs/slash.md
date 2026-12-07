---
description: "查找用于执行某项任务的会话内命令及其准确输入形式。斜杠命令用于控制正在运行的会话：切换模型、压缩上下文、启动模式、分享对话记录。"
---

<a id="slash-commands"></a>

# 斜杠命令

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/slash) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 查找用于执行某项任务的会话内命令及其准确输入形式。

斜杠命令用于控制正在运行的会话：切换模型、压缩上下文、启动模式、分享对话记录。它们不同于 [CLI](./cli.md)，后者是在会话开始前或会话之外从 shell 中运行的。

在提示词输入框中输入 `/` 可打开命令菜单。继续输入以筛选，按 `Tab` 补全，按 `Enter` 运行。

```text
/rename investigate checkout timeout
/compact focus on the failing test
/mcp test github
```

在下表中，`[value]` 表示可选，`<value>` 表示必填，`a|b` 表示从中选择一个。输入命令并加一个空格，即可在菜单中查看其子命令。`/hotkeys` 列出了键盘快捷键；不存在 `/help` 命令。

<a id="sessions"></a>

## 会话

| 命令 | 功能 |
|---|---|
| `/new` | 启动新会话。当前会话仍会保存。 |
| `/resume [session-id\|@claude\|@codex]` | 切换到另一个会话。不带参数时打开选择器。`@claude` 和 `@codex` 可从相应工具中导入会话。 |
| `/rename [title]` | 重命名会话。不提供标题时生成一个。 |
| `/pin [session-id]` | 将会话置顶到恢复列表顶部，或取消置顶。 |
| `/unpin [session-id]` | 取消会话置顶。 |
| `/delete` | 删除当前会话并启动新会话。 |
| `/session info` | 显示会话详情和统计信息。 |
| `/session delete` | 删除当前会话并返回选择器。 |
| `/session pin [account]` | 在此会话中，为当前提供商使用一个已保存的账户。 |
| `/move [path]` | 将会话移动到另一个目录。 |
| `/wt [branch]` | 将会话移入新的 git 工作树，包括未提交的更改。别名：`/worktree`。 |
| `/add-dir <path>` | 向会话添加第二个工作区目录。 |
| `/remove-dir <path>` | 移除已添加的工作区目录。 |
| `/dirs` | 列出会话的工作区目录。 |
| `/restart` | 使用相同的启动标志重启 omp，并恢复此会话及其正在运行的子智能体。 |
| `/exit`, `/quit` | 退出 omp。`/q` 是 `/quit` 的别名。 |

参见[会话](./sessions.md)。

<a id="history-and-branching"></a>

## 历史记录与分支

| 命令 | 功能 |
|---|---|
| `/tree` | 打开会话树并切换到另一个分支。 |
| `/branch` | 在新会话中回退到较早的一条消息，保持当前会话不变。别名：`/rewind`。 |
| `/fork` | 将此会话复制为新会话。 |
| `/fork pane\|window\|tab` | 在新的终端窗格或窗口中打开分叉会话。 |
| `/retry` | 重试上一个失败的轮次。 |

参见[会话树](./session-tree.md)。

<a id="context-and-memory"></a>

## 上下文与记忆

| 命令 | 功能 |
|---|---|
| `/context` | 显示上下文窗口的占用情况。 |
| `/compact [focus]` | 总结较早的历史记录以释放上下文空间。可选文本用于指定摘要应保留哪些内容。 |
| `/compact soft\|remote\|snapcompact\|handoff [focus]` | 使用一种特定方法进行上下文压缩。`snapcompact` 不接受重点说明文本。 |
| `/handoff [focus]` | 在后台编写交接摘要并进行上下文压缩。等同于 `/compact handoff`。 |
| `/shake [elide\|images\|thinking]` | 丢弃占用较大的内容而不进行总结：工具结果和大型内容块（默认）、图像或思考块。 |
| `/clear` | 清空对话上下文并保留会话。 |
| `/fresh` | 重置与提供商的连接状态。对话记录不变。 |
| `/extended-context [on\|off\|status]` | 开启或关闭更大的上下文窗口。 |
| `/memory view` | 显示当前添加到会话中的记忆文本。单独使用 `/memory` 也有相同效果。 |
| `/memory stats`, `/memory diagnose` | 显示记忆统计信息或运行诊断。 |
| `/memory queue`, `/memory sync` | 显示等待合并的记忆更新，或立即合并。 |
| `/memory clear` | 删除已存储的记忆。别名：`/memory reset`。 |
| `/memory enqueue` | 安排记忆维护。别名：`/memory rebuild`。 |
| `/memory mm list\|show\|refresh\|history\|seed\|delete\|reload` | 管理 Hindsight 记忆后端上的心智模型。 |
| `/local [name]` | 在编辑器中打开会话的某个 `local://` 临时文件。不提供名称时从列表中选择。 |

参见[上下文与上下文压缩](./context.md)和[记忆](./memory.md)。

<a id="models-speed-and-accounts"></a>

## 模型、速度与账户

| 命令 | 功能 |
|---|---|
| `/model` | 打开模型选择器并为角色分配模型。别名：`/models`。 |
| `/switch [model]` | 仅为此会话切换模型。接受宽松匹配的名称、`provider/id`、`@role`，以及 `:level` 后缀。 |
| `/effort [level]` | 设置此会话的思考级别：`off`、`minimal`、`low`、`medium`、`high`、`xhigh`、`max` 或 `auto`。 |
| `/modelpreset` | 选择一个已保存的模型预设并切换。`/modelpreset list` 可打印这些预设。 |
| `/modelpreset save\|switch\|delete <name>` | 将当前角色模型和思考级别保存为预设、应用预设或删除预设。 |
| `/fast [on\|off]` | 切换快速服务（优先级层级）。 |
| `/ultrafast [on\|off]` | 在受支持的 OpenAI 系列模型上切换 Ultrafast 服务。 |
| `/slow [on\|off\|status]` | 切换慢速模式：在 OpenAI 和 Google 模型上使用 flex 层级；在 Anthropic 上，达到会话限额后以低优先级继续工作。 |
| `/usage` | 显示提供商用量和限额。 |
| `/usage reset [target]` | 使用一次已保存的速率限制重置机会。不指定目标时选择账户。 |
| `/login [provider]` | 登录提供商。在手动登录期间，将重定向 URL 粘贴为参数。 |
| `/logout [provider]` | 退出提供商账户。 |
| `/setup` | 打开提供商设置，配置登录和网页搜索。别名：`/providers`。 |

参见[模型与角色](./roles.md)、[速度、用量与费用](./usage.md)和[提供商](./providers.md)。

<a id="modes-and-autonomy"></a>

## 模式与自主性

| 命令 | 功能 |
|---|---|
| `/plan [prompt]` | 切换计划模式：omp 制定计划，并在进行任何更改前等待批准。 |
| `/plan-review` | 重新打开最新计划的审核。仅限计划模式。 |
| `/goal [objective]` | 切换目标模式：omp 持续朝一个目标工作。 |
| `/goal set <objective>` | 设置或替换目标。 |
| `/goal show\|pause\|resume\|drop` | 查看、暂停、恢复或移除目标。 |
| `/goal budget <N\|off>` | 更改或移除目标的 token 预算。 |
| `/guided-goal [rough objective]` | 让 omp 向你提问，然后设置目标模式。 |
| `/loop [count\|duration] [--while\|--until '<cmd>'] [prompt]` | 切换循环模式：在每个轮次后再次发送你的下一条提示词。可通过次数或时长限制循环，或以 shell 命令作为触发条件。再次运行 `/loop` 可将其关闭。 |
| `/autoresearch [goal\|off\|clear]` | 切换 autoresearch：omp 循环运行基准测试、更改代码并再次测量。 |
| `/ratchet [flow and goal]` | 为模型驱动的流程构建或复用评估，然后在无人值守的情况下依据该评估改进流程。 |
| `/prewalk [into]` | 启用 Prewalk 待切换状态：使用当前模型制定计划，然后在首次编辑时切换到更快的模型。`into` 指定要切换到的模型。 |
| `/prewalk restart [from] [into]` | 返回规划模型，并再次进入待切换状态。 |
| `/prewalk off` | 取消待执行的切换。 |
| `/vibe [prompt]` | 切换 Vibe 模式：由此会话指挥持久运行的工作会话。 |
| `/advisor [on\|off\|status]` | 切换 Advisor，它是用于审核每个轮次的第二个模型。 |
| `/advisor configure` | 打开 Advisor 配置编辑器。 |
| `/advisor dump [raw]` | 将 Advisor 的对话记录复制到剪贴板。 |

参见[计划模式](./plan.md)、[目标与循环](./goal.md)、[Prewalk](./prewalk.md)、[Vibe 模式](./vibe.md)和 [Advisor](./advisor.md)。

<a id="steering-a-turn"></a>

## 引导轮次

| 命令 | 功能 |
|---|---|
| `/queue <message>` | 在当前轮次结束后发送消息。 |
| `/schedule <when> <prompt>` | 稍后发送提示词。`when` 可以是时长（`2h30m`）、时刻（`14:05`），或表示用量限额重置时刻的 `reset`。 |
| `/schedule list` | 列出定时提示词。单独使用 `/schedule` 也有相同效果。 |
| `/schedule cancel <id>\|all` | 取消定时提示词。 |
| `/btw [question]` | 在不中断主要工作的情况下提出旁支问题。不提供问题时浏览先前的旁支问题。 |
| `/tan <work>` | 启动一个功能完整的后台智能体，处理旁支工作。 |
| `/force <tool-name> [prompt]` | 让下一轮使用特定工具。`/force:<tool-name>` 也有效。 |
| `/pause` | 冻结主智能体、子智能体和 Advisor，直到你恢复运行。 |

参见[使用 omp](./using.md)。

<a id="subagents-jobs-and-todos"></a>

## 子智能体、作业与待办事项

| 命令 | 功能 |
|---|---|
| `/hub` | 打开 Agent Hub：查看运行中和已完成的子智能体。别名：`/subagents`。 |
| `/agents` | 打开智能体设置：各智能体的模型、Prewalk 和 Advisor。 |
| `/jobs` | 显示后台作业。`/jobs full` 显示完整命令行。 |
| `/jobs kill <id>\|all` | 取消后台作业。 |
| `/todo` | 显示 omp 的待办事项列表。 |
| `/todo edit` | 在编辑器中以 Markdown 形式编辑列表。 |
| `/todo append [phase] <task>` | 添加任务。 |
| `/todo start <task>` | 将任务标记为进行中。 |
| `/todo done\|drop\|rm [task\|phase]` | 完成、放弃或移除一个任务、一个阶段或所有事项。 |
| `/todo copy` | 将列表复制为 Markdown。 |
| `/todo export\|import [path]` | 将列表写入 Markdown 文件，或从 Markdown 文件替换列表。默认：`TODO.md`。 |
| `/todo expand\|collapse` | 在屏幕上的列表中显示所有任务，或显示简短预览。 |

参见[子智能体](./subagents.md)。

<a id="code-git-and-review"></a>

## 代码、git 与审核

| 命令 | 功能 |
|---|---|
| `/commit [instructions]` | 仅提交此会话及其子智能体所做的更改。 |
| `/git [revision]` | 打开 git 视图：差异、暂存和提交框。 |
| `/review` | 对本地更改、某次提交或拉取请求启动代码审核。 |
| `/annotate [last\|session\|code-review]` | 为最新回复、此会话中的某条消息或差异添加备注，并将其发送回 omp。也可以将文件路径或引用文本作为目标。 |
| `/green` | 发送一条提示词，让 omp 反复处理 CI 失败，直到分支通过检查。 |
| `/cleanse [request] [--all]` | 查找项目诊断问题（例如类型错误），并使用并行子智能体修复。 |
| `/init` | 让 omp 探索仓库并为其编写 `AGENTS.md`。 |
| `/security <subcommand>` | 规划、运行并检查安全扫描。 |
| `/omfg <complaint>` | 将对反复出现的行为的抱怨转化为阻止该行为的流式规则。 |

参见[提交与 git](./commit.md)、[代码审核](./review.md)、[GitHub 与 GitLab](./github.md)、[安全扫描](./security.md)和[流式规则](./ttsr.md)。

`/security` 子命令：`plan`、`scan`、`status`、`cancel`、`scans`、`show`、`import`、`export`、`validate`、`compare` 和 `disposition`。

<a id="tools-and-capabilities"></a>

## 工具与能力

| 命令 | 功能 |
|---|---|
| `/tools` | 显示 omp 当前可用的工具。 |
| `/browser [headless\|visible]` | 在无界面和可见模式之间切换浏览器。 |
| `/computer [on\|off]` | 为此会话开启或关闭桌面控制。 |
| `/live` | 启动实时语音模式。再次运行可停止。 |
| `/skills search <query>` | 搜索技能注册表。 |
| `/skills install <spec>... [--global]` | 从注册表安装技能。 |
| `/skills installed`, `/skills update [spec]...` | 列出或更新从注册表安装的技能。 |
| `/skills learned`, `/skills forget <name>` | 审核 omp 自行学会的技能，或删除某个技能。 |
| `/skillful [on\|off\|status]` | 为此会话开启或关闭系统提示词中的技能列表。 |
| `/forget-approvals` | 忘记 **Ask and remember（询问并记住）**审批模式记录的所有文件和文件夹批准。 |
| `/ssh add <name> --host <host>` | 保存 SSH 主机。也接受 `--user`、`--port`、`--key` 和 `--scope project\|user`。 |
| `/ssh list`, `/ssh remove <name>` | 列出或移除已保存的主机。 |

参见[内置工具](./tools.md)、[网页与浏览器](./web.md)、[桌面控制](./computer.md)、[语音](./voice.md)、[技能](./skills.md)和[工具审批](./approvals.md)。

<a id="mcp-servers"></a>

## MCP 服务器

| 命令 | 功能 |
|---|---|
| `/mcp list` | 列出已配置的服务器。 |
| `/mcp add <name> [--scope project\|user] [--url <url>] [-- <command...>]` | 添加服务器。不带参数时打开设置向导。 |
| `/mcp remove <name> [--scope project\|user]` | 移除服务器。 |
| `/mcp test <name>` | 测试与服务器的连接。 |
| `/mcp enable <name>`, `/mcp disable <name>` | 开启或关闭服务器。 |
| `/mcp reconnect <name>` | 重新连接一个服务器。 |
| `/mcp reload` | 重新加载所有服务器及其工具。 |
| `/mcp reauth <name>`, `/mcp unauth <name>` | 重新登录服务器，或移除其登录信息。 |
| `/mcp resources`, `/mcp prompts` | 列出已连接服务器提供的资源或提示词。 |
| `/mcp notifications` | 显示通知支持情况和订阅。 |

参见 [MCP 服务器](./mcp.md)。

<a id="copy-export-and-share"></a>

## 复制、导出与分享

| 命令 | 功能 |
|---|---|
| `/copy` | 从对话中选择要复制的文本或代码。 |
| `/copy code\|cmd\|link\|local` | 复制最后一个代码块、最后一条命令、最后一个链接或会话临时文件夹的路径。 |
| `/open` | 在浏览器中打开对话中的最后一个链接。 |
| `/export [--themes] [path]` | 将会话导出为 HTML 文件。 |
| `/dump` | 将对话记录复制到剪贴板。 |
| `/dump all` | 生成一个 zip 文件，包含对话记录、模型请求，以及每个子智能体各自的一个文件。 |
| `/dump anon` | 生成内容已脱敏的会话 zip 文件，用于错误报告。 |
| `/share` | 通过加密链接分享会话。 |
| `/collab [start] [relay-url]` | 实时分享此会话，让其他人可以加入并输入提示词。 |
| `/collab view` | 分享只读链接。 |
| `/collab status\|list\|stop` | 显示链接和参与者、列出本机上的共享会话，或停止共享。 |
| `/join <link>` | 加入共享会话。 |
| `/leave` | 离开共享会话。 |
| `/record` | 开始或停止将屏幕录制到文件，可使用 `omp play` 回放该文件。 |

参见[会话](./sessions.md)和[协作与流式传输](./collab.md)。

<a id="settings-plugins-and-diagnostics"></a>

## 设置、插件与诊断

| 命令 | 功能 |
|---|---|
| `/settings` | 打开设置菜单。 |
| `/hotkeys` | 显示键盘快捷键，包括你重新映射的按键。 |
| `/extensions` | 打开 Extension Control Center（扩展控制中心）：查看已加载的内容及其来源，并通过开关启用或禁用各项。别名：`/status`。 |
| `/plugins [list]` | 列出已安装的插件。别名：`/plugin`。 |
| `/plugins enable\|disable <plugin>` | 启用或禁用已安装的插件。 |
| `/marketplace` | 浏览并安装市场插件。 |
| `/marketplace add <source>`, `/marketplace remove <name>` | 添加或移除市场。 |
| `/marketplace list`, `/marketplace update [name]` | 列出市场或刷新其目录。 |
| `/marketplace discover [marketplace]` | 列出可用插件。 |
| `/marketplace install [--force] [name@marketplace]` | 安装插件。 |
| `/marketplace installed` | 列出已安装的市场插件。 |
| `/marketplace uninstall\|upgrade [name@marketplace]` | 移除或升级插件。 |
| `/reload-plugins` | 重新加载插件的技能、命令、智能体和 MCP 服务器。扩展钩子和工具需要重启。 |
| `/stats [--port <port>] [--host <host>]` | 打开本地用量仪表板。 |
| `/trace` | 在用量仪表板中打开此会话的追踪记录。 |
| `/changelog` | 显示近期更改。`/changelog full` 显示全部内容；`/changelog last [N]` 显示最近 N 个版本。 |
| `/debug` | 打开调试菜单：日志、系统信息、终端测试和报告包。 |

参见[设置](./settings.md)、[插件与市场](./plugins.md)和[故障排查](./troubleshooting.md)。

<a id="commands-you-add"></a>

## 你添加的命令

命令菜单还会列出并非随 omp 附带的命令：

| 类型 | 形式 | 来源 |
|---|---|---|
| 技能 | `/skill:<name> [arguments]` | 启用技能命令时，每个已加载的技能。参见[技能](./skills.md)。 |
| 提示词模板 | `/<filename>` | `commands/` 文件夹中的 Markdown 文件。参见[提示词模板与关键词](./prompt-templates.md)。 |
| MCP 提示词 | `/<server>:<prompt>` | 已连接的 MCP 服务器发布的提示词。参见 [MCP 服务器](./mcp.md)。 |
| 扩展命令 | `/<name>` | 扩展和插件。参见[扩展 omp 的方式](./extend.md)。 |

内置名称为保留名称。`/review`、`/green`、`/annotate` 和 `/init` 随 omp 附带，但它们是普通命令，因此你自己添加的同名命令会替换它们。

<a id="shortcuts-for-typing-commands"></a>

## 输入命令的快捷方式

| 设置 | 默认值 | 功能 |
|---|---|---|
| `input.bareExitOnEmptySession` | `true` | 在第一条消息之前，准确输入 `exit`、`quit` 或 `q` 会退出 omp。 |
| `input.bareSlashCommands` | `false` | 输入不带 `/` 的命令名，例如 `model` 或 `compact`，即可运行该命令。 |

<a id="while-a-session-is-shared"></a>

## 会话共享期间

共享会话中的访客只能运行 `/dump`、`/export`、`/copy`、`/open`、`/hotkeys`、`/settings`、`/leave`、`/collab`、`/exit` 和 `/quit`。其他所有命令仅限主持人使用。

<a id="related"></a>

## 相关内容

- [CLI 参考](./cli.md)：从 shell 运行的命令和标志
- [按键绑定](./keybindings.md)：执行相同操作的快捷键
- [提示词模板与关键词](./prompt-templates.md)：编写自己的斜杠命令
- [使用 omp](./using.md)：提示词和对话记录的工作方式
