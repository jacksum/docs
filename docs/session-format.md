---
description: "使用你自己的工具读取、移动、脱敏和验证 omp 保存的会话文件，而不破坏它们。omp 将每个会话保存为一个 JSONL 文件：每行一个 JSON 对象。"
---

<a id="session-format"></a>

# 会话格式

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/session-format) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 使用你自己的工具读取、移动、脱敏和验证 omp 保存的会话文件，而不破坏它们。

omp 将每个会话保存为一个 JSONL 文件：每行一个 JSON 对象。本页面向围绕这些文件编写工具的人员，例如导出工具、审计工具、迁移脚本和仪表板的开发者。如果你只是想恢复、重命名或共享会话，请参阅[会话](./sessions.md)。

会话文件包含模型看到和生成的所有内容：你的提示词、文件内容、命令输出、图像和推理。请将其视为敏感数据。在将文件复制到任何地方之前，请先阅读关于[移动](#move-a-session-to-another-machine)和[脱敏](#redact-a-session-before-you-share-it)的两个章节。

<a id="use-a-command-when-one-exists"></a>

## 有现成命令时，优先使用命令

大多数任务不需要你解析文件。

| 你想要 | 运行 |
| --- | --- |
| 将会话连同图像和产物一起移动到另一台机器 | `omp session pack <session> <out.tar>`，然后 `omp session unpack <archive.tar> --cwd <dir>` |
| 制作可附加到缺陷报告的副本 | `omp anonymize <session> -o <dir>` |
| 通过链接共享只读视图 | `omp share <session>` |
| 将会话导出为 HTML 页面 | `omp --export <session.jsonl>` |
| 重命名或移动项目文件夹，并保留其会话 | `omp mv <old-dir> <new-dir>` |
| 检查正在运行的 omp 是否正在写入某个会话 | `omp session lease --json -- <session-id>` |

`<session>` 是文件路径或会话 ID 的开头部分。

<a id="find-and-read-session-files"></a>

## 查找和读取会话文件

会话位于 omp 数据目录下，按项目分组：

```text
~/.omp/agent/sessions/<project>/<timestamp>_<session-id>.jsonl
```

```sh
find ~/.omp/agent/sessions -name '*.jsonl'
jq -c . ~/.omp/agent/sessions/<project>/<file>.jsonl | head
```

`<project>` 文件夹名称由项目路径派生。不要自行构造该名称，应改为搜索文件。配置档或自定义配置目录会改变根目录，而 `--session-dir` 会将会话存放在你指定的位置。

还有三个位置属于会话：

| 路径 | 内容 |
| --- | --- |
| 文件旁边的文件夹，名称与文件相同，但去掉 `.jsonl` | 会话的产物：保存的工具输出、子智能体会话和草稿。 |
| `~/.omp/agent/blobs/<sha256>` | 从 JSONL 中移出的图像数据。由所有会话共享。 |
| `~/.omp/agent/archive/sessions/` | 被 `omp gc` 压缩为 `.jsonl.gz` 的旧会话。解压其中一个即可得到原始 JSONL。 |

**读取正在运行的会话。** 会话运行期间，omp 会向文件追加内容。你可以随时读取，无需加锁。最后一行偶尔可能不完整；跳过它，稍后再读取。

**不要写入 omp 已打开的会话。** omp 预期自己是唯一的写入者。它可能在迁移或修复期间重写整个文件，也会就地更新第一行。如果你的工具必须修改会话，请先关闭 omp，并在副本上操作。

<a id="move-a-session-to-another-machine"></a>

## 将会话移动到另一台机器

使用 `omp session pack`。它会将 JSONL、产物文件夹以及会话引用的每张图像收集到一个归档中，而 `unpack` 会在另一台机器上将它们放到正确的位置：

```sh
# On the old machine
omp session pack ~/.omp/agent/sessions/<project>/<file>.jsonl /tmp/session.tar

# On the new machine; prints the new session file path
omp session unpack /tmp/session.tar --cwd ~/src/project
```

如果新机器上已经有该会话，且那里的副本已发生更改，`unpack` 会保留两者，并将传入的会话添加为一个分叉。移动后，`omp session moved <session> --to <label>` 会将旧副本标记为过期，因此以后恢复它时会启动一个分叉，而不是继续原始会话。

如果改为手动复制文件，请复制全部三个部分：

1. 停止打开该会话的 omp 进程。
2. 复制 `.jsonl` 文件，不要重新排列或重新格式化其中的行。
3. 复制它旁边的产物文件夹。
4. 复制文件引用的每个 blob。以下命令会列出它们：

```sh
grep -o 'blob:sha256:[a-f0-9]\{64\}' session.jsonl | sort -u
```

复制 JSONL 时如果没有复制其 blob，文件仍然可以解析，但图像会丢失。

头部存储绝对路径：`cwd`、`additionalDirectories`、`parentSession` 和 `previousSessionFiles`。复制文件时，这些路径不会被重写。如果会话的 `cwd` 已不存在，omp 会以你启动它时所在的目录打开该会话，并将另外三个路径视为历史记录。

<a id="redact-a-session-before-you-share-it"></a>

## 共享会话前先脱敏

先使用 `omp anonymize`。它会写出该会话及其子智能体会话的副本，其中消息内容被脱敏，结构和元数据得到保留，路径和字面值则被替换为一致的占位符标记：

```sh
omp anonymize 01a0285c -o ./bug-report
```

如果你手动脱敏，敏感数据不仅存在于可见的对话中，还可能存在于以下位置：

| 位置 | 可能包含的内容 |
| --- | --- |
| `message` 条目 | 提示词、文件内容、命令输出、工具参数、图像。 |
| 助手的 `thinking` 和 `redactedThinking` 块 | 模型推理，有时已加密，但仍与你的账户关联。 |
| `session_init` 条目 | 子智能体的完整系统提示词和任务。 |
| `custom` 和 `custom_message` 条目 | 扩展存储的任何内容。 |
| `model_usage` 条目 | 来自标题生成等辅助调用的简短提示词和回复。 |
| 头部和 `title_change` 条目 | 绝对路径和会话标题。 |
| `credential_pin` 条目 | 为会话提供服务的账户的哈希值。它不是秘密，但可以与已知账户匹配。 |
| blob 和产物文件夹 | 图像和完整工具输出。 |

编辑消息内容会产生副作用。它会使已签名的推理块失效，因此某些提供商会拒绝继续该会话。删除工具调用却保留其结果，或反过来，都会使对话失去配对关系。如果接收方只需要阅读会话，请共享 HTML 导出文件或匿名化副本。如果他们需要恢复会话，请保留每个 `id` 和 `parentId`，并将工具调用及其结果一起删除。

<a id="format-reference"></a>

## 格式参考

<a id="file-layout"></a>

### 文件布局

当前版本的 omp 写出的文件依次包含：

1. 一条 `title` 记录，包含换行符在内恰好为 256 字节；
2. 一个 `session` 头部；
3. 任意数量的条目。

旧文件直接以头部开头。空行不属于该格式。omp 会跳过无法解析的行，并在下次重写文件时丢弃该行，因此请在副本上修复损坏的文件。

<a id="title-record"></a>

### 标题记录

第一行将当前标题保存在固定宽度的槽位中，这样 omp 就能在不重写文件的情况下重命名会话。此处的 `pad` 值已缩短。

```json
{"type":"title","v":1,"title":"refactor importer","source":"user","updatedAt":"2026-05-14T10:14:22.000Z","pad":"          "}
```

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| `type` | `"title"` | 标识标题槽位。 |
| `v` | `1` | 标题记录的版本，与会话版本相互独立。 |
| `title` | 字符串 | 当前标题。可以为空，并会被截短以适应槽位。 |
| `source` | `"auto"` 或 `"user"` | 由谁选定标题。可选。 |
| `updatedAt` | 字符串 | 最后一次更改的 ISO 8601 时间。 |
| `pad` | 字符串 | 用于使该行保持 256 字节的空格。忽略此字段。 |

通过 `type: "title"` 和 `v: 1` 识别该记录，将其从条目流中移除，并使用它的 `title` 和 `source` 替代头部中的对应值。不要假定第一行就是头部。

<a id="session-header"></a>

### 会话头部

```json
{"type":"session","version":3,"id":"019700f1-1a2b-7c3d-8e4f-aabbccddeeff","timestamp":"2026-05-14T10:12:03.000Z","cwd":"/Users/me/src/api","additionalDirectories":["/Users/me/src/shared"],"title":"refactor importer","titleSource":"user"}
```

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| `type` | `"session"` | 标识头部。 |
| `version` | 数字 | 格式版本。当前文件的值为 `3`。缺失表示版本 1。 |
| `id` | 字符串 | 会话 ID。将其视为不透明值。 |
| `timestamp` | 字符串 | ISO 8601 创建时间。 |
| `cwd` | 字符串 | 保存会话时的绝对工作目录。 |
| `additionalDirectories` | 字符串数组 | 额外的工作区目录。可选。 |
| `title`, `titleSource` | 字符串 | 标题以及由谁选定。标题记录会覆盖这两个值。可选。 |
| `parentSession` | 字符串 | 此会话的来源：对于分叉，是会话 ID；对于复制到新文件的分支，是文件路径。可选。 |
| `continuationOf` | 字符串 | 当 omp 无法继续写入原始文件，因而由此文件延续同一对话时，设置为 `parentSession` ID。可选。 |
| `previousSessionFiles` | 字符串数组 | 此文件以前的绝对路径，在移动时记录。可选。 |
| `origin` | 字符串 | 当终端以外的客户端启动会话时设置。可选。 |
| `providerPromptCacheKey`, `taskPromptCacheKey` | 字符串 | 不透明的缓存标识。请保留它们；不要解读或自行编造。可选。 |
| `inheritedThroughEntryId`, `forkBaseline` | 字符串、对象 | 分叉的费用核算信息。请保留它们。可选。 |

`parentSession` 用于关联文件。它不保证另一个文件仍然存在。

<a id="entries-and-the-tree"></a>

### 条目与树

头部之后的每一行都是一个条目。所有条目共有以下字段：

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| `type` | 字符串 | 条目的种类。 |
| `id` | 字符串 | 条目 ID。通常为 8 个十六进制字符，但应将其视为不透明的非空字符串。 |
| `parentId` | 字符串或 `null` | 此条目所接续的条目。`null` 表示开始一个新根节点。 |
| `timestamp` | 字符串 | 条目保存时的 ISO 8601 时间。 |
| `runtime` | 对象 | 写入该条目的 omp 构建信息：`version`，有时还有 `commit`、`branch`、`label`。可选。 |
| `activeLeafId` | 字符串或 `null` | 见下文。可选。 |

该文件是日志，而不是扁平的对话。条目通过 `parentId` 形成树。从一个叶节点开始，沿着 `parentId` 追溯到 `null`，再将顺序反转，得到的链就是一段对话。具有相同父节点的两个条目是两个分支。[会话树](./session-tree.md)说明了用户如何创建它们。

要确定 omp 恢复时使用的分支，请查看文件中的最后一个条目：

- 如果它没有 `activeLeafId`，叶节点就是该条目。
- 如果它有 `activeLeafId`，叶节点就是具有该 ID 的条目。当 omp 将条目写入与用户所在分支不同的分支时，会设置此字段，例如记录延迟返回的后台调用用量时。`null` 表示没有叶节点。
- 如果文件中不存在该 ID，则使用没有 `activeLeafId` 的最新条目。

用户选中但从未添加内容的分支不会被记录。由于最后一行决定叶节点，因此重写文件时请保持行顺序。

健壮的读取器会检查重复 ID、不存在的父节点以及环。

<a id="message-entries"></a>

### 消息条目

一个 `message` 条目封装一条消息：

```json
{"type":"message","id":"1f9d2a0b","parentId":null,"timestamp":"2026-05-14T10:12:05.000Z","message":{"role":"user","content":[{"type":"text","text":"refactor the importer to stream"}],"timestamp":1778753525000}}
{"type":"message","id":"1f9d2b0c","parentId":"1f9d2a0b","timestamp":"2026-05-14T10:12:06.000Z","message":{"role":"assistant","content":[{"type":"text","text":"Reading the file first."},{"type":"toolCall","id":"toolu_01","name":"read","arguments":{"path":"src/importer.ts"}}],"api":"anthropic-messages","provider":"anthropic","model":"claude-sonnet-4-5","usage":{"input":1200,"output":45,"cacheRead":0,"cacheWrite":0,"totalTokens":1245,"cost":{"input":0.01,"output":0.01,"cacheRead":0,"cacheWrite":0,"total":0.02}},"stopReason":"toolUse","timestamp":1778753526000}}
{"type":"message","id":"1f9d2c0d","parentId":"1f9d2b0c","timestamp":"2026-05-14T10:12:07.000Z","message":{"role":"toolResult","toolCallId":"toolu_01","toolName":"read","content":[{"type":"text","text":"file contents"}],"isError":false,"timestamp":1778753527000}}
```

条目的 `timestamp` 是 ISO 字符串。消息自身的 `timestamp` 是 Unix 毫秒时间戳。

角色名称采用 camelCase，必须精确匹配。不存在 `tool_result` 角色。

| `message.role` | 主要字段 |
| --- | --- |
| `user` | `content`：字符串，或由 `text` 和 `image` 块组成的列表。 |
| `developer` | 与 `user` 结构相同。一个指令轮次。 |
| `assistant` | `content`：块列表。还有 `api`、`provider`、`model`、`usage` 和 `stopReason`。 |
| `toolResult` | `toolCallId`、`toolName`、`content`、`isError`。可选字段 `details`。 |
| `bashExecution` | 用户直接运行的 shell 命令：`command`、`output`、`exitCode`、`cancelled`、`truncated`。 |
| `pythonExecution` | 用户直接运行的 Python 代码片段：`code`、`output`、`exitCode`、`cancelled`、`truncated`。 |
| `fileMention` | 用户附加的文件：`files`，其中每项都有 `path` 和 `content`。 |
| `custom` | 来自扩展或 omp 自身的消息：`customType`、`content`、`display`。 |

`stopReason` 为 `stop`、`length`、`toolUse`、`error` 或 `aborted`。

内容块：

| 块 `type` | 出现位置 | 主要字段 |
| --- | --- | --- |
| `text` | 任何消息 | `text` |
| `image` | 任何消息 | `data`（base64，或 `blob:sha256:` 引用）和 `mimeType` |
| `thinking` | 助手 | `thinking`；一个不透明的 `thinkingSignature` |
| `redactedThinking` | 助手 | 不透明的 `data` |
| `toolCall` | 助手 | `id`、`name`、`arguments` |

工具调用是助手消息中的一个块，并不是独立的消息。通过 `toolCallId` 等于块的 `id`，将 `toolResult` 与其调用匹配。不要依赖两者彼此相邻。没有结果的调用可能仍在运行，也可能属于被中断的轮次，或者其结果位于另一个分支上。

助手消息和工具结果携带的字段比这里列出的更多，提供商也会添加自己的块类型。请保留所有无法识别的内容。

<a id="other-entry-types"></a>

### 其他条目类型

| `type` | 字段 | 含义 |
| --- | --- | --- |
| `model_change` | 作为 `provider/id` 的 `model`、`role?` | 模型已更改。缺少 `role` 表示 `default`。角色 `fallback`、`prewalk` 和 `temporary` 标识并非由任何已配置角色发起的切换。 |
| `thinking_level_change` | `thinkingLevel?`、`configured?` | 思考级别已更改。 |
| `service_tier_change` | `serviceTier` | 快速或慢速模式已更改。值为以模型系列为键的对象，或 `null`。 |
| `mode_change` | `mode`、`data?` | 某种模式（例如计划模式）已启动。`none` 表示该模式已结束。 |
| `compaction` | `summary`、`firstKeptEntryId`、`tokensBefore`、`shortSummary?`、`tokensAfter?`、`method?` | 上下文已压缩。旧条目仍保留在文件中；模型现在看到的是摘要以及从 `firstKeptEntryId` 开始的所有内容。 |
| `branch_summary` | `fromId`、`summary` | 用户离开的分支的摘要，存储在新分支上。 |
| `reset_boundary` | 无 | 由 `/clear` 写入。模型看不到它之前的任何内容。较早的条目仍保留在文件中。 |
| `label` | `targetId`、`label?` | 另一个条目上的书签。缺少 `label` 会将其移除。按文件顺序应用标签。 |
| `title_change` | `title`、`previousTitle?`、`source`、`trigger?` | 重命名记录。标题记录保存当前标题。 |
| `model_usage` | `purpose`、`provider`、`model`、`usage`、`stopReason`、`role?`、`duration?` | 不属于对话的模型调用所消耗的 token，例如生成标题。将其计入费用，但不要将其显示为一个轮次。 |
| `ttsr_injection` | `injectedRules` | 已注入的流式规则名称。 |
| `credential_pin` | `provider`、`hash` | 为会话提供服务的账户，以哈希值表示。 |
| `session_init` | `systemPrompt`、`task`、`tools` 等 | 子智能体会话的启动方式。 |

只有部分条目会改变模型看到的内容：消息、`custom_message`、两种摘要类型、`reset_boundary`，以及模型、模式和思考设置的更改。其余都是内部记录。

<a id="entries-written-by-extensions"></a>

### 扩展写入的条目

扩展使用两种条目类型存储数据：

```json
{"type":"custom","id":"a1b2c3d4","parentId":"1f9d2c0d","timestamp":"2026-05-14T10:12:08.000Z","customType":"com.example.review-state","data":{"approved":true}}
{"type":"custom_message","id":"b2c3d4e5","parentId":"a1b2c3d4","timestamp":"2026-05-14T10:12:09.000Z","customType":"com.example.policy","content":"Use the approved migration plan.","display":true,"details":{"policyVersion":2}}
```

| `type` | 是否发送给模型 | 字段 |
| --- | --- | --- |
| `custom` | 否 | `customType`、`data?` |
| `custom_message` | 是，除非 `excludeFromContext` 为 `true` | `customType`、`content`、`display`、`details?`、`attribution?`、`excludeFromContext?` |

`display` 表示终端 UI 是否显示该消息。如果你编写扩展，请为 `customType` 添加命名空间，在 `data` 或 `details` 内放入版本号，并忽略你不理解的版本。参阅[编写扩展](./extension-authoring.md)。

<a id="size-limits-and-blobs"></a>

### 大小限制和 blob

保存的内容不一定与模型看到的内容逐字节一致：

- 超过 500,000 个字符的字符串会被截断，并以 `[Session persistence truncated large content]` 结尾。提供商的已签名和已加密数据绝不会被截断。
- 长度为 1,024 个字符或更多的图像数据会被移到 blob 存储中。此时 `data` 字段包含 `blob:sha256:`，后跟 64 个小写十六进制字符，即原始图像字节的 SHA-256，同时也是 `~/.omp/agent/blobs/` 下的文件名。

拒绝不符合该模式的 blob 引用。绝不要将其后缀用作路径。

<a id="versions"></a>

### 版本

| 版本 | 变更 |
| --- | --- |
| 1 | 没有 `version` 字段。条目没有 `id` 或 `parentId`；文件是一条直线。 |
| 2 | 条目构成树。 |
| 3 | 消息角色 `hookMessage` 变为 `custom`。当前版本。 |

omp 打开旧文件时会在内存中升级它，并在下次保存时写入升级后的格式。因此，即使没有发生其他操作，恢复会话后文件也可能发生变化。如果遇到比你所知更新的版本，请保留你不理解的字段和条目类型，而不是丢弃它们。

<a id="validate-a-session-file"></a>

## 验证会话文件

报告问题；不要悄悄修复。

1. 每个非空行都能解析为 JSON 对象。
2. 如果第一个对象有 `type: "title"`，它也应有 `v: 1`。
3. 下一个对象具有 `type: "session"` 和字符串类型的 `id`。
4. `version` 缺失，或为 1、2、3。
5. 后续每个对象都具有字符串类型的 `type`、`id` 和 `timestamp`，以及值为字符串或 `null` 的 `parentId`。
6. 条目 ID 唯一，且每个非 null 的 `parentId` 都存在。
7. 从任意条目沿 `parentId` 追溯，最终都会到达 `null`，且不形成环。
8. 每个 `firstKeptEntryId`、`targetId` 和 `toolCallId` 都指向存在的内容。
9. 每个 blob 引用在 blob 存储中都有对应文件。

```sh
# Count entries by type
jq -r '.type' session.jsonl | sort | uniq -c

# The tree, in file order
jq -c 'select(.id and has("parentId")) | {type, id, parentId}' session.jsonl

# The text of the conversation in file order, all branches
jq -r 'select(.type == "message") | .message
       | "\(.role): \([.content] | flatten | map(select(type == "string" or .type == "text") | (.text? // .)) | join(" "))"' session.jsonl
```

<a id="what-the-file-does-not-contain"></a>

## 文件不包含的内容

- 仍在流式输出的内容。消息在完整后才会写入。
- 用户已选中但尚未添加内容的分支。
- 凭据。登录信息和 API 密钥存储在其他位置；参阅[凭据与秘密](./secrets.md)。
- 你的设置、扩展和工具实现。在另一台机器上恢复的会话会使用那台机器的配置运行。
- 提示词历史和空闲回顾，omp 将它们保存在单独的数据库中。
- 发送给模型的确切上下文。omp 每次都会根据条目重建上下文，而且规则可能随版本变化。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
| --- | --- |
| `jq` 在正在运行的会话的最后一行失败 | 该行仍在写入。跳过它或重试。 |
| 会话在非预期的分支上打开 | 检查文件的最后一行及其 `activeLeafId`；这决定了叶节点。 |
| 复制会话后图像丢失 | 复制引用的 blob，或使用 `omp session pack`。 |
| 恢复会话后，其文件大小或第一行发生变化 | omp 升级了旧格式或更新了标题记录。这是正常现象。 |
| 你恢复的会话文件旁出现了第二个文件，带有新的会话 ID | 另一个 omp 进程正在写入该会话，因此当前进程在新文件中继续。新头部的 `parentSession` 指明原始会话。 |
| 编辑会话后，提供商拒绝接受它 | 某个已签名的推理块不再匹配。恢复原始文件，或改用其他模型继续。 |

<a id="related"></a>

## 相关内容

- [会话](./sessions.md)：从 UI 恢复、命名、移动和共享会话
- [会话树](./session-tree.md)：如何创建和浏览分支
- [哪些内容会离开你的机器](./privacy.md)：会话数据会发送到哪里
- [RPC](./rpc.md)：通过协议读取正在运行的会话的消息和条目
