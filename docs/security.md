---
description: "在后台对仓库执行只读的漏洞审查，然后阅读、核查并导出发现的问题。安全扫描是一种只查找漏洞的审查：攻击者可控的输入、该输入可经过的路径，以及它可能造成的损害。"
---

<a id="security-scans"></a>

# 安全扫描

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/security) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 在后台对仓库执行只读的漏洞审查，然后阅读、核查并导出发现的问题。

安全扫描是一种只查找漏洞的审查：攻击者可控的输入、该输入可经过的路径，以及它可能造成的损害。扫描作为后台任务运行，绝不会编辑你的代码，并会存储发现的问题，方便你稍后查看和比较。

可在发布前、修改身份验证或权限后，或针对解析不可信输入的代码使用安全扫描。对于一般的代码质量问题，请改用[代码审查](./review.md)。扫描未发现问题并不能证明代码是安全的。

<a id="before-you-start"></a>

## 开始之前

安全扫描默认关闭，因为扫描会将仓库内容发送给你的模型提供商，并消耗你的配额。开启方式如下：

```sh
omp config set security.enabled true
```

扫描还需要满足三个条件：

- **Git 仓库。** 在 Git 仓库内运行 omp。
- **当前选用的模型。** 扫描使用会话中选定的模型。
- **通过账号登录，而非使用 API 密钥。** 模型提供商必须通过 `/login` 以账号登录的方式连接。不接受 API 密钥。例如，ChatGPT 订阅可通过 `openai-codex` 提供商使用；使用 API 密钥的 `openai` 提供商则不行。

如果你在该提供商处有多个账号，请在扫描前运行 `/session pin`，选择扫描使用的账号。

<a id="run-a-scan"></a>

## 运行扫描

扫描整个仓库：

```text
/security scan
```

omp 会返回扫描 ID 和操作 ID：

```text
Security scan secscan_… started as <operation-id>.
```

扫描在后台运行。扫描期间，你可以继续在会话中工作。

你也可以用自然语言提出请求：“对 `src/auth` 运行安全扫描，并在完成时告诉我。”

<a id="scope-the-scan"></a>

## 限定扫描范围

为 `/security scan` 添加选项，可将审查范围缩小到仓库的一部分。所有路径都相对于仓库根目录，即使你是在子文件夹中启动 omp 也是如此。

| 你想审查的内容 | 命令 |
| --- | --- |
| 整个仓库 | `/security scan` |
| 部分文件夹或文件 | `/security scan --path src/auth --path src/session` |
| 除某些路径外的所有内容 | `/security scan --exclude vendor --exclude dist` |
| 两个修订版本之间的变更 | `/security scan --diff origin/main HEAD` |
| 当前检出内容，包括未提交和未跟踪的文件 | `/security scan --working-tree` |

`--path` 和 `--exclude` 可以重复使用，也可以进一步缩小 `--diff` 或 `--working-tree` 扫描的范围。排除规则优先于包含规则。

| 选项 | 作用 |
| --- | --- |
| `--path <path>` | 仅审查此文件或文件夹。 |
| `--exclude <path>` | 排除此文件或文件夹。 |
| `--diff <base> <head>` | 审查从 `<base>` 到 `<head>` 的变更。 |
| `--working-tree` | 审查当前检出内容的现状。 |
| `--knowledge-base <file>` | 提供威胁模型、安全策略或架构说明，供审查者阅读。可重复使用。 |
| `--output <dir>` | 同时将结果写入此文件夹。该文件夹必须为空，且位于仓库之外。 |
| `--archive-existing` | 与 `--output` 配合使用时，将现有的非空文件夹移到一旁，而不是报错。 |

> **注意：** 范围限制的是审查和报告的内容，并不是隐私边界。审查者可能会读取附近的代码来追踪调用路径，因此，如果检出内容中包含不应让提供商看到的材料，就不要对其进行扫描。

<a id="check-the-scope-before-you-start"></a>

### 开始之前检查范围

`/security plan` 接受相同的选项，但不会启动审查。它会检查并固定范围：

```text
/security plan --path src/auth --knowledge-base SECURITY.md
```

```text
Security plan secplan_… is ready. Fingerprint: ….
```

稍后可使用计划 ID，按该计划原样启动扫描：

```text
/security scan secplan_…
```

计划会固定创建时的文件、模型和账号。如果其中任何一项此后发生变化，计划就会过期，omp 会拒绝启动。请创建新计划。

<a id="follow-a-running-scan"></a>

## 跟踪正在运行的扫描

| 命令 | 作用 |
| --- | --- |
| `/security status` | 显示 omp 已知的所有扫描操作 |
| `/security status <operation-id>` | 显示某个操作：所处阶段、各项时间、截至目前发现的问题数量，以及任何错误 |
| `/security cancel <operation-id>` | 请求停止正在运行的扫描 |

扫描依次经过 `queued`、`preparing`、`reviewing` 和 `publishing` 阶段，最终状态为 `completed`、`partial`、`cancelled` 或 `failed`。状态为 `partial` 的扫描在结束时未发布完整结果；不要将其视为未发现问题的扫描结果。

取消需要一点时间。请持续检查 `/security status`，直到阶段显示为 `cancelled`。

<a id="read-the-results"></a>

## 阅读结果

结果按项目存储。先列出扫描，再打开其中一个：

```text
/security scans
/security show <scan-id>
```

`/security scans` 为每次扫描输出一行，包含其 ID、状态和发现的问题数量。然后，可打开你需要的部分：

| 命令 | 显示内容 |
| --- | --- |
| `/security show security://scans/<scan-id>/findings` | 所有发现的问题及其严重性和标题 |
| `/security show security://scans/<scan-id>/findings/<finding-id>` | 单个问题：所在位置、证据和修复方法 |
| `/security show security://scans/<scan-id>/report` | 完整的书面报告 |
| `/security show security://scans/<scan-id>/coverage` | 审查了什么、跳过了什么，以及待解答的问题 |

严重性为 `critical`、`high`、`medium`、`low` 或 `informational` 之一。

除了发现的问题，也要阅读覆盖范围。发现问题少且覆盖范围有限的扫描，能告诉你的信息很少。

你也可以向 omp 询问结果：“解释上次安全扫描发现的问题 `<finding-id>`，并向我展示相关代码。”

<a id="check-and-track-findings"></a>

## 核查和跟踪发现的问题

扫描发现的问题是模型提出的判断。在采取行动之前，请先核查。

`/security validate` 会要求当前会话重新阅读引用的代码，不做任何修改，并记录该问题是否成立：

```text
/security validate <scan-id> <finding-id>
```

随后，该问题会被标记为 `validated`、`rejected` 或 `partial`；如果核查本身失败，则标记为 `error`。尚未有人核查的问题标记为 `unvalidated`。

使用 `/security disposition` 记录你决定如何处理某个问题：

```text
/security disposition <scan-id> <finding-id> false_positive "Input cannot cross the authenticated boundary"
/security disposition <scan-id> <finding-id> fixed "Patched in the archive extraction path"
```

处置状态包括 `open`、`false_positive`、`accepted_risk`、`fixed` 和 `wont_fix`。除 `open` 外，每种状态都需要填写理由。

修复问题后，再次扫描相同范围并进行比较：

```text
/security compare <before-scan-id> <after-scan-id>
```

比较结果会列出哪些问题未发生变化、哪些是新发现的，以及哪些已解决。

<a id="export-and-import"></a>

## 导出和导入

导出扫描，以便分享或提供给其他工具：

```text
/security export <scan-id> --output artifacts/results.sarif --format sarif
/security export <scan-id> --output artifacts/security-report.md --format report
```

| 格式 | 内容 |
| --- | --- |
| `bundle`（默认） | 将所有内容放在一个 JSON 文件中 |
| `sarif` | SARIF，供代码扫描工具使用 |
| `report` | Markdown 格式的书面报告 |

从其他扫描器导入结果，将其与你自己的结果存放在一起：

```text
/security import artifacts/results.sarif
```

`/security import` 接受 SARIF 文件或 Codex Security 结果文件夹。

<a id="use-codex-security-cloud-scans"></a>

## 使用 Codex Security 云端扫描

如果你的 ChatGPT 账号拥有 Codex Security，omp 可以启动其云端扫描，并将发现的问题拉取到同一个存储区。这是一项独立服务，有自己的额度。omp 绝不会在两者之间自动回退。

| 命令 | 作用 |
| --- | --- |
| `/security cloud scans` | 列出你账号的云端扫描配置 |
| `/security cloud start --repo-id <id> --repo-url <url> --environment <id> --lookback <days>` | 启动云端扫描。这会消耗你的云端扫描额度。 |
| `/security cloud status <configuration-id>` | 显示扫描进度 |
| `/security cloud pull <configuration-id>` | 将发现的问题导入此项目 |

`--lookback all` 会扫描完整历史。只有检出内容的 `origin` 远程仓库与云端扫描的仓库匹配时，才能拉取结果。

<a id="what-a-scan-can-and-cannot-do"></a>

## 扫描能做什么，不能做什么

- **只读，不写。** 扫描会话只能搜索和读取仓库，除此之外不能执行任何操作。它不运行 shell 命令，不加载扩展或 MCP 服务器，也不编辑文件。
- **始终使用同一个模型和账号。** 模型或账号出现故障时，扫描不会切换模型或账号，而是会失败。
- **重启后无法继续。** 如果 omp 在扫描运行期间退出，扫描会被标记为 `failed`。请启动新的扫描。
- **发现的问题属于敏感信息。** 报告会描述如何攻击你的代码。请保护好导出的文件，并记住，关闭 `security.enabled` 不会删除已存储的扫描。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
| --- | --- |
| **安全功能已禁用。使用 /security 前，请启用 security.enabled。** | 运行 `omp config set security.enabled true`。 |
| `Security: Security scans require a Git repository` | 在 Git 仓库内启动 omp。 |
| `Security: Security scan preflight requires an active model` | 使用 `/model` 选择模型。 |
| `Security: Security scans require a stored OAuth account for <provider>` | 使用 `/login` 登录该提供商。仅有 API 密钥是不够的。或者切换到你已登录的提供商的模型。 |
| `Security: Security output directory must be outside the scanned repository` | 将 `--output` 指向仓库之外的文件夹。 |
| 计划无法启动 | 文件、模型或账号在规划后发生了变化。请重新运行 `/security plan`。 |
| **此项目尚未存储任何安全扫描。** | 此处尚无已完成或已导入的扫描。请检查 `/security status`，查看是否有正在运行的扫描。 |

<a id="related"></a>

## 相关文档

- [代码审查](./review.md)：审查变更的正确性和质量
- [哪些内容会离开你的机器](./privacy.md)：扫描会向提供商发送什么
- [提供商](./providers.md)：登录提供商
- [工具审批](./approvals.md)：控制 omp 在普通会话中可以运行什么
