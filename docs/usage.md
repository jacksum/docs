---
description: "通过服务层级调节响应速度，跟踪套餐限额和已保存的重置次数，在多个账户间轮换，并监控支出。omp 让你可以直接控制提供商处理请求的速度、订阅额度的消耗方式，以及会话的费用。"
---

<a id="speed-usage--cost"></a>

# 速度、用量与费用

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/usage) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 通过服务层级调节响应速度，跟踪套餐限额和已保存的重置次数，在多个账户间轮换，并监控支出。

omp 让你可以直接控制提供商处理请求的速度、订阅额度的消耗方式，以及会话的费用。速度切换会立即应用于当前会话；持久化层级设置、账户轮换和支出上限既适用于交互使用，也适用于自动化。

可以立即运行的常用命令：

```text
/fast            # toggle faster priority serving for the active model
/slow            # toggle lower-cost flex serving (or Anthropic low priority)
/usage           # view current plan limits and reset timers
```

在 shell 中：

```sh
omp usage
omp --warn-cost 5 --max-cost 15 "Refactor the test suite"
```

<a id="change-speed-with-fast-ultrafast-and-slow"></a>

## 使用 `/fast`、`/ultrafast` 和 `/slow` 更改速度

速度命令会切换当前会话的提供商服务层级，而不会更改已保存的设置。不带参数运行其中任一命令会切换模式；传入 `on` 或 `off` 可显式设置模式（`/slow` 也接受 `status`）。

| 命令 | 通俗说明 | 支持的提供商 |
|---|---|---|
| `/fast [on\|off]` | 请求提供商的优先／快速通道。响应更快，但 token 单价更高或套餐额度消耗更快。 | OpenAI / Codex（`priority`）、直连 Anthropic（受支持的 Claude 模型上的 `speed: "fast"`；在 Bedrock/Vertex 上会被忽略）、Google Gemini API 和 Vertex（`priority`）、Devin 快速通道 |
| `/ultrafast [on\|off]` | 在提供商明确提供时，请求延迟最低的服务层级。旧版 `/fast ultra` 也会将其开启。 | 受支持的 OpenAI API 预览模型和 Codex/中继模型 |
| `/slow [on\|off\|status]` | 以更高延迟换取更低费用或更长的可用时间。 | OpenAI 和 Google（`flex` 层级：更便宜、更慢）；Anthropic 订阅（达到会话限额后，在 Anthropic 提供此选项时以低优先级继续） |

如果处理某一轮次的 OpenAI/Codex 账户拒绝更快的层级，omp 会以标准速度重试该轮次，而不是使其失败。

<a id="service-tiers-in-plain-words"></a>

### 服务层级的通俗说明

你可以在 `/settings` 或 `~/.omp/agent/config.yml` 中为每个提供商系列设置默认服务层级，让新会话自动以该层级启动：

| 层级值 | 含义 | 适用范围 |
|---|---|---|
| `none` | 省略服务层级参数（采用提供商的标准行为）。 | 所有系列（默认） |
| `auto` | 让提供商选择其默认层级。 | OpenAI |
| `default` | 标准优先级处理。 | OpenAI |
| `flex` | 有空闲容量时，以更高延迟换取更低费用。 | OpenAI、Google |
| `scale` | 在可用时使用 OpenAI Scale Tier 额度。 | OpenAI |
| `priority` | 处理更快，但费用更高或配额消耗更快。 | OpenAI、Anthropic、Google、Devin |
| `ultrafast` | 在可用时提供延迟最低的服务。 | OpenAI |

配置示例：

```yaml
tier:
  openai: priority
  google: flex
  subagent: inherit   # tracks the main session's live /fast state
  advisor: none       # keep advisor calls on standard speed
```

如果只想在某一次启动中对 OpenAI 模型应用此设置，请传入 `--service-tier <value>`（例如 `omp --service-tier flex`）。

<a id="anthropic-slow-mode"></a>

### Anthropic 慢速模式

对于 Claude 订阅，`/slow on` 会设置 `providers.anthropic.slowMode: auto`。当会话达到 5 小时限额，且 Anthropic 提供低优先级通道时，omp 会在任何短暂的收尾宽限额度用完后自动切换到该通道。每周限额仍然适用，响应可能会在等待空闲容量时暂停。运行 `/slow off` 可恢复标准行为。

<a id="check-usage-limits-and-history"></a>

## 查看用量限额和历史记录

在会话中，运行 `/usage`（或 `/usage show`），可查看已认证账户的实时配额窗口、剩余额度、套餐层级和重置倒计时（例如 Claude 的 5 小时／每周／额外用量计量，ChatGPT/Codex 的 5 小时／每周／Spark 计量，Kiro 的每月／奖励／附加额度，ClinePass 窗口，以及 GitHub Copilot 和 LiteLLM）。

在 shell 中，`omp usage` 会输出相同的明细，并提供额外的报告选项：

```sh
omp usage                         # live breakdown across all providers
omp usage --provider anthropic    # filter to one provider
omp usage --redact                # shorten emails/IDs for sharing screenshots
omp usage --json                  # machine-readable output
omp usage --history --days 30     # recorded hourly usage-limit snapshots
omp usage clients --days 30       # per-machine / per-app token burn (broker/gateway)
omp usage accounts                # OAuth identity keys for account pools (no tokens)
omp usage invalidate              # clear cached usage reports
```

> **注意：** 用量报告取决于各提供商公开的信息。不公布配额数值的提供商（例如 Google AI Ultra）不会出现在 `/usage` 中。

<a id="spend-saved-rate-limit-resets"></a>

## 使用已保存的速率限制重置次数

如果你的 ChatGPT（Codex）或 Claude 订阅有已保存的速率限制重置次数，可以在会话或 shell 中列出或兑换这些次数：

```sh
omp usage reset                # list saved resets with each account's <provider>/<id>
omp usage reset codex/3        # spend one saved reset on account 3
```

在会话中，运行 `/usage reset` 打开选择器，或运行 `/usage reset <provider>/active` 为当前账户使用一次重置。

你也可以让 omp 在账户因较长等待而受阻时自动兑换已保存的重置次数，或及时利用即将过期的次数。Codex（`codexResets.*`）和 Claude（`claudeResets.*`）独立配置，每个窗口（`autoRedeem5h`、`autoRedeemWeekly`，以及 `claudeResets.autoRedeemFable`）均默认为 `unset`：

- `unset`：使用前会交互式询问；无界面运行时绝不使用。
- `yes`：自动使用符合条件的重置次数，无需询问。
- `no`：绝不为该窗口使用重置次数。

<a id="rotate-across-multiple-accounts"></a>

## 在多个账户间轮换

如果你在同一提供商拥有多个订阅、组织或工作区，例如一个个人 Claude Max 账户和一个 Team 席位，或者两个 ChatGPT 工作区，请再次运行 `/login <provider>`，并逐一登录。

omp 会自动：

- 将需要特定套餐的模型（例如 Pro 套餐上的 Codex `-spark` 模型）路由到符合条件的账户；
- 根据剩余额度在账户间分摊负载；以及
- 当一个账户触及速率限制时，轮换到下一个状态正常的账户。

要在达到硬性限额*之前*切换账户（然后再切换到已配置的回退模型），请启用用量感知回退：

```yaml
retry:
  usageAwareFallback: true
  usageReservePct: 10
  usageReservePolicy: confirm   # confirm | auto | fail-closed
```

如果你希望特定子智能体仅使用部分 OAuth 账户，请在 `task.agentAccountPools` 中列出这些账户的身份键（来自 `omp usage accounts`）：

```yaml
task:
  agentAccountPools:
    reviewer:
      anthropic:
        - "email:you@company.com|org:org-team"
```

池化提供商只会为该智能体使用列出的账户，绝不会回退到 API 密钥。

<a id="track-and-cap-cost"></a>

## 跟踪费用并设置上限

omp 会跟踪主会话及其子智能体的 token 用量和计量费用：

- **状态栏：** 内置的 `cost` 区段显示累计会话支出（已包含在默认状态栏预设中；有关自定义区段的方法，请参阅[主题与状态栏](./themes.md)）。
- **Agent Hub（`Alt+A`）：** 显示每个子智能体的 token 数、请求数、活跃时间和计量费用。
- **本地统计仪表板：** 在会话中运行 `/stats`（或在 shell 中运行 `omp stats`），打开本地 Web 仪表板，汇总已保存会话的 token 用量和费用。
- **支出上限：** 传入 `--warn-cost <usd>`，可在会话总支出（包括子智能体）达到阈值时警告一次；传入 `--max-cost <usd>`，可在达到上限后停止发送新的模型请求（已在处理中的请求会完成；`--print` 模式以退出码 `3` 退出）。

```sh
omp --print --warn-cost 2 --max-cost 5 "Update the API client and run tests"
```

<a id="prompt-caching-and-cache-warming"></a>

### 提示词缓存与缓存预热

提示词缓存可降低长会话的延迟和 token 费用。以下两项设置控制 omp 如何在受支持的提供商（Anthropic、Bedrock、OpenRouter、OpenAI）上管理缓存生命周期：

- `providers.cacheRetention`（默认 `auto`、`short`、`long`、`none`）：`auto` 使用提供商默认值（Anthropic OAuth 订阅为 1 小时，API 密钥为 5 分钟）；`long` 在受支持时请求更长的 TTL；`none` 禁用提示词缓存。
- `providers.cacheWarming`（默认 `idle`、`streaming`、`off`）：在已预热的提示词前缀即将过期前刷新，使多步骤工具运行或短暂停顿后不必再次支付完整的缓存写入费用。如果你不希望在轮次之间发送后台保活请求，请设为 `off`。

<a id="settings"></a>

## 设置

| 设置 | 默认值 | 作用 |
|---|---|---|
| `tier.openai` | `none` | 默认 OpenAI / Codex 服务层级（`none`、`auto`、`default`、`flex`、`scale`、`priority`、`ultrafast`）。 |
| `tier.anthropic` | `none` | 默认直连 Anthropic 层级（`none`、`priority`）。 |
| `tier.google` | `none` | 默认 Gemini API / Vertex 层级（`none`、`flex`、`priority`）。 |
| `tier.devin` | `none` | 默认 Devin 层级（`none`、`priority`）。 |
| `tier.subagent` | `inherit` | 子智能体的服务层级（`inherit` 跟随主会话的实时层级）。 |
| `tier.advisor` | `none` | 顾问模型的服务层级。 |
| `providers.anthropic.slowMode` | `off` | `auto` 启用 Anthropic 在达到会话限额后以低优先级继续（由 `/slow` 切换）。 |
| `codexResets.autoRedeem5h` / `autoRedeemWeekly` | `unset` | 自动兑换已保存的 Codex 重置次数的授权方式（`unset`、`yes`、`no`）。 |
| `codexResets.minBlockedMinutes` | `60` | 自动兑换 Codex 重置次数前的最短等待时间。 |
| `codexResets.keepCredits` | `0` | 要保留的已保存 Codex 重置次数的最小数量。 |
| `codexResets.expirySalvage` | `true` | 在即将过期的 Codex 重置次数失效前使用它们（在 `codexResets.salvageHorizonHours` 内，默认 `12`）。 |
| `claudeResets.autoRedeem5h` / `autoRedeemWeekly` / `autoRedeemFable` | `unset` | 自动兑换已保存的 Claude 重置次数的授权方式（`unset`、`yes`、`no`）。 |
| `claudeResets.minBlockedMinutes` | `60` | 自动兑换 Claude 重置次数前的最短等待时间。 |
| `claudeResets.keepCredits` | `0` | 要保留的已保存 Claude 重置次数的最小数量（到期前利用时间范围为 `claudeResets.salvageHorizonHours`，默认 `12`）。 |
| `providers.cacheRetention` | `auto` | 提示词缓存保留策略（`auto`、`short`、`long`、`none`）。 |
| `providers.cacheWarming` | `idle` | 后台提示词缓存刷新模式（`idle`、`streaming`、`off`）。 |
| `task.agentAccountPools` | `{}` | 将指定名称的子智能体限制为只能使用特定的 OAuth 账户身份键。 |

<a id="troubleshooting"></a>

## 故障排查

| 现象 | 解决方法 |
|---|---|
| `Fast mode is unavailable for the current model.` | 当前模型或提供商路由不支持优先／快速服务（例如 Bedrock 或 Vertex 上的 Claude）。请切换模型或以标准速度运行。 |
| `/usage` 未列出你已登录的某个提供商 | 该提供商不公开配额 API（例如 Google AI Ultra 或标准按用量付费的 API 密钥）。如果受支持的提供商显示的数据已过时，请运行 `omp usage invalidate`。 |
| 某个模型的费用显示为 `$0` | 标记为**已包含**的订阅套餐，或没有定价元数据的自定义模型，不会报告按 token 计费的美元费用。 |
| `omp --max-cost` 结束时略微超出上限 | 超过限额时已在处理中的请求仍可完成，随后 omp 才会停止发送新请求。 |

<a id="related"></a>

## 相关内容

- [模型与角色](./roles.md)：配置回退链和 `retry.usageAwareFallback`。
- [提供商](./providers.md)：连接多个账户，并查看各提供商特有的套餐限额。
- [凭据与密钥](./secrets.md)：管理已存储的账户，并通过身份验证代理集中跟踪用量。
- [主题与状态栏](./themes.md)：在页脚中显示或隐藏 `cost` 和 `usage` 区段。
