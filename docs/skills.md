---
description: "使用、安装和编写技能，让 omp 为每类任务遵循合适的操作指南。技能是一个包含 SKILL.md 文件的文件夹：该文件是一份针对某类工作的操作指南，例如审查数据库迁移或发布版本。"
---

<a id="skills"></a>

# 技能

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/skills) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 使用、安装和编写技能，让 omp 为每类任务遵循合适的操作指南。

技能是一个包含 `SKILL.md` 文件的文件夹：该文件是一份针对某类工作的操作指南，例如审查数据库迁移或发布版本。omp 会向模型展示每个技能的名称和描述。当你的请求与某个技能匹配时，模型会在开始工作前阅读完整的操作指南。

技能不同于[上下文文件](./context-files.md)，后者会在每次请求时全文发送。技能的正文在使用前不占用任何 token。它也不同于[提示词模板](./prompt-templates.md)，后者只有在你输入其命令时才会运行。

<a id="use-a-skill"></a>

## 使用技能

用自然语言提出任务。如果某个技能的描述与之匹配，omp 就会使用它：

```text
Review migrations/042_add_status.sql for locking and rollback risks.
```

要确保使用某个特定技能，请通过 `/skill:<name>` 指定它的名称：

```text
/skill:postgres Review migrations/042_add_status.sql for lock risk.
```

这个标记也可以放在句子中间：`Review this migration with /skill:postgres and propose a safer rollout.` 输入 `/skill:` 即可查看可用的名称。

命令行中的提示词也可以以技能开头：

```sh
omp "/skill:postgres review migrations/042_add_status.sql"
```

<a id="write-a-skill"></a>

## 编写技能

在项目中创建 `.omp/skills/release-check/SKILL.md`：

```md
---
name: release-check
description: Use when preparing or reviewing a release. Checks the version, changelog, and build artifacts.
---

# Release check

1. Find the version and the release tag.
2. Confirm the changelog describes what shipped.
3. Check the build artifacts before publishing.
4. Report blockers before you change a tag or publish.
```

这就是一个完整的技能。通过 `/skill:release-check` 调用它，或者让 omp 准备发布，由描述来匹配。

<a id="frontmatter"></a>

### 前置元数据

| 字段 | 作用 |
|---|---|
| `description` | 告诉模型何时使用该技能。`.omp/skills/` 中的技能必须提供此字段。 |
| `name` | 在 `/skill:<name>` 中使用的名称。默认为文件夹名称。 |
| `hide: true` | 不在模型可见的列表中显示该技能。你仍然可以通过 `/skill:<name>` 调用它。 |
| `disable-model-invocation: true` | 与 `hide: true` 效果相同，采用其他智能体使用的拼写形式。 |
| `enabled: false` | 关闭技能，但不删除它。 |

描述决定了技能是否会被使用，因此要写得具体。明确说明操作、操作对象以及适用范围：

```yaml
description: Use when adding or reviewing Vitest tests in src/importer. Covers fixtures, snapshots, and integration setup.
```

<a id="supporting-files"></a>

### 辅助文件

将脚本、模板和较长的参考资料放在 `SKILL.md` 旁边，并在操作指南中通过相对路径提及它们：

```text
release-check/
├── SKILL.md
├── references/
│   └── registry-checks.md
└── scripts/
    └── verify-artifacts.sh
```

当你通过 `/skill:<name>` 调用技能时，omp 会告诉模型该技能所在的文件夹，以便解析相对路径。模型也可以通过文件地址 `skill://release-check/references/registry-checks.md` 读取文件。辅助文件不会自动加载或运行；操作指南必须说明何时使用它们。

<a id="where-skills-are-found"></a>

## 技能的查找位置

每个技能都是直接位于技能目录下的一个文件夹。`skills/postgres/SKILL.md` 会被找到；`skills/databases/postgres/SKILL.md` 则不会。

| 位置 | 作用域 | 说明 |
|---|---|---|
| `.omp/skills/` | 项目 | 从启动 omp 的目录开始，逐级检查各父目录，直到仓库根目录。 |
| `~/.omp/agent/skills/` | 用户 | 在每个项目中都可用。 |
| `.claude/skills/` | 项目 | 逐级检查，直到仓库根目录。 |
| `.agents/skills/` 或 `.agent/skills/` | 项目 | 逐级检查，直到仓库根目录。 |
| `~/.agents/skills/` 或 `~/.agent/skills/` | 用户 | 在每个项目中都可用。 |
| `.codex/skills/`、`.opencode/skills/` | 项目 | 仅检查启动 omp 的目录。 |
| 已安装的插件 | 两者皆可 | 插件可以捆绑技能。参见[插件与市场](./plugins.md)。 |
| `skills.customDirectories` 中的文件夹 | 两者皆可 | 你在设置中列出的任何其他文件夹。 |

omp 不会读取其他智能体主目录中的技能，例如 `~/.claude/skills/` 或 `~/.codex/skills/`。请将你需要的技能复制到 `~/.omp/agent/skills/` 中。

当两个不同的技能同名时，其中一个保留原始名称，另一个仍可通过 `<namespace>/<name>` 访问，例如 `/skill:my-plugin/postgres`。你编写的技能优先于从注册表安装的技能，`skills.customDirectories` 中的技能优先于默认位置中的技能。omp 会输出一条警告，列出两个路径。

> **警告：** 项目技能是仓库的一部分，因此你克隆的仓库可能自带指令。在依赖某个技能前，请阅读该技能及其脚本。技能以会话已有的权限运行。

<a id="install-skills-from-the-registry"></a>

## 从注册表安装技能

omp 在 `https://skills.omp.sh` 提供了一个公共技能注册表。在会话中搜索和安装：

```text
/skills search postgres
/skills install @alice/pdf-tools
/skills installed
/skills update
```

| 命令 | 作用 |
|---|---|
| `/skills search <query>` | 搜索注册表。 |
| `/skills install <@scope/name>` | 安装到当前项目中。添加 `-g` 可为当前用户安装。添加 `@<range>` 可锁定版本范围。 |
| `/skills installed` | 列出已安装的注册表技能。 |
| `/skills update` | 在各自的版本范围内更新已安装的技能。指定包名可仅更新这些包。 |

项目级安装会记录在 `.omp/skills.json` 中。提交该文件后，团队成员只需运行不带参数的 `omp skill install`，即可获得相同的技能。

如果技能附带脚本，omp 会在安装前询问 **Install skill with scripts?（是否安装带有脚本的技能？）**。

同样的操作也可以在 shell 中执行：

```sh
omp skill search "pdf" --sort downloads
omp skill install @alice/pdf-tools
omp skill install -g @alice/pdf-tools@^1.2
omp skill update
omp skill uninstall @alice/pdf-tools
omp skill list
```

`omp skill list` 会输出在当前目录中启动会话时将加载的技能，以及所有警告。运行不带参数的 `omp skill` 可查看完整的操作列表，其中包括用于分享你自己技能的 `publish`。

<a id="learned-skills"></a>

## 学习生成的技能

启用自动学习后，omp 可以为自己编写技能。智能体完成工作后，omp 会提示它记录所学内容，这可能会创建新技能或改进已有技能。自动学习是一项实验性功能，默认关闭。可通过 `/settings` 中的 **Auto-Learn (experimental)（自动学习，实验性）** 启用，或使用：

```sh
omp config set autolearn.enabled true
```

学习生成的技能存储在 `~/.omp/agent/managed-skills/` 中，与手动编写的技能分开保存。omp 创建此类技能时会显示通知。你编写的技能始终优先于同名的学习生成技能。

| 命令 | 作用 |
|---|---|
| `/skills learned` | 列出学习生成的技能，以及每个技能的创建和更新时间、来源会话和项目。 |
| `/skills forget <name>` | 删除学习生成的技能。 |

<a id="control-which-skills-load"></a>

## 控制加载哪些技能

| 你想要 | 操作方式 |
|---|---|
| 在当前会话中停止向模型列出技能 | `/skillful off`。使用 `/skillful on` 可重新启用。 |
| 默认不列出技能 | 将 `skillful` 设置为 `false`。 |
| 在不加载任何技能的情况下运行一次 | `omp --no-skills` |
| 仅加载部分技能运行一次 | `omp --skills 'git-*,postgres'` |
| 关闭某个技能 | 在 `/extensions` 中关闭它，或将 `skill:<name>` 添加到 `disabledExtensions` 设置中。 |
| 保留第三方技能，但仅手动调用它 | 将其名称添加到 `skills.manualSkills`。 |

关闭列表后，模型不知道有哪些技能存在，从而节省上下文。`/skill:<name>` 仍然有效。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `skillful` | `true` | 在系统提示词中列出可用技能。 |
| `skills.enabled` | `true` | 完全开启或关闭技能加载。 |
| `skills.enableSkillCommands` | `true` | 将每个技能注册为一个 `/skill:<name>` 命令。 |
| `skills.includeSkills` | `[]` | 要加载的名称模式。为空表示全部加载。 |
| `skills.ignoredSkills` | `[]` | 要排除的名称模式。 |
| `skills.manualSkills` | `[]` | 要加载但对模型隐藏的名称模式。 |
| `skills.customDirectories` | `[]` | 用于扫描技能的额外文件夹。 |
| `autolearn.enabled` | `false` | 允许 omp 创建和改进学习生成的技能。 |

<a id="when-changes-take-effect"></a>

## 更改何时生效

omp 每次使用技能时都会从磁盘读取其正文，因此对操作指南的编辑会在下次运行时生效。

在会话期间添加的技能，会在你首次按名称调用它时被发现。要刷新模型可见的列表和 `/skill:` 补全，请运行 `/reload-plugins` 或启动新会话。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| 技能从不自动触发。 | 重写其 `description`，使用你平时的措辞描述任务。检查 `/skillful` 是否已开启，以及技能是否未设置 `hide: true`。 |
| 找不到 `.omp/skills/` 中的技能。 | 在其前置元数据中添加 `description`。检查 `SKILL.md` 是否位于一层文件夹深度。 |
| 未提供 `/skill:<name>`。 | 运行 `/reload-plugins`。检查 `skills.enableSkillCommands` 是否为 `true`，以及技能是否已在 `/extensions` 中开启。 |
| 缺少来自 `~/.claude/skills/` 的技能。 | omp 不会读取该文件夹。请将技能复制到 `~/.omp/agent/skills/`。 |
| 两个技能同名。 | 警告会列出两个路径。重命名其中一个，或使用第二个技能的 `<namespace>/<name>` 形式调用它。 |
| `/skills install` 失败，提示 **This directory is not a project root; pass --global to install for your user.（此目录不是项目根目录；请传入 --global 以为当前用户安装。）** | 在项目内运行，或添加 `-g`。 |

<a id="related"></a>

## 相关内容

- [上下文文件](./context-files.md)：适用于每项任务的指令
- [提示词模板与关键词](./prompt-templates.md)：通过输入命令运行的提示词
- [插件与市场](./plugins.md)：安装包含技能的组件包
- [记忆](./memory.md)：omp 还能跨会话记住哪些内容
