---
description: "复用 Claude Code、Codex、OpenCode 或 pi 的项目文件，导入以往的会话，并了解日常命令在 omp 中的对应方式。"
---

<a id="coming-from-other-agents"></a>

# 从其他智能体迁移

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/coming-from) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 复用 Claude Code、Codex、OpenCode 或 pi 的项目文件，导入以往的会话，并了解日常命令在 omp 中的对应方式。

如果你的仓库中已有为其他编程智能体编写的指令、技能、命令或 MCP 配置，omp 会自动加载项目级文件，因此无需重写这些文件即可试用。

<a id="what-omp-reads-natively"></a>

## omp 原生读取的内容

omp 会读取 Claude Code、Codex 和 OpenCode 的**项目级**配置，以及共享的 `.agent/` 和 `.agents/` 目录。它**不会**读取其他智能体的主目录文件夹（`~/.claude`、`~/.codex`、`~/.config/opencode` 或 `~/.pi`）。omp 的用户级配置位于 `~/.omp/agent`（使用配置档案时为 `~/.omp/profiles/<name>/agent`）以及 `~/.agent` / `~/.agents`。

| 来源 | omp 读取的项目文件 | 作用范围与说明 |
|---|---|---|
| **Claude Code** | `CLAUDE.md`（根目录及其祖先目录，向上直到仓库根目录）、`<cwd>/.claude/CLAUDE.md`、`.claude/skills/*/SKILL.md`（向上遍历直到仓库根目录）、`.claude/commands/*.md`、`.claude/.mcp.json` / `.claude/mcp.json`、根目录下的 `.mcp.json` | `CLAUDE.md` 内的 `@path` 导入会递归展开（最多 5 跳）。`.claude/commands/dir/name.md` 下的嵌套命令也会注册为 `dir:name`。通过 omp 的市场安装或通过 `--plugin-dir` 传入的 Claude 格式 `.claude-plugin/` 包会被加载。 |
| **OpenAI Codex** | `AGENTS.md`（根目录及其祖先目录，向上直到仓库根目录）、`<cwd>/.codex/config.toml`（`[mcp_servers.*]` 部分）、`<cwd>/.codex/skills/` | 仅从 `.codex/config.toml` 中读取 `[mcp_servers.*]`；其他 Codex 设置会被忽略。 |
| **OpenCode** | 项目根目录和 `.opencode/` 中的 `opencode.json` 与 `opencode.jsonc`（`mcp` 服务器）、`.opencode/skills/`、`.opencode/commands/` | 支持 MCP 配置中的 OpenCode `{env:VAR}` 和 `{file:path}` 替换，以及扁平的 `mcp` 和嵌套的 `mcp.servers` 两种布局。 |
| **共享的 `.agent/` 和 `.agents/`** | `AGENTS.md`、`SYSTEM.md`、`skills/`、`rules/`、`prompts/`、`commands/` | 同时在用户级（`~/.agent`、`~/.agents`）和项目级（从 `cwd` 向上遍历到仓库根目录）读取。 |
| **pi (pi-mono)** | omp 的原生路径为 `.omp/` 和 `~/.omp/agent`，而非 `.pi/` 或 `~/.pi` | `package.json` 中包含 `"pi"` 字段的扩展包，放在 `.omp/extensions` 或 `~/.omp/agent/extensions` 中时仍会加载。`PI_CONFIG_DIR` 和 `PI_CODING_AGENT_DIR` 仍可用于重新指定 omp 用户配置根目录的位置。 |

若还要加载 `AGENTS.local.md` 或 `CLAUDE.local.md` 等被 git 忽略的本地文件，请将这些文件名添加到 `~/.omp/agent/config.yml` 中的 `contextFiles.extra`，或通过 `/settings` → **Context（上下文）** → **Extra Context Files（额外上下文文件）** 添加。

<a id="first-launch-migration-offer"></a>

## 首次启动时的迁移提示

如果你之前运行 omp 时曾为其他工具（Claude Code、Codex、OpenCode、Cursor、Windsurf 或 GitHub Copilot）启用主目录发现功能，下次交互式启动时，omp 会检测你此前从各工具主文件夹继承的内容，包括上下文文件、技能、命令、提示词、规则和 MCP 服务器，并逐个工具询问如何处理：

- **Keep, symlinked（保留，使用符号链接）：**将每个文件以符号链接形式放入 `~/.omp/agent`，并将 MCP 服务器条目复制到 `~/.omp/agent/mcp.json`。
- **Keep, copied（保留，复制）：**将每个文件和 MCP 服务器条目复制到 `~/.omp/agent`。
- **Don't keep（不保留）：**保持文件不变，且不再询问。

从未选择启用其他工具主目录提供商的全新 omp 用户不会看到此提示。要手动迁入其他智能体的个人文件：

- 将个人指令复制或以符号链接形式放入 `~/.omp/agent/AGENTS.md`（或放入 `~/.agents/AGENTS.md`，以便在多个智能体之间共享）。
- 将个人技能复制或以符号链接形式放入 `~/.omp/agent/skills/`（或 `~/.agents/skills/`）。
- 将个人 MCP 服务器添加到 `~/.omp/agent/mcp.json`。

<a id="import-past-sessions"></a>

### 导入以往的会话

你可以直接从 Claude Code 或 Codex 导入对话：

```sh
# Open the Claude Code or Codex session picker on launch
omp --from-claude
omp --from-codex
```

也可以在现有 omp 会话中导入：

```text
/resume @claude
/resume @codex
```

<a id="command-and-concept-map"></a>

## 命令与概念对应表

| 任务 | Claude Code | Codex | OpenCode | omp |
|---|---|---|---|---|
| 项目指令 | `CLAUDE.md` | `AGENTS.md` | `AGENTS.md` | `.omp/AGENTS.md`（也读取 `AGENTS.md`、`CLAUDE.md`） |
| 始终强制执行的规则 | `CLAUDE.md` | `AGENTS.md` | `AGENTS.md` | `.omp/RULES.md` 和[流式规则](./ttsr.md) |
| 登录 | `/login` | `codex login` | `/connect` | `/login` 或 `omp login` |
| 切换模型 | `/model` | `/model` | `/models` | `/model`（默认）或 `/switch`（当前会话） |
| 推理强度 | Effort toggle（强度切换） | Reasoning effort（推理强度） | Variants（变体） | `/effort` 或 `Shift+Tab` |
| 编辑前先规划 | Plan mode（规划模式，`Shift+Tab`） | Plan mode（规划模式） | Plan agent（规划智能体，`Tab`） | `/plan` 或 `Alt+Shift+P` |
| 压缩上下文 | `/compact` | `/compact` | `/compact` | `/compact` 或 `/handoff` |
| 重新开始 | `/clear` | `/new` | `/new` | `/new`（新会话）或 `/clear`（在当前会话中重置上下文） |
| 恢复会话 | `claude --resume` / `-c` | `codex resume` | `opencode -c` | `omp --resume`（`-r`）/ `omp --continue`（`-c`）/ `/resume` |
| 回退或创建分支 | `/rewind`（`Esc Esc`） | Fork / undo（创建分支 / 撤销） | `/undo` | `/tree` 和 `/fork` |
| 快速提个题外问题 | 无 | 无 | 无 | `/btw`（或 `?` 前缀）和 `/tan` |
| 无界面 / 脚本调用 | `claude -p` | `codex exec` | `opencode run` | `omp -p` |
| 审批设置 | Permission modes（权限模式） | Approval policy（审批策略） | Permissions（权限） | `tools.approvalMode`（`/settings` → **Approvals（审批）**） |
| MCP 配置 | `.mcp.json` | `.codex/config.toml` | `opencode.json` | `.omp/mcp.json` / `~/.omp/agent/mcp.json`（以及上文所列的项目文件） |

<a id="what-does-not-carry-over"></a>

## 不会迁移的内容

- **其他工具的主目录配置：**不会自动读取 `~/.claude`、`~/.codex`、`~/.config/opencode` 和 `~/.pi`，也不会读取 Cursor、Windsurf、Copilot、Gemini CLI 或 Cline 的目录。
- **工具专用的设置文件：**不会导入 `~/.claude/settings.json`、`.claude/settings.local.json`、`config.toml` 中的 Codex 模型和沙箱配置键，以及 `opencode.json` 中的 OpenCode 主题、按键绑定或智能体定义。请在 `/settings` 或 `~/.omp/agent/config.yml` 中配置对应项。
- **登录令牌和凭据：**提供商登录信息存储在 omp 自己的凭据数据库中。请使用 `/login` 登录，或导出提供商 API 密钥。
- **`settings.json` 中的 Claude Code 权限规则和 shell 钩子：**使用[工具审批](./approvals.md)（包括 `toolInterceptor` 和 `tools.restrictedFolders`）重新创建工具限制，使用[编写扩展](./extension-authoring.md)重新创建生命周期钩子。
- **pi `.pi/` 路径和旧版渲染器扩展：**将 `.pi/extensions` 移至 `.omp/extensions`（或 `~/.omp/agent/extensions`）。直接自定义编辑器或渲染的旧版 pi 扩展需要更新，以适配 omp 当前的[扩展 API](./extension-authoring.md)。

<a id="related"></a>

## 相关内容

- [上下文文件](./context-files.md)：发现顺序、`RULES.md`、`@` 导入和 `contextFiles.extra`。
- [会话](./sessions.md)：跨项目恢复、置顶、重命名、移动和导入会话。
- [工具审批](./approvals.md)：设置审批模式、受限文件夹和拦截器规则。
- [扩展 omp 的方式](./extend.md)：了解钩子、技能、命令和 MCP 服务器在 omp 中的对应方式。
