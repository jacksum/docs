---
description: "安装 omp，登录模型提供商，完成第一个编码任务，并在之后恢复会话。本指南将带你从一个全新的终端开始，完成并验证一次代码更改。"
---

<a id="quickstart"></a>

# 快速入门

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/quickstart) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 安装 omp，登录模型提供商，完成第一个编码任务，并在之后恢复会话。

本指南将带你从一个全新的终端开始，完成并验证一次代码更改。开始使用无需配置文件。

<a id="1-install-omp"></a>

## 1. 安装 omp

在 macOS 或 Linux 上：

```sh
curl -fsSL https://omp.sh/install | sh
```

在 Windows（PowerShell）上：

```powershell
irm https://omp.sh/install.ps1 | iex
```

检查命令是否位于你的 `PATH` 中：

```sh
omp --version
```

你应该能看到已安装的版本号。如果 shell 找不到 `omp`，请运行安装程序输出的 `PATH` 那一行，然后打开一个新终端。有关通过 Homebrew、Bun、Nix 或 mise 安装的信息，请参阅[安装与更新](./install.md)。

<a id="2-open-a-project-and-launch-omp"></a>

## 2. 打开项目并启动 omp

切换到一个你熟悉的仓库。启动 `omp` 时所在的目录会成为该会话的项目根目录。

```sh
cd ~/code/my-project
```

如果你打算使用 API 密钥而不是通过浏览器登录，请在启动前在此 shell 中导出密钥：

```sh
export ANTHROPIC_API_KEY=sk-ant-...
```

启动交互式应用：

```sh
omp
```

<a id="3-sign-in-and-pick-a-model"></a>

## 3. 登录并选择模型

首次以交互方式启动时，会打开包含六个步骤的设置向导：

1. **登录你的提供商（Sign in to your providers）：** 选择订阅或 OAuth 提供商并按 `Enter`，在浏览器中完成登录，然后返回终端。你应该能在列表下方看到 **已登录 `<provider>`（Signed in to）**。你可以连接多个提供商；完成后按 `Esc`（如果已导出 API 密钥，也可以直接按此键）。
2. **选择默认模型（Choose your default model）：** 登录后会发现该提供商的模型，并在尚未设置默认模型时自动选择一个。按 `Enter` 确认高亮选项，或输入文字进行搜索，为新会话选择其他模型。
3. **选择字形模式（Choose glyph mode）：** 根据哪一行预览能正常显示，选择 **Nerd Font**、**Unicode** 或 **ASCII**。
4. **选择输入区样式（Choose composer shape）：** 选择提示词输入区和状态行的布局。
5. **选择主题（Pick a theme）：** 在列表中移动以实时预览主题，然后按 `Enter` 保存。
6. **保持 omp 为最新版本（Keep omp up to date）：** 选择 **自动更新（Update automatically）**（后台更新会在下次启动时应用）或 **通知我（Notify me）**（仅在启动时显示通知）。

**注意：** 如果你之前运行 omp 时启用了其他智能体的主目录配置（例如 `~/.claude`、`~/.codex` 或 `~/.config/opencode`），omp 会显示一次性提示，让你选择在 `~/.omp/agent` 中**以符号链接保留（Keep, symlinked）**、**以副本保留（Keep, copied）**或**不保留（Don't keep）**这些文件，因为 omp 现在只会读取其他智能体的项目级文件。

向导完成后，提示词输入区会在你的项目目录中打开，状态行会显示当前使用的模型和 git 分支。之后启动时会直接进入提示词输入区。使用 `/login` 添加提供商，使用 `/model` 更改默认模型，或使用 `/setup` 重新运行向导。

<a id="4-run-your-first-task"></a>

## 4. 运行第一个任务

输入一个具体的请求，并明确说明如何验证结果：

```text
Inspect this project for one small bug or inconsistency that can be verified locally. Explain what you found, make the smallest safe fix, and run the most relevant check.
```

按 `Enter`。omp 工作时，你会看到：

- 用于文件读取、搜索、编辑和 shell 命令的**工具卡片**。按 `Ctrl+O` 展开或折叠完整的工具输出和差异，或按 `Ctrl+Shift+O` 在详细、简洁（每次调用一行）和隐藏这几种工具显示模式之间循环切换。
- **流式输出的推理和最终总结**，说明更改了什么以及检查结果。

如果 omp 在轮次中途开始偏离方向，按 `Esc` 停止该轮次并发送纠正消息，或输入消息并按 `Enter` 对其进行引导。

<a id="5-review-the-change"></a>

## 5. 审查更改

接受编辑之前，请在同一会话中检查更改。

- 运行 `/git` 打开全屏 git 视图，其中提供分栏差异视图和差异块暂存功能。
- 或者用自然语言提出请求：

```text
Show me the diff and explain each changed file. Do not make more changes.
```

确认更改无误后，请让 omp 再验证一次，或运行 `/commit`，仅提交 omp 更改的文件，不影响工作树中无关的编辑。

<a id="6-exit-and-resume-later"></a>

## 6. 退出并在之后恢复

按 `Ctrl+D` 或输入 `/exit`（也可以在空会话中输入 `exit`、`quit` 或 `q`）退出。omp 会自动将每个会话保存在本地。

要在同一项目目录中继续最近的会话：

```sh
omp --continue
```

对话记录和模型会在你上次离开的位置重新打开。如果想从最近的会话中选择，也可以在选择器中按 `Tab` 查看所有项目的会话，请运行：

```sh
omp --resume
```

<a id="troubleshooting"></a>

## 故障排除

| 症状 | 解决方法 |
|---|---|
| **选择默认模型（Choose your default model）** 中未出现任何模型 | 按 `Esc` 完成设置，然后运行 `/login` 登录，或导出提供商的 API 密钥并重启 `omp` |
| 图标显示为方框或问号 | 运行 `/setup`，并将**选择字形模式（Choose glyph mode）**切换为 **Unicode** 或 **ASCII** |
| `Shift+Enter` 会发送消息，而不是插入换行符 | 在无法区分 `Shift+Enter` 的终端中，使用 `Ctrl+J` 或 `Alt+Enter` |

<a id="related"></a>

## 相关内容

- [使用 omp](./using.md)：掌握输入区、引导、后续消息队列和 shell 快捷操作。
- [omp 的工作原理](./how-it-works.md)：了解会话、工具、审批、上下文压缩和子智能体。
- [提供商](./providers.md)：连接更多 OAuth 账户、API 密钥和本地端点。
- [最佳实践](./best-practices.md)：清晰地编写提示词，在进行重大更改前制定计划，并保持会话精简。
