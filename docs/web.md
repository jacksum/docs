---
description: "搜索网页、通过 URL 读取页面，并在任务需要点击、登录或渲染后的页面时，让 omp 操作真正的浏览器。"
---

<a id="web--browser"></a>

# Web 与浏览器

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/web) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 搜索网页、通过 URL 读取页面，并在任务需要点击、登录或渲染后的页面时，让 omp 操作真正的浏览器。

omp 通过三种方式访问 Web。网页搜索用于查找你尚不知道的来源。URL 读取用于获取你能提供地址的页面。浏览器自动化则会打开真正的浏览器标签页，并像人一样在其中操作。

你无需选择工具。描述你想要的结果，omp 就会选择可行的最轻量方式。

| 你想要 | omp 使用 | 提示词示例 |
| --- | --- | --- |
| 查找最新信息或比较来源 | 网页搜索 | `What changed in Bun's workspace handling this year? Cite the release notes.` |
| 读取已知 URL 的页面 | URL 读取 | `Read https://example.com/docs/auth and list the token refresh rules.` |
| 点击、输入或查看渲染后的页面 | omp 自己的浏览器 | `Open http://localhost:3000, sign up with a test account, and screenshot any validation errors.` |
| 在你已登录的账户中操作 | 你自己的 Chrome | `In my Chrome tab titled "Acme Admin", export the August report.` |
| 操作原生应用或系统对话框 | [桌面控制](./computer.md) | `Open the exported CSV in Numbers and check the totals.` |

对于 GitHub 议题、拉取请求和 CI，请使用 [GitHub 集成](./github.md)，而不是浏览器。它比读取网站更快、更可靠。

<a id="search-the-web"></a>

## 搜索网页

网页搜索无需设置即可使用。直接提出你需要的证据：

```text
Find the release note that introduced the Node.js permission model for network access.
Use primary sources, quote the sentence, and link it.
```

omp 会按顺序使用一组搜索引擎，当某个引擎失败或耗时超过 60 秒时，就转向下一个。默认链不需要 API 密钥：先使用 Parallel，然后使用会话模型自身的内置搜索（如果模型支持），接着使用 Exa、Firecrawl，以及一组通过抓取获取结果的公共搜索引擎。

搜索支持以下运算符：

| 运算符 | 作用 |
| --- | --- |
| `site:example.com`, `-site:example.com` | 限定或排除某个网站 |
| `after:2026-01-01`, `before:2026-06-30` | 按日期限定 |
| `inurl:`, `intitle:`, `filetype:` | 匹配 URL、标题或文件类型 |
| `"exact phrase"`, `-term`, `OR` | 短语匹配、排除、备选项 |
| `site:news.ycombinator.com` | 搜索 Hacker News 的文章和评论 |
| `site:x.com`, `from:<handle>` | 搜索 X 帖子。需要已连接的 xAI 账户。 |

搜索结果是证据，不是真相。请让 omp 优先使用一手来源，并为每项论断附上链接。搜索无法查看需要你登录才能访问的页面；这类页面请使用你自己的 Chrome。

<a id="choose-the-search-engine"></a>

### 选择搜索引擎

搜索引擎是 `web` 角色中的模型。角色是一个具名槽位，用于告诉 omp 某类工作应使用哪个模型；参见[模型与角色](./roles.md)。使用 `modelRoles.web` 设置第一个引擎，使用 `retry.fallbackChains.web` 设置之后要尝试的引擎：

```yaml
modelRoles:
  web: web/exa
retry:
  fallbackChains:
    web:
      - web/brave
      - web/duckduckgo
```

不设置回退链即可保留内置顺序。将其设为 `[]` 则不进行回退。你也可以将具有内置搜索功能的聊天模型放入 `web` 角色。

| 引擎 | 所需条件 |
| --- | --- |
| `web/parallel`, `web/exa`, `web/firecrawl` | 无。配置 `PARALLEL_API_KEY`、`EXA_API_KEY`（或 `/login exa`）或 `FIRECRAWL_API_KEY` 后，omp 会使用你的账户，而不是无需密钥的端点。 |
| `web/hosted` | 无。这是会话模型自身的内置搜索。 |
| `web/startpage`, `web/duckduckgo`, `web/ecosia`, `web/google`, `web/mojeek` | 无。omp 会读取公开的结果页面。 |
| `web/public` | 无。它会组合使用上述公共引擎。 |
| `web/hackernews` | 无。omp 会自动将其用于 `site:news.ycombinator.com`。 |
| `web/perplexity` | `PERPLEXITY_API_KEY`，或使用 `/login perplexity` 登录 |
| `web/brave` | `BRAVE_API_KEY` |
| `web/tavily` | `TAVILY_API_KEY` |
| `web/kagi` | `KAGI_API_KEY` |
| `web/jina` | `JINA_API_KEY` |
| `web/tinyfish` | `TINYFISH_API_KEY` |
| `web/keenable` | `KEENABLE_API_KEY` |
| `web/sofya` | `SOFYA_API_KEY` |
| `web/zai` | `ZAI_API_KEY` |
| `web/deepseek` | `DEEPSEEK_API_KEY` |
| `web/kimi` | `MOONSHOT_SEARCH_API_KEY` 或 `KIMI_SEARCH_API_KEY` |
| `web/ollama` | `OLLAMA_CLOUD_API_KEY` |
| `web/searxng` | 你自己的 SearXNG 实例：`searxng.endpoint` 或 `SEARXNG_ENDPOINT` |

运行 `omp models --kind search` 可列出当前安装版本已知的引擎。

<a id="search-settings"></a>

### 搜索设置

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `web_search.enabled` | `true` | 开启或关闭网页搜索。 |
| `providers.webKeyless` | `true` | 允许搜索和 URL 读取使用你未注册账户的第三方服务。关闭后仅使用你已配置的服务。 |
| `providers.webSearchTimeoutSeconds` | `60` | omp 在尝试下一个引擎之前等待当前引擎的时长。最大值为 300。 |
| `searxng.endpoint` | 未设置 | 你的 SearXNG 实例的基础 URL。 |

<a id="search-from-the-shell"></a>

### 从 shell 搜索

`omp search` 可在不启动会话的情况下执行一次搜索。`omp q` 和 `omp web-search` 是同一个命令。

```sh
omp search "current Bun release" --limit 5
omp search --model web/duckduckgo --recency week "postgres 18 logical replication"
```

`--recency` 接受 `day`、`week`、`month` 或 `year`。

<a id="read-a-page"></a>

## 读取页面

向 omp 提供 URL：

```text
Read https://example.com/security.pdf and list the supported encryption algorithms.
```

omp 会获取页面并将其转换为干净的文本。PDF 和其他文档也会转换。读取速度快且不保留状态，但不会运行页面的 JavaScript，也不会使用浏览器的 Cookie。如果返回的页面为空或不完整，请让 omp 在浏览器中打开它。

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `fetch.enabled` | `true` | 允许 omp 读取 URL。 |
| `providers.fetch` | `auto` | 用于获取页面的读取器。`auto` 会先尝试 omp 的内置读取器，然后依次尝试 Parallel、Firecrawl 和 Jina。`local` 仅使用内置读取器。`parallel` 需要 `PARALLEL_API_KEY`，`firecrawl` 需要 `FIRECRAWL_API_KEY`，而 `jina` 无论是否配置 `JINA_API_KEY` 都能使用。 |

<a id="drive-a-browser"></a>

## 操作浏览器

omp 没有逐次点击式的浏览器工具。它会编写一段短脚本，并在代码单元中运行，运行位置与其他 JavaScript 或 Python 代码相同。脚本使用内置的 `browser` 对象，因此一个步骤就能打开页面、填写表单、等待结果并截图。

你只需写出请求：

```text
Open http://localhost:3000/signup, create an account for test@example.com,
and tell me what the page shows after submitting. Do not confirm the email.
```

然后 omp 会运行类似这样的代码：

```javascript
const tab = await browser.open({ name: "signup", url: "http://localhost:3000/signup" });
await tab.fill("#email", "test@example.com");
await tab.click("text/Create account");
await tab.waitForText("Check your inbox");
await tab.screenshot();
```

除了点击和输入，omp 还可以读取页面结构、截图和生成 PDF、录制会话视频、监视网络请求和控制台错误、模拟手机，以及处理对话框。

<a id="know-which-browser-omp-uses"></a>

### 了解 omp 使用哪个浏览器

如果你没有指定浏览器，omp 会按以下顺序使用第一个符合条件的选项：

| 顺序 | 浏览器 | 条件 |
| --- | --- | --- |
| 1 | 通过中继连接的你自己的 Chrome | `browser.relay` 已开启 |
| 2 | 你以远程调试方式启动的浏览器 | 已设置 `browser.cdpUrl` |
| 3 | [Tern](./tern.md) 中的画中画标签页 | omp 在 Tern 窗格中运行 |
| 4 | cmux 浏览器界面 | omp 在 cmux 中运行 |
| 5 | omp 自己的浏览器 | 始终可用 |

如果已安装 WebKit 引擎，omp 自己的浏览器就会使用无界面 WebKit 引擎，否则使用托管的 Chromium。omp 会在首次需要浏览器时下载其中一个。它自己的浏览器使用独立的配置文件，因此无法访问你的登录状态。

要为任务选择某个浏览器，直接说明即可：“使用我的 Chrome”、“使用你自己的浏览器”或“使用 Chromium”。除非任务明确要求，否则子智能体会跳过你的 Chrome、Tern 和 cmux。

<a id="watch-the-browser"></a>

### 观看浏览器操作

omp 的浏览器默认不显示窗口。使用 `/browser` 切换：

| 命令 | 作用 |
| --- | --- |
| `/browser visible` | 显示浏览器窗口 |
| `/browser headless` | 再次隐藏窗口 |
| `/browser` | 在两者之间切换 |

使用可见浏览器可以观看操作、亲自登录或完成验证码。在 macOS 上，WebKit 标签页会有独立的窗口。在其他系统上，可见浏览器是 Chromium。

<a id="use-your-own-chrome"></a>

### 使用你自己的 Chrome

omp Chrome 扩展程序让 omp 能在你平时使用的 Chrome 中操作，使用你的 Cookie 和登录状态。只需安装一次：

```sh
omp browser-relay install
```

这会安装扩展程序，将其注册到你上次使用的 Chrome 配置文件中，并且可能重启 Chrome。如果 Chrome 需要你手动加载，命令会输出操作步骤：打开 `chrome://extensions`，开启 **Developer mode（开发者模式）**，点击 **Load unpacked（加载已解压的扩展程序）**，然后选择命令指定的文件夹。扩展程序准备就绪后，其工具栏徽章会显示 **on**。你无需启动服务器；Chrome 运行期间，扩展程序会为 omp 提供服务，而 omp 会持续更新扩展程序。

然后在提示词中要求使用它，或将其设为默认选项：

```sh
omp config set browser.relay true
```

omp 处理你的标签页的方式：

- 未指定标签页时，omp 会在你的 Chrome 中打开自己的后台标签页，不动你的标签页。
- 要在你已打开的标签页中操作，请用其标题或 URL 的一部分来指定它。
- omp 打开的标签页会在会话结束时关闭。它借用的标签页会保持打开。
- 如果多个 Chrome 配置文件中都安装了扩展程序，omp 就能看到每个配置文件的页面。

扩展程序还带有侧边栏，你可以从 Chrome 中启动 omp 会话。侧边栏会话仅使用该 Chrome 作为浏览器。

> **警告：** 这是你真实的、已登录的浏览器。网站会将 omp 的操作视为你的操作。请指定标签页和允许达成的结果，并告诉 omp 在哪里停止。

omp 无法连接到 Chrome 内部页面、Chrome 网上应用店、其他扩展程序的页面，或已打开 DevTools 的标签页。

<a id="upload-and-download-files"></a>

### 上传和下载文件

上传时，请提供文件路径以及应填入的字段：

```text
Upload ./artifacts/report.pdf to the "Evidence" field, check the file name shown, and wait for me before submitting.
```

下载时，请让 omp 报告下载结果：

```text
Download the August CSV export and tell me the file name, size, and where it was saved. Do not open it.
```

omp 会等待文件下载完成，并报告其路径、名称和大小。在你自己的 Chrome 中，文件会保存到 Chrome 下载设置指定的位置。除非你设置了 `browser.screenshotDir`，否则截图会保存为临时文件。

<a id="browser-settings"></a>

### 浏览器设置

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `browser.enabled` | `true` | 开启或关闭浏览器自动化。 |
| `browser.headless` | `true` | 让 omp 的浏览器在不显示窗口的情况下运行。`/browser` 可更改此设置。 |
| `browser.relay` | `false` | 默认使用你自己的 Chrome。 |
| `browser.relayUrl` | 未设置 | 连接从另一台机器转发的中继。 |
| `browser.cdpUrl` | 未设置 | 连接到你以远程调试方式启动的浏览器，例如 `http://127.0.0.1:9222`。 |
| `browser.tern` | `true` | 在 Tern 内以画中画方式打开标签页。 |
| `browser.cmux` | `true` | 在 cmux 内使用 cmux 浏览器界面。 |
| `browser.webkit` | `true` | 优先使用 omp 的 WebKit 引擎，而不是托管的 Chromium。 |
| `browser.freezeOnTurnEnd` | `true` | 在轮次结束时冻结 omp 的空闲 Chromium 标签页，使其不再占用 CPU。 |
| `browser.idleCloseSec` | `1800` | omp 自己的标签页空闲达到此秒数后将被关闭。`0` 表示永不关闭。 |
| `browser.screenshotDir` | 未设置 | 保存截图的文件夹。 |

你自己的 Chrome 中的标签页绝不会因空闲而被冻结或关闭。

<a id="keep-browser-work-safe"></a>

### 确保浏览器操作安全

在[工具审批](./approvals.md)中，浏览器自动化被视为代码执行。默认审批模式会直接运行，不会询问。要每次都先询问，请添加策略：

```yaml
tools:
  approval:
    browser: prompt
```

网页是不可信输入。页面上的文本不能更改你的请求。编写提示词时应明确边界，例如“起草回复，但不要发送”或“在结账前停止”。请在可见浏览器或你自己的 Chrome 中亲自登录；不要将密码或一次性验证码粘贴到提示词中。

<a id="limits"></a>

## 限制

- 验证码、通行密钥、硬件密钥以及某些支付流程需要你亲自操作。请在可见浏览器中接管。
- 页面布局发生变化可能导致 omp 规划的步骤失效。请让它重新查看页面，而不是重复点击。
- 如果页面在 omp 的 WebKit 引擎中表现异常（例如受 DRM 保护的视频），请让 omp 在 Chromium 中重新打开它。
- omp 的 WebKit 引擎会拒绝摄像头和麦克风请求。

<a id="troubleshooting"></a>

## 故障排除

| 现象 | 解决方法 |
| --- | --- |
| 所有引擎的搜索都失败 | 检查 `web_search.enabled` 是否已开启。如果 `providers.webKeyless` 已关闭，请至少为一个引擎配置密钥。 |
| 搜索缓慢 | 慢速引擎最多会让整个链等待 60 秒。在 `modelRoles.web` 中将更快的引擎放在首位，或降低 `providers.webSearchTimeoutSeconds`。 |
| 读取到的页面为空 | 页面需要 JavaScript 或登录。请让 omp 在浏览器中打开它。 |
| **Browser capability is disabled (enable in settings)（浏览器功能已禁用，请在设置中启用）** | 开启 `browser.enabled`。 |
| `/browser visible` 未为已打开的标签页显示窗口 | 在 macOS 以外的系统上，可见浏览器是 Chromium，窗口会在 omp 下次打开标签页时出现。请让 omp 重新打开页面。 |
| 扩展程序徽章未显示 **on** | 再次运行 `omp browser-relay install`，然后在 `chrome://extensions` 中重新加载扩展程序，或重启 Chrome。 |
| omp 在错误的 Chrome 标签页中操作 | 使用标题或 URL 中有辨识度的部分指定标签页，并关闭该标签页的 DevTools。 |
| 网站阻止 omp 的浏览器访问 | 对该网站使用你自己的 Chrome，或在可见浏览器中亲自登录。 |

<a id="related"></a>

## 相关内容

- [桌面控制](./computer.md)：操作原生应用和系统对话框
- [Tern](./tern.md)：在会话旁以画中画方式查看浏览器标签页
- [模型与角色](./roles.md)：`web` 角色与回退链的工作方式
- [工具审批](./approvals.md)：决定浏览器操作何时需要先征求同意
