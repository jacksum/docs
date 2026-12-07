---
description: "跨项目继续工作，为重要对话命名并置顶，移动会话或安排定时提示词，导出或分享副本，以及清理旧历史记录。"
---

<a id="sessions"></a>

# 会话

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/sessions) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 跨项目继续工作，为重要对话命名并置顶，移动会话或安排定时提示词，导出或分享副本，以及清理旧历史记录。

omp 会在消息和工具调用完成时自动保存对话，没有“保存”命令。每个已保存的会话都属于启动它时所在的工作目录。

你可以随时退出，然后在同一文件夹中从上次中断处继续：

```sh
cd ~/work/api
omp -c
```

`-c` 会继续此终端在当前目录中的上一个会话（或该目录中最近修改的会话；如果不存在会话，则启动一个新会话）。如果你不希望某次运行写入磁盘，请使用 `omp --no-session` 启动。

<a id="start-continue-and-resume"></a>

## 启动、继续和恢复

| 你想要…… | 命令 |
| --- | --- |
| 启动一个会保存的新会话 | `omp`，或在 omp 内使用 `/new` |
| 清空模型上下文，同时保留同一会话 | `/clear` |
| 重置提供商的流式状态，而不更改对话记录 | `/fresh` |
| 继续此目录中的最新会话 | `omp -c` |
| 以交互方式选择一个已保存的会话 | `omp -r`，或在 omp 内使用 `/resume` |
| 通过 ID 前缀或文件路径恢复特定会话 | `omp -r <id-or-path>`，或 `/resume <id>` |
| 启动时始终恢复最新会话 | `omp config set autoResume true` |
| 导入本地 Claude Code 或 Codex 会话 | `omp --from-claude`、`omp --from-codex`，或 `/resume @claude`、`/resume @codex` |

使用 `/session info` 显示当前会话的 ID、标题、文件路径、工作目录和启用的模式。简短且唯一的 ID 前缀可用于 `-r`、`/resume`、`/pin`、`/unpin` 和 `--fork`。

<a id="search-and-navigate-the-resume-picker"></a>

## 在恢复选择器中搜索和导航

在 shell 中运行 `omp -r`，或在 omp 内运行 `/resume`。默认情况下，选择器打开时会显示当前仓库的会话（`session.worktreeScope: repo`，其中包括同级工作树；将其设为 `directory` 则仅限于当前文件夹）。

输入内容即可按标题、会话 ID、文件夹路径或匹配的文本片段搜索，包括长会话深处的提示词。置顶会话始终显示在顶部，**已中断**、**已中止**或**错误**等状态徽标会标出未完成的运行。

| 按键 | 作用 |
| --- | --- |
| `Enter` | 恢复高亮选中的会话。 |
| `Tab` | 在**当前文件夹**和**所有项目**之间切换（所有项目视图会在每条结果前加上其文件夹）。 |
| `Up` / `Down`、`PageUp` / `PageDown` | 在结果之间移动。 |
| `Home` / `End` | 跳转到第一条或最后一条结果。 |
| `F2` | 重命名高亮选中的会话。 |
| `Alt+K` / `Alt+Shift+K` | 置顶或取消置顶高亮选中的会话。 |
| `Delete`，或在搜索框为空时按 `Backspace` | 确认后删除高亮选中的会话。 |
| `Escape` | 先清空搜索查询，再关闭选择器。 |

当你恢复另一个现存目录中的会话时，omp 会将工作目录切换为该目录。如果记录的目录已不存在，交互式启动会询问是否将会话的根目录重新设为当前目录。

<a id="name-pin-and-delete"></a>

## 命名、置顶和删除

<a id="name-and-pin"></a>

### 命名和置顶

为重要会话设置清晰的标题，而不是依赖首条消息的预览：

```text
/rename Streaming importer investigation
/pin
```

- `/rename [title]` 用于设置标题；省略 `<title>` 可根据对话生成标题。
- `/pin [session-id]` 用于切换是否将会话置顶到恢复列表顶部。
- `/unpin [session-id]` 用于明确取消会话置顶。

将会话移到其他文件夹时，其置顶状态会随之保留。

> **注意：** `/session pin [account]` 与 `/pin` 不同：它会在此会话中将一个已存储的 OAuth 账户固定到当前提供商，而不是在恢复选择器中置顶会话。

<a id="delete"></a>

### 删除

| 操作 | 结果 |
| --- | --- |
| 在 `/resume` 中使用 `Delete` / `Backspace` | 确认后删除高亮选中的会话及其产物。 |
| `/session delete` | 删除当前会话并返回会话选择器。 |
| `/delete` | 删除当前会话并立即启动一个新会话。 |
| `/new` | 将当前会话保留在磁盘上，并启动一个新会话。 |

删除是永久性的。如果以后可能还需要对话记录，请先运行 `/export`，或复制 `/session info` 所显示的 JSONL 文件。

<a id="move-sessions-folders-and-machines"></a>

## 移动会话、文件夹和机器间迁移

- **将当前会话移到另一个目录**：运行 `/move <path>`。omp 会移动已保存的会话及其产物，更新其工作目录，并将其列在目标文件夹下。
- **将当前会话移入新的工作树**：运行 `/wt [branch]`（别名为 `/worktree`），创建一个包含当前更改的工作树，并将会话迁移到其中。
- **移动磁盘上的项目文件夹**：关闭该文件夹中打开的 omp 会话，然后运行 `omp mv <source> <destination>`。它会在同一文件系统上移动该目录，以及其中保存的 omp 会话、提示词历史记录和回顾摘要。
- **添加额外的工作区目录**：使用 `/add-dir <path>`、`/remove-dir <path>` 和 `/dirs`，在一个会话中跨多个根目录工作。
- **将会话转移到另一台机器**：

```sh
omp session pack <session-id-or-jsonl> /tmp/session.tar
omp session unpack /tmp/session.tar --cwd ~/src/project
omp session moved <session-id-or-jsonl> --to cloud
```

`pack` 会将会话及其产物和图像 blob 打包。`unpack` 会将其安装到 `--cwd` 下（并打印新的会话文件路径）。`moved` 会将留下的副本标记为过时，以便稍后恢复它时干净地创建分叉，而不是悄然产生分歧。使用 `omp session lease [--json] -- <session-id>...` 可检查当前是否有正在运行的 omp 进程持有某个会话。

<a id="schedule-a-prompt-for-later"></a>

## 安排稍后发送提示词

使用 `/schedule`，可在延迟一段时间后、在本地时钟的指定时间，或在提供商的速率限制重置后自动发送提示词：

```text
/schedule 45m Check whether the staging deploy finished and summarize any errors
/schedule 14:05 Run the integration suite and open a PR if green
/schedule reset Continue migrating the remaining callers
```

接受的时间格式：

- **时长**：`d`、`h`、`m`、`s` 的组合（例如 `30m`、`2h30m`、`1d`）。
- **时钟时间**：24 小时制或 12 小时制的本地时间（例如 `14:05`、`9pm`、`7:30am`），以该时间的下一次到来为准。
- **速率限制重置**：`reset` 或 `limit` 会安排在当前提供商的速率限制窗口重置 30 秒后发送提示词。

定时提示词会随会话持久保存，重启和恢复后仍然有效。如果提示词到期时某个轮次正在运行，它会排在该轮次之后；如果到期时 omp 已关闭，它会在你以交互方式恢复会话时触发。使用 `/schedule`（或 `/schedule list`）和 `/schedule cancel <id>|all` 查看或取消待发送的提示词。

<a id="export-share-and-inspect-artifacts"></a>

## 导出、分享和检查产物

- **导出本地 HTML**：`/export [path]`（或 `omp --export <session.jsonl> <out.html>`）会写入一个自包含的只读 HTML 文件。HTML 导出文件无法恢复为会话。
- **分享加密链接**：`/share`（或 `omp share <session-id-or-path>`）会在客户端中加密快照，并上传加密后的 blob。解密密钥保留在 URL 片段中，不会发送到服务器。默认会执行敏感信息脱敏，但任何持有完整 URL 的人都能读取快照，请在分享前检查。
- **复制或转储对话记录**：
  - `/dump` 会将纯文本对话记录复制到剪贴板，并将原始 LLM 请求 JSON 写入临时文件。
  - `/dump all` 会写入一个 zip 文件，其中包含主对话记录、LLM 请求 JSON 和子智能体文件。
  - `/dump anon`（或 `omp anonymize`）会写入一个脱敏后的 zip 文件，在保留元数据的同时，将内容替换为一致的模拟 token。
- **移交可编辑的副本**：发送 `/session info` 所报告的 JSONL 文件。接收方可使用 `omp --fork ./received-session.jsonl`，将其干净地分叉到自己的检出目录中。
- **检查会话文件和跟踪记录**：运行 `/local [name]`（或按 `Alt+G`），在 `$EDITOR` 中打开会话的 `local://` 临时文件或溢出文件；或者运行 `/trace`，在本地统计信息仪表板中打开此会话的跟踪记录。

<a id="restart-and-crash-recovery"></a>

## 重启和崩溃恢复

- **干净地重启**：在 omp 内运行 `/restart`，以相同的启动标志重新启动，并恢复当前会话及其正在运行的子智能体。
- **在崩溃或终端重启后恢复**：使用 `omp --restore` 启动（[Tern](./tern.md) 中会自动执行），或返回项目目录并运行 `omp -c`。
- **意外停止后进行验证**：omp 会保留崩溃前已完成的每个条目，并忽略末尾不完整的记录。在 `omp -r` 中检查标记为**已中断**的会话，阅读所有待处理工具警告，并在重新运行命令前确认外部副作用。

<a id="clean-up-old-sessions-omp-gc"></a>

## 清理旧会话（`omp gc`）

运行 `omp gc` 以检查存储清理情况（默认仅试运行），然后添加 `--apply` 以执行：

```sh
omp gc
omp gc --apply
omp gc --stale --compress --apply
```

默认情况下，`omp gc --apply` 会清扫未引用的 blob（`--blobs`）、归档冷会话（`--archive`），并为数据库 WAL 文件执行检查点操作（`--wal`）。另外三个阶段需要主动启用：

- `--stale`：清理悬空的会话标记，以及旧的调试报告或协作副本。
- `--compress`：对空闲会话文件应用透明文件系统压缩（APFS、NTFS）。
- `--strip`：从旧的空闲会话中移除提供商重放数据（签名、加密推理、缓存响应）。

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `autoResume` | `false` | 仅运行 `omp` 时自动继续最新的项目会话。 |
| `session.worktreeScope` | `repo` | `repo` 会在恢复选择器的当前文件夹范围中包含同级 Git 工作树；`directory` 则限制为确切的目录。 |
| `gc.coldArchiveAfterDays` | `30` | `omp gc --archive` 归档会话前，会话至少需要存在的天数。 |
| `gc.retainNewestGlobal` | `20` | 全局至少保留多少个最新会话不归档。 |
| `gc.retainNewestPerCwd` | `10` | 每个工作目录至少保留多少个最新会话不归档。 |
| `gc.autoCompress` | `false` | 在交互式启动时运行脱离终端的 `omp gc --compress --apply`，每天最多一次。 |

<a id="profiles-locations-and-privacy"></a>

## 配置档案、存储位置和隐私

会话按**配置档案**（`omp --profile <name>`）和**工作目录**划分作用域。默认配置档案将会话存储在 `~/.omp/agent/sessions/` 下；具名配置档案则存储在 `~/.omp/profiles/<name>/agent/sessions/` 下。传入 `--session-dir <path>`，可在自定义目录中存储和恢复会话。

已保存的会话可能包含源代码片段、工具输出、文件路径，以及命令打印出的密钥等敏感信息。请像对待源代码和凭据一样谨慎对待会话目录。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
| --- | --- |
| 恢复选择器提示没有会话 | 按 `Tab` 查看所有项目，确认启动时使用了相同的 `--profile` 或 `--session-dir`，或在原始会话中检查 `/session info`。 |
| `omp -c` 打开了错误的会话 | `-c` 优先选择此终端的上一个会话，其次选择文件夹中的最新会话。使用 `omp -r`，或使用 `/rename` 并用 `/pin` 置顶你的主要会话。 |
| 找不到某个会话 ID | 在 `/resume` 中按 `Tab` 以搜索所有项目，使用更长的 ID 前缀，或切换回原来的 `--profile`。 |
| `/fork` 或 `/delete` 不可用 | 等待任何正在流式输出的轮次完成，或将其中止。使用 `--no-session` 启动的会话没有可供分叉或删除的文件，而全新的空会话也还没有已保存的文件。 |
| `/schedule reset` 提示重置时间未知 | 当前提供商尚未报告重置时间。请改为提供时长（`2h30m`）或时钟时间（`14:05`）。 |
| 项目文件夹在 omp 之外被重命名 | 在交互式终端中通过 ID 恢复，将会话的根目录重新设为当前目录；或者下次使用 `omp mv` 将文件夹和会话一起移动。 |

<a id="related"></a>

## 相关内容

- [会话树](./session-tree.md)：回退到更早的轮次、就地创建分支，或分叉为新会话。
- [上下文与上下文压缩](./context.md)：当上下文逐渐填满时，对长会话进行上下文压缩、移交或精简。
- [记忆](./memory.md)：让 omp 在不同会话之间保留事实。
- [会话格式](./session-format.md)：供脚本和工具使用的磁盘 JSONL 结构。
