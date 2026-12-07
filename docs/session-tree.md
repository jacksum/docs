---
description: "回退到较早的轮次、在会话内切换分支，或派生为独立会话，同时保留先前的工作。每个 omp 会话都是一棵树，而不是一份线性对话记录。"
---

<a id="session-tree"></a>

# 会话树

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/session-tree) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 回退到较早的轮次、在会话内切换分支，或派生为独立会话，同时保留先前的工作。

每个 omp 会话都是一棵树，而不是一份线性对话记录。当你退回较早的消息并转向不同方向时，omp 会在新路径旁完整保留原路径，让你可以尝试不同方案，而不丢失先前的工作。

要查看当前会话文件并跳转到其中任意位置，请运行：

```text
/tree
```

<a id="rewind-branch-tree-or-fork"></a>

## 回退、分支、树，还是派生？

根据你是想创建新的会话文件，还是在文件内创建分支，选择相应命令：

| 你想要… | 使用 | 会发生什么 |
| --- | --- | --- |
| 在**新会话**中回退到较早的轮次，同时保持当前会话不变 | `/rewind`（别名 `/branch`），或在输入框为空时按两次 `Escape` | 打开全屏对话记录回退选择器；创建截至所选位置的新会话，将选中的用户提示词恢复到编辑器，并显示带有 **Undo（撤销）**操作的提示消息。 |
| **在同一个会话文件内**切换路径或尝试其他方案 | `/tree` | 打开树导航器；就地移动活动端点，同时将所有分支保留在同一张树状图中。 |
| 立即克隆整个当前会话，作为检查点 | `/fork` | 将当前会话（树和产物）复制为新会话，并立即切换到该会话。 |
| 在新的终端窗格或窗口中并排打开派生会话 | `/fork pane`、`/fork window` 或 `/fork tab` | 派生当前会话，并在新的终端复用器或 [Tern](./tern.md) 窗格/窗口中启动副本。 |

在输入框为空时按两次 `Escape` 的行为由 `doubleEscapeAction` 决定：`rewind`（默认）、`tree` 或 `none`。可在 `/settings` 的 **Interaction → Input（交互 → 输入）**下修改。

<a id="rewind-a-transcript-rewind-or-branch"></a>

## 回退对话记录（`/rewind` 或 `/branch`）

运行 `/rewind`（或 `/branch`），或在输入框为空时按两次 `Escape`。回退选择器以实际的对话记录卡片展示分支，让你能准确看到从哪里开始偏离了预期。

- `Up` / `Down`：逐条浏览用户提示词和助手回复。
- `Left` / `Right`：在用户轮次之间跳转，或在某个轮次有分叉时进入同级分支列。
- `Ctrl+O`：就地展开或折叠工具卡片。
- `f`：按关键词筛选轮次（会加载完整的分支历史）。
- `a`：加载所有更早的历史记录（长分支打开时显示最新的约 600 个条目）。
- `Enter`：从高亮位置创建新会话。

选择**用户提示词**时，新会话会保留该提示词**之前**的所有内容，并将该提示词（连同其图片附件）恢复到输入框中，以便你修改后重新发送。选择**助手回复**时，会定位到该回复之后，输入框为空。

如果原会话已保存到磁盘，回退确认提示消息会提供 **Undo（撤销）**操作，让你直接跳回原会话。你也可以稍后使用 `/resume` 重新打开原会话。

<a id="navigate-branches-in-place-tree"></a>

## 就地导航分支（`/tree`）

`/tree` 将整个会话显示为由父子条目构成的树。

```text
• You: Investigate the failing build
  • Assistant: The failure starts in authentication
    ├─ • You: Patch the token refresh path
    │    • Assistant: Tests now pass
    └─ [baseline] You: First check whether the cache is stale
         Assistant: The cache is healthy
```

- 圆点（`•`）标记**当前活动路径**上的每个条目。
- 标签（`[baseline]`）可充当书签，供你稍后跳转。
- 过深的缩进会自动压缩，以保持消息文本的可读性。

<a id="what-pressing-enter-does"></a>

### 按下 `Enter` 会发生什么

- **用户消息**：将活动端点移动到该消息之前，并将其文本和图片附件恢复到空输入框中。提交后，会在原轮次旁创建新的同级分支。
- **助手消息或其他条目**：直接定位到该条目，输入框为空，让你的下一条提示词从那里继续。
- **过去的 `ask` 问题回答**：重新打开原问题表单；提交新回答会创建同级分支，同时完整保留旧回答。
- **当前端点**：关闭导航器并显示 **Already at this point（已在此位置）**（当前叶节点上的 `ask` 回答除外，它仍可重新作答）。

<a id="carry-context-across-a-branch-switch"></a>

### 在切换分支时携带上下文

当 `branchSummary.enabled` 为 `true`（默认 `false`）时，在 `/tree` 中按下 `Enter` 会询问如何处理你将离开的路径：

- **No summary（不生成摘要）**：仅使用所选路径上的上下文继续。
- **Summarize（生成摘要）**：为放弃的路径生成回顾摘要，并附加到新分支。
- **Summarize with custom prompt（使用自定义提示词生成摘要）**：告诉 omp 摘要应保留哪些内容。

按 `Shift+Enter` 可立即生成摘要并切换，无需等待询问（即使 `branchSummary.enabled` 为 `false` 也有效）。摘要生成过程中，按 `Escape` 可取消并返回树。

<a id="tree-navigation-keys-and-filters"></a>

### 树导航按键和筛选器

| 按键 | 功能 |
| --- | --- |
| `Up` / `Down` | 移动一个可见行（在两端循环）。 |
| `Alt+Up` / `Alt+Down` | 跳转到上一个或下一个用户/助手轮次。 |
| `PageUp` / `PageDown`，或 `Left` / `Right` | 移动一页。 |
| `Home` / `End` | 跳转到第一个或最后一个可见行。 |
| 输入文本（`Backspace` 用于删除） | 对可见消息、标签、角色和工具片段进行模糊搜索。 |
| `Enter` | 切换到高亮条目。 |
| `Shift+Enter` | 为将离开的路径生成摘要，然后切换。 |
| `Shift+L` | 添加、编辑或清除高亮条目上的标签（搜索为空时）。 |
| `Ctrl+O` / `Ctrl+Shift+O` | 向前或向后循环切换筛选器。 |
| `Alt+D`、`Alt+T`、`Alt+U`、`Alt+L`、`Alt+A` | 直接跳转到 `default`、`no-tools`、`user-only`、`labeled-only` 或 `all`。 |
| `Escape` / `Ctrl+C` | 如果有活动搜索，先清除搜索，否则关闭 `/tree`。 |

你还可以在 `keybindings.yml` 中绑定 `app.tree.previousBranch` 和 `app.tree.nextBranch`（默认未绑定），以便在可见分支之间直接跳转。使用 `treeFilterMode` 设置初始筛选器（默认 `default`）。

<a id="fork-into-an-independent-session-fork"></a>

## 派生为独立会话（`/fork`）

运行 `/fork`，将整个当前会话（包括其树、历史记录和产物）复制为新的已保存会话，并立即切换到该会话。与 `/rewind` 不同，`/fork` 不会要求你选择较早的轮次，而是为你当前所在的位置创建快照。

- `/fork`：克隆并在此终端中切换。
- `/fork pane`：克隆并在新窗格中打开。
- `/fork window`（或 `/fork tab`）：克隆并在新窗口或标签页中打开。
- `omp --fork <session-id-or-jsonl>`：从 shell 将已保存的会话派生到当前项目中。

`/fork` 要求会话已保存（使用 `--no-session` 时不可用），且不能在回复正在流式输出时运行。

<a id="compaction-and-recovering-from-a-wrong-move"></a>

## 上下文压缩与误操作恢复

[上下文压缩](./context.md)会对某条路径上发送给模型的内容进行摘要，不会将树展平，也不会删除原始轮次。导航到上下文压缩边界之前的位置后，你可以从未压缩的历史记录继续。

如果你在 `/tree` 中跳转到了错误的位置，不会丢失任何内容：

1. 再次运行 `/tree`。
2. 搜索有辨识度的文本，或按 `Alt+L` 跳转到先前设置的标签。
3. 高亮原路径的端点并按 `Enter`。

<a id="settings"></a>

## 设置

| 设置 | 默认值 | 功能 |
| --- | --- | --- |
| `doubleEscapeAction` | `rewind` | 在输入框为空时按两次 `Escape` 会打开什么：`rewind`、`tree` 或 `none`。 |
| `treeFilterMode` | `default` | 打开 `/tree` 时的初始筛选器（`default`、`no-tools`、`user-only`、`labeled-only`、`all`）。 |
| `branchSummary.enabled` | `false` | 在 `/tree` 中使用 `Enter` 切换时，询问是否为放弃的分支生成摘要。 |

<a id="related"></a>

## 相关文档

- [会话](./sessions.md)：恢复、重命名、置顶、移动、导出和分享已保存的会话。
- [上下文与上下文压缩](./context.md)：上下文压缩摘要与分支摘要有何不同。
- [使用 omp](./using.md)：日常引导、排队和旁支提问。
- [按键绑定](./keybindings.md)：绑定 `app.tree.previousBranch`、`app.tree.nextBranch` 和会话快捷键。
