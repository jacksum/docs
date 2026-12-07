---
description: "编写一次就能奏效的提示词，可靠地验证更改，并让长会话始终保持专注。使用 omp 取得良好结果，靠的与其说是巧妙的措辞，不如说是明确的约束、切实的验证步骤和干净的上下文。"
---

<a id="best-practices"></a>

# 最佳实践

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/best-practices) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 编写一次就能奏效的提示词，可靠地验证更改，并让长会话始终保持专注。

使用 omp 取得良好结果，靠的与其说是巧妙的措辞，不如说是明确的约束、切实的验证步骤和干净的上下文。无论是小修复还是多文件重构，这些习惯都能节省轮次。

<a id="write-prompts-with-four-parts"></a>

## 用四个部分编写提示词

包含**目标**、**上下文**、**约束**和**完成条件**的提示词，通常能让任务一次完成，而不是反复四次。

较弱的提示词：

```text
Fix the retry bug in the HTTP client.
```

较强的提示词：

```text
Fix the retry bug where 429 responses ignore the Retry-After header.
Context: client code is in src/http/client.ts and tests are in test/http/client.test.ts.
Constraints: keep the public fetchWithRetry signature unchanged and do not add dependencies.
Done when: a new test covers both delta-seconds and HTTP-date Retry-After headers and `bun test test/http/client.test.ts` passes.
```

你不需要粘贴文件内容，只需为 omp 指明正确的范围，并说明哪些内容不能更改。

<a id="plan-before-large-changes"></a>

## 大规模更改前先规划

只要任务涉及多个文件、更改 schema 或 API，或者存在多种可行设计，就使用[规划模式](./plan.md)（`/plan` 或 `Alt+Shift+P`）。

在规划模式下，omp 会检查仓库而不编辑文件，并编写具体的计划供你审阅。在一份 20 行的计划中发现错误假设只需几秒钟；撤销分布在十个文件中的编辑则需要几分钟。你批准计划后，omp 会逐步实施。

对于适合由更强的规划模型和更快的实现模型协作完成的任务，启用 [Prewalk](./prewalk.md)，让你的 `plan` 模型自动与你日常使用的编码模型配合。

<a id="keep-standing-instructions-in-context-files"></a>

## 将长期适用的指令保存在上下文文件中

不要在每个提示词中重复相同的构建命令、风格规则或架构上的特殊之处。运行 `/init` 来起草初始的 `AGENTS.md`，或者创建 `.omp/AGENTS.md` 来记录项目背景，并创建 `.omp/RULES.md` 来记录每个轮次都必须遵守的简短规则（包括子智能体中的轮次）。

保持上下文文件简洁。`AGENTS.md` 中的每一行都会在每个轮次发送：

| 放在这里… | 适用情况… |
|---|---|
| [上下文文件](./context-files.md)（`AGENTS.md`、`RULES.md`） | 规则适用于仓库中几乎所有任务 |
| [技能](./skills.md) | 工作流较为详细，而且只是偶尔需要（迁移、发布检查清单） |
| [流式规则](./ttsr.md) | 模型不断重复某个特定错误，并且只应在错误发生时纠正 |
| [提示词模板](./prompt-templates.md) | 你会反复运行同一个参数化提示词 |

<a id="verify-every-change"></a>

## 验证每一项更改

绝不要止步于“看起来没问题”。给 omp 一项快速的本地检查来运行，例如有针对性的单元测试、类型检查或代码检查器目标，而不是每次编辑后都运行整个测试套件。

在完成一项更改之前：

- 打开 `/git`，查看分栏差异并暂存差异块，或运行 `/review`，自动审查本地差异或拉取请求。
- 当你在同一工作树中与自己的编辑或其他工具并行工作时，运行 `/commit`：它只会暂存并提交 omp 及其子智能体所做的更改。
- 如果检查失败，让 omp 读取失败输出并修复根本原因，而不是围绕表面症状打补丁。

参见[代码审查](./review.md)和[提交与 git](./commit.md)。

<a id="delegate-when-work-actually-splits"></a>

## 只有工作确实可以拆分时才委派

让主会话专注于一条工作线，并将旁支任务分派出去：

- **快速询问支线问题，不使上下文杂乱：**使用 `/btw`（或以 `?` 开头发送消息），获得不会进入主会话记录的回答；或使用 `/tan` 进行简短的探索性支线讨论。
- **并行开展独立工作：**让 omp 将独立的调查或编辑任务分派给多个[子智能体](./subagents.md)（例如，并行审计三个包）。按 `Alt+A` 打开 Agent Hub，查看进度或引导执行任务的智能体。
- **客观、无人值守的迭代：**当你有测试套件或基准测试等能自动判定通过或失败的命令时，使用[目标与循环](./goal.md)（`/goal` 或 `/loop --until <command>`）。
- **持续获取第二意见审查：**在敏感重构中启用 [Advisor](./advisor.md)，让第二个模型在你工作时指出遗漏。

<a id="match-the-model-to-the-task"></a>

## 根据任务选择模型

你不需要在每个轮次都使用最慢、最昂贵的模型：

- 使用 `/switch`（`Alt+P`）为当前会话切换模型，而不更改全局默认设置（`/model` 或 `Alt+M`）。
- 按 `Shift+Tab` 或运行 `/effort`，在困难的调试任务中提高推理强度，在机械性编辑中降低推理强度。
- 切换 `/fast` 或 `/ultrafast` 以快速迭代，需要更深入的推理角色时则切换 `/slow`。
- 使用 `/modelpreset` 保存角色和思考级别的组合，以便用一条命令切换配置。
- 当你希望仅为当前轮次增强能力时，可以直接在提示词中使用单个词的**魔法关键词**，例如用 `ultrathink` 获得最高推理强度，用 `chillax` 将推理投入降至最低，或用 `orchestrate` 进行多智能体调度。完整列表及其开关方法请参见[提示词模板与关键词](./prompt-templates.md)。

参见[模型与角色](./roles.md)和[速度、用量与成本](./usage.md)。

<a id="keep-sessions-lean"></a>

## 保持会话精简

冗长、漫无目的的会话记录会削弱模型的专注度，并增加每个轮次的成本。

- **每个会话只做一项任务：**转向不相关的任务时，使用 `/new` 重新开始（或使用 `/clear` 丢弃上下文但保留会话）。
- **尽早压缩或交接：**自动上下文压缩会在上下文窗口填满之前启动（对于百万 token 模型，触发阈值上限为 690,000 token），但在完成一个里程碑后立即运行 `/compact` 或 `/handoff`，比等到达到限制时能得到更清晰的摘要。
- **回退走不通的尝试，而不是争辩：**如果某条分支走错了，打开 `/tree`，跳回最后一个正确的轮次，并用更明确的约束重试。失败的尝试会从当前上下文中消失，但仍保存在历史记录中。

<a id="related"></a>

## 相关内容

- [规划模式](./plan.md)：在更改任何代码之前审阅并完善实施计划。
- [提示词模板与关键词](./prompt-templates.md)：可复用的斜杠命令和魔法关键词（`ultrathink`、`chillax`、`orchestrate`、`workflowz`、`jevify`）。
- [上下文与上下文压缩](./context.md)：管理上下文大小、上下文压缩方法和干净的交接。
- [会话树](./session-tree.md)：回退错误并分叉尝试其他方案，同时保留历史记录。
