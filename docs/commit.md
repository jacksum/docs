---
description: "只提交 omp 更改的内容，在 git 视图中手动审查和暂存，并将有风险的工作移入工作树。omp 从不自行提交。"
---

<a id="commits--git"></a>

# 提交与 git

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/commit) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 只提交 omp 更改的内容，在 git 视图中手动审查和暂存，并将有风险的工作移入工作树。

omp 从不自行提交。需要提交时，请选择适合的工具：

| 你的需求 | 使用方式 |
|---|---|
| 提交 omp 自己的更改，不触碰你的其他编辑 | 在会话中使用 `/commit` |
| 为所有已暂存的内容创建约定式提交，按主题拆分，并添加更新日志条目 | 在 shell 中使用 `omp commit` |
| 查看差异、暂存区块、丢弃更改并手动提交 | 在会话中使用 `/git`，或在 shell 中使用 `omp git` |
| 将会话中的工作与主检出目录隔离 | `/wt` |

<a id="commit-what-omp-changed-with-commit"></a>

## 使用 `/commit` 提交 omp 更改的内容

```text
/commit
```

`/commit` 根据 omp 及其子智能体在本次会话中写入的行创建提交。工作树中的其他内容保持原样：你自己的编辑、其他智能体的编辑，以及你已经暂存的内容。因此，你和 omp 可以安全地同时在同一个检出目录中工作。

工作原理：

1. omp 会记录它写入的每一行，包括它运行的命令和脚本所更改的文件。
2. `/commit` 根据该记录构建草稿。选中 omp 写入的行，排除其他所有内容。
3. 需要作出决定的行会被标记以供审查，例如 omp 编辑了你尚未提交的行，或格式化工具随后重写了 omp 写入的行。omp 会在提交前处理这些情况。
4. omp 按照近期提交的风格编写提交消息，并创建提交。提交钩子的运行方式与 `git commit` 相同。

在命令后添加指令来引导它：

```text
/commit split the parser fix from the docs update
/commit only the changes under packages/api
```

`/commit` 不会推送。需要推送时，请让 omp 执行。

| 行为 | 详情 |
|---|---|
| 互不相关的工作 | omp 会将其拆分为单独的提交。 |
| 已暂存的文件 | 不受影响。提交的构建独立于你的暂存区进行。 |
| 正在进行合并、变基、遴选或还原 | `/commit` 会拒绝执行，直到你完成或中止该操作。 |
| 未解决的冲突 | `/commit` 会拒绝执行。 |

`/commit` 需要 `commit.enabled` 设置（默认开启）和 eval 工具。缺少它们时，你会看到 **/commit 需要 eval 工具和 `commit.enabled` 设置。**

<a id="commit-staged-work-with-omp-commit"></a>

## 使用 `omp commit` 提交已暂存的工作

`omp commit` 是一个 shell 命令。它会查看已暂存的更改，编写约定式提交消息，将互不相关的更改按依赖顺序拆分为单独的提交，并向附近的更新日志添加条目。它不知道哪些行是 omp 写入的，而是处理所有已暂存的内容。

先预览：

```sh
git add src/widget.ts test/widget.test.ts
omp commit --dry-run
```

然后提交，并可选择推送：

```sh
omp commit
omp commit --push
```

| 选项 | 默认值 | 作用 |
|---|---|---|
| `--dry-run` | 关闭 | 打印消息或拆分计划。不创建提交、不写入更新日志，也不推送任何内容。 |
| `--push` | 关闭 | 在所有提交成功后推送。如果没有可提交的内容，则推送现有提交。 |
| `--no-changelog` | 关闭 | 跳过更新日志检测和更新。 |
| `--context <text>`, `-c` | 无 | 添加差异无法体现的意图，例如议题编号。 |
| `--model <selector>`, `-m` | 先使用 `commit` 角色，再使用 `smol` | 选择本次运行使用的模型。请参阅[模型与角色](./roles.md)。 |
| `--legacy` | 关闭 | 使用旧版流程：只创建一个提交，不拆分。 |

预期行为：

- **范围。** 如果有已暂存的内容，只考虑已暂存的更改。如果没有已暂存的内容，omp 会先暂存所有内容，与 `git add -A` 的行为相同，并打印 **未检测到已暂存的更改，正在暂存所有更改...**。使用 `--dry-run` 时也会如此，因此请在预览前暂存你真正想提交的内容。
- **拆分计划。** 单个提交会直接创建，不作提示。拆分时会在终端中询问 **拆分提交计划包含 N 个提交。是否继续？(y/N):**。除 `y` 或 `yes` 以外的任何输入都会中止。在非交互式 shell 中，计划会继续执行。
- **更新日志。** 对于每个更改的文件，omp 会向上查找最近的 `CHANGELOG.md`，并向其未发布部分添加条目。
- **钩子。** 每次提交都会运行提交钩子。如果钩子拒绝提交，`omp commit` 会打印其输出，并以非零状态退出。
- **部分拆分。** 如果拆分中途失败，已创建的提交会保留，其余更改也会保留在原处。omp 会报告已创建的提交数量，并说明**没有丢失任何更改。** 再次运行前，请检查 `git status` 和 `git log`。
- **回退。** 如果模型失败，omp 可能会创建一个普通的回退提交，但仍以非零状态退出。非零退出状态并不总是意味着没有提交任何内容。

<a id="review-and-stage-in-the-git-view"></a>

## 在 git 视图中审查和暂存

```text
/git
```

`/git` 会在会话内打开全屏 git 视图：一侧是已更改文件列表，另一侧是差异。`omp git` 可从 shell 打开同一视图。你可以用它查看 omp 更改了什么，精确暂存所需的区块或行，丢弃其余内容，并自行编写提交。

```sh
omp git            # working tree of the current folder
omp git HEAD~2     # pin the view to one commit
omp git -C ~/projects/app
```

`/git <revision>` 会以相同方式固定会话内视图。按 `?` 查看完整按键列表。

| 按键 | 操作 |
|---|---|
| `Up` / `Down`, `Enter` | 移动选中项；在差异视图中打开文件 |
| `Tab` | 在差异和更改列表之间切换 |
| `]` / `[` | 下一个或上一个文件 |
| `Alt+Down` / `Alt+Up` | 下一处或上一处更改 |
| `Space` | 暂存或取消暂存该行 |
| `s` / `u` | 暂存或取消暂存区块或选中的行 |
| `Shift+Up` / `Shift+Down` | 在差异中选择行 |
| `x`（两次） | 丢弃区块或选中的行 |
| `Delete`（两次） | 丢弃文件或文件夹 |
| `v`，或 `1` 至 `4` | 更改差异视图：文件、分栏、行内或区块 |
| `b` | 先忽略空白，再忽略格式 |
| `w` | 对长行自动换行 |
| `t` | 在路径和文件夹树之间切换 |
| `c` | 编写提交消息。留空则自动生成。 |
| `r` | 刷新 |
| `q` | 退出 |

未暂存列表的标题栏中还有一个魔杖：描述哪些内容应包含在提交中，omp 就会为你暂存匹配的区块和文件。

`omp git` 需要交互式终端。在脚本中，它会退出并显示 **omp git 是交互式工具，需要 TTY**。

<a id="move-a-session-into-a-worktree-with-wt"></a>

## 使用 `/wt` 将会话移入工作树

工作树是同一仓库的第二个检出目录，使用独立分支。`/wt` 会创建一个工作树，并将正在运行的会话连同未提交的更改一起移入其中，这样后续工作就不再影响主检出目录。

```text
/wt
/wt fix/token-refresh
```

如果不指定名称，分支名为 `wt/` 后接日期和时间。omp 会停止当前轮次，创建工作树，切换会话文件夹，并显示类似 **已移至工作树 …，位于分支 …（已携带 … 项未提交的更改）** 的确认信息。仓库的 `post-checkout` 钩子会在新工作树中运行。`/worktree` 是同一个命令。

除非开启 `worktree.cleanSource`，否则原检出目录也会保留其更改。

在可以使用 omp 的写时复制检出工具 ovnfs 的系统上，`/wt` 会改为创建 ovnfs 检出目录。确认信息会说明这一点，并给出将其提交带回的命令：`ovnfs land <name>`。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `worktree.onStart` | `off` | `ask` 会在每个新交互式会话开始时提供使用工作树的选项。`create` 始终在工作树中启动。 |
| `worktree.onExit` | `keep` | 退出时如何处理自 omp 启动以来创建的工作树：`keep`、`ask`、`remove`（仅处理没有内容会丢失的工作树，否则询问），或 `force`（全部移除）。 |
| `worktree.cleanSource` | `false` | 在 `/wt` 之后，重置原检出目录并移除其中未跟踪的文件，因为它们现在已位于工作树中。 |
| `worktree.clone` | `true` | 通过拉取请求检出和 `git worktree add` 创建的工作树，最初都是当前检出目录的写时复制克隆，因此被忽略的文件也会一并带入：例如 `node_modules` 这样的构建输出，以及 `.env` 这样的机密信息。 |
| `worktree.base` | `~/.omp/wt` | omp 存放其管理的工作树的位置。`OMP_WORKTREE_DIR` 会覆盖此设置。 |
| `bash.gitGuard` | `false` | 拒绝执行会丢弃或移动主检出目录中工作的 git 命令，例如 `git reset --hard`、`git stash` 和 `git rebase`。在工作树中，这些命令仍可运行。 |

在 shell 中使用 `omp worktree`（或 `omp wt`）管理工作树：

```sh
omp worktree                          # list worktrees omp manages
omp worktree clear --dry-run          # show orphaned worktrees that would be removed
omp worktree clear                    # remove them
omp worktree add -b feature ../feature origin/main
```

`clear --all` 也会移除仍在使用中的工作树。`add` 接受与 `git worktree add` 相同的参数。

子智能体也可以在隔离副本中工作。请参阅[子智能体](./subagents.md)。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
|---|---|
| `/commit` 遗漏了 omp 更改的文件 | 该文件由 omp 未记录的操作更改，或相关行与你的更改重叠。告诉 omp：“将 `path/to/file` 包含在提交中”。 |
| `/commit` 在合并或变基期间拒绝执行 | 先完成或中止该操作。 |
| `omp commit` 返回**没有可提交的更改。** | 没有已暂存或已修改的内容。使用 `--push` 时，omp 会改为推送现有提交。 |
| `omp commit` 暂存了你不想暂存的文件 | 索引为空，因此所有内容都被暂存了。运行 `git reset` 取消暂存（你的编辑会保留），暂存正确的文件，然后再次预览。 |
| 钩子拒绝了提交 | 修复钩子报告的问题。重试拆分前，请检查 `git status` 和 `git log`。 |
| **工作树创建失败：不在 git 仓库内** | 在 git 检出目录内启动 omp。 |
| **分支 '…' 已存在；请选择其他名称。** | 为 `/wt` 指定一个新的分支名称。 |
| **无法创建工作树：… 没有提交。** | 先创建首次提交，然后再次运行 `/wt`。 |
| 状态行中缺少 git 分支和状态 | 检查 `git.enabled` 是否已开启。 |

<a id="related"></a>

## 相关内容

- [代码审查](./review.md)：在提交前审查差异
- [GitHub 与 GitLab](./github.md)：创建拉取请求并关注 CI
- [编辑代码](./editing.md)：更改如何进入工作树
- [子智能体](./subagents.md)：用于并行工作的隔离副本
