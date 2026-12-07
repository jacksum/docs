---
description: "对差异、拉取请求或计划进行严格的只读审查，添加你自己的备注，并推动 CI 通过。/review 比直接要求“审查这个”更加严格。"
---

<a id="code-review"></a>

# 代码审查

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/review) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 对差异、拉取请求或计划进行严格的只读审查，添加你自己的备注，并推动 CI 通过。

omp 有四个审查命令，各有不同的用途：

| 你的需求 | 使用 |
|---|---|
| 让 omp 查找差异、拉取请求或合并请求中的缺陷 | `/review` |
| 为差异、文件或回复撰写自己的备注，并交给 omp | `/annotate` |
| 在批准 omp 的计划之前对其发表评论 | `/plan-review` |
| 让 omp 持续修复并推送，直到 CI 通过 | `/green` |

`/review` 比直接要求“审查这个”更加严格。它会锁定确切的差异，排除生成内容带来的干扰，并且只报告可证实由该差异引入的缺陷，每项缺陷都会关联到改动的行。代码风格、文档细枝末节以及已有缺陷均不在审查范围内。如果你想获得设计建议，请改用普通提示词。

<a id="review-your-changes"></a>

## 审查你的更改

```text
/review
```

omp 会打开 **Review Mode（审查模式）**菜单：

| 选项 | 审查内容 |
|---|---|
| **Review PR owner/repo#N from conversation（审查对话中的 PR owner/repo#N）** | 此对话中最近提到的拉取请求或合并请求。最多列出三个。 |
| **1. Review against a base branch (PR Style)（相对于基准分支进行审查，PR 风格）** | 当前分支在你选择的基准分支之上新增的所有内容。在创建 PR 之前使用此选项。 |
| **2. Review uncommitted changes（审查未提交的更改）** | 同时审查已暂存和未暂存的工作。在 Jujutsu 仓库中，则审查工作副本的差异。 |
| **3. Review a specific commit（审查特定提交）** | 从最近的 20 个提交中选择一个进行审查。 |
| **4. Review a specific PR/MR（审查特定 PR/MR）** | 从可搜索的列表中选择一个尚未关闭的拉取请求或合并请求。 |
| **5. Custom review instructions（自定义审查指令）** | 你自己的指令；存在未提交的差异时，将应用于这些差异。 |

审查不会编辑文件。它最终会给出发现的问题列表和判定结果。

<a id="skip-the-menu"></a>

## 跳过菜单

为 `/review` 指定目标即可立即开始。目标之后的任何文字都会作为审查的关注重点。

| 命令 | 审查内容 |
|---|---|
| `/review https://github.com/acme/widgets/pull/418` | 该 GitHub 拉取请求 |
| `/review acme/widgets#418` | 同上，简写形式 |
| `/review #418` | 当前检出目录所对应的 GitHub 仓库中的拉取请求 418 |
| `/review !7` | 当前检出目录所对应的 GitLab 项目中的合并请求 7 |
| `/review ../api #12` | `../api` 中仓库的拉取请求 12 |
| `/review pr://acme/widgets/418` | 通过 `pr://` 引用指定的拉取请求 |
| `/review #418 focus on authorization checks` | 拉取请求 418，并指定关注重点 |
| `/review focus on cancellation and cleanup` | 打开菜单，然后将关注重点应用于你选择的内容 |

GitLab 合并请求 URL 和 `mr://` 引用的用法相同。拉取请求需要 GitHub CLI（`gh`），合并请求需要 GitLab CLI（`glab`），且各自都必须登录到有权读取仓库的账号。请参阅 [GitHub 与 GitLab](./github.md)。

拉取请求或合并请求的审查绑定到 omp 获取的差异。它不会混入本地检出目录中的文件，因为这些文件可能处于另一个修订版本。omp 在复用缓存的差异之前，会检查是否有更新的修订版本。

好的关注重点文本会指出可能发生故障的边界：

```text
/review focus on backward compatibility of the saved session format
/review #418 focus on partial writes, retries, and idempotency
```

<a id="what-gets-reviewed"></a>

## 审查哪些内容

审查之前，omp 会移除只会带来干扰的文件，并告知你跳过了哪些文件：

- 锁文件，例如 `package-lock.json`、`Cargo.lock` 和 `poetry.lock`
- 压缩后的文件、生成的文件、快照和源码映射文件
- 顶层 `dist/`、`build/` 和 `out/` 文件夹，以及 `node_modules`

如果没有剩余内容，审查会以 **No reviewable files (all changes filtered out)（没有可审查的文件，所有更改均已过滤）**停止，而不是报告未发现问题。

omp 会将差异交给一个或多个 `reviewer` 子智能体。小规模更改由一个审查者处理；大规模更改会拆分给多个并行运行的审查者，同时将相关文件及其测试放在一起。审查者可以读取代码并运行只读的版本控制命令，但不能编辑文件或启动构建。

<a id="read-the-result"></a>

## 阅读结果

每项发现的问题都包含：

- **优先级**，从 `P0` 到 `P3`
- **置信度**，从 `0.0` 到 `1.0`：该缺陷真实存在的可能性
- 标题、包含触发条件和影响的说明，以及文件和一小段行号范围

| 优先级 | 含义 |
|---|---|
| `P0` | 阻碍发布：数据损坏、身份验证绕过 |
| `P1` | 影响较大。在下一个周期修复。 |
| `P2` | 影响中等，例如边界情况处理不当。最终应予以修复。 |
| `P3` | 提示信息。有则更好。 |

置信度不等于严重程度。置信度为 `0.55` 的 `P0`，是证据不足的严重问题判断。置信度为 `0.98` 的 `P2`，则是几乎可以确定真实存在的局部问题。

判定结果为 **correct（正确）**或 **incorrect（不正确）**，并附带简短说明及其自身的置信度。**Correct（正确）**表示按照这些规则未发现缺陷或阻碍性问题。它并不为代码风格、文档或性能提供保证。

<a id="act-on-findings"></a>

## 处理发现的问题

`/review` 从不应用修复。请逐项决定如何处理发现的问题，然后准确提出你的需求：

```text
The P1 finding in src/auth/refresh.ts is valid. Fix the race without changing the public
token API, run the auth tests, and show me the result.
```

```text
The P2 finding assumes retries can overlap, but this worker is single-flight.
Confirm that from the code and leave it unchanged.
```

完成较大规模的修复后，再次运行 `/review`。

<a id="add-your-own-notes-with-annotate"></a>

## 使用 `/annotate` 添加你自己的备注

`/annotate` 会以全屏视图打开某些内容，让你可以给行添加备注。完成后，这些备注会转为发送给 omp 的结构化消息。当你已经有了自己的想法，并希望准确表达时，可以使用它。

| 命令 | 批注对象 |
|---|---|
| `/annotate` | 打开 **Select content to annotate（选择要批注的内容）**菜单 |
| `/annotate code-review` | 差异：目标和参数与 `/review` 相同 |
| `/annotate last` | omp 的最新回复 |
| `/annotate session` | 你从此会话中选择的一条消息或一个代码块 |
| `/annotate src/auth.ts` | 文件 |
| `/annotate "some text"` | 引号中的字面文本 |

在视图中：

| 按键 | 操作 |
|---|---|
| `Up` / `Down` | 在行或文件之间移动 |
| `a` | 为当前行添加备注 |
| `Shift+A` | 为整个文件或整段文本添加备注 |
| `e` | 编辑备注 |
| `u` | 撤销 |
| `Tab` | 在各窗格和操作之间切换 |

完成后，选择一项操作：

- **Continue with LLM review（继续进行 LLM 审查）**（仅限差异）会以你的备注为指导，对同一差异启动 `/review`。
- **Paste annotations into prompt（将批注粘贴到提示词）**会将备注放入提示词，以便你在发送前编辑。
- **Discard notes and close（丢弃备注并关闭）**会在二次确认后丢弃所有内容。

文本来源上的备注始终会粘贴到提示词中，绝不会自动替你发送。未完成的备注会随会话保存：运行 `/annotate` 并选择 **Saved draft（已保存的草稿）**即可继续。

<a id="comment-on-a-plan-with-plan-review"></a>

## 使用 `/plan-review` 对计划发表评论

在[计划模式](./plan.md)下，omp 会在进行任何代码更改之前，以审查视图显示其计划。`/plan-review` 会为最新计划重新打开该视图，例如在你关闭视图去检查某些内容之后。按 `a` 可为某个章节或行添加批注。当计划包含备注时，**Refine plan（完善计划）**会将备注发回 omp，以便进一步修改。**Save（保存）**会将计划写入文件，并保持审查视图打开。

`/plan-review` 仅在计划模式处于启用状态时可用。

<a id="drive-ci-to-green-with-green"></a>

## 使用 `/green` 推动 CI 通过

```text
/green
```

`/green` 会指示 omp 持续工作，直到当前分支的 CI 通过。omp 会监视当前提交的工作流运行，读取所有失败作业的日志，做出最小且正确的修复，推送，然后监视新提交。它会重复这一过程，直到最新提交的 CI 通过。

启用 GitHub 工具时，它会使用该工具的 Actions 监视功能，否则使用 `gh` CLI。

> **警告：**`/green` 会在循环过程中向远程仓库推送提交；每次推送之前是否先询问，取决于你的[审批模式](./approvals.md)。如果当前提交带有标签，omp 会将该标签移动到每个新提交，并将分支和标签一起推送。请在可以接受这种行为的分支上运行它。

<a id="review-without-the-interactive-ui"></a>

## 在没有交互式 UI 的情况下审查

[无界面运行](./headless.md)中没有菜单。请指定目标，否则 omp 会审查最近的更改，并将你输入的文字作为关注重点：

```sh
omp -p "/review https://github.com/acme/widgets/pull/418 focus on API compatibility"
omp -p "/review focus on authentication regressions"
```

在这里，`/annotate code-review` 的行为与 `/review` 相同。其他 `/annotate` 来源需要交互式 UI。

<a id="troubleshooting"></a>

## 故障排查

| 消息 | 解决方法 |
|---|---|
| **No uncommitted changes found（未找到未提交的更改）** | 工作树是干净的。对于已经提交的工作，请选择基准分支模式或提交模式。 |
| **No diff content found（未找到差异内容）** | 存在更改但未产生差异，通常是因为只有未跟踪的文件。将它们暂存后，再次运行 `/review`。 |
| **No changes between `base` and `branch`（两者之间没有更改）** | 你选择了当前分支，或已包含你所做工作的基准分支。请选择另一个基准分支。 |
| **No common history between `base` and `branch`（两者之间没有共同历史）** | 两个分支互不相关。请选择你实际从其分出的分支。 |
| **No git branches found（未找到 git 分支）**、**No commits found（未找到提交）** | 请在你要审查的仓库内运行 omp。 |
| **No reviewable files (all changes filtered out)（没有可审查的文件，所有更改均已过滤）** | 每个更改的文件都属于干扰内容。这不代表审查未发现问题；如果这些文件很重要，请通过普通提示词询问。 |
| **No repository in …; use /review `<dir>` or /review owner/repo#N（… 中没有仓库；请使用所示命令）** | omp 不在检出目录中。请指定文件夹或完整引用。 |
| **Cannot resolve #N in …（无法在 … 中解析 #N）** | `gh` 或 `glab` 无法确定仓库。请使用完整的 `owner/repo#N` 形式或 URL。 |
| **Failed to fetch PR diff for …（无法获取 … 的 PR 差异）**、**Failed to fetch MR diff for …（无法获取 … 的 MR 差异）** | 检查 `gh auth status` 或 `glab auth status`，并确认你的账号有权读取该仓库。 |
| 你提到的某个拉取请求不在菜单中 | 仅列出最近的三个。请将其作为参数传入。 |

<a id="related"></a>

## 相关内容

- [GitHub 与 GitLab](./github.md)：设置 `gh` 和 `glab`、检出 PR、监视 CI
- [提交与 git](./commit.md)：提交已审查的工作，并使用 `/git` 浏览差异
- [计划模式](./plan.md)：计划审查在流程中的位置
- [安全扫描](./security.md)：专门针对漏洞的审查
