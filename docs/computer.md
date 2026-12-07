---
description: "让 omp 查看并操作桌面上的应用，同时明确限制它何时可以接管键盘和指针。桌面控制让 omp 能够在原生应用中工作，例如 IDE、电子表格、邮件客户端、文件选择器或系统设置。"
---

<a id="desktop-control"></a>

# 桌面控制

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/computer) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 让 omp 查看并操作桌面上的应用，同时明确限制它何时可以接管键盘和指针。

桌面控制让 omp 能够在原生应用中工作，例如 IDE、电子表格、邮件客户端、文件选择器或系统设置。它可以列出窗口、截取屏幕截图、读取应用暴露的控件、点击、输入、滚动、按下快捷键、选择菜单命令，以及读写剪贴板。

此功能默认关闭。它可以看到私密的屏幕内容，并在真实应用中执行操作，因此一次误点击就可能发送消息或更改设置。请在任务需要时启用它；只要任务是在网页中进行，就应改用[浏览器](./web.md)。

<a id="try-it"></a>

## 试用

为当前会话启用：

```text
/computer on
```

omp 会回复 **Computer use enabled for this session.**（已为此会话启用计算机使用功能。）然后先提出一个只查看、不操作的请求：

```text
List the windows of the Calendar app and describe what next Tuesday shows.
Do not click or type anything.
```

`/computer off` 可将其再次关闭。不带参数的 `/computer` 会切换其状态。这些命令都不会更改已保存的设置。`/session info` 会显示桌面控制是否处于启用状态。

<a id="choose-browser-or-desktop-control"></a>

## 选择浏览器还是桌面控制

使用能够完成任务且作用范围最小的工具。

| 你想要 | 使用 |
| --- | --- |
| 阅读或操作网页 | [浏览器](./web.md) |
| 在已登录的网站中工作 | [浏览器](./web.md)，配合你自己的 Chrome |
| 操作原生应用、系统对话框或文件选择器 | 桌面控制 |
| 使用浏览器自身的工具栏、菜单或设置 | 桌面控制 |
| 使用浏览器无法访问其控件的 Web 应用 | 先尝试浏览器，再使用桌面控制 |

浏览器理解页面元素，并且始终在一个标签页内工作。桌面控制看到的是窗口和像素。对它来说，浏览器只是另一个窗口。

<a id="how-omp-operates-the-desktop"></a>

## omp 如何操作桌面

omp 不会为每次点击都调用一个工具。它会编写一小段脚本，使用内置的 `computer` 对象在代码单元中运行。一个脚本就能找到窗口、读取窗口并对其执行操作：

```javascript
const win = await computer.window({ app: "Calendar" });
await win.screenshot();
const [today] = await win.find({ role: "button", title: "Today" });
await today.press();
```

你无需编写这些脚本。只需说明应用、预期结果、允许 omp 更改的内容，以及它必须在哪里停止。

omp 优先使用应用的无障碍控件，即操作系统向辅助工具暴露的带名称的按钮、字段和菜单。操作带名称的控件比点击某个像素位置更可靠。对于画布和自定义绘制的界面，omp 会回退到屏幕截图和像素点击。

<a id="stay-in-control"></a>

## 保持控制权

<a id="background-first"></a>

### 后台优先

在应用允许的情况下，omp 会在后台向窗口发送输入。你的指针不会移动，正在使用的应用也会继续保有键盘控制权。

有些应用和操作不接受后台输入。此时，接管会将目标窗口置于前台以执行一次操作，使用真实的指针和键盘，然后将焦点还给你的应用。`computer.takeover` 设置决定了何时允许这样做：

| 值 | 行为 |
| --- | --- |
| `fallback`（默认） | 后台优先。当某项操作无法在后台运行时，omp 会仅为这一次操作进行接管，然后将焦点还给你的应用。omp 也可能针对某项特定操作请求接管。 |
| `foreground` | 由 omp 决定，绝不由模型决定。对于已在你面前的窗口，以及无法在后台运行的操作，它会进行接管。 |
| `always` | 由 omp 决定，绝不由模型决定。每项窗口操作都会以接管方式运行，并在操作后归还焦点。 |
| `refuse` | 从不接管。无法在后台运行的操作会失败，模型也无法将窗口置于前台，或打开会占用你键盘的菜单。 |

如果你要继续在同一台机器上工作且不希望被打断，请选择 `refuse`。

<a id="stop-it"></a>

### 停止操作

在机器上的任何位置按下 `Esc`，即可停止接管。当前操作会停止，且 omp 在该轮次的剩余时间内不会再使用桌面。你发送下一条消息后，桌面控制会恢复。

后台操作不会监听你的键盘，因此在其他应用中按下 `Esc` 不会取消这些操作。与平常一样，在 omp 中按下 `Esc` 可中断该轮次。

在 macOS 和使用 X11 的 Linux 上，接管会等到你连续 5 秒没有输入或点击后才开始。在 macOS 上，如果你在 omp 正在操作的应用中输入或点击，omp 会停止，再次查看窗口，然后根据窗口显示的内容继续操作。

> **注意：** 在 macOS 上，当密码字段占用键盘时，系统会向所有其他程序隐藏你的按键。此时 `Esc` 无法停止接管。请改为在 omp 中中断该轮次。

<a id="approvals"></a>

### 审批

桌面控制遵循你的[工具审批](./approvals.md)设置，并将查看与操作区分开来：

- 查看（列出窗口、截取屏幕截图、读取控件、读取剪贴板）视为读取。
- 操作（点击、输入、菜单命令、写入剪贴板）视为代码执行。

使用 `tools.approvalMode: write` 时，omp 查看前不会询问，操作前则会询问。若要在每次桌面调用前都询问，或完全禁止桌面控制，请添加策略：

```yaml
tools:
  approval:
    computer: prompt   # or allow, or deny
```

一次批准允许 omp 操作桌面，但并不代表批准由此产生的所有后果。在发送、发布、购买、删除或更改安全设置之前，omp 仍会进行确认，除非你的请求已经明确指定了该项操作。屏幕上的文本不可信，不能向 omp 授予权限。

当脚本请求持续的前台控制权时，无论处于哪种审批模式，omp 都会先询问你。无人可询问时，请求会被拒绝。在无人值守的专用机器上，你可以提前作答：

```yaml
tools:
  approval:
    computer.control: allow
```

请严格按所示形式填写该键；它不嵌套在 `computer` 下。

<a id="turn-it-on-for-every-session"></a>

## 为每个会话启用

在 `/settings` 中启用 **Computer**，或在配置文件中设置 `computer.enabled`：

```yaml
computer:
  enabled: true
  takeover: refuse
```

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `computer.enabled` | `false` | 让每个会话都可以使用桌面控制。 |
| `computer.takeover` | `fallback` | omp 何时可以使用真实的指针和键盘。参见[后台优先](#background-first)。 |
| `computer.display` | `active` | 屏幕截图涵盖哪个显示器：`active`（获得焦点的窗口所在的显示器）、`all` 或某个显示器 ID。 |
| `computer.maxWidth` | `3840` | 屏幕截图的最大宽度，单位为像素。 |
| `computer.maxHeight` | `2400` | 屏幕截图的最大高度，单位为像素。 |

有些模型只接受较小的图像，因此 omp 可能会将屏幕截图缩小到这些限制以下。

<a id="grant-operating-system-permissions"></a>

## 授予操作系统权限

在 omp 中启用桌面控制是一道关卡。操作系统也有自己的权限关卡。

| 平台 | 操作步骤 |
| --- | --- |
| macOS | 在 **System Settings（系统设置）** 的 **Privacy & Security（隐私与安全性）** 下，向启动 omp 的应用（终端或 IDE）授予 **Screen Recording（屏幕录制）** 和 **Accessibility（辅助功能）** 权限。退出并重新打开该应用。 |
| Linux，X11 | 在图形会话中运行 omp。后台输入需要对 `/dev/uinput` 的写入权限。 |
| Linux，Wayland | omp 首次发送输入时，桌面会请求权限。授权在当前会话期间有效，不会保存。截取屏幕截图需要安装 PipeWire。 |
| Windows | 在运行这些应用的桌面会话中运行 omp。 |

在 macOS 上，如果没有 **Screen Recording（屏幕录制）** 权限，截取屏幕截图会失败，其他应用的窗口标题也会读取为空。如果没有 **Accessibility（辅助功能）** 权限，omp 可以查看，但无法点击、输入或读取控件。

<a id="limits"></a>

## 限制

- **Wayland：** omp 无法向后台窗口发送输入，也无法将窗口置于前台。请先自行将焦点切换到目标窗口。在不提供远程桌面权限的合成器（例如 sway）上，omp 完全无法发送输入。
- **锁屏：** omp 在 macOS 上工作时会让显示器保持唤醒，但无法解锁已锁定的屏幕。屏幕锁定时，大多数操作都会失败。
- **同一时间只能有一个会话：** 同一时刻只有一个 omp 会话能发送桌面输入。另一个会话会等待几秒，然后以 `InputBusy` 失败。
- **并非沙箱：** 获得批准的脚本对机器的访问权限，与 omp 运行的任何其他代码相同。
- **没有页面结构：** 桌面控制无法读取网页元素。处理网页请使用浏览器。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
| --- | --- |
| **Computer use is unavailable in this session.（此会话中无法使用计算机使用功能。）** | 检查 `/session info`。桌面控制需要代码单元，因此请确保已启用 `eval.js` 或 `eval.py`。 |
| 截取屏幕截图失败，或窗口标题为空（macOS） | 向终端授予 **Screen Recording（屏幕录制）** 权限，并重启终端。 |
| omp 可以看到窗口，但无法点击或输入（macOS） | 向终端授予 **Accessibility（辅助功能）** 权限，并重启终端。 |
| 操作以 `BackgroundUnavailable` 失败 | 应用不接受后台输入，且 `computer.takeover` 为 `refuse`。请允许接管，或自行完成该步骤。 |
| 操作以 `UserIntervened` 失败 | 你在 omp 操作时进行了输入或点击。omp 会重新读取窗口并继续。 |
| 操作以 `InputBusy` 失败 | 另一个 omp 会话正在使用桌面。请等待其完成或将其停止。 |
| omp 点击了错误的控件 | 停止它，并要求它在重试前重新读取窗口。窗口移动或调整大小后，位置会发生变化。 |
| Wayland 再次请求输入权限 | 这是预期行为。授权会随会话结束而失效。 |

<a id="related"></a>

## 相关内容

- [Web 与浏览器](./web.md)：处理网页内任何任务的更好选择
- [工具审批](./approvals.md)：审批模式和按工具设置的策略
- [哪些内容会离开你的机器](./privacy.md)：与其他上下文一样，屏幕截图会发送给你的模型提供商
- [设置](./settings.md)：`computer.*` 设置所在的位置
