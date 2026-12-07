---
description: "在一个 Markdown 文件中定义一个具名的专用智能体，为其提供所需的工具和模型，然后让 omp 按名称将工作委派给它。"
---

<a id="authoring-subagents"></a>

# 编写子智能体

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/subagent-authoring) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 在一个 Markdown 文件中定义一个具名的专用智能体，为其提供所需的工具和模型，然后让 omp 按名称将工作委派给它。

子智能体定义是一个 Markdown 文件：frontmatter 用于命名智能体并设置其工具和模型，正文则作为其系统提示词。当你反复委派同一类工作时，例如审查 API 变更或检查迁移，就可以编写一个定义。

定义为这类工作赋予名称、固定指令和一组固定工具。如果指令应由主会话自行遵循，请改为编写[技能](./skills.md)。有关委派的工作方式以及如何查看运行中的智能体，请参阅[子智能体](./subagents.md)。

<a id="create-your-first-agent"></a>

## 创建你的第一个智能体

将以下内容保存为项目中的 `.omp/agents/api-reviewer.md`：

```md
---
name: api-reviewer
description: Review API changes for compatibility, missing tests, and contract drift.
tools: read, grep, glob
---

Review the assigned API change.

Check exported types, HTTP behavior, tests, and documented contracts.
Report only concrete findings with file and line references. Do not edit files.
```

然后按名称请求使用它：

> 使用 api-reviewer 子智能体审查当前分支。

omp 会在每次委派前重新读取智能体文件。添加或编辑文件后，无需重启。

要检查 omp 是否找到了该文件，请运行 `/agents`。在其中按 `Ctrl+R` 重新加载列表，按 `Space` 启用或禁用选中的智能体。

<a id="choose-where-it-lives"></a>

## 选择存放位置

| 作用域 | 位置 | 适用场景 |
|---|---|---|
| 项目 | `.omp/agents/<name>.md` | 属于仓库并随仓库一起分发的智能体。 |
| 用户 | `~/.omp/agent/agents/<name>.md` | 你自己的智能体，可在所有项目中使用。 |
| 插件 | 插件内的 `agents/<name>.md` | 你要分发的智能体。请参阅[编写扩展](./extension-authoring.md#package-an-extension-as-a-plugin)。 |

使用具名配置档时，用户文件夹为 `~/.omp/profiles/<name>/agent/agents/`。对于项目文件夹，omp 使用当前目录或其上级目录中最近的 `.omp/agents` 目录。

当两个定义名称相同时，按以下顺序采用最先找到的定义：

1. 项目
2. 用户
3. 扩展包，然后是市场插件
4. omp 自带的智能体

名称区分大小写。与内置智能体同名的项目或用户智能体会替换它。

omp 不会读取 `.claude/agents` 或 `.codex/agents`。它们的文件格式不同。

<a id="frontmatter-fields"></a>

## Frontmatter 字段

只有 `name` 和 `description` 是必填项。键可以使用 kebab-case 或 camelCase 编写。

| 字段 | 默认值 | 作用 |
|---|---|---|
| `name` | 必填 | 你和模型用来选择智能体的名称。`main` 和 `sub` 为保留名称。 |
| `description` | 必填 | 何时使用该智能体。主模型会读取此内容，以决定是否委派。 |
| `tools` | omp 的默认工具 | 智能体可以使用的内置工具，以逗号分隔的字符串或列表表示。 |
| `model` | 父会话的模型 | 一个模型，或按顺序尝试的多个模型。`"@smol"` 这样的值指向一个[模型角色](./roles.md)。 |
| `thinking-level` | 模型自身的设置 | `off`、`auto`、`minimal`、`low`、`medium`、`high`、`xhigh` 或 `max`。 |
| `spawns` | 无 | 此智能体可以委派给哪些智能体：填写名称，或使用 `*` 表示任意智能体。 |
| `autoload-skills` | 无 | 在第一条提示词之前加载的[技能](./skills.md)名称。未知名称会被忽略。 |
| `blocking` | `false` | `true` 会让父会话等待此智能体，即使委派在后台运行也是如此。 |
| `output` | 无 | 结构化结果的 schema。需要 `structured: true` 或 `task.structured` 设置。 |
| `structured` | `false` | `true` 会让智能体返回经过 `output` 校验的结果。 |
| `read-summarize` | 继承 | `false` 会让 `read` 工具原样返回文件，而不是返回结构摘要。 |
| `prewalk` | 关闭 | `true` 会先使用智能体的模型，并在首次编辑时交接给成本更低的模型。字符串用于指定目标模型。请参阅 [Prewalk](./prewalk.md)。 |
| `advisor` | 关闭 | `true` 会将智能体与 `advisor` 角色中的模型配对。字符串用于指定模型。请参阅 [Advisor](./advisor.md)。 |

<a id="write-the-instructions"></a>

## 编写指令

Markdown 正文就是智能体的系统提示词。正文应围绕角色编写，将不断变化的具体工作放在请求中。“审查 API 兼容性”应写在文件中。“审查此分支上的分页变更”应写在提示词中。

说明以下事项：

- 智能体负责什么，以及不得做什么。
- 需要遵循的检查项或步骤。
- 回答必须包含哪些内容，例如文件和行号引用。
- 是否允许编辑文件。

编写 `description` 时，应面向负责决定何时委派的模型。“审查数据库迁移，检查不安全的锁和缺失的回滚”是有效的描述。“一位乐于助人的数据库专家”则不是。

<a id="give-it-the-right-tools"></a>

## 提供合适的工具

`tools` 是内置工具的允许列表。从能完成工作的最小工具集开始：

| 智能体需要 | 为其提供 |
|---|---|
| 读取和搜索代码 | `read`、`grep`、`glob`、`find` |
| 按符号导航 | 添加 `lsp` 或 `ast_grep` |
| 修改文件 | 添加 `edit` 和 `write` |
| 运行命令 | 添加 `bash`。Shell 也可以修改文件。 |
| 在线查找信息 | 添加 `web_search` |
| 进一步委派 | 设置 `spawns` |

需要了解的事项：

- 省略 `tools`，智能体就会获得 omp 的默认工具。这适合通用执行智能体，不适合审查智能体。
- `tools: []` 会让智能体不获得任何内置工具。
- MCP 服务器和扩展提供的工具会额外添加到此列表之上。
- 无需列出智能体用于交回结构化结果的工具。omp 会添加它。

有关确切的工具名称，请参阅[内置工具](./tools.md)。

<a id="pick-the-model"></a>

## 选择模型

将 `model` 指向一个角色，并在设置中映射该角色。这样更换模型时，智能体文件无需更改：

```md
---
name: api-reviewer
description: Review API changes for compatibility, missing tests, and contract drift.
tools: read, grep, glob
model: "@review"
thinking-level: high
---
```

```yaml
modelRoles:
  review: openai/gpt-5.4:high
```

`model` 也接受具体模型，例如 `openai/gpt-5-mini`，或一个列表。omp 会按顺序尝试各个条目，并使用第一个可用的条目。

你可以在不编辑文件的情况下覆盖智能体的模型。在 `/agents` 中，选择智能体并设置其模型、prewalk 或 advisor。这些选择存储在 `task.agentModelOverrides`、`task.agentPrewalk` 和 `task.agentAdvisor` 中，优先于 frontmatter。

<a id="let-an-agent-delegate"></a>

## 允许智能体委派

只有在 `spawns` 中列出其他智能体的名称后，智能体才能启动它们：

```md
---
name: release-lead
description: Coordinate a release check across reviewers.
spawns: api-reviewer, scout
---
```

`spawns: "*"` 允许使用任意智能体。委派可以深入多少层，由设置控制：

| 设置 | 默认值 | 作用 |
|---|---|---|
| `task.maxRecursionDepth` | `1` | 允许的子智能体代数。`1` 允许主会话委派，但不允许其子智能体委派。`0` 会关闭子智能体。`-1` 表示无限制。 |
| `task.disabledAgents` | 无 | omp 拒绝启动的智能体名称。 |

使用默认深度时，智能体的 `spawns` 不起作用。将 `task.maxRecursionDepth` 提高到 `2`，即可允许你的智能体进行委派。

<a id="return-a-structured-result"></a>

## 返回结构化结果

当脚本或另一个智能体要使用其回答时，请为智能体提供 `output` schema：

```md
---
name: api-reviewer
description: Review API changes for compatibility, missing tests, and contract drift.
tools: read, grep, glob
structured: true
output:
  properties:
    verdict:
      enum: [compatible, breaking]
    summary:
      type: string
  optionalProperties:
    findings:
      elements:
        properties:
          file_path:
            type: string
          body:
            type: string
---
```

此后，智能体会返回一个对象，omp 会根据 schema 对其进行校验，而不是返回自然语言消息。如果没有 `structured: true`，schema 仅在开启 `task.structured` 设置时适用。

<a id="start-from-a-bundled-agent"></a>

## 从内置智能体开始

omp 自带 `task`、`sonic`、`scout`、`reviewer` 和 `security-reviewer`。要将它们的定义复制到磁盘上作为起点：

```sh
omp agents unpack            # into ~/.omp/agent/agents
omp agents unpack --project  # into .omp/agents
```

添加 `--force` 可覆盖已有文件。删除你没有修改的副本。你保留的每个副本都会替换同名的内置智能体，并停止接收更新。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| `/agents` 中没有该智能体 | 按 `Ctrl+R`。检查文件是否以 `.md` 结尾、是否直接位于 `agents` 文件夹中，以及是否同时包含 `name` 和 `description`。frontmatter 损坏的文件会被跳过。 |
| **未知智能体 "name"。可用智能体：...** | 名称不完全匹配。名称区分大小写。 |
| 运行了错误的定义 | `/agents` 会显示最终采用的文件。在项目或用户文件夹中查找相同的 `name`。 |
| omp 不会自行选择该智能体 | 按名称请求使用它，并在 `description` 中说明它的独特用途。检查它是否已在 `/agents` 中启用。 |
| 无法解析模型 | 检查 `model` 中的模型或角色是否已配置并已登录。列出多个模型以便回退。 |
| 智能体无法使用某个工具 | 将工具的确切名称添加到 `tools`。 |
| 智能体无法委派 | 设置 `spawns`，并将 `task.maxRecursionDepth` 提高到大于 `1` 的值。 |
| 插件的智能体未显示 | 运行 `/reload-plugins`。 |

<a id="related"></a>

## 相关内容

- [子智能体](./subagents.md)：委派工作并查看智能体的运行情况。
- [模型与角色](./roles.md)：定义 `model` 指向的角色。
- [技能](./skills.md)：智能体可以通过 `autoload-skills` 加载的指令。
- [内置工具](./tools.md)：可填写在 `tools` 中的名称。
