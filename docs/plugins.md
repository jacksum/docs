---
description: "安装打包的技能、命令、智能体、工具和 MCP 服务器，并使其保持最新。插件是一种软件包，可一次性为 omp 添加多种内容：技能、斜杠命令、子智能体、规则、钩子、工具，以及 MCP 或语言服务器配置。"
---

<a id="plugins--marketplaces"></a>

# 插件与市场

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/plugins) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 安装打包的技能、命令、智能体、工具和 MCP 服务器，并使其保持最新。

插件是一种软件包，可一次性为 omp 添加多种内容：技能、斜杠命令、子智能体、规则、钩子、工具，以及 MCP 或语言服务器配置。当你需要一组由他人维护的相关行为时，可以安装插件。

市场是插件目录，通常是一个 Git 仓库。添加一次市场后，就可以通过短名称安装其中的插件。omp 读取的目录格式与 Claude Code 相同，因此 Claude Code 市场可以直接使用。

> **警告：** 插件是受信任的代码。插件可以使用你的权限运行命令、读取文件和访问网络。omp 不会审核插件，也不会将其置于沙箱中。请仅安装来自你信任的发布者的插件。

<a id="install-your-first-plugin"></a>

## 安装你的第一个插件

在会话中，添加市场、浏览市场并安装插件：

```text
/marketplace add anthropics/claude-plugins-official
/marketplace
```

`/marketplace` 会打开一个浏览界面，展示你添加的所有目录中的每个插件。选择一个即可安装。

也可以按名称安装：

```text
/marketplace install code-review@claude-plugins-official
/reload-plugins
```

插件始终以 `name@marketplace` 命名。执行 `/reload-plugins` 后，插件的技能和命令即可在当前会话中使用。

也可以在 shell 中执行相同的步骤：

```sh
omp plugin marketplace add anthropics/claude-plugins-official
omp plugin discover claude-plugins-official
omp plugin install code-review@claude-plugins-official
```

<a id="choose-where-a-plugin-applies"></a>

## 选择插件的适用范围

| 作用域 | 标志 | 适用范围 |
|---|---|---|
| 用户 | `--scope user` | 所有项目。这是默认值。 |
| 项目 | `--scope project` | 仅当前项目。 |

```text
/marketplace install --scope project code-review@claude-plugins-official
```

如果某个插件同时安装在两个作用域中，omp 会加载项目副本。已禁用的项目副本不会隐藏用户副本。当两个副本都存在时，传入 `--scope`，指定要启用、禁用、升级或卸载哪个副本。

项目作用域控制插件在哪里加载，并不限制插件能做什么。

<a id="add-a-marketplace"></a>

## 添加市场

`/marketplace add` 接受以下来源：

| 来源 | 示例 |
|---|---|
| GitHub 仓库 | `anthropics/claude-plugins-official` |
| Git URL | `https://github.com/org/repo` 或 `git@github.com:org/repo.git` |
| 以 `.json` 结尾的目录 URL | `https://plugins.example.com/marketplace.json` |
| 本地目录 | `./my-marketplace`、`~/my-marketplace` 或绝对路径 |

添加市场只会获取其目录。在你安装插件之前，不会安装任何内容。

| 命令 | 功能 |
|---|---|
| `/marketplace list` | 列出你添加的市场。 |
| `/marketplace discover [marketplace]` | 列出可用插件，也可以选择仅列出某个市场中的插件。 |
| `/marketplace update [name]` | 获取某个市场或所有市场的最新目录。 |
| `/marketplace remove <name>` | 移除市场。从该市场安装的插件仍会保留。 |

omp 没有中央商店。`/marketplace discover` 仅搜索你添加的目录。请从发布者自己的网站或仓库获取市场来源。

<a id="install-from-npm-git-or-a-local-folder"></a>

## 从 npm、Git 或本地文件夹安装

插件不一定要来自市场。在 shell 中：

```sh
omp plugin install @scope/plugin@1.2.3
omp plugin install 'github:org/repo#v1.4.0'
omp plugin install 'https://github.com/org/repo.git#v1.4.0'
omp plugin install ./path/to/plugin
```

`gitlab:`、`bitbucket:`、`codeberg:` 和 `sourcehut:` 前缀的工作方式与 `github:` 相同。本地路径采用链接而非复制的方式，因此你对该文件夹的编辑会在下次重新加载时生效。`omp plugin link <path>` 的作用相同。

这些插件始终为所有项目安装。`--scope` 仅适用于市场插件。

添加 `--dry-run` 可以查看安装将执行哪些操作，而不做任何更改。`omp install <source>` 是 `omp plugin install` 的简写形式。

<a id="see-what-is-installed"></a>

## 查看已安装的内容

```text
/plugins
```

`/plugins` 会列出每个已安装插件的版本、作用域以及是否已禁用。`/extensions` 会打开一个仪表板，展示 omp 发现的内容，例如技能、钩子、MCP 服务器和上下文文件，并显示每项内容的来源以及用于关闭它的开关。

在 shell 中，`omp plugin list` 会输出相同的列表。用于脚本时可添加 `--json`。

<a id="turn-a-plugin-off-and-on"></a>

## 关闭和开启插件

禁用插件可以停止加载它，而不移除其文件或设置：

```text
/plugins disable code-review@claude-plugins-official
/plugins enable code-review@claude-plugins-official
```

这两个命令都会刷新当前会话。在 shell 中，请使用 `omp plugin disable <plugin>` 和 `omp plugin enable <plugin>`。

有些 npm 插件提供可单独切换的可选功能：

```sh
omp plugin features @scope/plugin
omp plugin features @scope/plugin --enable search,web
omp plugin features @scope/plugin --disable web
```

要在安装时选择功能，请将它们放在方括号中，并为参数加上引号：`omp plugin install '@scope/plugin[search,web]'`。使用 `[*]` 选择所有功能，使用 `[]` 则不选择任何功能。

声明了设置的插件使用 `omp plugin config` 存储这些设置：

```sh
omp plugin config list @scope/plugin
omp plugin config set @scope/plugin apiKey sk-example
```

<a id="update-plugins"></a>

## 更新插件

更新市场和升级插件是两个独立的步骤。前者获取目录，后者替换已安装的代码。

```text
/marketplace update
/marketplace upgrade
/reload-plugins
```

`/marketplace upgrade` 会升级所有在其目录中有更新版本的市场插件。传入 `name@marketplace` 可升级单个插件。在 shell 中，`omp update --plugins` 执行相同的操作，而 `omp update --plugins --check` 会列出将发生的更改。

对于 npm 和 Git 插件，可以按包名升级，也可以安装指定版本：

```sh
omp plugin upgrade @scope/plugin
omp plugin install @scope/plugin@1.3.0
```

`upgrade` 会将 npm 插件更新到最新发布版本，并按你安装时使用的引用重新获取 Git 插件。

omp 也会在启动时检查插件更新：

| 设置 | 默认值 | 功能 |
|---|---|---|
| `marketplace.autoUpdate` | `notify` | `off` 不检查。`notify` 在启动时刷新目录，但不安装任何内容；运行 `/marketplace upgrade` 以应用更新。`auto` 会检查并安装更新。 |

如果你希望在每项更改运行前先查看它，请使用 `off`。`auto` 允许发布者向你推送新代码，而不显示提示。

<a id="remove-a-plugin"></a>

## 移除插件

```text
/marketplace uninstall code-review@claude-plugins-official
```

不指定名称的 `/marketplace uninstall` 会打开选择器。在 shell 中：

```sh
omp plugin uninstall code-review@claude-plugins-official
omp plugin uninstall @scope/plugin
```

移除市场不会卸载其中的插件。如果你不再信任该来源，请先卸载这些插件。

<a id="reload-or-restart"></a>

## 重新加载或重启

对插件的更改不一定会在正在运行的会话中生效。

| 更改的内容 | 应执行的操作 |
|---|---|
| 技能、斜杠命令、子智能体或 MCP 服务器 | 运行 `/reload-plugins`。 |
| 钩子、自定义工具或扩展代码 | 重启 omp。 |
| 在 shell 中更改的任何内容 | 在已打开的会话中运行 `/reload-plugins`，或重启这些会话。 |

`/reload-plugins` 会报告：**已重新加载技能、斜杠命令、任务智能体和 MCP 服务器。扩展钩子和工具未更改；请重启 omp 以应用其更改。** 不确定时，请重启。

<a id="check-a-plugin-before-you-install-it"></a>

## 安装前检查插件

- 确认仓库或域名属于你预期的发布者。
- 阅读市场的目录文件，并追溯每个插件的来源。你信任的目录可能指向其他人的仓库。
- 查看插件的钩子、服务器命令和扩展代码。
- 先在项目作用域中试用。

<a id="troubleshooting"></a>

## 故障排除

| 症状 | 解决方法 |
|---|---|
| 市场已添加，但没有显示任何插件 | 先运行 `/marketplace update <name>`，再运行 `/marketplace discover <name>`。使用目录中声明的名称，该名称可能与仓库名称不同。 |
| 找不到目录 | 仓库根目录下需要有 `.omp-plugin/marketplace.json` 或 `.claude-plugin/marketplace.json`。相对本地路径应以 `./` 开头。 |
| 已安装的插件没有任何效果 | 运行 `/marketplace installed` 确认名称和作用域，然后运行 `/reload-plugins`。如果插件添加了钩子或工具，请重启 omp。 |
| `/marketplace update` 未更改插件 | 它只会获取目录。请运行 `/marketplace upgrade name@marketplace`。 |
| `omp plugin install name@marketplace` 查找的是 npm 包 | 先使用 `omp plugin marketplace add` 添加市场。使用 `omp plugin marketplace list` 检查名称。 |
| npm 插件加载失败 | 运行 `omp plugin doctor`，检查插件目录和已安装的包。添加 `--fix`，允许它修复能够修复的问题。 |

<a id="related"></a>

## 相关内容

- [扩展 omp 的方式](./extend.md)：在插件、技能、MCP 服务器和扩展之间做出选择。
- [技能](./skills.md)：大多数插件附带的操作指南。
- [MCP 服务器](./mcp.md)：插件可以添加的服务器。
- [编写扩展](./extension-authoring.md)：构建并发布你自己的插件或市场。
