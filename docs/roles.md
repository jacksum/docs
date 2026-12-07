---
description: "选择模型、调整思考强度、保存预设、通过内置角色路由工作，以及配置回退链。子智能体在角色之上叠加行为、指令和工具限制；有关配置专门智能体的信息，请参阅子智能体。"
---

<a id="models--roles"></a>

# 模型与角色

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/roles) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 选择模型、调整思考强度、保存预设、通过内置角色路由工作，以及配置回退链。

omp 将**由哪个模型运行请求**与**任务如何执行**分开：

- **模型**是一个具体的 `provider/model-id`，例如 `anthropic/claude-opus-5-5` 或 `openai-codex/gpt-5.5`。
- **角色**是一个具名的路由槽位，例如 `default`、`smol` 或 `slow`，它会解析为一个模型。功能和子智能体都指向角色，因此更改角色会更新所有使用该角色的地方。
- **预设**是角色分配和默认思考级别的具名快照，可通过一条命令切换。

子智能体在角色之上叠加行为、指令和工具限制；有关配置专门智能体的信息，请参阅[子智能体](./subagents.md)。

开始使用时无需配置角色。提供商通过身份验证后，omp 会自动为未分配的内置角色选择可用模型。当你希望质量、延迟、成本或提供商路由保持可预测时，可以为角色固定模型。

<a id="quick-actions"></a>

## 快捷操作

| 操作 | 在会话中 | 从 shell 执行 |
|---|---|---|
| 打开模型中心（模型、角色、循环顺序、回退） | `/model` 或 `Alt+M` | 无 |
| 仅为当前会话切换模型 | `/switch <model>` 或 `Alt+P` | `omp --model <selector>` |
| 循环切换角色模型 | `Ctrl+P` / `Shift+Ctrl+P` | 无 |
| 更改思考强度 | `/effort <level>` 或 `Shift+Tab` | `omp --thinking <level>` |
| 切换已保存的模型预设 | `/modelpreset switch <name>` | `omp --preset <name>` |

<a id="switch-models-in-a-session"></a>

## 在会话中切换模型

使用 `/switch`（或 `Alt+P`）更改当前对话的活动模型，而不改写已保存的角色分配。`/switch` 接受精确的 `provider/model-id`、类似 `opus` 的模糊名称、类似 `@slow` 的角色别名，以及可选的思考后缀：

```text
/switch openai-codex/gpt-5.5:high
/switch @smol
```

按 `Ctrl+P` 在快速循环角色中向前切换（`Shift+Ctrl+P` 向后切换）。默认循环顺序为 `smol`、`default`、`slow`，跳过没有可用模型的角色。可在 `/model` 的 **Roles** 下更改顺序，也可以在 `~/.omp/agent/config.yml` 中更改：

```yaml
cycleOrder:
  - default
  - slow
  - smol
```

要直接从提示词编辑器中为单个委派步骤指定模型或角色，请输入 `^` 打开模型标签补全（例如 `^slow` 或 `^opus:high`）。

如果某个模型支持可选择启用的更大上下文窗口，可以使用 `/extended-context [on|off|status]` 为当前会话切换该选项。

<a id="set-thinking-effort"></a>

## 设置思考强度

对于具备推理能力的模型，可使用 `/effort` 设置 omp 请求的思考预算，或使用 `Shift+Tab` 循环切换可用级别：

```text
/effort high
/effort off
/effort
```

不带参数运行 `/effort` 会在 TUI 中打开思考选择器（或输出当前级别和可用选项）。支持的级别为 `off`、`minimal`、`low`、`medium`、`high`、`xhigh`、`max` 和 `auto`。如果所选级别不受模型支持，omp 会将其调整为该模型接受的最接近级别。

你也可以为每次启动设置强度，或将其固定到角色：

- 启动标志：`omp --thinking xhigh`
- 配置默认值：`defaultThinkingLevel`（默认 `high`）
- 角色或选择器后缀：`openai-codex/gpt-5.5:xhigh`

要在不关闭推理的情况下隐藏对话记录中的思考块，请传入 `--hide-thinking` 或设置 `hideThinkingBlock: true`。

<a id="assign-built-in-roles"></a>

## 分配内置角色

打开 `/model`（或按 `Alt+M`），然后打开 **Roles**，查看你的显式分配和 omp 的自动选择。

1. 选择一个角色。
2. 从可用目录中选择一个模型（对于锁定的提供商，会启动 `/login`）。
3. 可选择为该角色指定思考级别。

清除显式分配可让该角色恢复自动选择。默认情况下，更改会全局保存到 `~/.omp/agent/config.yml`。设置 `modelRoleStorage: project` 可让模型中心询问每次更改应全局保存，还是保存到当前项目的 `.omp/config.yml`（项目文件中省略的角色会继承全局分配）。

你也可以直接以 YAML 编辑 `modelRoles`：

```yaml
modelRoles:
  default: anthropic/claude-opus-5-5
  smol: google-ai-ultra/gemini-3.5-flash-lite
  slow: openai-codex/gpt-5.5:xhigh
  plan: anthropic/claude-opus-5-5:high
  task: "@default"
```

每个角色值接受以下形式：

| 形式 | 含义 | 示例 |
|---|---|---|
| 精确选择器 | 在保存的配置中优先使用 `provider/model-id`，以确保路由始终不发生偏移。 | `anthropic/claude-opus-5-5` |
| 有序列表 | 以逗号分隔的选择器，从左到右依次尝试；使用第一个可用的匹配项。 | `anthropic/claude-opus-5-5,openai/gpt-5.5` |
| 角色别名 | 复用另一个角色（`@role`；`*` 表示 `@default`）。 | `commit: "@smol"` |
| 思考后缀 | 每次选择此角色时固定推理强度。 | `openai-codex/gpt-5.5:high` |

<a id="override-roles-for-one-launch"></a>

### 为单次启动覆盖角色

CLI 标志和环境变量可为单次运行覆盖角色，而不更改已保存的配置：

| 目标 | 标志 | 环境变量 | 优先级 |
|---|---|---|---|
| 活动会话模型 | `--model <selector>` | 无 | 启动标志 |
| `smol` | `--smol <selector>` | `PI_SMOL_MODEL` | 标志，其次环境变量，最后配置/自动选择 |
| `slow` | `--slow <selector>` | `PI_SLOW_MODEL` | 标志，其次环境变量，最后配置/自动选择 |
| `plan` | `--plan <selector>` | `PI_PLAN_MODEL` | 标志，其次环境变量，最后配置/自动选择 |

<a id="all-built-in-roles"></a>

### 所有内置角色

聊天角色负责路由交互式会话、后台实用任务和子智能体：

| 角色 | 路由到该角色的工作 |
|---|---|
| `default` | 普通交互轮次和主会话默认工作。 |
| `smol` | 快速、低成本的实用任务，以及 [Prewalk](./prewalk.md) 的默认移交目标。 |
| `slow` | 可接受额外延迟的高难度推理和审查。 |
| `vision` | 需要具备视觉能力的模型时进行图像检查。 |
| `plan` | [Plan 模式](./plan.md)中的架构设计和规划。 |
| `commit` | 提交消息生成。 |
| `tiny` | 标题、记忆辅助和语音清理等极小型后台任务（未分配时跟随 `smol`）。 |
| `memory` | 记忆提取和整合辅助任务。 |
| `task` | 智能体未指定其他模型时的一般[子智能体](./subagents.md)工作。 |
| `advisor` | [Advisor](./advisor.md) 使用的独立审查模型（寻找另一个强模型，而非继承 `default`）。 |
| `widget` | 为长时间运行的后台作业生成实时状态组件。 |

专用能力角色负责路由非聊天模型（接受已通过身份验证的提供商中类型匹配的模型）：

| 角色 | 路由到该角色的工作 |
|---|---|
| `image` | 图像生成模型。 |
| `web` | Web 搜索引擎和具备搜索能力的模型。 |
| `speech` | 文本转语音（`tts`）模型。 |
| `dictation` | 语音转文本（`stt`）模型。 |
| `judge` | `find`、工具拦截器规则以及 `eval` `judge()` 使用的快速是/否判断模型。 |

扩展和自定义子智能体也可以引入自定义角色名称。自定义角色一旦在 `modelRoles`、`cycleOrder` 或 `modelTags` 中被引用，就会出现在 `/model` 中。

<a id="save-and-switch-model-presets"></a>

## 保存和切换模型预设

**模型预设**将整个 `modelRoles` 映射和 `defaultThinkingLevel` 保存在一个名称下，便于在高推理配置、快速低预算配置或工作/个人提供商分离配置之间切换。

保存当前配置：

```text
/modelpreset save deep
```

在会话中切换预设（或不带参数运行 `/modelpreset`，从列表中选择）：

```text
/modelpreset switch deep
/modelpreset list
/modelpreset delete deep
```

要在不修改已保存配置的情况下使用某个预设启动一次会话，请传入 `--preset`：

```sh
omp --preset deep "Audit the migration script"
```

预设名称必须以字母开头，且只能包含字母、数字、`-` 或 `_`。`/modelpreset save` 会写入全局 `~/.omp/agent/config.yml` 中的 `modelPresets` 下；项目配置也可以为该仓库定义预设。

<a id="configure-retry-fallback-chains"></a>

## 配置重试回退链

角色分配用于选择首选模型。**重试回退链**则告诉 omp，在请求失败或达到配额限制时，接下来应尝试哪个模型。

在 `/model` 的 **Roles** 下配置（在角色下添加回退行，或选择 **New fallback**），也可以在 `~/.omp/agent/config.yml` 中配置：

```yaml
retry:
  modelFallback: true
  fallbackOn: any
  fallbackRevertPolicy: cooldown-expiry
  fallbackChains:
    default:
      - openai-codex/gpt-5.5
      - google-ai-ultra/gemini-4-neon
    "google-ai-ultra/*":
      - google/*
      - google-vertex/*
```

条目按从上到下的顺序尝试；没有有效凭据或目录匹配项的条目会被跳过。`default` 链也会覆盖没有专属回退链的其他角色。

| 模式 | 作为链的键 | 作为回退条目 |
|---|---|---|
| 角色名称（`default`、`vision`） | 为该角色所选的模型提供回退保护。 | 不能用作条目；请指定具体模型或通配符。 |
| `provider/model-id` | 无论角色为何，都为该确切模型提供回退保护。 | 切换到该确切模型；可选的 `:level` 后缀用于设置强度（省略时继承该轮次的强度）。 |
| `provider/*` | 为该提供商的任何模型提供回退保护。 | 保留失败模型的 ID，并在指定提供商上尝试该模型。 |
| `provider/prefix/*` | 为该提供商端前缀下的 ID 提供回退保护。 | 为裸模型 ID 重新添加前缀（例如从 `google/gemini-4-neon` 变为 `openrouter/google/gemini-4-neon`）。 |

默认情况下，omp 会在发生任何提供商错误时切换（`retry.fallbackOn: any`），并在主模型的冷却时间结束后返回主模型（`retry.fallbackRevertPolicy: cooldown-expiry`）。如果你希望 omp 在达到订阅硬性上限之前切换，请启用 `retry.usageAwareFallback: true`（参阅[速度、用量与成本](./usage.md#rotate-across-multiple-accounts)）。

<a id="settings"></a>

## 设置

| 设置 | 默认值 | 作用 |
|---|---|---|
| `modelRoles` | `{}` | 将角色名称映射到模型选择器、逗号分隔列表或 `@role` 别名。 |
| `modelRoleStorage` | `global` | `global` 将模型中心中的编辑保存到当前配置档；`project` 会提示在全局和 `.omp/config.yml` 之间选择。 |
| `defaultThinkingLevel` | `high` | 默认推理强度（`off`、`minimal`、`low`、`medium`、`high`、`xhigh`、`max`、`auto`）。 |
| `cycleOrder` | `[smol, default, slow]` | `Ctrl+P` / `Shift+Ctrl+P` 使用的角色顺序。 |
| `modelPresets` | `{}` | `modelRoles` 和 `defaultThinkingLevel` 的具名快照，由 `/modelpreset` 管理。 |
| `modelTags` | `{}` | 内置或自定义角色的显示元数据（`name`、`color`、`hidden`）。 |
| `modelProviderOrder` | `[]` | 当多个提供商上存在相同的裸模型 ID 时，用于决定首选提供商的优先顺序。 |
| `enabledModels` | `[]` | 模型允许列表（支持限定路径范围的条目）。 |
| `retry.modelFallback` | `true` | 允许重试恢复沿 `retry.fallbackChains` 继续尝试。 |
| `retry.fallbackChains` | `{}` | 按角色、模型或提供商通配符设置的有序回退目标。 |
| `retry.fallbackOn` | `any` | 触发回退的失败类型：`any`、`usage-limit` 或 `except-usage-limit`。 |
| `retry.fallbackRevertPolicy` | `cooldown-expiry` | `cooldown-expiry` 在冷却结束后返回主模型；`never` 则继续使用回退模型。 |
| `retry.rateLimitWalksChain` | `false` | 当为 `true` 时，遇到速率限制就立即沿回退链尝试，即使轮次中含有模型签名的思考块也如此。 |
| `retry.waitForUsageReset` | `false` | 当为 `true` 时，为等待报告的配额重置时间，允许等待超过 `retry.maxDelayMs`（无人值守运行时应保持关闭）。 |
| `retry.usageAwareFallback` | `false` | 当编程套餐接近上限时，主动切换账号或回退模型。 |
| `retry.usageReservePct` | `10` | 启用 `usageAwareFallback` 时，将套餐剩余百分比视为预留余量的阈值。 |
| `retry.usageReservePolicy` | `confirm` | 进入预留余量范围后执行的操作：`confirm`、`auto` 或 `fail-closed`。 |
| `providers.anthropic.serverSideFallback` | `false` | 为受支持的 Claude 模型选择启用 Anthropic 的服务端回退。 |

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| `Ctrl+P` 提示只有一个角色模型可用 | 打开 `/model` → **Roles**，确保 `cycleOrder` 中至少有两个角色解析到已通过身份验证的模型。 |
| 某个角色解析到与 `default` 相同的模型 | 未分配的角色通常会自动继承 `default`。如果需要单独的模型，请在 `/model` → **Roles** 中为该角色显式固定模型。 |
| 回退链从不触发 | 确认 `retry.modelFallback` 为 `true`，检查 `retry.fallbackOn`，验证键是否匹配活动角色或 `provider/model-id`，并确认回退提供商具有有效凭据。 |
| 切换或启动时出现 `Unknown model` | 运行 `omp models find <name>` 查看可用的精确 `provider/model-id` 选择器；对于新发布的模型，则运行 `omp models refresh`。 |
| 图像检查报告没有视觉模型 | 将 `modelRoles.vision` 分配给支持图像输入的模型；分配纯文本模型并不会启用视觉能力。 |
| 角色更改在另一个仓库中消失 | 检查 `modelRoleStorage`。使用 `project` 时，保存到 `.omp/config.yml` 的分配仅在该仓库内生效。 |

<a id="related"></a>

## 相关文档

- [提供商](./providers.md)：登录提供商并检查可用模型。
- [速度、用量与成本](./usage.md)：fast/ultrafast/slow 模式、用量计量、账号轮换和成本控制。
- [Prewalk](./prewalk.md)：使用强模型进行规划，并在首次编辑时自动移交给更快的模型。
- [子智能体](./subagents.md)：配置专门智能体和各智能体的模型覆盖。
