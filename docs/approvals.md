---
description: "选择哪些工具调用自动运行，哪些需要请求确认，哪些会被阻止。工具审批位于模型提出工具调用与 omp 使用你的用户账户权限运行该调用之间。"
---

<a id="tool-approvals"></a>

# 工具审批

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/approvals) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 选择哪些工具调用自动运行，哪些需要请求确认，哪些会被阻止。

工具审批位于模型提出工具调用与 omp 使用你的用户账户权限运行该调用之间。它们控制文件读写、shell 命令、代码求值、浏览器和桌面控制、MCP 工具以及子智能体。

审批是一道确认边界，**不是**操作系统沙箱。一旦你批准了 shell 命令或脚本，它就会使用你账户的常规文件系统和网络访问权限运行。

内置默认模式为 **`yolo`**（所有能力层级均自动批准）。若要在执行 shell 命令和广泛执行操作前要求确认，请切换到 **`write`**（或切换到 **`always-ask-cached`**，同时对文件读写进行审批）：

```yaml
# ~/.omp/agent/config.yml
tools:
  approvalMode: write
```

你也可以在 `/settings` 中更改 **Tool Approval**，或在不编辑配置的情况下为单次启动覆盖此设置：

```sh
omp --approval-mode write
omp --approval-mode always-ask-cached
omp --approval-mode always-ask
omp --yolo "apply the reviewed migration"   # alias for --auto-approve
```

<a id="choose-an-approval-mode"></a>

## 选择审批模式

每个工具调用都属于一个能力层级：`read`（检查文件或元数据）、`write`（编辑工作区或会话状态），或 `exec`（运行 shell 命令、代码、浏览器/桌面操作或子智能体）。未声明层级的自定义工具默认为 `exec`，MCP 服务器工具默认为 `write`。

| 模式 | 设置标签 | 自动运行 | 提示确认 |
|---|---|---|---|
| `always-ask` | **Always ask（始终询问）** | `read` 调用 | `write` 和 `exec` 调用 |
| `always-ask-cached` | **Ask and remember（询问并记住）** | 无文件目标的 `read` 调用，以及已记住的文件和文件夹 | 未记住的文件读取、`write` 和 `exec` 调用 |
| `write` | **Write（写入）** | `read` 和 `write` 调用 | `exec` 调用（`bash`、`eval`、`browser`、`task` 等） |
| `yolo`（默认） | **Yolo** | `read`、`write` 和 `exec` 调用 | 不会仅因层级而提示（显式 `prompt` 规则、受限文件夹和安全检查仍会询问） |

<a id="ask-and-remember-always-ask-cached"></a>

## 询问并记住（`always-ask-cached`）

`always-ask-cached` 会在读取或写入你尚未授权的文件前提示确认，并允许你记住授权，避免在每个轮次都被询问。

每个针对文件目标的提示都会在三个选项上方显示 **Remember across sessions（跨会话记住）** 开关：

- **Approve Directory（批准目录）：`<folder>`**：授权该文件夹中的直接子文件（绝不包括子文件夹）。
- **Approve File（批准文件）**（对于目录或 URL 目标则为 **Approve（批准）**）：授权该确切目标。
- **Approve Once（仅批准一次）**：仅批准这一次调用。

关闭 **Remember across sessions（跨会话记住）** 时，授权仅保留在内存中，且仅适用于当前对话。开启时，授权会保存到 `~/.omp/agent/approval-cache.db`，并适用于未来的会话。

需要了解的关键行为：

- `write` 授权也涵盖对同一目标的 `read` 调用；`read` 授权绝不涵盖写入或执行。
- 公共 Web URL 不受审批限制；`localhost`、私有/环回/链路本地 IP、`.local`/`.internal` 名称以及内部 URL（例如 `local://…`）会像文件一样受到审批限制。
- 递归搜索（`grep`、`glob`、`ast_grep`、`find`）会深入子文件夹，因此会请求单独的目录树授权。
- 由 `tools.approval.<tool>: prompt` 规则、受限文件夹、关键 bash 检查或提供商安全检查强制触发的提示，绝不会提供授权选项。

你可以随时使用以下命令清除所有已记住的文件和文件夹授权（包括内存中和 `approval-cache.db` 中的授权）：

```text
/forget-approvals
```

<a id="set-per-tool-and-bash-rules"></a>

## 设置各工具和 bash 规则

`tools.approval` 可针对单个工具覆盖当前模式。每个条目均为 `allow`、`prompt` 或 `deny`，并在**所有**模式下生效，因此你可以在 `yolo` 中阻止危险工具，或在 `write` 中自动允许受信任的工具：

```yaml
tools:
  approvalMode: write
  approval:
    bash: prompt
    read: allow
    eval: deny
    computer: deny
    mcp__filesystem_delete: deny
```

使用审批提示或[内置工具](./tools.md)中显示的确切工具名称。对于 MCP 工具，请使用注册名称（`mcp__<server>_<tool>`；如果工具名称已经以 `<server>_` 前缀开头，则省略重复的前缀）。

作为 bash 命令运行的工具（`tools.commands`）在分派时仍会根据其自身的工具层级和 `tools.approval.<tool>` 策略接受检查，不会因 `bash` 规则而绕过检查。

<a id="bash-command-patterns"></a>

### Bash 命令模式

使用有序的 `bash.patterns` 规则（首个匹配的规则生效；仅支持 `*` 通配符）进行细粒度 shell 控制：

```yaml
tools:
  approvalMode: yolo
  approval:
    eval: deny          # bash.patterns does not govern shells spawned from eval

bash:
  patterns:
    - match: "git status*"
      approval: allow
    - match: "rm -rf *"
      approval: deny
    - match: "*deploy*"
      approval: prompt
```

- 默认情况下（`bash.allowCompoundCommands: false`），`allow` 规则仅匹配独立的非复合命令，而 `deny` 和 `prompt` 规则会捕获复合命令行中的匹配片段。
- 设置 `bash.allowCompoundCommands: true` 可逐段评估扁平的 POSIX `&&` 命令链（如果任一片段匹配 `deny`，则拒绝该命令链；如果所有片段都匹配 `allow`，则允许该命令链）。
- `bash.allowedEnvVars` 列出允许作为 `bash.patterns` `allow` 规则中的前置 `KEY=VALUE` 前缀的确切 `KEY` 名称（不支持通配符）。切勿列入会改变执行行为的变量，例如 `PATH`、`LD_PRELOAD` 或 `BASH_ENV`。
- 设置 `bash.gitGuard: true`，可在仓库的主检出目录中拒绝破坏性 git 命令（例如 `reset --hard`、`stash`、`rebase` 或 `clean`），同时在关联工作树中允许这些命令。

> **警告：** `bash.patterns` 仅控制 `bash` 工具。由于 `eval` 可以启动子进程 shell，因此在限制命令时，请在 `tools.approval` 中单独对 `eval` 进行审批限制。

<a id="protect-sensitive-directories-with-restricted-folders"></a>

## 使用受限文件夹保护敏感目录

`tools.restrictedFolders` 指定一些文件夹，在这些目录中进行的**每一次**读取、写入、编辑、搜索或命令运行，都需要显式的交互式批准，不受审批模式（包括 `yolo` 和 `--auto-approve`）或已记住的授权影响：

```yaml
tools:
  restrictedFolders:
    - ~/secrets
    - ~/work/production-keys
```

- 受限文件夹会保护其自身以及其下的所有文件和子文件夹。
- 以受限文件夹的上级目录为根的递归搜索也会提示确认，因为搜索会遍历到该文件夹。
- 不指定文件路径的工具（`bash`、`eval`、`browser`、MCP 工具）会根据其工作目录进行匹配。
- 受限文件夹提示会显示 `Reason: Restricted folder: <folder>`，并且仅提供 **Approve（批准）** 或 **Deny（拒绝）**，绝不提供会话授权或“Always allow（始终允许）”。在无界面运行中，访问受限文件夹的调用会被拒绝。

<a id="block-calls-automatically-with-the-tool-interceptor"></a>

## 使用工具拦截器自动阻止调用

**工具拦截器**（`toolInterceptor.enabled: true`，默认关闭）会在审批提示出现*之前*检查工具调用。当某条规则匹配时，omp 会自动阻止调用，并将你的 `message` 返回给模型作为引导，使模型在不打断你的情况下自行纠正。

`toolInterceptor.rules` 中的每条规则都可以通过正则表达式 `pattern`、由你的 `judge` 模型角色评估的自然语言是/否 `question`（默认概率为 `threshold: 0.7`），或同时通过两者进行匹配（`pattern` 会在调用评判模型前充当快速预过滤器）：

```yaml
toolInterceptor:
  enabled: true
  rules:
    - tools: bash
      pattern: "\\bcurl\\b.*\\|\\s*(sh|bash)\\b"
      message: "Do not pipe remote scripts directly into a shell. Download and inspect the file first."
    - tools: ["bash", "eval"]
      pattern: "prod|production"
      question: "Does this command mutate production data or infrastructure?"
      threshold: 0.7
      message: "Refusing production mutation; prepare a dry-run or migration file instead."
```

规则还接受以下参数：`tools`，可以是单个名称、数组或 `*` 通配符（省略则匹配所有工具）；`flags`，用于正则表达式标志；`suggestedTool`（仅当该替代工具处于活动状态时触发）；以及 `whenPolicy`（`allow` 或 `prompt`）。

<a id="answer-or-steer-from-an-approval-prompt"></a>

## 在审批提示中回应或引导

在交互式会话中，待处理的审批提示会停靠在输入框上方，并显示将要执行的确切参数（在所有扩展钩子运行之后）：

| 控件 | 操作 |
|---|---|
| `Up` / `Down`、`Enter` | 选择 **Approve（批准）**、**Approve `<tool>` for this session（在本会话中批准）** 或 **Deny（拒绝）** |
| `Ctrl+Enter` 或 `Ctrl+Q` | 立即批准此调用 |
| `Esc` | 拒绝此调用 |
| `Ctrl+O` | 展开完整工具调用详情（使用 `PgUp` / `PgDn` 滚动） |
| 输入消息并按 `Enter` | 将 **Deny（拒绝）** 改为 **Deny and send message（拒绝并发送消息）**，拒绝待处理的审批，并使用你的指令引导智能体 |

**Approve `<tool>` for this session（在本会话中批准）** 仅会出现在由审批模式触发的提示中，绝不会出现在由显式 `prompt` 策略、关键 bash 覆盖规则、受限文件夹或提供商安全检查触发的提示中。

<a id="how-omp-resolves-a-decision"></a>

## omp 如何得出决策

对于每个工具调用，omp 都会按以下顺序针对最终参数评估策略：

1. 工具声明的 `deny` 始终会阻止调用。
2. 接下来，你的 `tools.approval.<tool>: deny` 会阻止调用。
3. 匹配 `tools.restrictedFolders` 会强制显示普通交互式提示（无法通过 `yolo` 或授权绕过）。
4. 在非 `yolo` 模式下，工具安全覆盖规则（例如 `rm -rf /` 或先远程获取再执行等具有严重破坏性的 `bash` 形式）会强制提示确认，除非工具明确允许。在 `yolo` 中，会跳过单独的安全覆盖规则，但显式的工具/用户 `prompt` 和 `deny` 策略仍然生效。
5. 先应用工具的显式 `allow`/`prompt`，再应用你的 `tools.approval.<tool>` `allow`/`prompt`。
6. 否则，当前审批模式会对照工具层级进行判断（在 `always-ask-cached` 中还会考虑已记住的授权）。
7. 如果 `toolInterceptor.enabled` 为 `true`，则会在显示任何交互式提示之前运行拦截器规则。

此外，桌面控制（`computer`）有两道严格关卡：`computer.control.acquire` 在每种模式下都会请求确认，除非将 `tools.approval["computer.control"]` 显式设置为 `allow` 或 `deny`；来自提供商的计算机安全检查则**始终**要求交互式确认（即使在 `yolo` 中或使用 `computer: allow` 时也是如此），在无界面运行中会按默认拒绝原则处理。

<a id="headless-runs-subagents-and-acp"></a>

## 无界面运行、子智能体和 ACP

- **无界面 / CI（`--print`）：** 没有用户能够回应提示，因此任何最终判定为 `prompt` 的调用都会按默认拒绝原则失败，并返回 `requires approval but no interactive UI available`。将 `tools.approvalMode: yolo` 与显式 `deny` 条目搭配使用，以限制任务不应触及的工具，并在隔离账户或容器中运行。
- **子智能体：** 以无界面方式运行，常规层级决策采用 `yolo`，因为批准父级 `task` 调用就是其授权边界。子智能体仍会继承 `tools.approval`（`deny` 会阻止调用；`prompt` 会按默认拒绝原则失败）和 `tools.restrictedFolders`。
- **ACP 编辑器（`omp acp`）：** 共享相同的全局、项目和 `--config` 设置。不过，即使模式定义中的默认值为 `yolo`，未*显式*选择启用 `yolo` 的 ACP 会话仍会将未匹配的 `bash` 调用和破坏性文件操作（`delete`、`move`、`edit` 中的文件删除/重命名）交由编辑器的权限提示处理。对于无人值守的 ACP 会话，请传入 `omp acp --yolo`（或在配置中显式设置 `tools.approvalMode: yolo`）。参见[编辑器（ACP）](./acp.md)。

<a id="settings"></a>

## 设置

配置层级按从高到低的顺序解析：运行时标志（`--approval-mode`、`--auto-approve`、`--yolo`）→ `--config` 覆盖层 → 项目 `.omp/config.yml` → 全局 `~/.omp/agent/config.yml` → 默认值。`tools.approval` 映射进行深度合并；`bash.patterns` 和 `toolInterceptor.rules` 将较高层级的条目前置于较低层级的条目；`tools.restrictedFolders` 则由较高层级整体替换。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `tools.approvalMode` | `yolo` | 默认模式：`always-ask`、`always-ask-cached`、`write` 或 `yolo`。 |
| `tools.approval` | `{}` | 各工具的策略映射（`allow`、`prompt` 或 `deny`），在每种模式下均生效。 |
| `tools.restrictedFolders` | `[]` | 每次操作都始终需要显式批准的文件夹（及其子树）。 |
| `toolInterceptor.enabled` | `false` | 在提示审批前评估 `toolInterceptor.rules`。 |
| `toolInterceptor.rules` | 内置默认值 | 有序的正则表达式和/或评判模型拦截规则（支持限定路径范围的条目）。 |
| `bash.patterns` | `[]` | 用于 `bash` 的有序 `match` / `approval` 通配符规则。 |
| `bash.allowCompoundCommands` | `false` | 根据 `bash.patterns` 逐段评估扁平的 POSIX `&&` 命令链。 |
| `bash.allowedEnvVars` | `[]` | 在 `bash.patterns` `allow` 规则中允许的前置 `KEY=VALUE` 环境变量。 |
| `bash.gitGuard` | `false` | 在仓库的主检出目录中拒绝破坏性 git 命令。 |

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| 调用失败并返回 `requires approval but no interactive UI available` | 你正在无界面模式下运行（`--print` 或子智能体），且某个调用被判定为 `prompt`。使用 `omp config get tools.approvalMode` 和 `omp config get tools.approval` 进行审查，然后设置 `yolo` 并搭配范围严格的 `allow`/`deny` 规则，或改为交互式运行。 |
| 即使在 `yolo` 中，调用仍会提示确认 | 检查 `tools.restrictedFolders`、显式 `tools.approval.<tool>: prompt`、`bash.patterns` `prompt` 规则、`computer.control`，或 ACP 针对 `bash`/破坏性编辑的默认审批关卡。 |
| `bash.patterns` 未阻止某条命令 | 检查规则顺序（首个匹配生效），并检查模型是否通过 `eval` 而非 `bash` 运行了命令。在 `tools.approval` 中对 `eval` 进行审批限制。 |
| “询问并记住”不断询问你已批准的文件夹 | 文件夹授权仅涵盖直接子项，不涵盖子文件夹；递归搜索需要目录树授权。如果希望清除授权后重新开始，请运行 `/forget-approvals`。 |

<a id="related"></a>

## 相关内容

- [哪些内容会离开你的机器](./privacy.md)：出站网络流量、机密信息脱敏，以及 `--offline` 模式。
- [凭据与机密信息](./secrets.md)：提供商密钥和 OAuth 令牌的存储方式与作用域。
- [内置工具](./tools.md)：用于 `tools.approval` 策略的确切工具名称。
- [编辑器（ACP）](./acp.md)：编辑器权限提示如何与审批模式交互。
