---
description: "让 omp 使用你自己的 gh 或 glab 登录身份读取议题、审查和更新拉取请求、安全地检出 PR 分支，并跟踪 CI。"
---

<a id="github--gitlab"></a>

# GitHub 与 GitLab

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/github) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 让 omp 使用你自己的 gh 或 glab 登录身份读取议题、审查和更新拉取请求、安全地检出 PR 分支，并跟踪 CI。

omp 通过 GitHub CLI（`gh`）与 GitHub 交互，通过 GitLab CLI（`glab`）与 GitLab 交互。它能看到的内容与你已登录的账户完全相同，不会自行存储单独的令牌。

功能分为两个层次：

- **引用**，例如 `pr://482` 和 `issue://731`，可让 omp 读取拉取请求或议题。只要 `gh` 已登录，就可以使用。
- **`github` 和 `gitlab` 工具**增加了搜索、创建和更新拉取请求、隔离检出 PR、推送以及监视 CI 的功能。两者默认均关闭。

<a id="set-up-github"></a>

## 设置 GitHub

```sh
gh auth login
gh auth status
omp config set github.enabled true
```

你也可以在 `/settings` 的 **Tools → Available Tools → GitHub CLI** 中启用它。如果正在运行的会话未能识别该工具，请启动新会话。

然后提出你想实现的目标：

```text
Review PR #482. Summarize the behavior change, point out risky code paths, and list missing tests.
Do not check it out or change anything.
```

在远程地址指向 GitHub 的检出目录中启动 omp，`#482` 这样的简短编号就表示该仓库中的条目。在其他位置，请用 `owner/repo` 指定仓库。

<a id="what-omp-can-do-on-github"></a>

## omp 可以在 GitHub 上做什么

| 让 omp 执行的操作 | 是否需要 `github` 工具 | 审批级别 |
|---|---|---|
| 读取议题或拉取请求及其讨论 | 否 | 读取 |
| 读取 PR 的已更改文件、单个文件的差异或完整差异 | 否 | 读取 |
| 按状态、作者或标签列出议题或 PR | 否 | 读取 |
| 查看仓库概要 | 是 | 读取 |
| 读取任意仓库和分支中的文件或列出文件夹内容 | 是 | 读取 |
| 搜索议题、拉取请求、代码、提交和仓库 | 是 | 读取 |
| 监视 GitHub Actions 运行 | 是 | 读取 |
| 创建拉取请求 | 是 | 执行 |
| 更新拉取请求 | 是 | 执行 |
| 将 PR 检出到其独立的工作树中 | 是 | 执行 |
| 推送到由它检出的 PR 分支 | 是 | 执行 |

“审批级别”是你的[审批模式](./approvals.md)用于比较的级别：读取操作通常可以直接运行，而执行级别的操作在更严格的模式下会先征求许可。

`github` 工具不提供创建、编辑、评论或关闭议题的操作，也不提供合并拉取请求的操作。omp 仍然可以通过在 shell 中运行 `gh` 来完成这些操作，这会遵循你的 shell 审批规则。

<a id="read-issues-and-pull-requests"></a>

### 读取议题和拉取请求

```text
Read issue #731, trace the affected code in this checkout, and explain the most likely root cause.
```

在提示词中输入 `#482`，omp 会提供将其补全为拉取请求或议题的选项，因为 GitHub 对两者统一编号。输入 `pr #482` 或 `issue #482` 可选择其中一种。你也可以自行写出引用：

| 引用 | 含义 |
|---|---|
| `pr://482` | 当前仓库中的 PR 482，包含评论和审查 |
| `pr://acme/widgets/482` | 同上，但针对指定仓库 |
| `pr://482/diff` | 已更改文件列表 |
| `pr://482/diff/3` | 该列表中第三个文件的差异 |
| `pr://482/diff/all` | 完整差异 |
| `issue://731` | 议题 731 及其评论 |
| `issue://731?comments=0` | 议题，不包含讨论 |
| `issue://?state=open&label=bug&limit=20` | 匹配的议题列表 |
| `pr://acme/widgets?state=merged&author=octocat` | 指定仓库中匹配的 PR 列表 |

列表支持 `state`、`author`、`label` 和 `limit`。对于当前检出目录之外的 GitHub Enterprise 仓库，请将主机放在最前面：`pr://ghe.example.com/acme/widgets/482`。

要对拉取请求进行完整的缺陷审查，请使用 `/review #482`。参见[代码审查](./review.md)。

<a id="search"></a>

### 搜索

```text
Search code across the acme organization for calls to legacyAuthenticate( and list the repositories and paths.
```

```text
Find open PRs in this repository that mention token rotation, created in the last two weeks.
```

搜索默认针对当前仓库。指定组织、用户或仓库，即可搜索其他位置。结果简短且有数量上限，因此应缩小查询范围，而不是要求返回所有内容。

<a id="work-on-a-pull-request-locally"></a>

### 在本地处理拉取请求

```text
Check out PR 482 in its own worktree, run the targeted tests, fix the failing redirect test, and show me the diff.
```

omp 绝不会将你当前的工作树切换到某个 PR。它会在名为 `pr-482` 的本地分支上创建一个单独的 git 工作树，并报告其路径。再次检出同一个 PR 时会复用该工作树。一次请求可以检出多个 PR。

当你批准修复后：

```text
Commit the change and push it back to PR 482's branch, then watch CI.
```

omp 只能推送以这种方式检出的分支，因为检出操作会记录 PR 分支的位置，包括 fork 中的分支。如果 PR 作者禁用了维护者编辑权限，或者你的账户没有权限，推送仍会失败。

<a id="create-and-update-pull-requests"></a>

### 创建和更新拉取请求

```text
Create a draft PR from the current branch into main. Fill the title and body from the commits,
add the bug label, and request review from octocat.
```

PR 创建后，omp 可以更新它：

| 更改 | 请求示例 |
|---|---|
| 标题、描述或目标分支 | “将 PR 482 的标题改为‘修复 SSO 后的登录重定向’，并将其目标分支改为 `release`。” |
| 审查者、受指派者、标签 | “为 PR 482 添加 octocat 作为审查者，并添加 `security` 标签。” |
| 草稿状态 | “将 PR 482 标记为已准备好接受审查。” |
| 打开或关闭 | “关闭 PR 482。”或“重新打开 PR 482。” |

更新会添加审查者、受指派者和标签，不会移除现有项。空描述绝不会清除现有描述。

<a id="watch-ci"></a>

### 监视 CI

```text
Watch GitHub Actions for the current commit. If a job fails, summarize the failure.
```

omp 会跟踪该提交的每一次工作流运行，在作业运行期间更新卡片，并在某个作业失败时提前停止。结果会显示每个失败作业的日志末尾部分；完整日志会随会话保存，以便 omp 进一步读取。你也可以粘贴某次运行的 URL，以监视该次运行。

要让 omp 修复失败并持续推送，直到 CI 通过，请使用 `/green`。参见[代码审查](./review.md)。

<a id="set-up-gitlab"></a>

## 设置 GitLab

GitLab 支持由一个单独的、需要主动启用的工具提供，功能形式相同。

```sh
glab auth login
omp config set gitlab.enabled true
```

或者在 `/settings` 中启用 **Tools → Available Tools → GitLab CLI**。

| 领域 | omp 可以执行的操作 |
|---|---|
| 项目和文件 | 查看项目、读取文件、列出文件夹内容、读取议题 |
| 合并请求 | 创建、更新、检出到独立工作树、推送回原分支 |
| 讨论 | 列出讨论、回复、评论差异中的某一行、添加一般备注、解决讨论 |
| 搜索 | 在项目内、群组内或所有位置搜索合并请求、议题、代码、提交和项目 |
| CI | 列出和查看流水线、监视流水线、读取作业日志、重试作业、对 CI 配置执行 lint 检查 |

读取操作属于读取级别。创建、更新、检出、推送、评论、解决讨论、重试作业和 lint 检查属于执行级别。

合并请求也支持引用：

| 引用 | 含义 |
|---|---|
| `mr://` | 当前项目中打开的合并请求 |
| `mr://7` | 合并请求 7：概览、批准情况、头部提交的流水线、讨论 |
| `mr://7?unresolved=1` | 仅未解决的讨论 |
| `mr://7/diff` | 已更改文件；`mr://7/diff/2` 用于单个文件，`mr://7/diff/all` 用于全部内容 |
| `mr://gitlab.example.com/group/project/7` | 其他项目或主机中的合并请求 |

支持嵌套群组：将项目写为 `group/subgroup/project`。

> **注意：**当你的环境中设置了 GitLab 令牌（`GITLAB_TOKEN`、`GITLAB_ACCESS_TOKEN` 或 `OAUTH_TOKEN`）时，omp 只会连接 gitlab.com、`GITLAB_HOST` 指定的主机、`glab` 配置中的主机，以及当前检出目录对应的 GitLab 主机。这可以防止令牌被发送到意料之外的服务器。

<a id="permissions-and-cached-data"></a>

## 权限和缓存数据

- **你的账户权限就是上限。** omp 无法绕过组织 SSO、仓库权限、分支保护或 fork 限制。
- **检出相互隔离。** PR 和 MR 会检出到单独的工作树中，绝不会切换你当前所在的分支。
- **视图会被缓存。** 议题、PR 和 MR 的视图及差异会缓存在 `~/.omp/cache/github-cache.db` 中。缓存可能包含私有议题正文、评论、审查和差异，因此请将其视为敏感数据。缓存视图会复用 5 分钟，任何内容的保留时间都不会超过 7 天。每次读取差异时，都会对照最新修订版本进行检查。

<a id="settings"></a>

## 设置

| 设置 | 默认值 | 作用 |
|---|---|---|
| `github.enabled` | `false` | 启用 `github` 工具。 |
| `gitlab.enabled` | `false` | 启用 `gitlab` 工具。 |
| `github.cache.enabled` | `true` | 将议题、PR 和 MR 的视图及差异缓存在磁盘上。 |
| `github.cache.softTtlSec` | `300` | 缓存视图在再次检查前可复用的秒数。 |
| `github.cache.hardTtlSec` | `604800` | 缓存数据的最长保留时间，以秒为单位。 |
| `worktree.base` | `~/.omp/wt` | 创建 PR 和 MR 工作树的位置。`OMP_WORKTREE_DIR` 会覆盖此设置。 |
| `worktree.clone` | `true` | 以当前检出目录的写时复制克隆创建 PR 工作树，从而保留 `node_modules` 和 `.env` 等被忽略的文件。 |

有关在哪里更改这些设置，请参见[设置](./settings.md)。

<a id="troubleshooting"></a>

## 故障排除

| 现象 | 解决方法 |
|---|---|
| omp 提示没有 GitHub 工具 | 检查 `gh --version` 是否可用，以及 `omp config get github.enabled` 是否输出 `true`。启用后启动新会话。当 `gh` 不在 `PATH` 中时，该工具会被隐藏。 |
| **GitHub CLI 未通过身份验证。请运行 `gh auth login`。** | 运行 `gh auth login`。对于组织仓库，请确保你的令牌已获准使用 SSO。 |
| **GitLab CLI 未通过身份验证。请运行 `glab auth login`。** | 针对正确的主机运行 `glab auth login`。 |
| **GitHub 仓库上下文不可用。** | 在 GitHub 检出目录中启动 omp，或用 `owner/repo` 指定仓库。 |
| PR 或议题看起来不是最新的 | 视图最多会缓存 5 分钟。稍后再问、调低 `github.cache.softTtlSec`，或关闭 `github.cache.enabled`。 |
| 因 `pr-482` 已存在而检出失败 | 同名本地分支指向了不同的提交。在允许 omp 重置分支之前，先询问它有哪些差异。 |
| **分支 … 没有 PR 推送元数据；请先通过 op: pr_checkout 检出它** | omp 只能推送由它自己检出的 PR 分支。请先让它检出该 PR。 |
| 推送被拒绝 | PR 作者禁用了维护者编辑权限，或者存在分支保护限制。请在 GitHub 上解决。 |
| 未出现 CI 运行 | 先推送提交。如果你知道具体的运行，请粘贴其 URL。 |

<a id="related"></a>

## 相关内容

- [代码审查](./review.md)：`/review` 用于拉取请求和合并请求，`/green` 用于 CI
- [提交与 git](./commit.md)：提交、git 视图和工作树
- [工具审批](./approvals.md)：各模式下读取级别和执行级别的含义
- [哪些内容会离开你的机器](./privacy.md)：仓库数据会发送到哪里
