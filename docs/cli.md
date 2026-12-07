---
description: "查找任意 omp 启动标志或子命令，了解其确切调用方式。omp 有一个用于启动编程会话的默认命令，以及一组用于处理会话周边事务的子命令：登录、列出模型、管理插件、迁移会话和收集诊断信息。"
---

<a id="cli-reference"></a>

# CLI 参考

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/cli) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 查找任意 omp 启动标志或子命令，了解其确切调用方式。

`omp` 有一个用于启动编程会话的默认命令，以及一组用于处理会话周边事务的子命令：登录、列出模型、管理插件、迁移会话和收集诊断信息。

```sh
omp [flags] [messages...]      # start a session (the default command)
omp <command> [args] [flags]   # run a subcommand
```

如果第一个词不是子命令，omp 会将其视为提示词。`omp "fix the build"` 会以该消息启动会话；`omp models` 会列出模型。`omp --help` 会列出命令和常用标志，`omp <command> --help` 则会输出某个命令的标志。

<a id="start-a-session"></a>

## 启动会话

```sh
# Interactive session
omp

# Interactive session with a first prompt
omp "List all .ts files in src/"

# Attach files or images to the first message
omp @prompt.md @image.png "What does this screenshot show?"

# Answer once and exit (print mode)
omp -p "Summarize the last commit"

# Continue the most recent session
omp --continue "What did we decide?"
```

默认命令的规则：

- `@path` 将文件或图片附加到第一条消息。
- 通过管道传入的输入会成为提示词文本，并选择打印模式：`git diff | omp "review this"`。
- `--` 结束标志解析。其后的所有内容都是消息文本，即使看起来像标志也不例外。
- 写在子命令之前的标志仅适用于 `launch` 和 `acp`。`--profile` 是例外：它适用于所有命令。
- 少数插件相关词（`list`、`remove`、`uninstall`、`marketplace`、`discover`、`upgrade`、`enable`、`disable`、`extensions`）在看起来像管理命令时，会输出提示，建议使用 `omp plugin`。要将其中一个作为提示词发送，请写成 `omp launch list`。

<a id="launch-flags"></a>

## 启动标志

<a id="session-and-workspace"></a>

### 会话与工作区

| 标志 | 作用 |
|---|---|
| `--cwd <dir>` | 在其他目录中启动。 |
| `--add-dir <dir>` | 添加第二个工作区目录。可重复使用。 |
| `--allow-home` | 允许在 `~` 中启动，而不是切换到临时目录。 |
| `--profile <name>` | 使用独立配置档案，拥有各自的登录信息、会话、设置和缓存。 |
| `--alias <command>` | 为所选配置档案创建 shell 快捷方式，然后退出。与 `--profile` 配合使用。 |
| `--config <file>` | 在本次运行中，在现有设置之上加载额外的设置文件。可重复使用。 |
| `--session-dir <dir>` | 在此目录中存储和查找会话。 |
| `--no-session` | 不保存会话。 |

<a id="resume-and-history"></a>

### 恢复与历史记录

| 标志 | 作用 |
|---|---|
| `-c`, `--continue` | 继续上一个会话。 |
| `-r`, `--resume [id]` | 通过 ID 前缀或文件路径恢复会话。不提供值时打开选择器。`--session` 是其别名。 |
| `--restore [id]` | 像 `--resume` 一样恢复会话，然后继续上一个进程未完成的工作：被中断的轮次及其当时运行的子智能体。 |
| `--fork <session>` | 将已保存的会话复制为新会话，并在新会话中继续。 |
| `--from-claude` | 导入 Claude Code 会话。 |
| `--from-codex` | 导入 Codex 会话。 |
| `--export <file>` | 将会话文件导出为 HTML，然后退出。 |
| `--no-title` | 不生成会话标题。 |

有关这些操作分别如何影响历史记录，请参阅[会话](./sessions.md)。

<a id="models-and-thinking"></a>

### 模型与思考

| 标志 | 作用 |
|---|---|
| `--model <name>` | 本次会话使用的模型。仅提供名称时会进行模糊匹配（`opus`）；指定提供商时，ID 必须完全匹配（`openai/gpt-5.2`）。 |
| `--smol <name>` | 用于 `smol` 角色的模型（快速、低成本的工作）。 |
| `--slow <name>` | 用于 `slow` 角色的模型（深入推理）。 |
| `--plan <name>` | 用于 `plan` 角色的模型。 |
| `--preset <name>` | 使用已保存的模型预设启动：包括其角色模型和默认思考级别。 |
| `--models <a,b,c>` | 将 `Ctrl+P` 模型循环切换限制为这些模式。 |
| `--thinking <level>` | 思考级别：`off`、`minimal`、`low`、`medium`、`high`、`xhigh`、`max` 或 `auto`。 |
| `--service-tier <tier>` | OpenAI 服务层级：`none`、`auto`、`default`、`flex`、`scale`、`priority` 或 `ultrafast`。 |
| `--hide-thinking` | 在对话记录中隐藏思考块。模型仍会进行思考。 |
| `--api-key <key>` | 本次运行使用的 API 密钥。默认情况下，omp 使用已存储的登录信息和环境变量。 |
| `--provider <name>` | 旧版提供商选择器。建议使用 `--model provider/id`。 |
| `--no-judge` | 仅通过当前模型的提供商执行评判调用。 |
| `--no-spotlight` | 仅通过当前模型的提供商执行 Spotlight 调用。 |
| `--offline` | 将所有辅助模型调用保留在当前模型的提供商上。这不是网络防火墙。 |
| `--external-thinking` | 在受支持的模型上，用私有草稿区替代内置推理。提供商已将这种请求形式标记为滥用；使用风险自负。 |

有关角色、预设和思考级别，请参阅[模型与角色](./roles.md)。

<a id="plan-goal-and-prewalk"></a>

### 计划、目标与 Prewalk

| 标志 | 作用 |
|---|---|
| `--goal <objective>` | 在目标模式下启动全新的交互式会话，并开始处理目标。不能与提示词或恢复标志组合使用。 |
| `--plan-yolo` | 以只读计划模式启动，自动批准计划，然后切换模型来实施计划。 |
| `--plan-yolo-into <name>` | 实施 `--plan-yolo` 计划的模型。默认为 `smol` 角色。 |
| `--prewalk` | 使用当前模型制定计划，然后在首次编辑时切换到更快的模型。 |
| `--prewalk-into <name>` | Prewalk 切换到的模型。默认为 `smol` 角色。 |
| `--no-prewalk` | 在本次运行中关闭 Prewalk，即使设置中已启用它。 |
| `--advisor` | 启用 Advisor，即审查每个轮次的第二个模型。 |

请参阅[计划模式](./plan.md)、[目标与循环](./goal.md)、[Prewalk](./prewalk.md) 和 [Advisor](./advisor.md)。

<a id="tools-and-approvals"></a>

### 工具与审批

| 标志 | 作用 |
|---|---|
| `--tools <a,b,c>` | 仅启用这些工具。在设置中关闭的工具仍保持关闭。 |
| `--no-tools` | 仅允许 `--tools` 中列出的内置工具。不加载 MCP 服务器、语言服务器、扩展、自定义工具或记忆。 |
| `--no-lsp` | 关闭语言服务器工具、格式化和诊断。 |
| `--no-pty` | 不使用伪终端运行 shell 命令。 |
| `--approval-mode <mode>` | 本次会话的审批模式：`always-ask`、`always-ask-cached`、`write` 或 `yolo`。 |
| `--auto-approve`, `--yolo` | 无需询问，批准每次工具调用。 |

有关工具名称，请参阅[内置工具](./tools.md)；有关模式，请参阅[工具审批](./approvals.md)。

<a id="extensions-skills-and-context"></a>

### 扩展、技能与上下文

| 标志 | 作用 |
|---|---|
| `-e`, `--extension <path>` | 加载扩展文件。可重复使用。 |
| `--hook <path>` | 加载钩子或扩展文件。可重复使用。 |
| `--trusted-extension <path>` | 仅加载以绝对路径指定的这些扩展文件，并跳过扩展发现。可重复使用。 |
| `--plugin-dir <dir>` | 从目录加载插件。可重复使用。 |
| `--no-extensions` | 跳过扩展发现。仍会加载显式指定的 `-e` 路径。 |
| `--skills <globs>` | 仅加载与这些模式匹配的技能，例如 `git-*,docker`。 |
| `--no-skills` | 不加载技能。 |
| `--no-rules` | 不加载规则。 |
| `--no-context-files` | 不加载 `AGENTS.md` 和 `CLAUDE.md` 等上下文文件。 |
| `--system-prompt <text>` | 替换系统提示词。 |
| `--system-prompt-template <file>` | 将文件用作系统提示词模板。不能与 `--system-prompt` 组合使用。 |
| `--append-system-prompt <text>` | 将文本或文件内容追加到系统提示词。 |

<a id="print-mode-and-automation"></a>

### 打印模式与自动化

| 标志 | 作用 |
|---|---|
| `-p`, `--print` | 不使用交互式 UI 处理提示词，输出答案，然后退出。 |
| `--mode <mode>` | 输出模式：`text`（默认）、`json`、`rpc`、`rpc-ui` 或 `acp`。 |
| `--print-thoughts` | 在打印模式的文本输出中包含思考块。 |
| `--wait-async` | 在打印模式下，等待后台任务完成，并在退出前将每个结果反馈给会话。 |
| `--max-time <duration>` | 在经过指定时长后停止会话，例如 `600`、`10m` 或 `1h`。 |
| `--warn-cost <usd>` | 当会话支出（包括子智能体）达到此金额时，发出一次警告。 |
| `--max-cost <usd>` | 支出达到此金额后停止发送模型请求。打印模式以状态码 `3` 退出。 |
| `--no-ui` | 与 `--mode rpc` 或 `--mode rpc-ui` 配合使用，在无 UI 的情况下运行扩展。 |

请参阅[无界面与 CI](./headless.md)、[RPC](./rpc.md) 和[编辑器（ACP）](./acp.md)。

<a id="display"></a>

### 显示

| 标志 | 默认值 | 作用 |
|---|---|---|
| `--motion <preset>` | `full` | 动画预设：`full`、`reduced` 或 `none`。 |
| `--spinner-interval <ms>` | `80` | 加载指示器各帧之间的毫秒数。`0` 会使加载指示器静止。 |
| `--max-fps <n>` | `30` | 重绘帧率上限，单位为帧/秒，范围从 `1` 到 `120`。 |
| `--prepaint <mode>` | `on` | 在启动完成之前绘制提示词框：`on`、`off` 或 `force`。 |

<a id="help-and-version"></a>

### 帮助与版本

| 标志 | 作用 |
|---|---|
| `-h`, `--help` | 显示 `omp` 或某个子命令的帮助。 |
| `-v`, `--version` | 输出已安装的版本。 |

<a id="subcommands"></a>

## 子命令

别名仅列出一次，位于其所属命令旁边。

<a id="sessions-and-storage"></a>

### 会话与存储

| 命令 | 作用 |
|---|---|
| `omp share [session] [--gist]` | 通过加密链接分享已保存的会话。`--gist` 则会上传到私密 GitHub gist。 |
| `omp anonymize [session] [-o <dir>]` | 写入一份可分享的会话及其子智能体副本，并对内容进行脱敏。默认为当前目录最近的会话。 |
| `omp session pack <session> <out.tar>` | 将会话及其附件打包，以便迁移到另一台机器。 |
| `omp session unpack <archive.tar> --cwd <dir>` | 将已打包的会话解包到本机的项目目录中。 |
| `omp session moved <session> --to <label>` | 将本地副本标记为已迁移，以便以后恢复时创建分支。 |
| `omp session lease [--json] -- <id>...` | 报告正在运行的 omp 当前拥有的会话。 |
| `omp mv <source> <destination>` | 将项目文件夹连同其会话、提示词历史记录和回顾摘要一起迁移。请先关闭其会话。 |
| `omp gc [flags]` | 清理存储。除非添加 `--apply`，否则只显示将执行的操作。使用 `--blobs`、`--archive`、`--wal`、`--stale`、`--compress` 或 `--strip` 限定范围。 |
| `omp play [file] [-s <speed>] [-i <seconds>]` | 在终端中回放 `/record` 录制内容。空格键暂停，`q` 退出。 |
| `omp clip [file] [-t <title>] [-d <description>]` | 将 `/record` 录制内容作为公开视频片段上传到 live.omp.sh，并输出其 URL。 |

请参阅[会话](./sessions.md)。

<a id="sign-in-and-credentials"></a>

### 登录与凭据

| 命令 | 作用 |
|---|---|
| `omp login [provider]` | 从终端登录提供商。未指定提供商时，从列表中选择一个。与 `/login` 相同。 |
| `omp auth export` | 以 JSON 形式输出所有已存储的凭据。请将输出视为机密。 |
| `omp auth import <file>` | 将导出的凭据合并到本机。使用 `-` 从标准输入读取。 |
| `omp auth key` | 输出用于加密已存储凭据的密钥，或使用 `omp auth key -` 设置该密钥。 |
| `omp token <provider>` | 输出提供商的 API 密钥或访问令牌。`-l` 列出账户，`-a <n>` 选择其中一个，`--force-refresh` 则先进行刷新。 |
| `omp auth-broker <action>` | 运行或管理供多台机器使用的共享凭据保险库。 |
| `omp auth-gateway <action>` | 运行本地代理，使用已存储的凭据处理请求。 |

请参阅[提供商](./providers.md)和[凭据与机密](./secrets.md)。

<a id="models-usage-and-cost"></a>

### 模型、用量与成本

| 命令 | 作用 |
|---|---|
| `omp models` | 按提供商列出可用的聊天模型。`--kind all` 列出所有类型；`--json` 输出 JSON。 |
| `omp models <provider>` | 列出某个提供商的模型。 |
| `omp models find <text>` | 按名称搜索模型。 |
| `omp models refresh` | 获取最新的模型目录。 |
| `omp usage` | 显示所有已登录账户的用量限制。`-p <provider>` 进行筛选，`-r` 对账户名称脱敏，`--history --days <n>` 显示趋势。 |
| `omp usage clients [--days <n>]` | 按客户端细分 token 用量。 |
| `omp usage accounts` | 列出每个已登录账户的提供商和身份密钥。 |
| `omp usage reset [target]` | 列出已保存的速率限制重置次数，或使用一次：`omp usage reset codex/3`。 |
| `omp usage invalidate` | 丢弃缓存的用量报告。 |
| `omp stats` | 打开本地用量仪表板。`-s` 输出摘要，`-j` 输出 JSON，`-p <port>` 选择端口（默认为 `3847`）。 |
| `omp tiny-models list` | 列出用于标题、记忆和单词补全的小型本地模型。 |
| `omp tiny-models download <model>` | 下载其中一个模型，或 `all`。 |

请参阅[模型与角色](./roles.md)和[速度、用量与成本](./usage.md)。

<a id="plugins-skills-and-settings"></a>

### 插件、技能与设置

`omp plugins` 是 `omp plugin` 的别名，`omp skills` 是 `omp skill` 的别名。

| 命令 | 作用 |
|---|---|
| `omp plugin list` | 列出已安装的插件。 |
| `omp plugin install <target>...` | 安装 npm 包、市场插件（`name@marketplace`）或本地路径。`--scope user`（默认）或 `--scope project`。 |
| `omp plugin uninstall <name>...` | 移除插件。 |
| `omp plugin link <path>` | 链接本地插件目录以进行开发。 |
| `omp plugin enable <name>`, `omp plugin disable <name>` | 启用或关闭已安装的插件。 |
| `omp plugin upgrade [name]` | 升级一个插件，或所有过时的插件。 |
| `omp plugin discover [marketplace]` | 浏览可用插件。 |
| `omp plugin marketplace <add\|remove\|update\|list>` | 管理市场源。 |
| `omp plugin features <name>` | 使用 `--enable`、`--disable` 或 `--set` 显示或更改插件的可选功能。 |
| `omp plugin config <list\|get\|set\|delete>` | 读取或更改插件的设置。 |
| `omp plugin doctor [--fix]` | 检查插件健康状况，并可选择进行修复。 |
| `omp install <target>...` | `omp plugin install` 和 `omp plugin link` 的快捷方式。 |
| `omp skill install [spec]...` | 从 skills.omp.sh 上的注册表安装技能。`-g` 为当前用户安装。 |
| `omp skill update`, `omp skill uninstall <name>...` | 更新或移除已安装的技能。 |
| `omp skill search <query>`, `omp skill info <spec>` | 在注册表中查找技能。 |
| `omp skill list [dir]` | 列出在该目录中启动的会话将加载的技能。 |
| `omp skill publish [dir]` | 发布技能。运行 `omp skill` 查看完整的发布命令列表。 |
| `omp config list` | 列出所有设置及其值。`--scope global` 或 `--scope project` 仅显示该文件中设置的内容。 |
| `omp config get <key>` | 输出某项设置。 |
| `omp config set <key> <value>` | 更改某项设置。 |
| `omp config reset <key>` | 恢复某项设置的默认值。 |
| `omp config path` | 输出设置目录。 |
| `omp config init-xdg` | 设置 XDG 目录布局。 |
| `omp agents unpack` | 将内置的子智能体定义复制到 `~/.omp/agent/agents`，以便编辑。`--project` 写入 `./.omp/agents`。 |
| `omp ttsr <list\|test\|scan>` | 列出流式规则，针对片段测试某条规则，或扫描文件。 |

请参阅[插件与市场](./plugins.md)、[技能](./skills.md)、[设置](./settings.md)和[流式规则](./ttsr.md)。

<a id="git-and-project-work"></a>

### Git 与项目工作

`omp wt` 是 `omp worktree` 的别名。

| 命令 | 作用 |
|---|---|
| `omp git [revision] [-C <dir>]` | 打开全屏 git 视图：差异、暂存和提交框。 |
| `omp commit` | 生成提交消息、更新变更日志并提交。`--dry-run` 预览，`--push` 推送，`--no-changelog` 跳过变更日志，`-c <text>` 添加上下文。 |
| `omp worktree [list]` | 列出受管理的工作树。 |
| `omp worktree add <path> [commit]` | 添加链接的 git 工作树。`-b <branch>` 创建分支，`-d` 使用分离状态。 |
| `omp worktree clear` | 移除受管理的工作树。`-n` 预览，`--all` 包含仍在使用的工作树。 |
| `omp cleanse [request]` | 查找项目诊断问题（例如类型错误），并使用并行子智能体修复。`-a` 运行所有检查器，`-t` 还会运行测试，`-n <count>` 限制子智能体数量。 |
| `omp find <query> [path]` | 通过描述代码的功能来搜索代码。输出匹配的文件和行范围。 |

请参阅[提交与 git](./commit.md)。

<a id="collaboration-and-streaming"></a>

### 协作与直播

| 命令 | 作用 |
|---|---|
| `omp join <link>` | 加入共享会话。与 `/join` 相同。 |
| `omp collab list` | 列出本机正在共享的会话。 |
| `omp collab link <id>` | 输出其中一个会话的链接。`--view` 输出仅供查看的链接。 |
| `omp stream [--title <text>]` | 将本地会话广播到你的公共直播频道。 |

请参阅[协作与直播](./collab.md)。

<a id="background-processes-shells-and-remote-hosts"></a>

### 后台进程、shell 与远程主机

| 命令 | 作用 |
|---|---|
| `omp ps` | 列出 omp 正在监管的后台进程。`-a` 包含其他项目和会话。 |
| `omp ps logs <name> [-f]` | 显示进程的输出。`-f` 持续跟踪输出。 |
| `omp ps stop <name>`, `omp ps kill <name>`, `omp ps restart <name>` | 控制进程。 |
| `omp ps send <name> <text>` | 向进程发送输入，或使用 `--signal SIGINT` 发送信号。 |
| `omp shell` | 打开交互式 shell 控制台。`-C <dir>` 设置工作目录。 |
| `omp zsh`, `omp bash`, `omp sh` | 在 omp 的内置 shell 引擎上运行 shell。所有参数都会传递给 shell。 |
| `omp ssh add <name> --host <host>` | 保存 SSH 主机。也接受 `--user`、`--port`、`--key` 和 `--scope project\|user`。 |
| `omp ssh list`, `omp ssh remove <name>` | 列出或移除已保存的主机。 |

<a id="editors-and-integrations"></a>

### 编辑器与集成

| 命令 | 作用 |
|---|---|
| `omp acp` | 将 omp 作为 ACP 服务器运行，供 Zed 等编辑器使用。接受启动标志。 |
| `omp browser-relay install` | 安装 omp Chrome 扩展，使 omp 能够操控你自己的浏览器标签页。`omp browser-relay sync` 更新该扩展。 |

请参阅[编辑器（ACP）](./acp.md)和 [Web 与浏览器](./web.md)。

<a id="setup-updates-and-diagnostics"></a>

### 设置、更新与诊断

| 命令 | 作用 |
|---|---|
| `omp setup` | 运行入门向导。 |
| `omp setup python`, `omp setup speech` | 安装可选功能所需的组件。`--check` 仅报告。 |
| `omp update` | 安装最新版本。`-c` 仅检查，`-f` 强制执行，`-l` 更新插件，`--canary` 和 `--stable` 切换渠道。 |
| `omp completions <bash\|zsh\|fish>` | 输出 shell 补全脚本。 |
| `omp debug <profile\|report\|memory> <pid>` | 从正在运行的 omp 收集性能剖析数据、报告包或内存统计信息。结果保存在 `~/.omp/reports`。 |
| `omp read <path-or-url>` | 输出 omp 的 `read` 工具针对文件、URL 或归档成员返回的内容。 |
| `omp search <query>` | 使用已配置的搜索提供商执行 Web 搜索。别名：`omp q`、`omp web-search`。 |
| `omp say <text>` | 使用本地语音引擎朗读文本。`--out <file>` 则写入 WAV 文件。 |
| `omp images [status\|doctor\|probe\|purge]` | 检查将图片发布为 URL 的后端。别名：`omp img`。 |
| `omp compress <file>...` | 将文本文件改写为适合提示词的更紧凑形式，并报告删去了哪些内容。 |

请参阅[安装与更新](./install.md)和[故障排查](./troubleshooting.md)。

<a id="turn-on-shell-completions"></a>

## 启用 shell 补全

补全脚本涵盖所有命令、操作和标志。

```sh
# zsh: add to ~/.zshrc
eval "$(omp completions zsh)"

# bash: add to ~/.bashrc
eval "$(omp completions bash)"

# fish: install once
omp completions fish > ~/.config/fish/completions/omp.fish
```

重启 shell，输入 `omp `，然后按 Tab。

<a id="examples"></a>

## 示例

```sh
# Start in another directory with a second workspace root
omp --cwd apps/web --add-dir packages/ui "Fix the broken component test"

# Start on a saved model preset
omp --preset deep "Refactor the importer"

# Work toward a goal from the first second
omp --goal "Get the test suite green"

# Pick a crashed session back up, subagents included
omp --restore <session-id>

# One bounded run for CI, with machine-readable output
omp -p --mode json --no-session --max-time 10m --max-cost 2 \
  "Check whether generated files are current" > events.jsonl

# Read-only audit with approval prompts for anything that writes
omp --tools read,grep,glob --approval-mode write "Audit the migration"
```

<a id="related"></a>

## 相关内容

- [斜杠命令](./slash.md)：在会话内运行的命令
- [环境变量](./env.md)：与某些标志设置相同内容的变量
- [无界面与 CI](./headless.md)：深入介绍打印模式、JSON 输出和退出码
- [设置](./settings.md)：使标志的行为永久生效
