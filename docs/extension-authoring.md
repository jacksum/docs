---
description: "编写一个 TypeScript 扩展，挂接到会话，添加工具和命令，绘制自己的 UI，并以插件形式分发。"
---

<a id="authoring-extensions"></a>

# 编写扩展

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/extension-authoring) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 编写一个 TypeScript 扩展，挂接到会话，添加工具和命令，绘制自己的 UI，并以插件形式分发。

扩展是在 omp 内部运行的 TypeScript 或 JavaScript 模块。一个模块可以响应会话事件（钩子）、添加模型可调用的工具、添加斜杠命令，以及绘制自定义 UI。

当配置不足以满足需求时，就编写扩展。对于可复用的指令，请编写[技能](./skills.md)。要暴露现有服务，请连接 [MCP 服务器](./mcp.md)。扩展用于实现行为：阻止命令、添加需要你自己的代码的工具，或改变会话在特定时刻的行为。

<a id="write-your-first-extension"></a>

## 编写你的第一个扩展

将以下内容保存为 `~/.omp/agent/extensions/hello.ts`：

```ts
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

export default function (pi: ExtensionAPI) {
	const z = pi.zod;

	// Hook: block a dangerous shell command before it runs.
	pi.on("tool_call", async event => {
		const command = event.input.command;
		if (event.toolName === "bash" && typeof command === "string" && command.includes("rm -rf")) {
			return { block: true, reason: "Blocked by extension policy" };
		}
	});

	// Tool: the model can call this.
	pi.registerTool({
		name: "word_count",
		label: "Word Count",
		description: "Count the words in a string",
		parameters: z.object({ text: z.string().describe("Text to count") }),
		async execute(_toolCallId, params) {
			const count = params.text.split(/\s+/).filter(Boolean).length;
			return { content: [{ type: "text", text: String(count) }], details: { count } };
		},
	});

	// Command: you can type /hello.
	pi.registerCommand("hello", {
		description: "Show a greeting",
		handler: async (args, ctx) => {
			ctx.ui.notify(`Hello, ${args.trim() || "world"}!`, "info");
		},
	});
}
```

重启 omp。输入 `/hello`，然后让 omp 统计一个句子中的单词数。

模块的默认导出是一个工厂函数。omp 会调用它一次，并传入扩展 API，此处命名为 `pi`。工厂函数可以是 `async`。在工厂函数中注册所有内容，稍后在处理函数中执行实际工作。

`@oh-my-pi/pi-coding-agent` 会解析到正在运行的 omp 副本。你不需要安装它。

<a id="where-omp-loads-extensions-from"></a>

## omp 从哪里加载扩展

| 来源 | 位置 |
|---|---|
| 你的用户文件夹 | `~/.omp/agent/extensions/` |
| 项目 | 启动 omp 的目录中的 `.omp/extensions/` |
| 设置 | `config.yml` 中的 `extensions` 列表：文件或包文件夹 |
| 命令行 | `omp --extension ./my-ext.ts` 或 `-e ./my-ext.ts`，可重复指定 |
| 已安装的插件 | 插件在其 `package.json` 中声明的条目 |

在扩展文件夹中，omp 会加载每个 `.ts` 或 `.js` 文件，以及包含 `index.ts`、`index.js` 或 `package.json` 清单的每个子文件夹。

开发时，只加载一个文件，不加载其他扩展：

```sh
omp --no-extensions -e ./my-ext.ts
```

`--no-extensions` 会跳过所有自动发现的扩展，但仍会加载你传入的路径。要关闭某个扩展而不删除它，可将其添加到 `disabledExtensions`，或在 `/extensions` 中将其关闭：

```yaml
disabledExtensions:
  - extension-module:hello
```

冒号后面的名称是不带扩展名的文件名；对于 `index.ts`，则是文件夹名。

重启 omp 以使扩展代码的更改生效。

<a id="react-to-events"></a>

## 响应事件

`pi.on(event, handler)` 用于注册钩子。处理函数接收事件和一个上下文对象 `ctx`。某些事件允许处理函数通过返回值来改变后续行为。

| 事件 | 运行时机 | 处理函数可以返回 |
|---|---|---|
| `session_start` | 会话打开时。 | 无。 |
| `input` | 提交提示词后，命令和模板展开之前。 | `{ text }` 或 `{ images }`，用于改写提示词；`{ handled: true }`，用于消费该输入。 |
| `before_agent_start` | 模型看到提示词之前。 | `{ systemPrompt }`，用于替换系统提示词；`{ message }`，用于添加消息。 |
| `context` | 每次请求之前。 | `{ messages }`，用于更改模型看到的内容。已保存的历史记录不受影响。 |
| `tool_call` | 工具运行之前。 | `{ block: true, reason }`、修改后的 `{ input }`，或 `{ additionalContext }`。 |
| `tool_result` | 工具运行之后。 | 替换用的 `content`、`details` 或 `isError`，或者 `{ additionalContext }`。 |
| `assistant_message` | 助手消息最终确定时。 | 包含已编辑文本块的 `{ content }`。 |
| `turn_start`, `turn_end` | 每个模型轮次前后。 | 无。 |
| `agent_start`, `agent_end` | 整次运行前后。 | 无。 |
| `session_stop` | 主会话即将结束本次运行时。 | `{ continue: true, additionalContext }` 或 `{ decision: "block", reason }`，使其继续工作。 |
| `session_before_compact` | 上下文压缩之前。 | `{ cancel: true }` 或你自己的 `compaction` 结果。 |
| `session_before_switch`, `session_before_branch`, `session_before_tree` | 会话更改之前。 | `{ cancel: true }`。 |
| `session_before_shutdown` | 尝试退出时。 | `{ cancel: true }`，使其保持打开。 |
| `before_subagent_spawn` | 子智能体启动之前。 | `{ model }`，用于重新路由；`{ block: true, reason }`，用于拒绝。 |
| `session_shutdown` | 会话关闭时。 | 无。在这里进行清理。 |

还有更多用于重试、上下文压缩、计划审查、模式更改、MCP 通知和用户 `!` 命令的事件。`ExtensionEvent` 类型列出了全部事件。

<a id="rewrite-a-tool-result"></a>

### 改写工具结果

`tool_result` 处理函数按加载顺序运行，每个处理函数都能看到前一个处理函数所做的更改：

```ts
pi.on("tool_result", async event => {
	if (event.toolName !== "bash" || event.isError) return;
	const content = event.content.map(part =>
		part.type === "text" ? { ...part, text: part.text.replaceAll(process.env.HOME ?? "", "~") } : part,
	);
	return { content };
});
```

<a id="add-standing-instructions"></a>

### 添加常驻指令

```ts
pi.on("before_agent_start", async event => {
	if (event.reason !== "prompt") return;
	return { systemPrompt: [...event.systemPrompt, "Always run the linter before you finish."] };
});
```

<a id="rules-for-handlers"></a>

### 处理函数规则

- `tool_call` 处理函数抛出异常或超时会阻止工具运行。时间限制为 `extensionHandlers.toolCallTimeoutMs`，默认为 30 秒。
- 其他处理函数的时间限制为 30 秒。`session_shutdown` 处理函数的时间限制为 2 秒。
- 用户在你打开的对话框中花费的时间不计入限制。
- 对于同一个提示词，处理函数可能运行多次。不要假定副作用恰好发生一次。
- 扩展也会在子智能体中加载。检查 `ctx.agent.kind === "sub"` 以仅在子智能体中执行操作，或检查 `"main"` 以跳过子智能体。

<a id="add-a-tool"></a>

## 添加工具

`pi.registerTool` 用于添加模型可调用的工具。

```ts
pi.registerTool({
	name: "repo_stats",
	label: "Repo Stats",
	description: "Count tracked files that match a glob",
	approval: "read",
	parameters: pi.zod.object({
		glob: pi.zod.string().optional().describe("Glob, default **/*.ts"),
	}),
	async execute(_toolCallId, params, signal, onUpdate, ctx) {
		onUpdate?.({ content: [{ type: "text", text: "Scanning..." }], details: { count: 0 } });
		const result = await pi.exec("git", ["ls-files", params.glob ?? "**/*.ts"], { signal, cwd: ctx.cwd });
		if (result.code !== 0) throw new Error(result.stderr || "git ls-files failed");
		const count = result.stdout.split("\n").filter(Boolean).length;
		return { content: [{ type: "text", text: `Found ${count} files` }], details: { count } };
	},
});
```

| 字段 | 默认值 | 作用 |
|---|---|---|
| `name` | 必填 | 模型调用时使用的名称。使用 `snake_case`。名称必须唯一。 |
| `label` | 必填 | UI 中显示的名称。 |
| `description` | 必填 | 告诉模型何时使用该工具。 |
| `parameters` | 必填 | 输入模式。使用 `pi.zod` 构建。 |
| `execute` | 必填 | 运行工具。参数：`toolCallId`、`params`、`signal`、`onUpdate`、`ctx`。 |
| `approval` | `exec` | [审批](./approvals.md)级别：`read`、`write` 或 `exec`。 |
| `loadMode` | `discoverable` | `essential` 会将工具保留在模型的顶层工具列表中。 |
| `hidden` | `false` | 除非在 `--tools` 或子智能体的 `tools` 中指定了该工具，否则不将其包含在内。 |
| `defaultInactive` | `false` | 注册工具，但在调用 `pi.setActiveTools()` 之前保持禁用。 |
| `renderCall`, `renderResult` | 无 | 绘制调用和结果。参见[绘制自定义 UI](#draw-custom-ui)。 |

`execute` 的规则：

- 返回 `{ content, details }`。`content` 会发送给模型。`details` 是供渲染器使用以及重建状态的结构化数据。
- 抛出异常以报告失败。omp 会将错误转换为失败的工具结果。
- 调用 `onUpdate` 以流式输出部分结果。
- 将 `signal` 传给任何长时间运行的操作，以便 `Esc` 能取消它。
- 调用 `ctx.addAdditionalContext?.("...")`，在返回结果的同时向模型提供指令。

要包装内置工具，请注册一个同名工具，并通过 `ctx.invokeTool` 调用原始工具。

<a id="add-a-command"></a>

## 添加命令

```ts
pi.registerCommand("checkpoint", {
	description: "Start a fresh session after the current run",
	handler: async (args, ctx) => {
		await ctx.waitForIdle();
		if (await ctx.ui.confirm("New session?", "The current one stays in history.")) {
			await ctx.newSession();
		}
	},
});
```

`args` 是命令名称之后输入的全部内容。命令处理函数可以通过 `ctx` 使用额外的会话控制功能：`waitForIdle()`、`newSession()`、`switchSession()`、`branch()`、`navigateTree()` 和 `reload()`。

名称与内置命令相同的命令会被跳过。

你还可以注册键盘快捷键和命令行标志：

```ts
pi.registerShortcut("ctrl+alt+h", {
	description: "Say hello",
	handler: ctx => ctx.ui.notify("Hello", "info"),
});

pi.registerFlag("strict", { description: "Enable strict policy", type: "boolean", default: false });
// later, in a handler: pi.getFlag("strict")
```

omp 为自身保留了一些组合键，例如 `ctrl+c`、`escape` 和 `enter`。使用保留组合键的快捷键永远不会被绑定。在处理函数中调用 `pi.getShortcutConflict(chord)` 进行检查。

<a id="talk-to-the-user"></a>

## 与用户交互

`ctx.ui` 可在每个处理函数中使用：

| 方法 | 作用 |
|---|---|
| `notify(message, type)` | 显示通知。`type` 为 `info`、`warning` 或 `error`。 |
| `confirm(title, message)` | 询问是或否。解析为布尔值。 |
| `select(title, options)` | 选择一个选项。解析为该选项的标签，或 `undefined`。 |
| `input(title, placeholder)` | 请求输入单行文本。 |
| `editor(...)` | 请求输入较长文本。 |
| `setStatus(key, text)` | 在状态行中显示简短状态。传入 `undefined` 可将其清除。 |
| `setWidget(key, content, options)` | 在提示词输入框上方或下方显示若干行内容。 |
| `setEditorText(text)` | 在提示词输入框中放入文本。 |
| `custom(factory, options)` | 显示你自己的视图并使其获得键盘焦点，直到它调用 `done`。 |

并非每种模式都有屏幕。`ctx.mode` 为 `tui`、`rpc`、`json` 或 `print`。当 `ctx.hasUI` 为 `false` 时，对话框会返回默认值，其余操作不执行任何动作。在 RPC 模式下，对话框会转发给客户端，且 `custom` 不可用。对任何需要终端的操作都要先做检查：

```ts
if (ctx.mode !== "tui") return;
```

<a id="send-messages-and-keep-state"></a>

## 发送消息并保持状态

从处理函数中调用这些方法，而不是从工厂函数中调用。扩展仍在加载时，它们会抛出异常。

| 调用 | 作用 |
|---|---|
| `pi.sendUserMessage(text, { deliverAs })` | 提交提示词，如同用户输入的一样。 |
| `pi.sendMessage(message, options)` | 添加自定义消息。`{ triggerTurn: true }` 会在 omp 空闲时启动一个轮次。 |
| `pi.appendEntry(customType, data)` | 在会话中保存模型永远看不到的数据。 |
| `pi.exec(command, args, options)` | 运行程序。解析为 `stdout`、`stderr`、`code` 和 `killed`。 |
| `pi.setActiveTools(names)` | 更改启用的工具。 |
| `pi.setModel(...)`, `pi.setThinkingLevel(...)` | 更改模型或思考级别。 |

`deliverAs` 控制轮次运行期间的发送时机：`steer` 会将内容送入当前运行，`followUp` 会等待当前运行结束，`nextTurn` 会等待下一个轮次。

要在重启后保留状态，请使用 `appendEntry` 保存状态，并在会话启动或切换分支时重建：

```ts
const KEY = "com.example.hello.state";

pi.on("session_start", async (_event, ctx) => {
	let latest: unknown;
	for (const entry of ctx.sessionManager.getBranch()) {
		if (entry.type === "custom" && entry.customType === KEY) latest = entry.data;
	}
	// restore from `latest`
});
```

为 `customType` 使用带有包名限定的名称。模块级变量会与子智能体会话共享，因此应将各会话的状态保存在工厂函数内部。

对于后台工作，请使用 `ctx.setInterval` 和 `ctx.setTimeout`。它们会捕获错误，并在会话关闭时停止。从普通 `setInterval` 回调中抛出的错误会导致会话崩溃。

<a id="draw-custom-ui"></a>

## 绘制自定义 UI

渲染器决定工具调用、工具结果和自定义消息的外观。渲染器返回以下三种内容之一：

| 返回值 | omp 绘制的内容 |
|---|---|
| 节点 | 来自 `@oh-my-pi/pi-tui`、以 JSX 编写的 UI 元素。它们可以在任何终端中绘制，也能在 [Tern](./tern.md) 中原生绘制。 |
| 行对象，`{ render(width): string[] }` | 你返回的字符串，每行一个。宽度超过 `width` 的行会被截断。 |
| `undefined` | 不绘制任何内容，或在存在默认显示方式时使用 omp 的默认显示。 |

渲染器抛出异常时，omp 会报告错误，并回退到通用卡片。

行对象无需任何导入：

```ts
pi.registerTool({
	// name, label, description, parameters, execute as above
	renderResult: (result, { expanded }, theme) => ({
		render: width => {
			const lines = result.content.map(part => (part.type === "text" ? part.text : ""));
			return expanded ? lines : [theme.fg("muted", `${lines.length} lines`)];
		},
	}),
});
```

对于节点，将渲染器放在以 JSX pragma 开头的 `.tsx` 文件中，然后从扩展中导入它：

```tsx
/** @jsxImportSource @oh-my-pi/pi-tui */
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

export function registerSearch(pi: ExtensionAPI) {
	pi.registerTool({
		name: "search_notes",
		label: "Search Notes",
		description: "Search project notes",
		parameters: pi.zod.object({ query: pi.zod.string() }),
		async execute(_id, params) {
			return { content: [{ type: "text", text: `No notes match ${params.query}` }], details: {} };
		},
		renderCall: args => <text spans={[{ t: "search ", s: "toolTitle strong" }, { t: args.query }]} />,
		renderResult: (result, { expanded }) => (
			<md text={expanded ? result.content.map(part => ("text" in part ? part.text : "")).join("\n") : "done"} />
		),
	});
}
```

小写标签表示节点种类，例如 `col`、`row`、`text`、`md`、`code`、`card` 和 `spinner`。`text` 节点接收 `spans`：带有主题样式标记的文本片段。当节点读取的 `signal` 发生变化时，节点会重绘。

每个渲染器都会收到当前主题：`theme.fg(color, text)`、`theme.bg(color, text)`、`theme.style(tokens, text)`、`theme.symbols`，以及 `bold`、`italic`、`underline`、`strikethrough` 和 `inverse`。使用主题颜色而不是固定颜色，让 UI 跟随用户的[主题](./themes.md)。

其他可以绘制 UI 的位置：

| API | 绘制内容 |
|---|---|
| `pi.registerMessageRenderer(customType, renderer)` | 你通过 `pi.sendMessage` 发送的消息。 |
| `ctx.ui.setWidget(key, factory)` | 提示词输入框上方或下方的小组件。 |
| `ctx.ui.custom(factory, options)` | 获得焦点的视图。`{ overlay: true }` 在对话记录上方叠加绘制，`{ fullscreen: true }` 占据整个屏幕。 |
| `ctx.ui.composer` | 提示词输入框上的钩子：`addKeyHandler`、`addDecorator`、`setSubmitTransform`、`setShape`。 |
| `pi.registerComposerShape(shape)` | `/settings` 中 **Composer Shape** 下的新布局。 |
| `pi.registerAssistantThinkingRenderer(renderer)` | 每个思考块下方的额外 UI。 |
| `pi.registerAssistantTextRenderer(renderer)` | 仅影响显示的助手文本改写。用户必须开启 `extensionRenderers.assistantText`。 |
| `pi.registerTranscriptPresenter(presenter)` | 将对话记录块显示为 `full`、`compact` 或 `hidden`。用户必须开启 `extensionRenderers.transcriptPresenters`。 |

<a id="migrate-an-older-extension"></a>

### 迁移旧版扩展

omp 已将基于组件的 UI 库替换为基于节点的 `@oh-my-pi/pi-tui`。导入 `@mariozechner/pi-tui`、`@earendil-works/pi-tui` 或旧 API 中已移除部分的扩展将无法加载。错误会指出相应的导入项。

| 以前 | 现在 |
|---|---|
| `Text`、`Container`、`Box`、`Spacer`、`Markdown` 组件 | JSX 节点，例如 `<text>`、`<col>`、`<row>`、`<md>`，或行对象。 |
| 带有 `render(width)` 和 `handleInput(data)` 的 `Component` 类 | 将其保留为行对象。移除 `implements Component` 和导入语句。 |
| `tui.requestRender()` | 对于行对象，使用 `ui.requestRender()`。节点通过信号触发重绘。 |
| `tui.terminal.columns` 和 `rows` | `ui.size()` |
| 外部程序前后的 `tui.stop()` 和 `tui.start()` | `await ui.suspend(() => run())` |
| `ctx.ui.custom(..., { overlayOptions })` | `{ overlay: true }` 和 `{ fullscreen: true }`。定位选项已移除。 |
| `ctx.ui.setEditorComponent(factory)` | `ctx.ui.composer` 钩子。 |
| 工具上的 `describeCall`、`describeResult` | 从 `renderCall` 和 `renderResult` 返回节点。 |
| `matchesKey(data, "ctrl+c")` | 比较按键 ID：`key.id === "ctrl+c"`。 |
| `truncateToWidth`, `wrapTextWithAnsi` | 来自 `@oh-my-pi/pi-tui/text/width` 的 `truncate` 和 `wrap`。 |
| 全局 `theme` 导入 | `theme` 参数，或 `ctx.ui.theme`。 |

<a id="standalone-hook-and-tool-files"></a>

## 独立的钩子和工具文件

两种较旧的布局仍可加载。单个小文件可以使用它们，更大的功能则使用扩展。

**钩子文件。** 将模块放在项目中的 `.omp/hooks/pre/` 或 `.omp/hooks/post/` 中，或放在 `~/.omp/agent/hooks/pre/` 或 `post/` 中以用于所有项目。它会作为扩展加载，并接收相同的 API。直接放在 `hooks/` 中的文件不会被发现。文件夹名称不会注册任何内容，因此模块仍需调用 `pi.on(...)`。

**工具文件。** 将模块放在 `.omp/tools/` 或 `~/.omp/agent/tools/` 中。它导出一个工厂函数，返回一个工具或工具数组：

```ts
import type { CustomToolFactory } from "@oh-my-pi/pi-coding-agent";

const factory: CustomToolFactory = pi => ({
	name: "today",
	label: "Today",
	description: "Return today's date",
	parameters: pi.zod.object({}),
	async execute(_toolCallId, _params, _onUpdate, _ctx, _signal) {
		return { content: [{ type: "text", text: new Date().toDateString() }], details: {} };
	},
});

export default factory;
```

> **警告：** 参数顺序不同。工具文件的 `execute` 接收 `(toolCallId, params, onUpdate, ctx, signal)`。通过 `pi.registerTool` 注册的工具接收 `(toolCallId, params, signal, onUpdate, ctx)`。

<a id="package-an-extension-as-a-plugin"></a>

## 将扩展打包为插件

插件是一个包含 `package.json` 的文件夹，该文件指定其扩展入口点：

```json
{
  "name": "my-omp-plugin",
  "version": "1.0.0",
  "omp": {
    "extensions": ["./src/main.ts"]
  }
}
```

同一个文件夹可以在代码之外一并分发其他内容。omp 会发现 `skills/`、`commands/`、`agents/`、`rules/`、`prompts/`、`tools/`、`hooks/pre/` 和 `hooks/post/`，以及包含 MCP 服务器的 `.mcp.json`。

按照用户安装的方式测试包：

```sh
omp plugin link ./my-omp-plugin
omp plugin list
```

`link` 会以符号链接的形式安装文件夹，因此你的编辑会在下次重启时生效。

<a id="publish-it"></a>

## 发布

| 渠道 | 用户运行的命令 |
|---|---|
| npm | `omp plugin install my-omp-plugin` |
| Git 仓库 | `omp plugin install github:you/my-omp-plugin` |
| 市场 | `/marketplace add you/my-marketplace`，然后运行 `/marketplace install my-omp-plugin@my-marketplace` |

市场是一个 Git 仓库，其中包含目录文件，通常还包含插件本身：

```text
my-marketplace/
  .omp-plugin/
    marketplace.json
  plugins/
    my-omp-plugin/
      package.json
      src/main.ts
```

```json
{
  "name": "my-marketplace",
  "owner": { "name": "Your Name" },
  "plugins": [
    {
      "name": "my-omp-plugin",
      "description": "What this plugin adds",
      "version": "1.0.0",
      "source": "./plugins/my-omp-plugin"
    }
  ]
}
```

- `name`、`owner.name` 和 `plugins` 为必填项。每个插件都需要 `name` 和 `source`。
- 名称使用字母、数字、`-` 和 `.`，以字母或数字开头和结尾，最多 64 个字符。
- `source` 字符串以 `./` 开头，且路径必须位于仓库内部。
- 要指向另一个仓库，请使用对象：`{ "source": "github", "repo": "org/repo", "ref": "v1.0.0", "sha": "..." }`。`url` 和 `git-subdir` 来源的工作方式相同。固定 `sha`，以确保安装可复现。
- 设置 `version`。`/marketplace upgrade` 会比较它，以判断插件是否过时。
- 要从同一个仓库为 Claude Code 用户提供服务，请将目录文件放在 `.claude-plugin/marketplace.json`。当 `.omp-plugin/marketplace.json` 不存在时，omp 会读取它。

推送前，在本地测试目录文件：

```text
/marketplace add ./my-marketplace
/marketplace discover my-marketplace
/marketplace install --scope project my-omp-plugin@my-marketplace
```

然后推送仓库并分享其 `owner/repo` 名称。

<a id="limits"></a>

## 限制

- 扩展在 omp 进程中以你的权限运行。没有沙箱。
- `omp --no-tools` 完全不加载扩展，并且不能与 `-e` 组合使用。
- `ctx.ui.setHeader` 和 `ctx.ui.setFooter` 在终端 UI 中不起作用。

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| 扩展无法加载 | 查看 `~/.omp/logs/` 中的日志。加载失败会连同路径和错误一起记录。 |
| 错误提示不再提供 `pi-tui` 导入项 | 移植 UI 代码。参见[迁移旧版扩展](#migrate-an-older-extension)。 |
| **ExtensionRuntimeNotInitializedError** | 你在工厂函数中调用了 `pi.sendMessage()` 之类的操作。将其移到处理函数中。 |
| 命令未出现 | 它的名称与内置命令相同。请重命名。 |
| 快捷键不起作用 | 组合键已被保留或占用。使用 `pi.getShortcutConflict(chord)` 检查。 |
| 每次工具调用都被阻止 | 某个 `tool_call` 处理函数抛出异常或超时。检查日志。 |
| 在终端中正常，但在 `omp -p` 或 RPC 中不正常 | 使用对话框或自定义视图之前，检查 `ctx.hasUI` 和 `ctx.mode`。 |
| 放在 `hooks/` 中的钩子文件从不运行 | 将文件移到 `hooks/pre/` 或 `hooks/post/` 中。 |

<a id="related"></a>

## 相关内容

- [扩展 omp 的方式](./extend.md)：确认扩展是否是合适的工具。
- [插件与市场](./plugins.md)：用户如何安装你发布的内容。
- [SDK](./sdk.md)：将 omp 嵌入你自己的程序，而不是扩展它。
- [工具审批](./approvals.md)：如何强制执行工具的 `approval` 级别。
