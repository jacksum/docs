---
description: "让 omp 使用项目已有的语言服务器和调试器，以便安全地重命名、发现类型错误，以及检查运行中的程序。"
---

<a id="code-intelligence--debugging"></a>

# 代码智能与调试

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/code-intelligence) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 让 omp 使用项目已有的语言服务器和调试器，以便安全地重命名、发现类型错误，以及检查运行中的程序。

omp 可以与两类开发工具通信：

- **语言服务器**（LSP）告诉 omp 符号的含义：它在哪里定义、哪些位置引用了它、文件有哪些错误，以及哪些修复有效。可用于重命名、影响分析和诊断。
- **调试适配器**（DAP）让 omp 运行或附加到真实程序，暂停程序，并查看实时值。当答案取决于运行时状态时，可以使用它们。

两者默认均已启用，通常无需配置 omp。omp 不会替你安装服务器或调试器，而是使用在项目中或 `PATH` 上找到的工具。

<a id="get-a-language-server-working"></a>

## 启用语言服务器

1. 在项目中或全局安装对应语言的语言服务器。例如：`typescript-language-server`、`rust-analyzer`、`gopls`、`pyright`、`clangd`。
2. 在包含项目标记的文件夹中启动 omp，例如 `package.json`、`Cargo.toml` 或 `go.mod`。
3. 提出你的需求：

```text
Rename issueToken to mintToken across the project. Show me the affected files first.
```

运行 `/session`，检查 omp 找到了哪些服务器。**LSP Servers** 部分列出了各个服务器及其文件类型，以及以下状态之一：

| 状态 | 含义 |
|---|---|
| `available` | 已找到。omp 首次需要时才会启动它。 |
| `connecting` | 正在启动。 |
| `ready` | 正在运行。 |
| `error` | 启动失败。状态后面会显示原因。 |

<a id="what-language-servers-add"></a>

## 语言服务器带来的能力

| 让 omp 做什么 | 会发生什么 |
|---|---|
| 显示定义、类型或实现 | omp 向服务器查询，而不是根据文本猜测。 |
| 在更改前查找所有引用 | 你会获得一份覆盖整个项目的影响列表。 |
| 重命名符号 | 服务器计算需要进行的编辑。同名但无关的代码保持不变；导入和重新导出会更新。 |
| 移动或重命名文件 | 文件会被移动，指向它的导入会被重写。 |
| 解释文件为何编译失败 | omp 读取服务器针对某个文件、glob 模式或整个工作区的诊断。 |
| 应用快速修复 | omp 列出服务器的代码操作，并应用你选择的操作，例如添加缺失的导入。 |
| 搜索符号 | 在单个文件中或整个工作区内搜索。 |

omp 编辑时，语言服务器也会在后台工作：

- omp 写入文件后，会收到该文件的诊断，因此能发现自己刚引入的类型错误。
- 启用 `lsp.formatOnWrite` 后，每次写入文件后都会由对应的服务器进行格式化。

语言服务器无法识别动态字符串查找、注释或工作区外的代码。进行大范围更改后，也应让 omp 运行编译器和测试。

<a id="how-servers-are-found"></a>

### 如何发现服务器

omp 内置了 50 多种服务器的定义，涵盖 TypeScript 和 JavaScript、Python、Rust、Go、C 和 C++、Java、Kotlin、C#、Swift、Ruby、PHP、Elixir、Zig、Lua、Dart、Terraform、YAML、JSON、HTML、CSS 等语言，以及 `eslint`、`biome` 和 `ruff` 等代码检查工具。当以下两个条件均满足时，就会使用相应服务器：

1. omp 启动所在的文件夹中直接包含该服务器的某个项目标记。不会搜索父文件夹。
2. 其可执行文件位于项目本地的 bin 文件夹（例如 `node_modules/.bin` 或 Python 虚拟环境）中，或位于 `PATH` 上。项目本地的可执行文件优先。

服务器在首次使用时启动，同一项目中的 omp 实例会为彼此保持服务器就绪。

<a id="change-or-add-a-server"></a>

### 更改或添加服务器

将覆盖配置放在项目中的 `.omp/lsp.json` 中，或放在 `~/.omp/agent/lsp.json` 中以应用于所有项目。也支持 YAML（`lsp.yaml`）。条目按服务器名称与内置定义合并，因此只需填写要更改的部分。

```json
{
  "servers": {
    "eslint": { "disabled": true },
    "gopls": {
      "settings": { "gopls": { "staticcheck": true } }
    },
    "my-language-server": {
      "command": "my-language-server",
      "args": ["--stdio"],
      "fileTypes": [".xyz"],
      "rootMarkers": [".xyz-project"]
    }
  }
}
```

新服务器需要 `command`、`fileTypes` 和 `rootMarkers`。`settings` 这样的对象会整体替换内置值，因此请包含所有要保留的内容。更改文件或安装服务器后，请让 omp 重新加载语言服务器，或启动新会话。

<a id="debug-a-running-program"></a>

## 调试运行中的程序

当仅阅读代码不足以解决问题时，可以使用调试器：例如某个值意外变化、某个分支仅在特定输入下执行、进程挂起，或线程之间相互干扰。

```text
Debug etl/transform.py with sample.csv. Break on line 58 when i == 3,
show the locals and the running total, and explain where the bad value comes from.
```

omp 根据文件类型和项目标记选择适配器，启动程序并控制其运行。调试活动会以调试卡片的形式出现在对话记录中，显示适配器、状态、停止原因、当前栈帧和源码位置。

<a id="what-omp-can-do-in-a-debug-session"></a>

### omp 在调试会话中能做什么

| 类别 | 操作 |
|---|---|
| 启动 | 使用参数启动程序，或附加到进程 ID 或主机和端口 |
| 断点 | 设置和移除行断点和函数断点（可带条件）、指令断点以及数据断点 |
| 控制 | 继续、暂停、单步跳过、单步进入、单步跳出、终止 |
| 检查 | 线程、堆栈跟踪、作用域、变量、程序输出、已加载的模块和源文件 |
| 求值 | 在已停止的栈帧中运行表达式 |
| 底层操作 | 反汇编、读写内存 |

同一时间只能有一个活动的调试会话。停止的程序确实处于暂停状态：它会继续持有锁，并停止处理请求，直到 omp 继续运行或结束它。对表达式求值可能会调用代码并改变状态，因此在这一点很重要时，请明确说“只检查，不求值”。

给 omp 一个路径，而不是 shell 命令。如果目标需要构建，请先让它构建：

```text
Build the server, then launch build/server with --config test/fixtures/dev.toml.
Stop in parseConfig and show the arguments.
```

```text
Attach lldb-dap to PID 48120. Pause it, list all threads, and tell me which one is blocking shutdown.
```

<a id="install-a-debug-adapter"></a>

### 安装调试适配器

适配器是需要单独安装的程序。omp 知道如何启动以下适配器：

| 语言 | 适配器名称 | 所需条件 |
|---|---|---|
| C、C++、Rust | `gdb` | `PATH` 上有支持 DAP 的 `gdb` |
| C、C++、Objective-C、Swift、Rust、Zig | `lldb-dap` | `PATH` 上有 `lldb-dap` |
| C、C++、Rust、Zig | `codelldb` | `PATH` 上有 `codelldb` |
| Python | `debugpy` | `PATH` 上有 `python`，且已安装 `debugpy` 包 |
| Go | `dlv` | `go install github.com/go-delve/delve/cmd/dlv@latest` |
| Ruby | `rdbg` | `gem install debug` |
| JavaScript、TypeScript | `js-debug-adapter` | vscode-js-debug 服务器；见下文 |
| C#、F# | `netcoredbg` | `PATH` 上有 `netcoredbg` |
| Kotlin | `kotlin-debug-adapter` | `PATH` 上有 `kotlin-debug-adapter` |
| PHP | `php-debug-adapter` | `PATH` 上有 `php-debug-adapter` |
| Bash | `bash-debug-adapter` | `PATH` 上有 `bash-debug-adapter` |
| Dart、Flutter | `dart-debug-adapter`、`flutter-debug-adapter` | Dart SDK（`PATH` 上有 `dart`） |
| Elixir | `elixir-ls-debugger` | `PATH` 上有 `elixir-ls-debugger` |

在请求中指定适配器名称，即可覆盖自动选择。对于没有文件扩展名的原生可执行文件，omp 会先尝试 `gdb`，再尝试 `lldb-dap`。Go 可以调试包文件夹；其他适配器需要文件。

**JavaScript 和 TypeScript。** `js-debug-adapter` 不是 npm 包。从 [vscode-js-debug 发布页面](https://github.com/microsoft/vscode-js-debug/releases)下载 `js-debug-dap` 归档文件并解压，确保以下文件存在：

```text
~/.local/opt/js-debug/src/dapDebugServer.js
```

通过 Neovim Mason 安装的 `js-debug-adapter` 也能被找到。对于其他位置，请在启动 omp 前将 `JS_DEBUG_DAP_SERVER` 设置为 `dapDebugServer.js` 的路径。

<a id="change-or-add-an-adapter"></a>

### 更改或添加适配器

将覆盖配置放在项目中的 `.omp/dap.json` 中，或放在 `~/.omp/agent/dap.json` 中以应用于所有项目。条目按名称与内置适配器合并。以下配置会为 Python 使用项目的虚拟环境：

```json
{
  "adapters": {
    "debugpy": {
      "command": ".venv/bin/python",
      "launchDefaults": { "justMyCode": true }
    }
  }
}
```

`launchDefaults` 和 `attachDefaults` 存放无法通过提示词表达的适配器专用选项，例如源码映射设置或主类。新适配器至少需要 `command`；如果希望 omp 自动选择它，还需要 `fileTypes` 和 `rootMarkers`。

> **注意：** `/debug` 和 `omp debug` 是另一回事：它们收集的是有关 omp 自身的诊断信息。请参阅[故障排除](./troubleshooting.md)。

<a id="settings"></a>

## 设置

| 设置 | 默认值 | 作用 |
|---|---|---|
| `lsp.enabled` | `true` | 启用或禁用语言服务器支持：查询、诊断和格式化。 |
| `lsp.lazy` | `true` | 首次使用时启动服务器，而不是在会话开始时启动。 |
| `lsp.shared` | `true` | 允许同一项目中的 omp 实例复用已就绪的服务器。 |
| `lsp.diagnosticsOnWrite` | `true` | 在 omp 写入文件后返回诊断。 |
| `lsp.diagnosticsOnEdit` | `false` | 每次定向编辑后也返回诊断。 |
| `lsp.diagnosticsDeduplicate` | `true` | 隐藏 omp 已经看过的文件诊断。 |
| `lsp.formatOnWrite` | `false` | 写入文件后使用对应服务器进行格式化。 |
| `lsp.requestTimeout` | `10` | 等待服务器响应的秒数。对于启动较慢的服务器，可增大此值。 |
| `debug.enabled` | `true` | 为 omp 提供调试器。 |

在 `/settings` 的 **Files → LSP** 和 **Tools → Available Tools** 下更改这些设置，或在配置文件中更改。请参阅[设置](./settings.md)。要在单次运行中禁用语言服务器：

```sh
omp --no-lsp
```

<a id="troubleshooting"></a>

## 故障排除

| 症状 | 解决方法 |
|---|---|
| `/session` 中未列出服务器 | 在包含项目标记的文件夹中启动 omp；不会搜索父文件夹。检查能否从 shell 运行服务器，例如 `command -v rust-analyzer`。 |
| 服务器一直处于 `available` 状态 | 这是正常的。omp 首次需要时才会启动它。将 `lsp.lazy` 设置为 `false`，即可随会话一起启动服务器。 |
| 服务器显示 `error` | 在 shell 中运行其命令，查看失败原因，然后让 omp 重新加载语言服务器。 |
| 大型项目中的诊断延迟到达或完全没有到达 | 服务器仍在建立索引。增大 `lsp.requestTimeout`。 |
| 使用了错误的 Python 或 JavaScript 服务器 | 安装了多个服务器。在 `.omp/lsp.json` 中禁用不需要的服务器。 |
| 重命名遗漏了字符串键或注释 | 语言服务器只重命名代码符号。让 omp 搜索剩余文本。 |
| **适配器 'debugpy' 不可用：在 PATH 中找不到 python** | 将 `python` 放到 `PATH` 上，或在 `.omp/dap.json` 中设置适配器的 `command`。 |
| **适配器 '…' 不可用：无法解析配置的命令 '…'** | `dap.json` 中的 `command` 不存在。请修正路径。 |
| 断点始终未命中 | 检查路径和行号是否属于实际运行的代码。使用调试符号重新构建；对于生成的 JavaScript，请检查源码映射。 |
| omp 无法启动第二个调试会话 | 只能有一个活动会话。请先让 omp 终止当前会话。 |

<a id="related"></a>

## 相关内容

- [编辑代码](./editing.md)：无需语言服务器的定向编辑和代码批量修改
- [文件与 shell](./files.md)：文本搜索和语义搜索
- [设置](./settings.md)：配置文件的位置及其合并方式
- [内置工具](./tools.md)：启用或禁用 `lsp` 和 `debug` 工具
