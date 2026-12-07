---
description: "在 macOS、Linux 或 Windows 上安装 omp，保持更新，并将其彻底卸载。omp 以独立预构建二进制文件的形式分发，也可通过 Homebrew、Bun、Nix 和 mise 安装。"
---

<a id="install--update"></a>

# 安装与更新

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/install) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 在 macOS、Linux 或 Windows 上安装 omp，保持更新，并将其彻底卸载。

omp 以独立预构建二进制文件的形式分发，也可通过 Homebrew、Bun、Nix 和 mise 安装。独立二进制文件是默认安装方式，因为它会使用 SHA-256 校验和验证下载内容，并通过二进制增量补丁进行自我更新。

<a id="supported-platforms"></a>

## 支持的平台

- **macOS：** Apple Silicon（`arm64`）和 Intel（`x86_64`）
- **Linux：** `x86_64` 和 `arm64`，均支持 glibc 和 musl（Alpine）
- **Windows：** `x86_64` 和 `arm64`，需使用 Windows PowerShell 5.1 或 PowerShell 7+
- **Bun / 源码安装：** 需要 Bun 1.4.4 或更高版本

**注意：** 在 Alpine Linux 或其他 musl 发行版上，预构建的 musl 二进制文件会动态链接 `libstdc++` 和 `libgcc`。请在运行 omp 前安装它们：`apk add libstdc++ libgcc`。

<a id="install-omp"></a>

## 安装 omp

<a id="standalone-binary-recommended"></a>

### 独立二进制文件（推荐）

在 macOS 或 Linux 上：

```sh
curl -fsSL https://omp.sh/install | sh
```

在 Windows（PowerShell）上：

```powershell
irm https://omp.sh/install.ps1 | iex
```

安装程序会在 macOS 和 Linux 上将 `omp` 放入 `~/.local/bin/omp`（在 Windows 上则放入 `%LOCALAPPDATA%\omp\omp.exe`，并将其添加到用户 `PATH`）。设置 `PI_INSTALL_DIR` 可安装到其他目录。

要固定到特定的发布标签：

```sh
# macOS / Linux
curl -fsSL https://omp.sh/install | sh -s -- --binary --ref v19.4.0
```

```powershell
# Windows (PowerShell)
& ([scriptblock]::Create((irm https://omp.sh/install.ps1))) -Binary -Ref v19.4.0
```

要改为通过 Bun 从源码安装（必要时会安装 Bun，并允许使用分支或提交引用）：

```sh
curl -fsSL https://omp.sh/install | sh -s -- --source
```

```powershell
& ([scriptblock]::Create((irm https://omp.sh/install.ps1))) -Source
```

<a id="package-managers"></a>

### 包管理器

**Homebrew（macOS 和 Linux）：**

```sh
brew install can1357/tap/omp
```

**Bun（全局包）：**

```sh
bun install -g @oh-my-pi/pi-coding-agent
```

**Nix：**

```sh
# Run without installing
nix run github:can1357/oh-my-pi

# Install into your active profile (Nix < 2.30: nix profile install)
nix profile add github:can1357/oh-my-pi
```

Flake 使用者还可以使用 `packages.<system>.omp`、`overlays.default`、`nixosModules.default` 或 `homeManagerModules.default`（提供 `programs.omp.enable` 和 `programs.omp.settings`）。

**mise（固定版本）：**

```sh
mise use -g github:can1357/oh-my-pi
```

<a id="verify-the-install"></a>

### 验证安装

```sh
omp --version
```

如果 shell 提示找不到 `omp`，请运行安装程序输出的 `PATH` 命令，打开新终端，然后再次运行 `omp --version`。

<a id="shell-completions"></a>

### Shell 补全

omp 直接根据其当前命令元数据为 `zsh`、`bash` 和 `fish` 生成补全，包括模型目录中的名称，以及供 `--resume` 使用的磁盘上的会话：

```sh
# zsh — add to ~/.zshrc
eval "$(omp completions zsh)"

# bash — add to ~/.bashrc
eval "$(omp completions bash)"

# fish
omp completions fish > ~/.config/fish/completions/omp.fish
```

<a id="first-run-setup"></a>

## 首次运行设置

首次在交互式终端中运行 `omp` 时，会启动包含六个步骤的设置向导：

1. **登录提供商（Sign in to your providers）**：连接一个或多个 OAuth/订阅提供商；如果使用 API 密钥环境变量，则按 `Esc`。
2. **选择默认模型（Choose your default model）**：确认自动选择的模型，或搜索其他模型。
3. **选择字形模式（Choose glyph mode）**：根据终端的实际显示效果，选择 **Nerd Font**、**Unicode** 或 **ASCII**。
4. **选择输入区形态（Choose composer shape）**：选择提示符和状态行的布局。
5. **选择主题（Pick a theme）**：预览并保存配色主题（**Match terminal**、**Titanium**、**Light**、**Colorblind colors**、**ANSI-safe** 或 **Browse all…**）。
6. **保持 omp 为最新版本（Keep omp up to date）**：选择 **Update automatically**（自动更新）或 **Notify me**（通知我）。

随时可以在 shell 中运行 `omp setup`，或在会话中运行 `/setup`，重新启动向导。

要为 Python `eval` 内核或本地语音功能安装可选依赖项，请运行：

```sh
omp setup python
omp setup speech
```

添加 `--check`（或 `--json`）可检查依赖项状态而不执行安装。

<a id="update-omp"></a>

## 更新 omp

运行 `omp update` 以检查并安装最新版本：

```sh
omp update
```

`omp update` 会检测当前运行的可执行文件是如何安装的，并通过相同机制更新：独立二进制文件使用二进制增量补丁，通过包管理器安装的版本则使用 `brew`、`mise`、`bun` 或 `npm`。Nix 安装和源码检出则分别通过 Nix 或 git 更新。

| 命令 | 作用 |
|---|---|
| `omp update` | 安装当前启用渠道的最新版本 |
| `omp update --check`（`-c`） | 检查是否有更新版本，但不安装 |
| `omp update --force`（`-f`） | 即使已是最新版本，也重新安装 |
| `omp update --plugins`（`-l`） | 更新已安装的插件（与 `--check` 结合使用可进行试运行） |
| `omp update --canary` | 切换到 `canary` 渠道并更新 |
| `omp update --stable` | 切换回 `stable` 渠道并更新 |

<a id="auto-update-settings"></a>

### 自动更新设置

在 `/settings` 的 **Startup & Updates**（启动与更新）中，或在 `~/.omp/agent/config.yml` 中配置更新行为：

| 设置 | 默认值 | 作用 |
|---|---|---|
| `startup.checkUpdate` | `true` | 启动时检查是否有更新的 omp 版本并显示通知 |
| `update.auto` | `false` | 启动时在后台下载并安装更新；下次启动时运行新版本 |
| `update.channel` | `stable` | 发布渠道（`stable` 或 `canary`） |
| `marketplace.autoUpdate` | `notify` | 启动时的插件更新检查（`off`、`notify` 或 `auto`） |
| `startup.changelogMode` | `summary` | 更新后发行说明的显示方式（`summary`、`expanded` 或 `hidden`） |

<a id="uninstall-omp"></a>

## 卸载 omp

使用 `--uninstall`（macOS/Linux）或 `-Uninstall`（Windows）运行安装脚本：

```sh
curl -fsSL https://omp.sh/install | sh -s -- --uninstall
```

```powershell
& ([scriptblock]::Create((irm https://omp.sh/install.ps1))) -Uninstall
```

卸载程序会移除独立二进制文件（`~/.local/bin/omp` 或 `$PI_INSTALL_DIR/omp`；在 Windows 上则为 `%LOCALAPPDATA%\omp\omp.exe`，以及安装程序添加的用户 `PATH` 条目），以及通过 Bun 或 npm 全局安装的 `@oh-my-pi/pi-coding-agent`。如果通过 Homebrew 安装，请运行 `brew uninstall omp`。

omp 将会话、设置、凭据、缓存和创建的工作树存储在 `~/.omp` 中（或 `$HOME/$PI_CONFIG_DIR` 中；如果运行过 `omp config init-xdg`，还会使用 `$XDG_*_HOME/omp`）。卸载时默认保留这些状态数据：交互式运行会在删除前提示确认，而 `curl ... | sh` 绝不会自行删除状态数据。传入 `--purge`（PowerShell：`-Purge`）可在不提示确认的情况下卸载并删除所有 omp 状态数据。

<a id="terminal-requirements"></a>

## 终端要求

- **颜色：** 任何支持 24 位色（真彩色）的终端都能完整呈现主题。基础终端可以在主题步骤或 `/settings` 中选择 **ANSI-safe**。
- **字体：** Nerd Font 可启用文件图标和方框字形。如果字形显示异常，请在 `omp setup` 或 `/settings` 中切换到 **Unicode** 或 **ASCII**。
- **键盘快捷键：** 能够转发带修饰键的 Enter 按键的终端（Kitty、Ghostty、WezTerm、iTerm2、Tern）支持使用 `Shift+Enter` 换行，以及使用 `Ctrl+Enter` 进行后续操作和审批。对于无法区分这些组合键的终端，请使用以下内置回退方式：
  - 换行：`Ctrl+J` 或 `Alt+Enter`
  - 后续操作或批准待处理的工具调用（Windows Terminal）：`Ctrl+Q`
  - 将消息移出队列（macOS Terminal.app，其中 Option 用于组合输入字符）：`Shift+Up`
  - 在 Windows 上 `Ctrl+V` 被拦截时粘贴剪贴板图像：`Alt+V`
- **原生界面功能：** 在 [Tern](./tern.md) 中运行 omp，可获得实时子智能体和作业卡片、行内计划评论，以及分屏显示的会话分支。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| 安装后出现 `omp: command not found` | 使用安装程序输出的那行命令，将 `~/.local/bin`（或 `$PI_INSTALL_DIR`）添加到 `PATH`，然后打开新的 shell |
| 独立二进制文件在 Alpine 上因缺少 `libstdc++` 或 `libgcc` 而退出 | 运行 `apk add libstdc++ libgcc`，然后重新启动 `omp` |
| `PATH` 中的另一个 `omp` 二进制文件遮蔽了新安装的版本 | 运行 `which -a omp`（macOS/Linux）或 `where.exe omp`（Windows），移除旧安装，或将 `~/.local/bin` 放到 `PATH` 中更靠前的位置 |
| `omp update` 提示无法自我更新 | 通过管理该安装的包管理器进行更新（`nix`、`brew`，源码检出则使用 `git pull`） |

<a id="related"></a>

## 相关文档

- [快速入门](./quickstart.md)：登录、选择模型并完成你的第一个任务。
- [提供商](./providers.md)：连接 OAuth 账户、API 密钥和本地模型服务器。
- [按键绑定](./keybindings.md)：查看所有默认快捷键，并为你的终端重新映射组合键。
- [Tern](./tern.md)：使用 omp 的原生终端，获得实时卡片和窗格。
