---
description: "查看上下文窗口中有哪些内容，让自动上下文压缩保持长会话顺畅运行，并有针对性地使用 /compact、/handoff 和 /shake。"
---

<a id="context--compaction"></a>

# 上下文与上下文压缩

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/context) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 查看上下文窗口中有哪些内容，让自动上下文压缩保持长会话顺畅运行，并有针对性地使用 /compact、/handoff 和 /shake。

每个模型的上下文窗口都是有限的。在长会话中，文件读取、命令输出和对话轮次最终会将其填满。自动上下文压缩默认启用，因此 omp 无需手动干预即可持续工作。

随时查看当前用量和生效的上下文压缩阈值：

```text
/context
```

当会话已经进行过上下文压缩时，状态行中的上下文用量指示器还会显示已压缩的次数。

<a id="what-fills-the-context"></a>

## 哪些内容占用上下文

当前上下文窗口包含：

- 系统提示词、已加载的上下文文件（`AGENTS.md`、`CLAUDE.md`），以及已启用的工具/技能列表。
- 对话消息、工具调用和推理块。
- 工具输出，包括文件内容、命令日志和搜索结果。
- 附加的图像（以及运行过 `snapcompact` 时生成的位图归档帧）。

如果提供商提供更大的标称上下文窗口（可能收取更高费用），要选择使用它们，请切换 `/extended-context [on|off|status]` 或设置 `extendedContext: true`（默认值为 `false`）。

<a id="how-automatic-compaction-works"></a>

## 自动上下文压缩的工作原理

在调用上下文压缩方法之前，omp 会自动裁剪重新读取的文件的过时副本（`compaction.supersedeReads`，默认值为 `true`），并省略已使用且不含有用内容的结果，例如空搜索结果或超时的等待结果（`compaction.dropUseless`，默认值为 `true`）。

如果用量仍超过触发阈值，omp 会按顺序遍历 `compaction.methodOrder`，并在某个方法不可用或失败时尝试下一个方法。默认顺序为：

1. `remote`：当当前路由支持时，使用提供商原生的服务端上下文压缩。
2. `snapcompact`：针对具备视觉能力的模型，在本地将较早的历史记录归档为高密度位图图像，不发起摘要请求。
3. `handoff`：生成结构化的接续简报，涵盖目标、决策、进展和后续步骤。
4. `shake`：将符合条件的大体积工具输出和大型内容块替换为简短、可恢复的 `local://N.log` 溢出引用，不调用模型。
5. `soft`：在本地使用模型总结较早的历史记录。

无论哪种方法成功，omp 都会原样保留最近的轮次（保留量由 `compaction.keepRecentTokens` 指定，默认值为 `20000`），仅替换模型当前上下文窗口中较早的历史记录。常规上下文压缩绝不会删除已保存的会话历史记录，仍可在[会话树](./session-tree.md)中浏览较早的轮次。

<a id="current-trigger-rules"></a>

### 当前触发规则

- **默认规则（`thresholdPercent: -1`、`thresholdTokens: -1`）**：omp 在用量达到当前模型的**上下文窗口减去预留量，且不超过 690,000 个 token** 时进行上下文压缩。因此，百万 token 模型默认会在 690K token 时进行上下文压缩，而不是等到 1M。
- **预留量大小**：未设置 `compaction.reserveTokens` 时，omp 会预留 16,384 个 token 或窗口的 15%，取两者中较大者（较小的窗口使用按比例计算的预留量）。
- **显式覆盖**：`compaction.thresholdTokens`（固定 token 数）会覆盖 `compaction.thresholdPercent`。`compaction.modelThresholds` 中的各模型条目（也可在 `/models` 中编辑）会针对精确的 `provider/model-id` 匹配或 `provider/*` 前缀匹配覆盖全局阈值。
- **检查时机**：某个轮次超过阈值之后、长时间工具循环中的安全轮次内边界处（`compaction.midTurnEnabled: true`）、从上下文溢出或输出不完整中恢复时（随后自动重试），以及可选的空闲期间（`compaction.idleEnabled: false`）。

默认情况下，`compaction.asyncEnabled: true` 会在即将达到阈值时预先准备符合条件的摘要，以缩短暂停时间；`compaction.autoContinue: true` 会在轮次结束后因达到阈值而进行的上下文压缩完成后自动继续。

<a id="what-you-see-on-screen"></a>

### 屏幕上的显示

上下文压缩期间，omp 会显示状态指示器；按 `Escape` 可取消。完成后，对话记录中会出现一条细分隔线，例如 `soft-compacted`、`remote-compacted` 或 `handed-off`，同时显示减少的 token 数。压缩前的轮次默认折叠在分隔线后方（`display.collapseCompacted: true`）；按 `Ctrl+O` 可展开并阅读摘要。

<a id="manual-recovery-compact-handoff-and-shake"></a>

## 手动恢复：`/compact`、`/handoff` 和 `/shake`

根据遇到的问题，选择满足需求的最轻量命令：

| 情况 | 命令 | 执行效果 |
| --- | --- | --- |
| 你想腾出更多空间，或想引导哪些内容被保留 | `/compact [focus]` | 使用 `compaction.methodOrder`（回退到 `soft`）压缩较早的上下文，插入分隔线，然后等待你的下一条提示词。 |
| 你想在本次操作中使用某个特定方法 | `/compact <soft\|remote\|snapcompact\|handoff> [focus]` | 运行该方法一次，不更改已保存的设置（`snapcompact` 不接受重点说明文本）。 |
| 你要进入新阶段，并希望获得结构化简报 | `/handoff [focus]` | `/compact handoff` 的别名：在后台生成结构化的接续简报，并**就地压缩当前会话**。 |
| 大体积命令日志、图像或推理内容挤占了窗口 | `/shake [elide\|images\|thinking]` | 就地移除选中的大体积内容，不总结对话。 |
| 你希望在同一会话中从空白上下文开始 | `/clear` | 就地丢弃当前对话上下文，同时保留会话 ID 和文件。 |

在轮次以流式方式输出时，你可以使用后续消息按键（`Ctrl+Q` 或 `Ctrl+Enter`）将 `/compact` 加入队列，以便智能体一交出控制权就运行上下文压缩。即使 `compaction.enabled` 为 `false`，手动执行 `/compact`、`/handoff` 和 `/shake` 仍然有效。

<a id="direct-a-compaction-with-focus-text"></a>

### 使用重点说明文本引导上下文压缩

当某条线索比其他内容更重要时，在 `/compact` 或 `/handoff` 后添加自然语言指令：

```text
/compact Preserve the API decisions, unresolved test failure, and exact next steps. Treat benchmark runs as disposable.
```

<a id="structured-checkpoints-with-handoff"></a>

### 使用 `/handoff` 创建结构化检查点

当你需要面向任务的简报（目标、已完成工作、关键决策、约束、后续步骤）时，可在自然的阶段边界处使用 `/handoff`，例如从调查转向实现，或暂停后返回时：

```text
/handoff Preserve the failing test output, hypotheses ruled out, and the next two files to update.
```

> **注意：**尽管名称如此，`/handoff` 会**就地压缩当前会话**。你的会话 ID、标题和分支保持不变，默认不会打开新会话或保存 Markdown 文件（`compaction.handoffSaveToDisk: true` 仅为*自动*交接保存 Markdown 产物）。要启动单独的会话，请使用[会话](./sessions.md)中的 `/fork` 或 `/new`。

由于 `/handoff` 在后台准备摘要，因此不会突然中断正在运行的轮次。生成期间按 `Escape` 可取消，且不会修改上下文。

<a id="drop-bulk-without-summarizing-shake"></a>

### 移除大体积内容而不生成摘要（`/shake`）

| 命令 | 移除的内容 | 恢复方式 |
| --- | --- | --- |
| `/shake` 或 `/shake elide` | 符合条件的工具输出和大型围栏代码块/XML 块 | 在持久化会话中保存到可恢复的 `local://N.log` 溢出文件。 |
| `/shake images` | 当前上下文中的图像块 | 无法恢复（不创建溢出文件）。 |
| `/shake thinking` | 已存储且提供商原生重放不需要的推理块 | 无法恢复（不创建溢出文件）。 |

如果被 `/shake elide` 移除的某个结果之后变得重要，可以让 omp 读取其占位符中的 `local://N.log` 引用。

<a id="configure-compaction"></a>

## 配置上下文压缩

默认设置适用于大多数会话。要调整阈值或启用空闲上下文压缩，请使用 **Context → Compaction** 下的 `/settings`、`omp config set` 或 `config.yml`：

```yaml
compaction:
  enabled: true
  idleEnabled: true
  idleThresholdTokens: 200000
  idleTimeoutSeconds: 300
  modelThresholds:
    anthropic/claude-opus-*: 500000
```

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `compaction.enabled` | `true` | 启用自动上下文维护。`false` 时，手动命令仍然可用。 |
| `compaction.methodOrder` | `[remote, snapcompact, handoff, shake, soft]` | 自动维护所用的有序回退列表。 |
| `compaction.thresholdPercent` | `-1` | 以百分比（1-99）指定触发阈值。`-1` 使用窗口减去预留量，上限为 690K token。 |
| `compaction.thresholdTokens` | `-1` | 为正值时，使用固定 token 数作为触发阈值；覆盖 `thresholdPercent`。 |
| `compaction.modelThresholds` | `{}` | 按模型将 `provider/model-id` 或 `provider/*` 映射到 token 基数（`500000`）、固定触发阈值（`"f500000"`）或百分比（`"80%"`）。 |
| `compaction.reserveTokens` | 未设置 | 基于预留量计算阈值时使用的余量（默认值：16,384 与窗口的 15% 中的较大者）。 |
| `compaction.summaryMaxTokens` | 未设置 | 生成摘要的输出 token 上限（未设置时，上限为 `min(0.8 * reserve, 16384)`）。 |
| `compaction.keepRecentTokens` | `20000` | 上下文压缩后原样保留的近期对话的大致数量。 |
| `compaction.midTurnEnabled` | `true` | 在长时间工具循环中的安全边界处检查阈值。 |
| `compaction.asyncEnabled` | `true` | 在即将达到阈值时预先准备符合条件的摘要。 |
| `compaction.autoContinue` | `true` | 在轮次结束后因达到阈值而进行的维护完成后自动继续。 |
| `compaction.idleEnabled` | `false` | 当上下文超过 `idleThresholdTokens` 时，在空闲期间进行上下文压缩。 |
| `compaction.idleThresholdTokens` | `200000` | 空闲上下文压缩所需的最小上下文大小。 |
| `compaction.idleTimeoutSeconds` | `300` | 进行上下文压缩前的空闲延迟（对于有效期为 1 小时的提示词缓存，改为在缓存即将过期时进行上下文压缩）。 |
| `compaction.supersedeReads` | `true` | 重新读取文件后，裁剪其较早的副本。 |
| `compaction.dropUseless` | `true` | 省略已使用且标记为无有效事件的工具结果（空搜索结果、超时的等待结果）。 |
| `compaction.handoffSaveToDisk` | `false` | 为*自动*交接将 Markdown 交接文件保存到会话产物中。 |
| `compaction.handoffTimeoutSeconds` | `0` | 生成交接内容的实际时间超时限制，单位为秒（`0` 表示禁用）。 |
| `contextPromotion.enabled` | `false` | 发生溢出时，在压缩前升级到模型的更大上下文目标。 |
| `extendedContext` | `false` | 在支持的情况下使用更大的标称上下文窗口（可能收取更高费用）。 |
| `display.collapseCompacted` | `true` | 在实时对话记录中，将压缩前的历史记录折叠到分隔线后方。 |

<a id="keep-sessions-lean"></a>

## 保持会话精简

- **为不相关的工作启动 `/new` 或 `/clear`。** 与压缩不相关的历史记录相比，全新的上下文更快、更便宜，也更专注。
- **不要让旁支话题进入主线程。** 对于简短的附带问题，使用 `?`（`/btw`）；对于旁支修复，使用 `/tan`。
- **不让模型看到本地检查内容。** 运行仅供自己查看结果的命令时，使用 `!!` 和 `$$`。
- **委派会产生大量输出的调查工作。** 子智能体承接大型搜索和测试日志，仅返回简明摘要。
- **先清理，再压缩。** 如果唯一的问题是一份巨大的构建日志，`/shake` 可以腾出空间，而不总结你的对话。
- **在阶段边界进行交接。** 在探索与实现之间运行 `/handoff <focus>`，让决策保持清晰。
- **保持常驻指令简短。** 将偶尔使用的工作流放入[技能](./skills.md)，而不是把所有内容都塞进 `AGENTS.md`。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
| --- | --- |
| 自动上下文压缩未触发 | 运行 `/context`，检查估算用量与解析后的阈值，并确认 `compaction.enabled` 为 `true`。请记住，`compaction.idleEnabled` 的默认值为 `false`。 |
| `/compact` 提示会话太小或已经压缩 | 最新边界之前没有足够的较早历史记录。继续工作，稍后再压缩。 |
| `snapcompact` 失败 | Snapcompact 需要具备视觉能力的模型，以及覆盖文本所用字符的字体。请改为运行 `/compact soft` 或 `/compact remote`。 |
| 压缩后上下文仍接近满载 | 运行 `/shake` 清除大体积输出或图像，降低 `compaction.keepRecentTokens`，或运行 `/compact soft` 并指定明确、集中的重点。 |
| 某个重要的早期细节丢失 | 在上下文压缩分隔线上按 `Ctrl+O` 查看摘要，或打开 `/tree`，重新查看压缩前的完整历史记录。 |
| `/handoff` 失败或超时 | 阅读报告的提供商错误；原始上下文保持完整。凭据或网络恢复后重试，或增大 `compaction.handoffTimeoutSeconds`。 |

<a id="related"></a>

## 相关内容

- [会话](./sessions.md)：启动全新会话、创建分叉、导出，以及清理已保存的历史记录。
- [会话树](./session-tree.md)：重新查看上下文压缩边界之前的轮次，或切换分支。
- [记忆](./memory.md)：跨不同会话存储持久事实。
- [上下文文件](./context-files.md)：保持 `AGENTS.md` 和常驻指令精简。
