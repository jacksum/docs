---
description: "将 omp 添加到 Zed、JetBrains IDE 或任何其他 ACP 编辑器，在编辑器的智能体面板中与它协作。"
---

<a id="editors-acp"></a>

# 编辑器（ACP）

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/acp) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 将 omp 添加到 Zed、JetBrains IDE 或任何其他 ACP 编辑器，在编辑器的智能体面板中与它协作。

[Agent Client Protocol（ACP）](https://agentclientprotocol.com) 让编辑器能够在自己的面板中承载编程智能体。编辑器显示对话、差异和权限提示。omp 则使用你在终端中已经使用的模型、凭据、设置和技能来完成工作。

除了 omp，无需安装任何其他组件。每次打开对话线程时，编辑器都会为你启动 omp，作为后台进程运行。你无需运行服务器或开放端口。

如果你希望在编辑器中让 omp 与代码并排工作，请使用此方式。要使用 omp 自己的界面，请在终端中运行 `omp`。要通过自己的程序驱动 omp，请参阅 [RPC](./rpc.md)。

<a id="before-you-start"></a>

## 开始之前

1. 在编辑器运行项目的机器上[安装 omp](./install.md)。
2. 登录模型提供商。在终端中运行 `omp`，输入 `/login`，然后完成登录。请参阅[提供商](./providers.md)。
3. 找到 omp 的完整路径。从程序坞或开始菜单启动的编辑器通常无法读取 shell 的 `PATH`。

```sh
command -v omp
```

每个编辑器都需要以下两个相同的值：

| 字段 | 值 |
| --- | --- |
| 命令 | `omp`，或 `command -v omp` 给出的完整路径 |
| 参数 | `acp` |

<a id="add-omp-to-zed"></a>

## 将 omp 添加到 Zed

1. 打开命令面板，运行 **agent: open settings**。
2. 转到 **External Agents**，点击 **Add Agent**，然后选择 **Add Custom Agent**。Zed 会打开你的设置文件。
3. 在 `agent_servers` 下添加一个 `omp` 条目：

```json
{
  "agent_servers": {
    "omp": {
      "type": "custom",
      "command": "omp",
      "args": ["acp"],
      "env": {}
    }
  }
}
```

4. 打开 Agent Panel，新建一个对话线程，然后选择 **omp**。

如果 Zed 提示找不到命令，请将 `"omp"` 替换为完整路径。要仅向 omp 传递提供商 API 密钥，请将其放入 `env`。

<a id="add-omp-to-a-jetbrains-ide"></a>

## 将 omp 添加到 JetBrains IDE

带有 AI Assistant 的 JetBrains IDE 会从 `~/.jetbrains/acp.json` 读取自定义智能体。

1. 打开 **AI Chat** 工具窗口。
2. 点击其右上角的菜单按钮，选择 **Add Custom Agent**。IDE 会创建 `acp.json` 并将其打开。
3. 使用可执行文件的完整路径添加 omp：

```json
{
  "agent_servers": {
    "omp": {
      "command": "/full/path/to/omp",
      "args": ["acp"],
      "env": {}
    }
  }
}
```

4. 在 AI Chat 的智能体列表中选择 **omp**。

JetBrains 在 [Agent Client Protocol（ACP）](https://www.jetbrains.com/help/ai-assistant/acp.html) 中介绍了此文件的其他选项。

<a id="add-omp-to-another-editor"></a>

## 将 omp 添加到其他编辑器

所有 ACP 客户端的配置方式都相同：添加一个自定义智能体，将命令设为 `omp`，并将唯一的参数设为 `acp`。协议网站维护了一份[客户端列表](https://agentclientprotocol.com/get-started/clients)。

当编辑器询问如何登录时，omp 会提供两个选项：

- **Use existing local credentials**：使用 omp 已有的登录凭据和 API 密钥。如果你已完成上述步骤，请选择此项。
- **Set up omp in terminal**：在终端中打开 omp 自己的登录流程。只有能够启动终端的编辑器才会提供此选项。

你为编辑器内置助手配置的模型密钥不会与 omp 共享。omp 使用自己的密钥。

<a id="work-in-a-thread"></a>

## 在对话线程中工作

像在终端中一样输入请求：

```text
Rename issueToken to mintToken across this project, update every caller, and run the tests for the auth package.
```

omp 会将回答以流式方式输出到面板中。与之配套的行为取决于编辑器支持的功能：

| 如果编辑器支持 | omp 的行为 |
| --- | --- |
| 文件访问 | 通过编辑器读取文件，因此可以看到未保存的更改；也通过编辑器写入文件，因此你可以在打开的缓冲区中看到编辑结果。 |
| 终端 | 在编辑器的终端中运行 shell 命令。 |
| 图片和附加上下文 | 接收你附加到消息中的图片和文件。 |
| 会话历史 | 列出之前的对话线程，并允许你重新打开、派生或关闭它们。 |

如果不支持文件访问，omp 会读写磁盘上的文件，因此请先保存缓冲区。如果不支持终端，omp 会自行运行命令并报告输出。

对话线程就是一个普通的 omp 会话。你可以稍后在终端中使用 `omp --resume` 继续该会话。请参阅[会话](./sessions.md)。

<a id="switch-mode-model-and-thinking-level"></a>

### 切换模式、模型和思考级别

omp 向编辑器提供三个控件。它们的显示位置取决于编辑器。

| 控件 | 选项 |
| --- | --- |
| **Mode** | **Default**，或选择 **Plan**，在进行任何文件更改之前先开展调查并编写计划。 |
| **Model** | omp 使用你当前的登录凭据可以使用的所有模型。 |
| **Thinking** | **Off**、**Auto**，或所选模型支持的某个级别。 |

在模式控件中选择 **Plan**，即可进入计划模式。omp 会向你展示完成的计划，并等待你的批准，然后才会进行任何编辑。请参阅[计划模式](./plan.md)。

<a id="use-slash-commands"></a>

### 使用斜杠命令

编辑器的命令菜单会列出无需终端 UI 即可使用的 omp 斜杠命令，例如 `/compact` 和 `/mcp`，以及你的技能和自定义命令。会打开终端界面的命令（例如 `/login` 和 `/quit`）不会列出。请改为在终端中登录。

<a id="approve-what-omp-does"></a>

## 批准 omp 的操作

在编辑器中，omp 会在执行最难撤销的操作之前征求许可：

- 运行 shell 命令；
- 删除文件；
- 移动或重命名文件，包括在更大范围的编辑中执行这些操作。

编辑器显示请求时会提供四个选项：**Allow once**、**Always allow**、**Reject** 和 **Always reject**。带有“Always”的选择仅在当前对话线程内有效。对文件内容的普通编辑不会征求许可。

如果你拒绝请求、关闭提示，或编辑器无法显示提示，则不会执行该操作。

要对你信任的项目停用这些提示，需要显式启用相应设置。可以在[设置](./settings.md)中设置审批模式：

```yaml
tools:
  approvalMode: yolo
```

也可以在编辑器的启动参数中添加一个标志：

```json
{
  "command": "omp",
  "args": ["acp", "--approval-mode", "yolo"]
}
```

如果你在 `tools.approval` 中将某个工具设为 `prompt` 或 `deny`，该工具仍会提示审批或被阻止。

如果你希望除上述操作之外的更多操作也征求许可，请选择更严格的模式，例如 `always-ask`。这些额外的询问需要编辑器能够显示 omp 的审批表单；如果编辑器无法显示，工具调用就会被拒绝。请参阅[工具审批](./approvals.md)。

<a id="settings-and-mcp-servers"></a>

## 设置和 MCP 服务器

omp 在编辑器中读取的设置与在终端中相同：包括你的全局设置，以及对话线程工作所在文件夹的项目设置。你在 `acp` 之后添加的任何启动标志都会应用于该编辑器中的每个对话线程，例如 `--model` 或 `--config extra.yml`。

MCP 服务器是例外。在 ACP 对话线程中，由编辑器决定向 omp 提供哪些 MCP 服务器，omp 不会从自己的 MCP 配置中加载服务器。请在编辑器的设置中添加服务器，然后新建一个对话线程。请参阅 [MCP 服务器](./mcp.md)。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
| --- | --- |
| 编辑器提示找不到命令 | 使用 `command -v omp` 输出的完整路径作为命令。对于远程项目，请在远程机器上安装 omp 并登录。 |
| 对话线程已打开，但没有模型回答 | omp 没有可用的登录凭据。在终端中运行 `omp`，输入 `/login`，然后新建一个对话线程。仅在 shell 配置文件中设置的 API 密钥可能无法传递给从程序坞启动的编辑器；请将它们放入智能体的 `env`。 |
| **Model** 中没有你想用的模型 | 列表只包含你的登录凭据允许使用的模型。登录该提供商，然后新建一个对话线程。 |
| omp 看不到未保存的更改 | 编辑器没有向智能体提供文件访问权限。请先保存文件。 |
| 权限提示始终未出现，操作也失败了 | 编辑器没有响应请求。请更新编辑器，或按上述方式设置审批模式。 |
| 缺少 MCP 工具 | 请在编辑器中配置服务器，而不只是配置在 omp 中，然后新建一个对话线程。 |
| 在终端中运行 `omp acp` 后输出 `omp acp: ACP server speaking JSON-RPC over stdio.` 并等待 | 这是预期行为。此命令应由编辑器启动，而不是手动启动。请按 `Ctrl+C`。 |
| 你需要查看编辑器和 omp 之间的通信内容 | 在 Zed 中运行 **dev: open acp logs**。omp 会将自己的日志写入 `~/.omp/logs/` 下。 |

<a id="for-people-building-an-acp-client"></a>

## 面向 ACP 客户端开发者

`omp acp` 通过 stdio 使用 ACP 通信：采用 JSON-RPC，每行一条消息。请将 stdout 专用于协议通信，并从 stderr 读取诊断信息。`omp --mode acp` 的作用相同。

omp 支持创建、列出、加载、恢复、派生和关闭会话。它接受提示词中的图片和嵌入上下文，也支持通过 stdio、HTTP 和 SSE 连接 MCP 服务器。当客户端声明支持文件系统和终端功能时，omp 会使用这些功能，并通过标准权限请求征求许可。消息结构定义见 [ACP 规范](https://agentclientprotocol.com)。

<a id="related"></a>

## 相关内容

- [工具审批](./approvals.md)：审批模式和按工具设置的策略
- [计划模式](./plan.md)：**Plan** 模式的作用
- [提供商](./providers.md)：在第一个对话线程开始前登录
- [RPC](./rpc.md)：omp 自己的协议，供非编辑器的宿主程序使用
