---
description: "让 omp 读取项目中的任意文件，按文本或语义搜索，并运行命令，而不会让会话被大量输出淹没。omp 直接处理你的实际项目，而不是粘贴的代码片段。"
---

<a id="files--shell"></a>

# 文件与 Shell

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/files) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 让 omp 读取项目中的任意文件，按文本或语义搜索，并运行命令，而不会让会话被大量输出淹没。

omp 直接处理你的实际项目，而不是粘贴的代码片段。它有四个文件工具（`read`、`grep`、`glob`、`find`）和一个 Shell 工具（`bash`）。你不需要亲自调用它们：只需描述需求，omp 就会选择工具。本页说明每个工具的功能，帮助你了解可以提出哪些要求，以及如何理解结果。

要修改文件，请参阅[编辑代码](./editing.md)。

<a id="start-with-a-question"></a>

## 从一个问题开始

```sh
cd my-project
omp
```

```text
Find where refresh tokens are created. Explain the flow and cite the files. Do not edit anything.
```

omp 会搜索项目，打开找到的文件中的相关部分，并在回答中附上路径和行号。每次工具调用都会在对话记录中显示为一张可展开的卡片。

| 你的需求 | omp 使用的工具 |
|---|---|
| 文件、文件夹、文档、数据库或 URL 的内容 | `read` |
| 字符串或正则表达式出现的所有位置 | `grep` |
| 按名称或模式查找文件 | `glob` |
| 实现某种行为的代码，而你只能描述这种行为 | `find` |
| 测试、构建、git、包管理器及其他操作 | `bash` |

<a id="read-part-of-a-file"></a>

## 读取文件的一部分

omp 会分段读取大文件。对于 100 行及以上的源文件，首次读取会返回大纲：保留声明，折叠较长的主体。随后，omp 会重新读取所需的范围。如果某个回答看起来是基于大纲生成的，可以要求它读取具体函数或行范围。

当你想指向精确位置时，也可以在提示词中使用相同的行选择器：

| 选择器 | 读取内容 |
|---|---|
| `src/app.ts:50-200` | 第 50 至 200 行 |
| `src/app.ts:50+150` | 从第 50 行开始的 150 行 |
| `src/app.ts:50-` | 第 50 行至文件末尾 |
| `src/app.ts:-60` | 最后 60 行 |
| `src/app.ts:5-16,960-973` | 同时读取多个范围 |
| `src/app.ts:raw` | 原样读取文件，不生成大纲 |

要准确查看 omp 从某个路径获取的内容，请在 Shell 中运行 `omp read <path>`。

<a id="read-documents-data-and-other-formats"></a>

## 读取文档、数据及其他格式

`read` 不仅能理解文本。指定文件，并说明你想从中获取什么。

| 来源 | omp 获取的内容 | 示例 |
|---|---|---|
| 文件夹 | 两层深的目录树，按从新到旧排序，并显示大小 | `src/` |
| PDF、`.docx`、`.pptx`、`.xlsx`、`.epub` | 转换为 Markdown 的文本 | `report.pdf:50-100` |
| 以图像形式读取 PDF 页面 | 渲染后的页面，适用于扫描件和版式查看 | `report.pdf:page2.png` |
| Jupyter notebook | 可编辑的单元格，而不是原始 JSON | `analysis.ipynb` |
| 图像 | 图片本身，或有关图片的问题的答案 | `shot.png?q=what error is shown` |
| 以图像形式读取 SVG | 栅格化的渲染结果 | `logo.svg:img` |
| 视频 | 元数据和预览图集；按索引或时间获取的单帧 | `demo.mp4:90s` |
| SQLite 数据库 | 表、模式、行或查询结果 | `cache.db:sessions?limit=5` |
| JSON 或 JSONL | `jq` 过滤器的结果 | `data.json?q=.items[0]` |
| 归档文件 | 文件列表，或其中的某个文件 | `release.tar.zst:config/prod.yml` |
| 可执行文件 | 文件元数据（格式、架构） | `build/server` |
| 网页 | 页面的纯净文本 | `https://example.com/docs` |
| 通过 SSH 读取远程文件 | 已配置主机上的 UTF-8 文件或文件夹 | `ssh://staging/etc/nginx/nginx.conf` |

### SQLite

以 `.sqlite`、`.sqlite3`、`.db` 或 `.db3` 结尾的文件会作为数据库打开。读取操作绝不会修改它们。

| 路径 | 返回内容 |
|---|---|
| `app.db` | 表及其行数 |
| `app.db:users` | 表模式和五行示例数据 |
| `app.db:users:42` | 主键为 42 的行 |
| `app.db:users?where=active=1&order=created:desc&limit=20` | 筛选后的行，默认 20 行，最多 500 行 |
| `app.db?q=SELECT count(*) FROM users` | 查询结果 |

<a id="archives"></a>

### 归档文件

omp 可以列出并读取以下文件内部的内容：基于 ZIP 的文件（`.zip`、`.jar`、`.apk`、`.whl` 及类似格式）、tar 归档文件（未压缩、gzip、bzip2、xz、zstd）、`.7z`、`.rar`、`.iso`、`.deb`、`.rpm`、`.asar`，以及 `.gz` 和 `.zst` 等单个压缩流。不会将任何内容解压到你的项目中。行选择器和 `jq` 过滤器也适用于归档文件内部的文件。

<a id="images-and-video"></a>

### 图像和视频

支持最大 20 MiB 的图像。如果当前模型无法查看图像，omp 可以将图像问题路由到具备视觉能力的模型。处理视频需要你的 `PATH` 中有 `ffmpeg` 和 `ffprobe`。

<a id="search-the-project"></a>

## 搜索项目

| 工具 | 查找内容 | 合适的提示词 |
|---|---|---|
| `grep` | 与正则表达式匹配的行。遵循 `.gitignore`。 | “查找对 `legacyAuth(` 的所有调用。” |
| `glob` | 按模式查找文件和文件夹，按从新到旧排序。 | “列出 `packages/api` 下的所有 `*.test.ts` 文件。” |
| `find` | 与自然语言描述匹配的文件和行范围，每项都附有相关性评分。 | “重试延迟是在哪里计算的？” |

`find` 是语义搜索。它使用 `judge` 模型角色对候选项排序，因此只有当该角色解析为专门用于评判的模型时才会启用；将 `find.enabled` 设置为 `on`，即可将其与任意评判模型配合使用。低于约 0.4 的评分只能提供较弱的依据。你也可以在 Shell 中使用相同的搜索功能：

```sh
omp find "where the retry delay is computed" src/
```

搜索默认跳过被忽略的文件和隐藏文件。如果答案位于构建输出、测试夹具或点文件中，请指定路径，并说明被忽略的文件也在搜索范围内。

<a id="run-commands"></a>

## 运行命令

omp 使用 `bash` 工具运行 Shell 命令，包括测试、构建、代码检查器、git、包管理器和一次性脚本。命令在内置的 bash 引擎中运行，其中包含常用实用程序，因此同样的命令可以在 macOS、Linux 和 Windows 上运行。每条命令都从会话的工作目录启动。

```text
Run the unit tests for the parser package and fix the first failure.
```

要自行运行命令而不请求 omp，请在提示词中输入 `!`，后跟命令。

<a id="long-running-commands"></a>

### 长时间运行的命令

| 情况 | 处理方式 |
|---|---|
| 命令很快完成 | omp 等待并读取输出。 |
| 命令运行超过 60 秒 | 命令转为后台作业。omp 继续工作，并在作业结束时接收结果。 |
| omp 预计运行时间较长 | 从一开始就在后台启动命令。 |
| 开发服务器或监视程序 | omp 将其作为具名服务启动，等待端口或日志行表明其已就绪，之后可以读取日志、重启或停止该服务。 |
| 命令需要你输入 | omp 在交互式 **Console** 浮层中打开它。你可以直接在其中输入。按 `Esc` 结束。 |

默认情况下，命令会在 300 秒后停止。omp 可以设置更长的时限，最长一小时，也可以为必须持续运行的作业取消时限。运行 `/jobs` 可列出后台作业，运行 `/jobs kill <id>` 可取消其中一个。关于一般性的后台工作，请参阅[子智能体](./subagents.md)。

<a id="what-a-bash-card-shows"></a>

### bash 卡片显示的内容

- 命令本身；如果在其他文件夹中运行，还会包含前置的 `cd`。
- 运行期间的实时输出，随后是最终输出，以及以 `[exit code N]` 形式显示的非零退出码。
- 此次调用是否读取了文件、写入了文件或运行了外部程序。
- 命令修改的每个文件都会显示在输出下方：对于原有文件，显示差异；对于新建文件，显示新内容。

git、npm 和 cargo 等工具的冗长输出会在模型看到之前被精简。非常大的输出只保留开头和结尾；完整文本会随会话保存，omp 需要更多内容时可以分页查看。

<a id="control-what-the-shell-may-do"></a>

### 控制 Shell 可以执行的操作

Shell 命令遵循你的审批模式。你还可以使用 `bash.patterns` 编写规则，允许、要求审批或拒绝特定命令，并启用 `bash.gitGuard`，以拒绝会丢弃或移动主检出目录中工作的 git 命令。请参阅[工具审批](./approvals.md)。

<a id="settings"></a>

## 设置

在 `/settings` 或配置文件中修改这些设置。请参阅[设置](./settings.md)。

| 设置 | 默认值 | 作用 |
|---|---|---|
| `read.summarize.enabled` | `true` | 读取大型源文件时，若未使用选择器，则返回大纲。 |
| `read.summarize.minTotalLines` | `100` | 短于此长度的文件会被完整读取。 |
| `read.defaultLimit` | `300` | 未指定结束位置的读取所返回的行数。 |
| `grep.contextBefore`、`grep.contextAfter` | `0` | 每个匹配项周围的上下文行数。 |
| `find.enabled` | `auto` | 用于语义搜索的 `auto`、`on` 或 `off`。 |
| `find.timeoutMs` | `20000` | 单次 `find` 调用的时间预算。 |
| `bash.enabled` | `true` | 为 omp 提供 Shell 工具。 |
| `bash.autoBackground.enabled` | `true` | 将长时间运行的命令转到后台。 |
| `bash.autoBackground.thresholdMs` | `60000` | omp 在将命令转到后台之前等待的时间。 |
| `async.enabled` | `true` | 是否允许后台命令。 |
| `launch.enabled` | `true` | 允许具名服务。 |
| `bash.direnv` | `auto` | 为命令加载获准的 `.envrc`。`off` 会将其禁用。 |
| `shellMinimizer.enabled` | `true` | 精简冗长的命令输出。 |
| `tools.maxTimeout` | `0` | 任何工具超时设置的上限，单位为秒。`0` 表示不设上限。 |
| `pty.notify` | `on` | 在交互式控制台等待输入时通知你。 |

<a id="limits"></a>

## 限制

- 大于 20 MiB 的图像会被拒绝。
- 通过 `ssh://` 进行的远程读取限制为 1 MiB，且需要 POSIX 主机。
- 不会转换旧版 Office 格式（`.doc`、`.ppt`、`.xls`）和 `.rtf`。请先将其另存为现代格式或 PDF。
- 文件夹列表显示两层，每个子文件夹显示 12 个条目。要查看更多内容，请要求读取某个子文件夹。
- 搜索结果数量有上限。请按文件夹或文件类型缩小范围，而不是要求返回所有内容。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
|---|---|
| omp 找不到文件 | 路径相对于启动 omp 时所在的文件夹解析。请在项目根目录启动 omp，或提供完整路径。 |
| 搜索结果中缺少被忽略文件夹中的文件 | 指定文件夹，并说明被忽略的文件也在搜索范围内。 |
| 回答遗漏了函数内部的代码 | omp 读取了大纲。请要求读取指定函数或行范围，或使用 `:raw`。 |
| `find` 不可用 | `judge` 角色没有合适的模型。将 `find.enabled` 设置为 `on`，或使用 `grep`。请参阅[模型与角色](./roles.md)。 |
| `find` 超时 | 指定范围更小的文件夹，或提高 `find.timeoutMs`。 |
| PDF 几乎没有返回文本 | 这是扫描件。请要求 omp 以图像形式读取某一页，例如 `report.pdf:page3.png`。 |
| 命令被中断 | 命令达到了时限。请要求 omp 在后台运行它，或使用更长的超时时间。 |
| 任务结束后后台进程仍在运行 | 运行 `/jobs`，然后运行 `/jobs kill <id>` 或 `/jobs kill all`。 |
| 网页返回空内容 | 该网页需要 JavaScript 或登录。请要求 omp 在浏览器中打开它。请参阅[网页与浏览器](./web.md)。 |

<a id="related"></a>

## 相关内容

- [编辑代码](./editing.md)：omp 如何修改它读取的文件
- [工具审批](./approvals.md)：决定哪些读取、写入和命令需要你批准
- [内置工具](./tools.md)：所有工具及其启用或禁用方式
- [子智能体](./subagents.md)：后台作业和并行工作
