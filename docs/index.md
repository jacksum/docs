---
description: "将真实的编码任务带到终端，让智能体与你的编辑器工具、Shell 和模型协同工作。omp 是一个直接在你的代码仓库中运行的终端编码智能体。"
---

<a id="overview"></a>

# 概览

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 将真实的编码任务带到终端，让智能体与你的编辑器工具、Shell 和模型协同工作。

omp 是一个直接在你的代码仓库中运行的终端编码智能体。用自然语言描述期望的结果，omp 就会搜索代码库、编辑文件、运行 Shell 命令、查询语言服务器、驱动调试器，并在可恢复的本地会话中验证所做的更改。

<a id="install-in-one-command"></a>

## 一条命令即可安装

在 macOS 或 Linux 上：

```sh
curl -fsSL https://omp.sh/install | sh
```

在 Windows（PowerShell）上：

```powershell
irm https://omp.sh/install.ps1 | iex
```

在项目文件夹内运行 `omp`，即可登录、选择默认模型并开始你的第一个会话。有关 Homebrew、Bun、Nix、mise 和更新的说明，请参阅[安装与更新](./install.md)，或按照[快速入门](./quickstart.md)的指引完成第一个任务。

<a id="find-what-you-need"></a>

## 查找所需内容

| 你想要 | 从这里开始 |
|---|---|
| 安装、更新，或了解 omp 各部分如何协同工作 | [安装与更新](./install.md)、[快速入门](./quickstart.md)、[omp 的工作原理](./how-it-works.md)、[从其他智能体迁移](./coming-from.md)、[最佳实践](./best-practices.md) |
| 引导轮次、规划更改、运行自主循环、使用 Tern 或通过语音交互 | [使用 omp](./using.md)、[规划模式](./plan.md)、[目标与循环](./goal.md)、[Tern](./tern.md)、[语音](./voice.md) |
| 恢复会话、创建分支、创建分叉、压缩上下文，或跨会话保留记忆 | [会话](./sessions.md)、[会话树](./session-tree.md)、[上下文与上下文压缩](./context.md)、[记忆](./memory.md) |
| 连接账户、分配模型角色、调整速度或运行本地模型 | [提供商](./providers.md)、[模型与角色](./roles.md)、[速度、用量与费用](./usage.md)、[自定义模型与本地模型](./custom-models.md)、[Prewalk](./prewalk.md) |
| 读取、编辑、调试、浏览、审查代码、提交更改，或使用 GitHub 和 GitLab | [文件与 Shell](./files.md)、[编辑代码](./editing.md)、[代码智能与调试](./code-intelligence.md)、[网页与浏览器](./web.md)、[桌面控制](./computer.md)、[代码审查](./review.md)、[提交与 git](./commit.md)、[GitHub 与 GitLab](./github.md) |
| 将任务委派给并行子智能体、添加审查模型或共享实时会话 | [子智能体](./subagents.md)、[Advisor](./advisor.md)、[Vibe 模式](./vibe.md)、[协作与流式传输](./collab.md) |
| 控制审批、机密信息脱敏、数据流和安全扫描 | [工具审批](./approvals.md)、[哪些数据会离开你的机器](./privacy.md)、[凭据与机密信息](./secrets.md)、[安全扫描](./security.md) |
| 配置设置、项目指令、技能、模板、流式规则、MCP、插件或主题 | [设置](./settings.md)、[扩展 omp 的方式](./extend.md)、[上下文文件](./context-files.md)、[技能](./skills.md)、[提示词模板与关键词](./prompt-templates.md)、[流式规则](./ttsr.md)、[MCP 服务器](./mcp.md)、[插件与市场](./plugins.md)、[主题与状态栏](./themes.md) |
| 编写扩展、自定义子智能体、MCP 服务器、CI 脚本、SDK 应用或编辑器集成 | [编写扩展](./extension-authoring.md)、[编写子智能体](./subagent-authoring.md)、[编写 MCP 服务器](./mcp-authoring.md)、[无界面与 CI](./headless.md)、[SDK](./sdk.md)、[RPC](./rpc.md)、[编辑器（ACP）](./acp.md) |
| 查阅标志、斜杠命令、快捷键、环境变量、工具、会话文件或故障解决方法 | [CLI 参考](./cli.md)、[斜杠命令](./slash.md)、[键位绑定](./keybindings.md)、[环境变量](./env.md)、[内置工具](./tools.md)、[会话格式](./session-format.md)、[故障排查](./troubleshooting.md) |

<a id="what-sets-omp-apart"></a>

## omp 的独特之处

- **内置 IDE 功能：**除了文件读取、搜索、编辑和 Shell 执行，omp 还通过 LSP 查询语言服务器，通过 DAP 附加调试器（`lldb-dap`、`dlv`、`debugpy` 等），运行可直接调用智能体工具的持久化 Python 和 JavaScript `eval` 单元，并控制浏览器或桌面应用。
- **自由选择提供商并分配模型角色：**连接订阅账户登录、API 密钥、网关或本地模型，然后为默认、快速（`smol`）、深度推理（`slow`）、规划（`plan`）、子智能体（`task`）、提交（`commit`）和实时审查（`advisor`）等角色分别分配模型。
- **树状结构、可恢复的会话：**每个轮次都会保存在本地。可跨项目恢复会话，使用 `/tree` 回退或创建分支，分叉到新的终端窗格或隔离的工作树（`/wt`），压缩较长的历史记录，或清晰地交接到新会话。
- **并行子智能体与实时监督：**将独立工作分配给进程内的子智能体，在 Agent Hub（`Alt+A`）中监控和引导它们，通过 [Advisor](./advisor.md) 接入第二个模型进行审查，或使用 `/collab` 与团队成员共享实时会话。
- **感知 Git 的审查与选择性提交：**在 `/git` 中检查差异并暂存更改块，使用 `/review` 审查本地更改、GitHub PR 和 GitLab MR，并使用 `/commit` 仅提交 omp 及其子智能体所做的编辑。
- **按需规则与深度扩展能力：**处于休眠状态的[流式规则](./ttsr.md)仅在模型偏离时，才会在流式输出过程中中断并纠正模型。可通过项目上下文文件、技能、Jinja 提示词模板、MCP 服务器、插件、TypeScript 扩展，以及 [Tern](./tern.md) 中的原生界面集成来扩展 omp。

<a id="related"></a>

## 相关内容

- [安装与更新](./install.md)：所有安装方式、自动更新设置和终端要求。
- [快速入门](./quickstart.md)：安装 omp、登录并完成第一个编码任务。
- [omp 的工作原理](./how-it-works.md)：一页了解完整的心智模型。
- [从其他智能体迁移](./coming-from.md)：omp 会从 Claude Code、Codex、OpenCode 和 pi 中读取哪些内容。
