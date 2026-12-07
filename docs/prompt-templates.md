---
description: "将重复使用的提示词保存为斜杠命令，并用一个词开启内置模式。提示词模板是一个会变成斜杠命令的 Markdown 文件。"
---

<a id="prompt-templates--keywords"></a>

# 提示词模板与关键词

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/prompt-templates) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 将重复使用的提示词保存为斜杠命令，并用一个词开启内置模式。

提示词模板是一个会变成斜杠命令的 Markdown 文件。输入该命令会将文件中的文本作为你的消息发送，并填入所有参数。对于重复提出的请求，例如审查清单、发布摘要或测试计划，都可以使用模板。

魔法关键词是一个内置词，例如 `ultrathink`，它会改变 omp 处理包含该词的那一条消息的方式。你不需要定义关键词，只需输入即可。

两者都只在你输入时起作用。如果希望模型自行获取某些指令，请编写[技能](./skills.md)。

<a id="create-a-template"></a>

## 创建模板

在项目中创建 `.omp/prompts/review-change.md`：

```md
---
description: Review one area of the project for correctness
---

Review the code related to $1.

Focus on: $@[2:]

List concrete findings first, with file and line references. Then list
remaining risks and missing tests. Do not change files.
```

在该项目中启动新会话，然后输入：

```text
/review-change authentication "error handling" tests
```

文件名会成为命令，即 `/review-change`。omp 会将 `$1` 替换为 `authentication`，将 `$@[2:]` 替换为 `error handling tests`，然后将结果作为你的消息发送。当你输入 `/` 时，`description` 会显示在命令旁边。

<a id="where-templates-go"></a>

## 模板的存放位置

| 范围 | 位置 |
|---|---|
| 项目 | 启动 omp 的目录中的 `.omp/prompts/` |
| 用户 | `~/.omp/agent/prompts/` |

这些文件夹或其子文件夹中的任何 `.md` 文件都会成为命令。只看文件名：`prompts/frontend/review.md` 和 `prompts/backend/review.md` 都会定义 `/review`，因此请为每个文件使用唯一的名称。

如果文件没有 `description`，omp 会改为显示正文的第一行。

模板在会话启动时加载。添加或编辑模板后，请启动新会话。

<a id="pass-arguments"></a>

## 传递参数

命令名之后的文本会按空格拆分为参数。引号可将多个词保留在一起，引号本身会被移除。

对于 `/review-change payments "retry behavior" tests`：

| 占位符 | 替换为 |
|---|---|
| `$1`, `$2`, `$3` | `payments`, `retry behavior`, `tests` |
| `$@` 或 `$ARGUMENTS` | `payments retry behavior tests` |
| `$@[2:]` | 从第二个参数开始的所有内容：`retry behavior tests` |
| `$@[2:1]` | 从第二个参数开始，取一个参数：`retry behavior` |

位置从 1 开始。没有匹配参数的占位符会变为空。

如果模板完全没有参数占位符，omp 会将你在命令之后输入的所有内容追加到提示词末尾，中间以一个空行分隔。即使模板中只有 `Summarize the requested part of this project.`，在运行 `/summarize src/auth` 时，它仍会接收到 `src/auth`。

单词内部的撇号（例如 `don't` 中的撇号）会按输入原样保留。不支持反斜杠转义；要传递包含一种引号的参数，请用另一种引号将其括起来。

<a id="add-defaults-and-conditions"></a>

## 添加默认值和条件

除了简单替换，模板还支持 Jinja 风格的标签。可以使用以下值：

| 值 | 内容 |
|---|---|
| `args` | 参数列表。`args[0]` 是第一个参数。 |
| `arguments` | 用空格连接的所有参数。`ARGUMENTS` 与之相同。 |

```md
---
description: Draft a test plan for a feature
---

Draft a test plan for {{ args[0] | default("the current change") }}.

{% if args %}
Cover these areas:
{% for area in args %}
- {{ area }}
{% endfor %}
{% endif %}
```

| 语法 | 作用 |
|---|---|
| `{{ value }}` | 插入一个值。 |
| `{{ value \| default("text") }}` | 当值缺失或为空时插入文本。 |
| `{{ args \| join(", ") }}` | 用分隔符连接列表。 |
| `{{ args \| length }}` | 统计列表中的项数。 |
| `{% if args %}`, `{% else %}`, `{% endif %}` | 仅在条件成立时包含某个片段。 |
| `{% for a in args %}`, `{% endfor %}` | 为每一项重复某个片段。 |
| `{# note #}` | 不会包含在提示词中的注释。 |

注意这两种编号方式：`$1` 是第一个参数，`args[0]` 也是。

模板曾使用 Handlebars 语法。`{{#if args}}` 之类的块不再有效，会导致命令报错并停止。请按以下方式改写：

| 旧写法 | 新写法 |
|---|---|
| `{{#if a}}` ... `{{else}}` ... `{{/if}}` | `{% if a %}` ... `{% else %}` ... `{% endif %}` |
| `{{#unless a}}` ... `{{/unless}}` | `{% if not a %}` ... `{% endif %}` |
| `{{#each xs}}` ... `{{/each}}` | `{% for x in xs %}` ... `{% endfor %}` |
| `{{arg 1}}` | `{{ args[0] }}` 或 `$1` |

<a id="use-a-commands-folder-instead"></a>

## 改用 commands 文件夹

omp 也会将 `commands` 文件夹中的 Markdown 文件转换为斜杠命令。它们使用相同的占位符和标签。如果你需要以下任一特性，可以选择此文件夹：

| 特性 | `prompts/` | `commands/` |
|---|---|---|
| 位置 | `.omp/prompts/`, `~/.omp/agent/prompts/` | `.omp/commands/`, `~/.omp/agent/commands/` |
| 子文件夹 | 扫描 | 不扫描 |
| 项目和用户文件夹中存在同名文件 | 用户文件优先 | 项目文件优先 |
| 命令名后显示提示 | 否 | frontmatter 中的 `argument-hint` |
| 作为旁支问题运行 | 否 | frontmatter 中的 `side: true` |
| 无需新建会话即可发现新文件 | 否 | 是，使用 `/reload-plugins` |

omp 也会读取其他智能体使用的命令文件：启动 omp 的目录中的 `.claude/commands/` 和 `.opencode/commands/`，以及项目目录或主目录中的 `.agents/commands/`。插件也可以捆绑命令。

带有 `side: true` 的命令会作为旁支问题得到回答。回答不会进入会话记录，而且你可以在轮次进行期间运行该命令，而不会对该轮次进行引导。可将其用于有关会话的只读问题：

```md
---
description: Situation report for this session
argument-hint: "[focus]"
side: true
---

Give a situation report. Focus on $ARGUMENTS if given, otherwise the whole session.
```

当多个来源使用相同的命令名时，omp 按以下顺序选择：内置命令、扩展添加的命令、`commands` 中的文件，最后是 `prompts` 中的文件。

<a id="magic-keywords"></a>

## 魔法关键词

在提示词的任意位置输入以下词语之一。omp 会为该消息添加隐藏指令，而该词仍会在你发送的内容中保持可见。

| 关键词 | 作用 |
|---|---|
| `ultrathink` | 要求仔细地逐步推理。启用自动思考时，还会将该轮次的思考级别提升到模型支持的最高级别。 |
| `chillax` | 要求简短推理。对于支持按消息设置思考级别的模型，还会将思考级别降至模型支持的最低级别。 |
| `orchestrate` | 指示 omp 确定整个任务的范围，将相互独立的部分并行交给子智能体，检查每个阶段，并持续执行，直到完成请求。 |
| `workflowz` | 指示 omp 用代码编写多智能体工作流脚本。适用于广泛的研究、审查和迁移。 |
| `jevify` | 指示 omp 针对一个固定问题，一次性对一个长列表进行批量分类，然后只读取被标记的条目。适用于提交审计和日志分诊。 |

```text
ultrathink about the failure modes before changing this API
chillax, the fix is a one-line config change
orchestrate the migration described in docs/plan.md
workflowz an adversarial review of the authentication changes
jevify the last 200 commits for changes unrelated to the refactor
```

当你输入关键词时，提示词编辑器会以动画效果显示它，让你知道它已被识别。

关键词仅作用于包含它的消息，不影响之后的消息。有一个例外：如果你设置了固定的思考级别，`chillax` 会降低该级别，直到你再次更改。如果你在一条消息中同时使用 `ultrathink` 和 `chillax`，则由 `chillax` 决定思考级别。

<a id="when-a-keyword-counts"></a>

### 关键词何时生效

匹配规则很严格，以免代码和文件名意外触发关键词。

- 使用完全一致的小写拼写。`Ultrathink` 不算。
- 该词必须独立出现。标点和引号可以紧邻它：`orchestrate,` 算。`orchestrated`、`orchestrate.ts` 和 `orchestrate()` 不算。
- 行内代码、围栏代码块或 HTML 标签中的关键词会被忽略。
- 提示词模板中的关键词有效，因为 omp 检查的是展开后的提示词。
- `orchestrate` 需要子智能体，`jevify` 需要 eval 工具，而 `workflowz` 两者都需要。当关键词所需的工具关闭时，该关键词不起作用。

<a id="turn-keywords-off"></a>

### 关闭关键词

打开 `/settings`，依次进入 **Interaction（交互）**、**Magic Keywords（魔法关键词）**。也可以使用 shell：

```sh
omp config set magicKeywords.enabled false      # all keywords
omp config set magicKeywords.ultrathink false   # one keyword
```

| 设置 | 默认值 | 作用 |
|---|---|---|
| `magicKeywords.enabled` | `true` | 开启或关闭所有关键词。 |
| `magicKeywords.ultrathink` | `true` | 开启或关闭 `ultrathink`。 |
| `magicKeywords.chillax` | `true` | 开启或关闭 `chillax`。 |
| `magicKeywords.orchestrate` | `true` | 开启或关闭 `orchestrate`。 |
| `magicKeywords.workflow` | `true` | 开启或关闭 `workflowz`。注意，该键中没有 `z`。 |
| `magicKeywords.jevify` | `true` | 开启或关闭 `jevify`。 |

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| 输入 `/` 时，模板没有出现。 | 检查文件是否以 `.md` 结尾，并且位于启动 omp 的目录中的 `.omp/prompts/` 内，或位于 `~/.omp/agent/prompts/` 内。然后启动新会话。 |
| 模板被另一个命令遮蔽。 | 某个内置命令、扩展命令或 `commands` 文件与其同名。请重命名模板。 |
| 项目模板没有覆盖用户模板。 | 在 `prompts/` 中，用户文件优先。重命名其中一个，或将项目文件移到 `.omp/commands/`，那里是项目文件优先。 |
| 运行模板失败，提示 **不再支持 Handlebars 语法（Handlebars syntax is no longer supported）**。 | 将块标签替换为上表中的 Jinja 风格形式。 |
| 含有空格的参数被拆分。 | 用引号将其括起来：`/review-change auth "error handling"`。 |
| `$@` 重复了第一个参数。 | `$@` 表示所有参数。使用 `$@[2:]` 获取其余参数。 |
| 关键词不起作用。 | 检查拼写，并确认该词独立出现。检查 `magicKeywords.enabled` 和该关键词自身的设置是否为 `true`。 |

<a id="related"></a>

## 相关内容

- [技能](./skills.md)：模型自行加载的操作手册
- [斜杠命令](./slash.md)：内置命令
- [编写扩展](./extension-authoring.md)：运行代码而不是发送提示词的命令
- [子智能体](./subagents.md)：`orchestrate` 将任务委派给的对象
