---
description: "启用记忆，让 omp 将决策、约定和偏好从一个会话延续到下一个会话。记忆让 omp 能够跨会话记住信息：这个仓库如何构建、你上周做了什么决定、你希望如何进行审查。"
---

<a id="memory"></a>

# 记忆

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/memory) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 启用记忆，让 omp 将决策、约定和偏好从一个会话延续到下一个会话。

记忆让 omp 能够跨会话记住信息：这个仓库如何构建、你上周做了什么决定、你希望如何进行审查。没有记忆时，每个新会话都只从你的[上下文文件](./context-files.md)开始，没有其他信息。

记忆默认关闭。它与相邻功能的区别在于由谁写入，以及保留多久：

| 功能 | 由谁写入 | 保留时间 |
| --- | --- | --- |
| [上下文文件](./context-files.md) | 你 | 直到你编辑它们 |
| [上下文压缩](./context.md) | omp，用于缩短一个长会话 | 仅限该会话 |
| 记忆 | omp，根据你过去的会话写入 | 跨会话保留 |

<a id="turn-memory-on"></a>

## 启用记忆

选择一个后端。后端是 omp 用来记忆的存储位置和方法。

```sh
omp config set memory.backend sharpshooter
```

你也可以在 `/settings` 的 **Memory** 选项卡中选择后端。要仅为一个仓库使用某个后端，请在该仓库的 `.omp/config.yml` 中设置相同的键。参见[设置](./settings.md)。

然后照常工作。在之后的会话中，运行 `/memory`，查看 omp 现在会向每个新会话带入哪些内容。

<a id="choose-a-backend"></a>

## 选择后端

| 你的需求 | 使用 | 存储位置 |
| --- | --- | --- |
| 简短、易读地记录你在项目中做出的决策 | `sharpshooter` | 你机器上的文件，按项目存储 |
| 可搜索的记忆，能够逐项添加、更正和遗忘 | `mnemopi` | 你机器上的数据库 |
| 无需你付出任何精力即可生成的历史会话摘要 | `local` | 你机器上的文件，按项目存储 |
| 存储在服务器上的记忆，可跨机器或与团队共享 | `hindsight` | 你的 Hindsight 服务器 |
| 不使用记忆 | `off`（默认） | 不存储任何内容 |

同一时间只有一个后端处于活动状态。切换后端不会在后端之间迁移记忆，关闭后端也不会删除它已存储的内容。

### Sharpshooter

Sharpshooter 为每个项目维护三个简短文件，分别记录架构决策、产品决策和风格决策。它会读取你输入的提示词，并记录其中具有长期价值的选择：决策、约束、你否决的方案、更正。它每隔几分钟就会将新笔记合并到这三个文件中。该项目的新会话启动时，上下文中就会包含这些文件。

它适合那些重要知识在于你做了什么决定，而不是每次会话发生了什么的项目。它不需要服务器。

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `sharpshooter.model` | 未设置 | 用于提取和合并决策的模型。未设置时使用 `smol` [角色](./roles.md)。 |
| `sharpshooter.minPromptLength` | `16` | 不检查字符数少于此值的提示词。降低此值可捕获“选项 2”之类的简短回答。 |
| `sharpshooter.intervalMinutes` | `5` | 将笔记合并到文件的最短间隔。 |

`/memory queue` 会列出等待合并的笔记。`/memory sync` 会立即合并这些笔记。

### Mnemopi

Mnemopi 是存储在本地数据库中的可搜索记忆。会话开始时，omp 会召回与你的第一条提示词相符的记忆。在你工作时，它会在后台保存已完成的轮次。你也可以用自然语言告诉 omp 要记住什么、忘记什么。

默认情况下，每个项目都有自己的记忆。`mnemopi.scoping` 可以改变这一点：

| 值 | 行为 |
| --- | --- |
| `per-project`（默认） | 每个项目文件夹都有自己的记忆。不共享任何内容。 |
| `per-project-tagged` | omp 写入项目记忆，并从项目记忆和共享的全局记忆中召回信息。 |
| `global` | 所有项目共用一份记忆。 |

Mnemopi 运行本地嵌入模型，按语义进行搜索。它还会使用你的 `memory` 角色中的模型提取事实，因此会话文本会发送给该模型的提供商。将 `mnemopi.llmMode` 设置为 `none` 可跳过这一步。

### Local

本地后端在 omp 启动时于后台读取你过去的会话，提取值得保留的内容，并为项目编写摘要。该项目的下一个会话启动时，上下文中就会包含这份摘要。

它是批量生成的摘要，而不是可搜索的存储。你不能要求它记住或忘记某一条事实。它使用你平时使用的模型读取历史会话，因此这些会话的文本会再次发送给你的模型提供商。

本地后端需要等会话静置一段时间后才会读取它，因此今天工作的记忆会出现在之后的会话中，而不会立即出现。

### Hindsight

Hindsight 将记忆存储在你运行或有权访问的 [Hindsight](https://hindsight.vectorize.io/) 服务器上。服务器将记忆归入不同的记忆库。

```yaml
memory:
  backend: hindsight
hindsight:
  apiUrl: http://localhost:8888
```

如果服务器需要令牌，请设置 `hindsight.apiToken` 或 `HINDSIGHT_API_TOKEN` 环境变量。

omp 会在会话的第一轮召回记忆，并且每隔几个轮次就将已完成的对话轮次发送到服务器。你的提示词和 omp 的回复会离开你的机器，发送到该服务器。

| 设置 | 默认值 | 作用 |
| --- | --- | --- |
| `hindsight.apiUrl` | `http://localhost:8888` | 服务器地址。 |
| `hindsight.apiToken` | 未设置 | 服务器需要时使用的令牌。`HINDSIGHT_API_TOKEN` 也可设置此令牌。 |
| `hindsight.scoping` | `per-project-tagged` | `per-project-tagged` 共用一个记忆库，并为每个项目的记忆添加标签。`per-project` 为每个项目分配独立的记忆库。`global` 使用一个记忆库，不区分项目。 |
| `hindsight.autoRecall` | `true` | 在第一轮召回记忆。 |
| `hindsight.autoRetain` | `true` | 将已完成的轮次发送到服务器。 |

Hindsight 还会保留心智模型，即服务器持续维护的摘要，例如关于你偏好的摘要。使用 `/memory mm` 管理它们：

| 命令 | 效果 |
| --- | --- |
| `/memory mm list` | 列出心智模型 |
| `/memory mm show <id>` | 显示一个心智模型 |
| `/memory mm refresh [id]` | 刷新一个心智模型，或刷新所有自动刷新的心智模型 |
| `/memory mm history <id>` | 显示一个心智模型的变化 |
| `/memory mm seed` | 创建缺失的内置心智模型 |
| `/memory mm delete <id>` | 从服务器删除一个心智模型 |
| `/memory mm reload` | 将心智模型重新加载到当前会话中 |

<a id="tell-omp-what-to-remember"></a>

## 告诉 omp 要记住什么

使用 `mnemopi` 或 `hindsight` 时，用普通提示词即可：

```text
Remember that this repository uses pnpm and Node 22.
```

```text
Before changing authentication, recall why we rejected session cookies.
```

```text
What have you learned about how I review pull requests?
```

使用 `sharpshooter` 时，在提示词中陈述决策即可。无需明确要求，omp 就会记录它：

```text
We will not add an ORM. Keep all queries in plain SQL under db/queries.
```

`local` 后端无法按要求保存单条事实。它从已结束的会话中学习。

记忆是背景知识，不是指令。当记忆与你当前的提示词或眼前的代码不一致时，omp 会遵循提示词和代码。

<a id="see-what-omp-remembers"></a>

## 查看 omp 记住了什么

| 命令 | 显示内容 |
| --- | --- |
| `/memory` 或 `/memory view` | omp 添加到当前会话中的记忆 |
| `/memory stats` | 活动后端的统计信息（如果有） |
| `/memory diagnose` | 活动后端的诊断信息（如果有） |
| `/memory queue` | 等待合并的笔记（仅限 `sharpshooter`） |

如果 `/memory` 回答 **记忆载荷为空（记忆后端已关闭、已禁用或没有可用记忆）。**，则表示后端已关闭，或尚无此项目的记忆。

<a id="update-memory-now"></a>

## 立即更新记忆

`/memory sync` 会立即运行活动后端的维护任务。`/memory enqueue` 执行相同的工作；`/memory rebuild` 是它的另一个名称。

| 后端 | 作用 |
| --- | --- |
| `sharpshooter` | 立即将待处理笔记合并到决策文件中。 |
| `mnemopi` | 保存当前会话并整理已存储的记忆。 |
| `hindsight` | 发送所有仍在等待的内容，包括当前会话。 |
| `local` | 标记项目需要生成新摘要。摘要将在下次启动 omp 时生成。 |

<a id="forget-memories"></a>

## 遗忘记忆

要忘记某件事，直接提出要求即可。这适用于 `mnemopi`：

```text
Forget the memory that says releases happen on Fridays. That policy was retired.
```

如果描述可能匹配多条记忆，请先让 omp 显示候选项。

要忘记活动后端为当前项目保存的所有内容，请运行：

```text
/memory clear
```

> **警告：** `/memory clear` 会立即删除，不会请求确认。`/memory reset` 是同一个命令。

| 后端 | `/memory clear` 删除的内容 |
| --- | --- |
| `sharpshooter` | 项目的决策文件和待处理笔记 |
| `mnemopi` | 当前作用域中已存储的记忆 |
| `local` | 项目的摘要和已保存的经验 |
| `hindsight` | 仅删除当前会话的本地副本。服务器上的记忆会保留。请在 Hindsight 服务器上删除它们。 |

清除记忆绝不会删除你的会话历史。会话已经召回的记忆也会保留在该会话的记录中。

<a id="limits"></a>

## 限制

- 记忆不能替代上下文文件。将 omp 必须始终遵守的规则放在[上下文文件](./context-files.md)中。
- 记忆可能过时。记住的某项决策可能在保存后已发生变化。
- 子智能体使用主会话的记忆。它们不会建立自己的记忆。
- omp 会在存储记忆前过滤常见的机密信息模式，但不要要求它记住机密信息。
- 当其他程序通过 RPC 或 ACP 运行 omp 时，记忆初始为关闭状态，除非该程序将其启用。

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
| --- | --- |
| **记忆后端已关闭，没有可显示的内容。** | 设置 `memory.backend`。 |
| **本地后端不支持记忆队列。** | 只有 `sharpshooter` 有队列。该消息会指出当前活动的后端。 |
| **当前会话未启用 Hindsight 后端。** | `/memory mm` 需要 `memory.backend: hindsight`。 |
| Sharpshooter 不记录简短回答中的任何内容 | 降低 `sharpshooter.minPromptLength`。 |
| 工作一天后，本地后端仍未显示任何内容 | 它只会读取已闲置数小时的会话，并在启动时生成摘要。请稍后启动新会话。 |
| omp 不断使用过时的事实 | 要求它忘记或更正记忆（`mnemopi`），或运行 `/memory clear`。 |

<a id="related"></a>

## 相关内容

- [上下文文件](./context-files.md)：你自己编写的指令
- [上下文与上下文压缩](./context.md)：让一个长会话保持在其上下文窗口之内
- [技能](./skills.md)：可复用的操作手册，包括 omp 学会的操作手册
- [哪些内容会离开你的机器](./privacy.md)：会话文本的去向
