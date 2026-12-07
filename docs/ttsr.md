---
description: "在模型写出某个特定错误时捕捉它，将纠正指令交给模型，让它再试一次。流式规则会监视模型写出的内容，包括回复和工具调用的参数，查找你定义的模式。"
---

<a id="stream-rules"></a>

# 流式规则

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/ttsr) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 在模型写出某个特定错误时捕捉它，将纠正指令交给模型，让它再试一次。

流式规则会监视模型写出的内容，包括回复和工具调用的参数，查找你定义的模式。当模式出现时，omp 会停止输出，将你的纠正指令交给模型，并让它从那里继续。错误的编辑会在触及你的文件之前被阻止。

对于能通过文本识别的错误，可以使用流式规则：禁用的函数、危险的 shell 标志，或模型反复使用的措辞。在触发之前，规则不会占用上下文。对于适用于所有任务的指导，请改用[上下文文件](./context-files.md)。

在设置和命令行中，这项功能称为 TTSR，即 time-traveling stream rules（时间回溯流式规则）的缩写。

<a id="write-your-first-rule"></a>

## 编写你的第一条规则

在项目中创建 `.omp/rules/no-force-push.md`：

```md
---
description: Block force pushes
condition: 'git push.*--force(?!-with-lease)'
scope: tool:bash
---

Do not force-push. If the remote has diverged, stop and tell the user what
differs. Use `--force-with-lease` only when the user asks for it.
```

文件名就是规则名称。frontmatter 指定规则何时触发：`condition` 是一个正则表达式，`scope` 将其限定于 `bash` 工具。正文是模型收到的纠正指令。保持简短，并说明应该改为怎么做。

运行 `/new` 来加载规则。下次模型开始发出 `git push --force` 命令时，omp 会在调用执行之前将其停止，模型会按照你的指令重试。

<a id="let-omp-write-the-rule"></a>

### 让 omp 编写规则

当模型刚刚做了一件你希望它以后再也不要做的事时，描述这件事：

```text
/omfg stop adding "as any" casts to make type errors go away
```

omp 会根据你的反馈起草一条规则，用最近的对话检查它，并询问保存位置：**此项目 (.omp/rules)** 或 **全局，所有项目 (~/.omp/agent/rules)**。一旦你看到 **Saved TTSR rule to** 及其后的路径，规则就已生效。

<a id="where-rules-go"></a>

## 规则存放位置

| 作用域 | 位置 |
|---|---|
| 项目 | 启动 omp 的目录中的 `.omp/rules/<name>.md` |
| 用户 | `~/.omp/agent/rules/<name>.md` |

文件可以以 `.md` 或 `.mdc` 结尾。omp 还会读取项目目录和主目录中的 `.agents/rules/` 和 `.agent/rules/`，插件也可以附带规则。

如果两条规则同名，项目规则优先于用户规则。规则会在会话开始时读取，并在执行 `/new` 和 `/clear` 时重新读取。

<a id="test-a-rule"></a>

## 测试规则

在依赖规则之前，先从 shell 中检查它：

```sh
omp ttsr test --rule .omp/rules/no-force-push.md \
  --source tool --tool bash 'git push origin main --force'
```

规则应显示为已触发。`--source`、`--tool` 和 `--path` 描述文本将出现的位置，因为 `scope` 取决于它们。

| 命令 | 作用 |
|---|---|
| `omp ttsr list` | 列出所有已启用的规则及其触发条件、作用域和源文件。 |
| `omp ttsr test '<text>'` | 报告文本触发了哪些规则。添加 `--verbose` 可查看其他规则未触发的原因。 |
| `omp ttsr test <file>` | 将文件内容视为模型正在写出的内容进行测试。 |
| `omp ttsr scan [dir]` | 查找已匹配规则的现有文件。添加 `--rule <file>` 可针对一条规则进行扫描。 |

<a id="what-happens-when-a-rule-fires"></a>

## 规则触发时会发生什么

默认情况下，一旦匹配，就会立即中断模型。

1. omp 停止响应。匹配的工具调用不会执行。
2. 对话记录显示 **Injecting rule:** 和规则名称。
3. 部分输出会被丢弃，规则正文会交给模型。
4. 模型在参考纠正指令的情况下编写新的响应。

规则本身不会替换任何内容。它会告诉模型哪里出了错，由模型进行重写。请将正文写成指令，而不是 diff。

<a id="when-rules-are-checked"></a>

## 何时检查规则

规则的触发方式决定了 omp 何时检查它，以及它是否能中断模型。

| 触发条件 | 检查时机 | 能否中断 |
|---|---|---|
| `condition`，正则表达式 | 文本流式输出期间，检查回复和工具调用参数 | 能 |
| `astCondition`，代码结构模式 | 编辑或写入调用完成后、执行前 | 能，通过阻止调用 |
| `question`，是非问题 | 回复、推理块或工具调用完成后 | 不能 |

对于因触发条件或 `interruptMode` 而无法中断的规则，会在输出结束时检查一次，而不是在输出期间检查。omp 仍会传递其纠正指令：

- 对于工具调用，调用会执行，纠正指令会随工具结果一起到达。
- 对于回复文本，回复会完成，随后纠正指令会作为一条隐藏消息发送，模型会对其作答。

omp 还会在每个回复、推理块和工具调用结束时执行最终检查，以免遗漏跨越多行的模式。

<a id="choose-what-a-rule-watches"></a>

## 选择规则监视的内容

如果没有 `scope`，规则会监视回复文本和所有工具调用，但不会监视模型的推理。设置 `scope` 可缩小范围：

| 作用域 | 监视内容 |
|---|---|
| `text` | 回复文本。 |
| `thinking` | 模型的推理，前提是提供商会展示它。 |
| `tool` | 所有工具调用。 |
| `tool:bash` | 按名称指定的一个工具。 |
| `tool:edit(*.ts)` | 一个工具，仅限匹配 glob 的文件。 |

使用 YAML 列表或逗号分隔的字符串列出多个作用域：

```yaml
scope: "tool:edit(*.rs), tool:write(*.rs)"
```

对于编辑和写入工具，omp 匹配的是正在添加的代码，而不是工具的原始参数。文件中已有且未在调用中重复出现的代码对规则不可见。

缩小作用域很重要。监视所有内容的规则会因讨论、日志和无关代码而触发。

<a id="interrupt-or-only-remind"></a>

## 中断还是仅提醒

`interruptMode` 设置匹配是否会停止模型。将它放在规则的 frontmatter 中，或设置 `ttsr.interruptMode` 以应用于所有规则。

| 值 | 行为 |
|---|---|
| `always` | 任何匹配都会停止模型。这是默认值。 |
| `prose-only` | 在回复文本和推理中停止模型。让工具调用完成，然后提醒。 |
| `tool-only` | 停止工具调用。让回复文本完成，然后提醒。 |
| `never` | 从不停止。在输出结束后传递纠正指令。 |

对于完成编辑也无害的风格规则，使用 `never`。不要将它用于必须禁止执行的操作。

<a id="let-a-rule-fire-more-than-once"></a>

## 让规则多次触发

默认情况下，一条规则在每个会话中只触发一次，恢复会话也不会让它重新进入可触发状态。可在某条规则的 frontmatter 中使用 `repeatMode` 来更改该规则的行为，或通过 `ttsr.repeatMode` 设置更改所有规则的行为。

| 值 | 行为 |
|---|---|
| `once` | 每个会话触发一次。这是默认值。 |
| `after-gap` | 在完成 `ttsr.repeatGap` 个轮次后再次触发。 |
| `always` | 每个轮次最多触发一次。仅可用于规则的 frontmatter。 |

<a id="ask-a-question-instead-of-matching-text"></a>

## 提出问题，而不是匹配文本

有些错误没有固定措辞。带有 `question` 的规则由模型评判：

```md
---
description: Catch unverified claims that tests pass
question: "Does the reply claim tests pass without showing that they were run?"
scope: text
---

Do not say tests pass unless you ran them in this session. Run them, or say
that they have not been run.
```

在作用域内的每次回复或工具调用之后，omp 会将问题发送给 `judge` 角色所使用的模型。回答“是”时，该规则会作为警告传递。由模型评判的规则永远不会中断。

每次输出都进行评判会消耗一次模型调用，因此由 `ttsr.judge` 设置控制。使用默认值 `auto` 时，只有当 `judge` 角色指向专用评判模型时，omp 才会进行评判。将其设为 `on`，可使用该角色解析到的任何模型进行评判；或设为 `off`，以禁用由模型评判的规则。有关角色，请参阅[模型与角色](./roles.md)。

为由模型评判的规则添加 `condition`，可仅在模式先匹配时才提出问题。

<a id="more-examples"></a>

## 更多示例

匹配代码结构而不是文本。`astCondition` 接受 ast-grep 模式，并对编辑和写入调用运行：

```md
---
description: Do not cast to any
astCondition:
  - "$VALUE as any"
scope: "tool:edit(*.ts), tool:write(*.ts)"
---

Keep the real type. Narrow it or model it instead of casting to `any`.
```

每个发生匹配的轮次都进行提醒，但不中断：

```md
---
description: No filler openers
condition: "(?im)^(great question|you're absolutely right)"
scope: text
interruptMode: never
repeatMode: always
---

Start with the answer. Do not open with praise or agreement.
```

仅将规则应用于主会话，使子智能体不受中断。在 `agents` 中，`main` 是顶层会话；其他任何名称都是子智能体，例如 `scout`：

```md
---
description: Do not leave TODO comments in code
condition: "TODO"
scope: "tool:edit, tool:write"
agents: main
---

Finish the work instead of leaving a TODO. If something is out of scope, say so
in your reply.
```

<a id="built-in-rules"></a>

## 内置规则

omp 附带了一组针对 Go、Rust 和 TypeScript 代码中常见错误的规则。它们的名称以 `go-`、`rs-` 和 `ts-` 开头。它们都只提醒，从不中断。运行 `omp ttsr list` 可查看这些规则。

按名称关闭某条规则，或关闭整组规则：

```sh
omp config set ttsr.disabledRules '["ts-no-any"]'
omp config set ttsr.builtinRules false
```

`ttsr.disabledRules` 也适用于你自己的规则。

<a id="rule-frontmatter"></a>

## 规则 frontmatter

| 字段 | 作用 |
|---|---|
| `description` | 一行摘要，在列出规则时显示。 |
| `condition` | 一个正则表达式或一个列表。任意一个匹配都可触发。使用 JavaScript 语法；开头的 `(?i)`、`(?m)` 或 `(?s)` 用于设置标志。 |
| `astCondition` | 一个 ast-grep 模式或一个列表。对具有已知扩展名的文件的编辑和写入调用运行。 |
| `question` | 提交给评判模型的是非问题。 |
| `scope` | 规则监视的位置。参见上表。 |
| `globs` | 文件模式。仅当工具调用涉及匹配的文件时，规则才适用。 |
| `interruptMode` | 此规则的 `always`、`prose-only`、`tool-only` 或 `never`。 |
| `repeatMode` | 此规则的 `once`、`after-gap` 或 `always`。 |
| `agents` | 规则适用的智能体名称或模式。省略此项则适用于所有智能体。 |

规则至少需要包含 `condition`、`astCondition` 或 `question` 中的一项，才能成为流式规则。不包含这些字段的规则文件采用不同的工作方式：带有 `alwaysApply: true` 时，其正文会在每次请求中发送；仅带有 `description` 时，模型会看到名称和描述，并在认为相关时读取正文。

<a id="settings"></a>

## 设置

在 `/settings` 中，依次进入 **Context（上下文）** 和 **Rules (TTSR)（规则 (TTSR)）** 可找到这些设置。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `ttsr.enabled` | `true` | 开启或关闭流式规则。 |
| `ttsr.interruptMode` | `always` | 匹配何时停止模型。规则自身的 `interruptMode` 优先。 |
| `ttsr.contextMode` | `discard` | `discard` 会在重试前丢弃被中断的输出。`keep` 会将其保留在对话中。 |
| `ttsr.repeatMode` | `once` | `once` 或 `after-gap`。 |
| `ttsr.repeatGap` | `10` | 在 `after-gap` 模式下，规则能够再次触发前需要完成的轮次数。 |
| `ttsr.judge` | `auto` | 何时评判 `question` 规则：`auto`、`on` 或 `off`。 |
| `ttsr.builtinRules` | `true` | 加载 omp 附带的规则。 |
| `ttsr.disabledRules` | `[]` | 要忽略的规则名称。 |

<a id="limits"></a>

## 限制

- 规则是事后响应，而非事前预防。只有模式出现后，它才能发挥作用。
- 匹配无法撤销已经完成的工具调用。必须阻止某项操作的规则，需要使用中断模式，并将作用域设为该工具。
- `astCondition` 只能看到调用添加的代码，而且只有在文件扩展名能标识语言时才有效。
- 规则触发时，规则正文会发送给模型。不要在其中放入秘密信息。

对于必须运行代码，或无论模型写什么都必须生效的检查，请使用[扩展](./extension-authoring.md)中的钩子。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| `omp ttsr list` 未显示该规则。 | 检查文件是否位于运行目录的 `.omp/rules/` 中，第一行是否以 `---` 开头，以及是否包含 `condition`、`astCondition` 或 `question`。检查名称是否未被列入 `ttsr.disabledRules`。 |
| `omp ttsr test` 未触发。 | 添加 `--verbose`。传入与实际调用相同的 `--source`、`--tool` 和 `--path`。`astCondition` 需要 `--source tool`，以及带有文件扩展名的 `--path`。 |
| 测试会触发，但实际会话不会。 | 规则已在此会话中触发过一次，或会话在你保存文件之前就已启动。运行 `/new`。 |
| `question` 规则从不触发。 | `ttsr.judge` 为 `auto`，且未设置评判模型。将 `ttsr.judge` 设为 `on`。`omp ttsr test` 从不调用评判模型，因此会将这些规则报告为未触发。 |
| 规则触发过于频繁。 | 收紧 `condition`，添加工具和文件 `scope`，或添加 `globs`。在修改期间，将其名称加入 `ttsr.disabledRules`。 |
| 被中断的文本仍保留在对话中。 | 将 `ttsr.contextMode` 设回 `discard`。 |
| 正则表达式被忽略。 | 它未能编译。使用 JavaScript 语法，并在 YAML 中用单引号将值括起来，以保留反斜杠。 |

<a id="related"></a>

## 相关内容

- [上下文文件](./context-files.md)：在任何错误发生之前就适用的指导
- [技能](./skills.md)：针对某类任务加载的操作指南
- [编写扩展](./extension-authoring.md)：在工具调用前后运行代码的钩子
- [工具审批](./approvals.md)：决定哪些工具调用需要你的同意
