---
description: "根据症状找到解决方法，并在需要报告 bug 时收集正确的信息。在下方表格中查找你的症状。每一行都提供了有效的最简解决方法。"
---

<a id="troubleshooting"></a>

# 故障排除

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/troubleshooting) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 根据症状找到解决方法，并在需要报告 bug 时收集正确的信息。

在下方表格中查找你的症状。每一行都提供了有效的最简解决方法。如果没有匹配的症状，请[收集诊断信息](#collect-diagnostics)并[报告 bug](#report-a-bug)。

三个命令可以解答大多数问题：

```sh
omp --version     # which omp is running
omp models        # which models omp can use
omp usage         # which accounts are signed in, and their limits
```

<a id="install-and-path"></a>

## 安装与 PATH

| 症状 | 解决方法 |
|---|---|
| 安装后出现 `omp: command not found` | 安装程序会将 `omp` 放在 `~/.local/bin` 中。将该文件夹添加到 `PATH`，然后打开一个新终端。安装程序会在 **is not in your PATH. To add it, run:** 下方打印出要运行的完整命令行。 |
| 安装程序提示 **'omp' still resolves to** 另一个路径 | 旧安装在 `PATH` 中的顺序更靠前。将其移除，或将 `~/.local/bin` 移到它前面。 |
| 安装程序提示 **omp was downloaded to ... but cannot start** | 该二进制文件无法在此系统上运行。后续几行会显示错误；报告 bug 时请包含这些内容。 |
| 更新后 `omp --version` 显示旧版本 | 运行 `omp update --check` 查看可用版本，然后运行 `omp update`。添加 `--force` 可重新安装。检查 `which omp` 是否指向你更新的安装。 |
| 你希望将 omp 放在其他文件夹中 | 运行安装程序之前设置 `PI_INSTALL_DIR`。 |
| omp 启动时切换到临时目录 | 你是在主文件夹中启动的。请在项目文件夹中启动，或传入 `--allow-home`。 |

参见[安装与更新](./install.md)。

<a id="sign-in"></a>

## 登录

| 症状 | 解决方法 |
|---|---|
| **No model selected.** | 尚未连接任何提供商。运行 `/login`，或设置 API 密钥变量，例如 `ANTHROPIC_API_KEY`，然后使用 `/model` 选择模型。 |
| 浏览器登录无法连接到 omp（远程机器、SSH、容器） | 在你自己机器的浏览器中完成登录，复制最终停留的地址，并将其粘贴到 omp 中：`/login <redirect URL>`。 |
| 你希望在不启动会话的情况下登录 | 运行 `omp login` 或 `omp login <provider>`。 |
| `omp usage` 提示 **No credentials found.** | 尚未存储任何凭据。使用 `/login` 或 `omp login` 登录。 |
| 登录失效 | 使用 `/login <provider>` 重新登录。如果仍然失败，请先运行 `/logout <provider>`。 |
| 环境中的 API 密钥被忽略 | 检查该变量是否在启动 omp 的 shell 中设置，以及其名称是否与[环境变量](./env.md)中的名称一致。对于 Anthropic，`ANTHROPIC_OAUTH_TOKEN` 优先于 `ANTHROPIC_API_KEY`。 |
| 你需要在另一台机器上使用相同的登录凭据 | 在第一台机器上运行 `omp auth export`，在第二台机器上运行 `omp auth import <file>`。请将该文件视为机密。 |

参见[提供商](./providers.md)和[凭据与机密](./secrets.md)。

<a id="missing-models"></a>

## 缺少模型

| 症状 | 解决方法 |
|---|---|
| 你预期的模型不在 `/model` 中 | 运行 `omp models <provider>`，查看该提供商向你的账户提供了哪些模型。如果缺少该提供商，请先登录。 |
| 新模型尚未出现 | 运行 `omp models refresh` 获取最新的模型列表。 |
| **Unknown model:** 后面跟着你输入的文本 | 该名称未匹配到任何模型。运行 `omp models find <text>` 获取准确的 ID。使用提供商前缀时，ID 必须完全准确：`openai/gpt-5.2`。 |
| `omp models` 打印 **No models available. Set API keys in environment variables.** | 尚未连接任何提供商。使用 `omp login` 登录或设置密钥。 |
| 未检测到本地模型服务器 | 检查服务器是否正在运行，以及 omp 是否使用了正确的地址。参见[环境变量](./env.md)中的 `OLLAMA_BASE_URL`、`LM_STUDIO_BASE_URL` 和 `LLAMA_CPP_BASE_URL`。 |

参见[模型与角色](./roles.md)和[自定义与本地模型](./custom-models.md)。

<a id="rate-limits-and-usage-limits"></a>

## 速率限制与用量限制

| 症状 | 解决方法 |
|---|---|
| 某一轮次因速率限制或用量限制错误而失败 | 运行 `/usage` 查看各账户的用量和限制。 |
| 你希望立即继续工作 | 使用 `/switch <model>` 为当前会话切换到另一个模型。 |
| 你希望在限额重置后继续工作 | 运行 `/schedule reset <prompt>`。omp 会在限额重置时发送提示词。 |
| 你有一次已保存的重置机会 | 使用 `/usage reset` 消耗这次机会。 |
| 你经常达到限额 | 在 `retry.fallbackChains` 中设置回退模型，让 omp 自动切换到下一个模型。参见[模型与角色](./roles.md)。 |
| 用量数据看起来没有更新 | 运行 `omp usage invalidate`，然后运行 `omp usage`。 |

omp 会自动重试失败的请求（`retry.enabled`，默认开启，最多尝试 `retry.maxRetries` 次，默认值为 `10`）。参见[速度、用量与费用](./usage.md)。

<a id="slow-or-stuck-turns"></a>

## 轮次缓慢或卡住

| 症状 | 解决方法 |
|---|---|
| omp 仍在工作，而你希望它停止 | 按 `Esc`。你的会话及其历史记录会保持完整。 |
| 某一轮次中途失败 | 按 `F5` 或运行 `/retry`。 |
| 发往提供商的请求一直以相同方式失败 | 运行 `/fresh` 重置与提供商的连接状态，然后重试。对话记录不会改变。 |
| 长会话进行到后期时，一切都变慢了 | 上下文已满。运行 `/context` 查看哪些内容占用了上下文，然后运行 `/compact`。参见[上下文与上下文压缩](./context.md)。 |
| omp 正在等待，但你不知道它在等什么 | 运行 `/jobs` 查看后台作业，运行 `/hub` 查看子智能体。待处理的审批或问题也会阻塞轮次。 |
| shell 命令一直不返回 | 它可能在等待输入。按 `Esc`，然后要求 omp 以无需交互提示的方式运行，或在后台运行。 |
| 慢的是模型，而不是 omp | 在支持的模型上尝试 `/fast`，或使用 `/switch` 切换模型。 |
| 界面本身响应迟缓或冻结 | 运行 `/debug` 并选择 **Report: performance issue**。如果无法输入，请从另一个终端运行 `omp debug profile <pid>`。 |
| omp 在提示符出现之前挂起 | 使用 `PI_DEBUG_STARTUP=1 omp` 启动，以打印每个启动阶段，并记下最后显示的阶段。 |

<a id="terminal-display"></a>

## 终端显示

| 症状 | 解决方法 |
|---|---|
| 屏幕显示乱码或错位 | 按 `Alt+L` 重绘。 |
| `Shift+Enter` 会发送消息 | 你的终端不会报告该按键。使用 `Ctrl+J` 或 `Alt+Enter` 换行。 |
| `Ctrl+Enter` 没有反应 | Windows Terminal 不会发送该按键。请使用 `Ctrl+Q`。 |
| 图像显示为乱码字符，或完全不显示 | 将 `PI_FORCE_IMAGE_PROTOCOL` 设置为 `kitty`、`iterm2`、`sixel` 或 `none`，以匹配你的终端。 |
| 动画闪烁或令人分心 | 使用 `--motion reduced` 或 `--motion none` 启动，或设置 `tui.motion`。 |
| 在 Windows 上粘贴图像没有反应 | 使用 `Alt+V`。 |
| 颜色、链接或通知不起作用 | 运行 `/debug` 并选择 **Test: terminal protocols**，查看你的终端支持哪些功能。 |
| 你需要在 bug 报告中描述终端情况 | 运行 `/debug` 并选择 **View: terminal state**。 |

按键问题参见[快捷键](./keybindings.md)，颜色和符号问题参见[主题与状态栏](./themes.md)。

<a id="mcp-servers"></a>

## MCP 服务器

| 症状 | 解决方法 |
|---|---|
| 缺少某个服务器的工具 | 运行 `/mcp list` 查看各服务器的状态，然后运行 `/mcp test <name>` 尝试连接并查看错误。 |
| 某个服务器连接较晚或断开了连接 | 运行 `/mcp reconnect <name>`。要重新加载所有服务器及其工具，请运行 `/mcp reload`。 |
| 某个服务器要求你重新登录 | 运行 `/mcp reauth <name>`。 |
| 某个服务器已列出，但处于关闭状态 | 运行 `/mcp enable <name>`。 |
| 响应缓慢的服务器超时 | 使用 `OMP_MCP_TIMEOUT_MS` 提高请求时限，单位为毫秒。默认值为 `30000`。 |
| 会话启动时，响应缓慢的服务器尚未就绪 | 交互式启动默认等待 `250` 毫秒，之后服务器会在你工作时继续完成连接。提高 `mcp.startupTimeoutMs` 可延长等待时间。 |
| 所有 MCP 服务器都未加载 | 检查启动时是否使用了 `--no-tools`。 |
| 你希望 CI 运行在服务器不可用时失败 | 设置 `OMP_MCP_REQUIRE_READY=1`。 |

参见 [MCP 服务器](./mcp.md)。

<a id="plugins-extensions-and-skills"></a>

## 插件、扩展与技能

| 症状 | 解决方法 |
|---|---|
| 某个插件未加载 | 运行 `omp plugin doctor`。添加 `--fix`，让它修复能够修复的问题。 |
| 你不知道加载了哪些内容 | 在会话中运行 `/extensions`，或从 shell 运行 `omp plugin list`。 |
| 某个插件的新技能或命令未出现 | 运行 `/reload-plugins`。扩展钩子和工具需要重启才能生效。 |
| 某个插件已安装，但未激活 | 运行 `omp plugin enable <name>`。 |
| 你怀疑某个扩展导致了问题 | 使用 `omp --no-extensions` 启动。如果问题消失，请在 `/extensions` 中逐个重新启用扩展。 |
| 某个技能未显示 | 运行 `omp skill list`，查看此文件夹中的会话会加载哪些技能，以及相关警告。 |
| 某项设置没有生效 | 运行 `omp config get <key>` 查看 omp 实际使用的值。项目设置文件、环境变量或启动标志可能覆盖了你的设置。 |

参见[插件与市场](./plugins.md)、[技能](./skills.md)和[设置](./settings.md)。

<a id="collect-diagnostics"></a>

## 收集诊断信息

<a id="from-inside-a-session"></a>

### 从会话内部

运行 `/debug` 打开调试菜单。

| 菜单项 | 获得的内容 |
|---|---|
| **Report: dump session** | 立即写入的报告包。 |
| **Report: performance issue** | 在你复现问题期间采集的 CPU 性能剖析数据，随后生成报告包。 |
| **Report: memory issue** | 内存统计信息和报告包。 |
| **View: recent logs** | 最近 50 条日志。 |
| **View: system info** | 有关环境的详细信息。 |
| **View: terminal state** | omp 检测到的终端信息。 |
| **Test: terminal protocols** | 对样式、链接、图形和通知进行可视化测试。 |
| **Export: TUI transcript** | 将可见对话保存为文本文件。 |

<a id="from-another-terminal"></a>

### 从另一个终端

当会话不响应键盘输入时，使用 `omp debug`。它需要正在运行的 omp 的进程 ID，你可以使用 `ps` 查找。

```sh
omp debug profile 12345              # 10-second CPU profile
omp debug profile 12345 --seconds 30
omp debug report 12345               # the same bundle as "Report: dump session"
omp debug memory 12345               # memory statistics and a bundle
```

结果保存在 `~/.omp/reports` 中，命令会打印路径。`omp debug` 仅适用于正在运行的 omp 会话。完全冻结的会话无法响应；在这种情况下，请改为发送日志文件。

<a id="logs-and-session-copies"></a>

### 日志与会话副本

| 你需要的内容 | 获取位置或方法 |
|---|---|
| 日志文件 | `~/.omp/logs`，每天、每个进程各一个文件。 |
| 更少或更多的日志详情 | 将 `OMP_LOG_LEVEL` 设置为 `error`、`warn`、`info` 或 `debug`。 |
| 可以安全分享的会话 | 在会话中运行 `/dump anon`，或从 shell 运行 `omp anonymize`。两者都会写入一个内容已脱敏、结构保持不变的副本。 |
| 完整的对话记录 | 运行 `/dump`，或运行 `/dump all` 获取包含子智能体的 zip 文件。其中可能包含代码和机密。 |

> **警告：** 报告包、日志和普通对话记录可能包含你的代码、提示词和文件路径。在将它们附加到公开 issue 之前，请先检查内容，或发送匿名化副本。

<a id="report-a-bug"></a>

## 报告 bug

在 [omp 仓库](https://github.com/can1357/oh-my-pi/issues)中创建 issue。请包含：

1. `omp --version` 的输出。
2. 你的操作系统和终端。
3. 你做了什么、预期会发生什么，以及实际发生了什么，并附上准确的错误文本。
4. 来自 `/debug` 或 `omp debug report` 的报告包，或来自 `omp anonymize` 的匿名化会话。

<a id="related"></a>

## 相关内容

- [CLI 参考](./cli.md)：本页使用的所有命令
- [环境变量](./env.md)：本页使用的变量
- [快捷键](./keybindings.md)：修复不起作用的快捷键
- [安装与更新](./install.md)：重新安装、更新或移除 omp
