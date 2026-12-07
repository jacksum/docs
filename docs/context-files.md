---
description: "在 AGENTS.md 中编写一次项目规则，让 omp 在每个会话中遵循这些规则。上下文文件是包含长期有效指令的 Markdown 文件。"
---

<a id="context-files"></a>

# 上下文文件

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/context-files) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 在 AGENTS.md 中编写一次项目规则，让 omp 在每个会话中遵循这些规则。

上下文文件是包含长期有效指令的 Markdown 文件。omp 会在会话开始时查找它，并在每次请求时将其发送给模型，因此你不必在每条提示词中重复构建命令或约定。

对于几乎适用于所有任务的内容，请使用上下文文件。对于仅在某些情况下才需要的操作流程，请改为编写[技能](./skills.md)：模型仅在任务需要时才加载技能。

<a id="write-your-first-context-file"></a>

## 编写你的第一个上下文文件

将 `AGENTS.md` 放在仓库根目录中：

```md
# Project instructions

## Build and test
- Install dependencies with `bun install`.
- Run tests with `bun test`. Run one file with `bun test path/to/file.test.ts`.

## Conventions
- Never edit files under `src/generated/`.
- Public API changes need a changelog entry.
```

在仓库内的任意位置启动 omp。该文件已经在上下文中，无需要求 omp 读取它。

要生成初稿，请运行 `/init`。omp 会探索代码库，并编写一份 `AGENTS.md` 供你编辑。

保持文件简短、具体。每一行都会随每次请求发送，含糊的建议会挤占真正重要的规则所需的空间。

<a id="where-omp-looks"></a>

## omp 会在哪里查找

omp 会读取具有以下名称的纯 Markdown 文件。无需 frontmatter 或配置。

| 文件 | 作用范围 | omp 如何查找 |
|---|---|---|
| `AGENTS.md` | 项目 | 在启动 omp 的目录中，以及向上直至仓库根目录的每个父目录中查找。 |
| `CLAUDE.md` | 项目 | 与 `AGENTS.md` 相同。 |
| `.omp/AGENTS.md` | 项目 | 向上查找直至仓库根目录，使用最近的、包含文件的 `.omp` 目录。 |
| `.claude/CLAUDE.md` | 项目 | 仅在启动 omp 的目录中查找。 |
| `.agents/AGENTS.md` 或 `.agent/AGENTS.md` | 项目 | 在向上直至仓库根目录的每个目录中查找。 |
| `~/.omp/agent/AGENTS.md` | 用户 | 适用于每个项目。 |
| `~/.agents/AGENTS.md` 或 `~/.agent/AGENTS.md` | 用户 | 如果上面的文件不存在，则适用于每个项目。 |

当仓库位于你的主目录内时，对 `AGENTS.md` 和 `CLAUDE.md` 的向上查找会越过仓库根目录，经过外层的每个文件夹，并在到达你的主目录之前停止。因此，像 `~/work/AGENTS.md` 这样的文件会适用于 `~/work` 下的每个仓库。

omp 不会读取其他智能体主目录中的上下文文件，例如 `~/.claude/CLAUDE.md` 或 `~/.codex/AGENTS.md`。它也不会读取 Cursor、Windsurf、Cline、Gemini CLI、GitHub Copilot 或 VS Code 的指令文件。请将这些指导内容移至 `AGENTS.md` 或 `~/.omp/agent/AGENTS.md`。

使用命名配置档时，用户文件位于 `~/.omp/profiles/<name>/agent/`，而不是 `~/.omp/agent/`。

<a id="which-file-wins"></a>

## 哪个文件优先

omp 在每个目录中保留一个用户文件和一个项目文件。

当一个目录中有多个候选文件时，会加载以下列表中第一个匹配的文件，并跳过其余文件：

1. `.omp/AGENTS.md`
2. `.claude/CLAUDE.md`
3. `.agents/AGENTS.md` 或 `.agent/AGENTS.md`
4. `AGENTS.md`
5. `CLAUDE.md`

不同目录中的文件不会相互竞争。它们都会加载，顺序从最通用到最局部：先是用户文件，然后是最外层的项目文件，接着是逐级靠近的各个文件。距离启动 omp 的位置最近的文件最后加载，因此权重最高。

```text
~/.omp/agent/AGENTS.md              user
~/work/repo/AGENTS.md               repository root
~/work/repo/packages/api/AGENTS.md  package
```

在 `packages/api` 中启动 omp，会按上述顺序加载全部三个文件。将共享规则放在根目录文件中，将包特定的命令放在包文件中。不要将根目录文件复制到每个包中。

<a id="import-another-file"></a>

## 导入其他文件

编写 `@`，后跟路径，即可在该位置插入对应文件的内容：

```md
# Project instructions

Follow the testing guide: @docs/agent/testing.md
Release steps are in @../RELEASE.md
```

- 相对路径以包含该导入的文件为基准解析。
- 支持 `~/` 路径和绝对路径。
- `@` 必须位于行首或空格之后，因此电子邮件地址和 `git@github.com` 会保持原样。
- 行内代码或围栏代码块中的导入不会展开。
- 导入的文件可以继续导入其他文件，最深为五层。
- 如果无法读取目标文件，`@path` 文本会保持原样。

<a id="load-a-file-with-another-name"></a>

## 加载其他名称的文件

omp 只会查找 `AGENTS.md` 和 `CLAUDE.md`。要同时加载其他名称的文件，例如你不纳入 git 的个人 `AGENTS.local.md`，请将其添加到 `contextFiles.extra`：

```yaml
# ~/.omp/agent/config.yml
contextFiles:
  extra:
    - AGENTS.local.md
```

omp 会在与 `AGENTS.md` 相同的位置以及 `~/.omp/agent/` 中查找每个名称。额外文件会与 `AGENTS.md` 一同加载，而不是替代它。条目是文件名，不是路径。

在 git 工作树中，omp 还会在主检出目录的根目录中检查每个额外名称。这就是主检出目录中被 git 忽略的 `AGENTS.local.md` 能够应用到其工作树的方式。

<a id="keep-a-rule-in-force-for-the-whole-session"></a>

## 让规则在整个会话中持续生效

上下文文件提供的是背景信息。在较长的会话中，模型可能逐渐偏离其中的要求。对于少数绝不能被忽略的规则，请使用 `RULES.md`：

```md
Never commit or push unless the user asks.
Do not edit generated files.
```

| 文件 | 作用范围 |
|---|---|
| `~/.omp/agent/RULES.md` | 每个项目 |
| `.omp/RULES.md` | 当前项目，从最近的、包含文件的 `.omp` 目录中读取 |

两个文件都存在时，两者都会加载。将 `RULES.md` 控制在几行以内，其余内容都放入 `AGENTS.md`。

> **注意：**子智能体不会收到 `AGENTS.md`。它们会收到 `RULES.md` 和 `CLAUDE.md`。请将子智能体必须遵守的所有要求放入 `RULES.md`。

要在模型犯下某个特定错误的当下捕捉该错误，请改用[流式规则](./ttsr.md)。

<a id="change-the-system-prompt"></a>

## 更改系统提示词

上下文文件用于添加项目指令。以下文件则会更改 omp 自身的指令。每个文件都可以放在项目中的 `.omp/` 内，或放在 `~/.omp/agent/` 中。

| 文件 | 作用 |
|---|---|
| `APPEND_SYSTEM.md` | 在 omp 的内置指令之后添加你的文本。大多数情况下使用此项。 |
| `SYSTEM.md` | 用你的文本替换 omp 的内置指令。omp 仍会添加上下文文件、技能和规则，但它自身关于工具和工作流程的指导将不再保留。 |
| `SYSTEM_TEMPLATE.md` | 用模板替换内置指令，该模板可以插入工具列表等实时数据。适用于高级用法。 |

项目文件优先于用户文件。对于单次运行，`--append-system-prompt` 和 `--system-prompt` 接受文本或文件路径，并覆盖这些文件。

<a id="turn-context-files-off"></a>

## 关闭上下文文件

| 你想要 | 操作方式 |
|---|---|
| 在单次运行中跳过所有上下文文件 | `omp --no-context-files` |
| 在单次运行中跳过 `RULES.md` 和所有其他规则 | `omp --no-rules` |
| 忽略一个文件名，但保留其余文件 | 将 `context-file:project:CLAUDE.md` 或 `context-file:user:AGENTS.md` 添加到 `disabledExtensions` 设置中 |
| 以交互方式启用或禁用文件 | 运行 `/extensions` 并关闭该文件 |

被禁用的文件不会占据其优先级位置。如果 `.claude/CLAUDE.md` 被禁用，而 `AGENTS.md` 位于同一目录中，则会改为加载 `AGENTS.md`。

<a id="check-what-loaded"></a>

## 检查已加载的内容

运行 `/extensions`。仪表板会列出 omp 找到的每个上下文文件、其来源，以及它是处于启用状态、已禁用，还是被优先级更高的文件遮蔽。

运行 `/context`，查看每个文件占用了多少上下文窗口。

omp 会在会话开始时读取上下文文件。编辑文件后，运行 `/new` 或 `/clear` 即可加载更改。无需重启。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| 文件未加载。 | 检查名称及其大小写。只会读取上表中的名称，除非你在 `contextFiles.extra` 中列出了更多名称。 |
| `.claude/CLAUDE.md` 在仓库根目录中会加载，但在子目录中不会加载。 | 该文件仅从启动 omp 的目录中读取。请使用根目录下的 `CLAUDE.md` 或 `AGENTS.md`，它们可以从任意子目录被找到。 |
| `AGENTS.md` 被忽略，且 `/extensions` 显示它被遮蔽。 | 同一目录中的另一个文件具有更高优先级。删除其中一个，或将它们合并。 |
| 仓库根目录中的 `.omp/AGENTS.md` 在包中被忽略。 | 该包有自己的 `.omp` 目录，而 omp 仅使用最近的一个。请在那里添加 `.omp/AGENTS.md`，或使用普通的 `AGENTS.md` 文件，后者会在每一层加载。 |
| `~/.claude/CLAUDE.md` 中的指令不再适用。 | omp 不会读取其他智能体的主目录。请将文本复制到 `~/.omp/agent/AGENTS.md` 中。 |
| 导入仍保持为 `@path`。 | 以包含导入的文件为基准解析路径，并确保该标记位于行内代码和代码块之外。 |
| 子智能体忽略了项目规则。 | 子智能体不会收到 `AGENTS.md`。请将规则移至 `RULES.md`。 |
| 编辑未生效。 | 运行 `/new` 或 `/clear`。 |

<a id="related"></a>

## 相关内容

- [技能](./skills.md)：仅在任务需要时加载的指令
- [流式规则](./ttsr.md)：在特定错误发生时立即纠正
- [从其他智能体迁移](./coming-from.md)：从 Claude Code、Codex 或 OpenCode 迁移指令
- [设置](./settings.md)：设置 `contextFiles.extra` 和 `disabledExtensions` 的位置
