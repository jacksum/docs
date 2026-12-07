---
description: "了解 omp 如何存储和加密凭据、确定优先级、加载 .env 文件，以及跨机器共享身份验证。本页介绍 omp 如何存储、加密、选择、传输和代理提供商凭据（OAuth 登录和 API 密钥）。"
---

<a id="credentials--secrets"></a>

# 凭据与密钥

<!-- translation-source -->
> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs/secrets) · [翻译说明与许可证](./translation.md)
<!-- /translation-source -->

> 了解 omp 如何存储和加密凭据、确定优先级、加载 .env 文件，以及跨机器共享身份验证。

本页介绍 omp 如何存储、加密、选择、传输和代理**提供商凭据**（OAuth 登录和 API 密钥）。如果你想在提示词和工具结果发送到模型提供商之前隐去其中的密钥，请参阅[哪些数据会离开你的机器](./privacy.md#redact-secrets-before-they-leave-your-machine)。

推荐的登录方式是在会话中使用 `/login`（或在 shell 中使用 `omp login`）。这样可以避免将密钥写入 shell 历史记录，自动刷新 OAuth 令牌，并让你在同一菜单中查看或移除账户：

```text
/login
/login anthropic
/logout anthropic
```

请仅将 API 密钥或回调 URL 粘贴到 omp 的登录提示中，切勿粘贴到聊天消息中。omp 不会将 `/login <callback-or-code>` 命令记录到输入框历史记录中。

<a id="where-credentials-live-and-encryption-at-rest"></a>

## 凭据存储位置与静态加密

未使用身份验证代理时，凭据存储在以下位置的 SQLite 数据库中：

```text
~/.omp/agent/agent.db
```

命名配置档案（`--profile`）、`PI_CODING_AGENT_DIR` 和 XDG 数据目录可以更改此文件的位置；`/login` 会在保存后打印当前使用的路径。在 POSIX 系统上，omp 创建目录时使用权限模式 `0700`，创建数据库时使用权限模式 `0600`。请使用相同的权限保护 `agent.db-wal`、`agent.db-shm` 和备份。

<a id="encrypt-credentials-with-your-os-vault-authencrypt"></a>

### 使用操作系统凭据保管库加密凭据（`auth.encrypt`）

omp 可以使用保存在操作系统凭据保管库中的 32 字节主密钥，加密 `agent.db` 中的凭据行（AES-256-GCM）：支持 macOS Keychain、Windows Credential Manager 或 Linux Secret Service 密钥环。

当 `auth.encrypt` 未设置时（默认情况）：

- 现有未加密的存储保持未加密状态；
- 现有已加密的存储保持加密状态；并且
- 如果操作系统凭据保管库无需提示即可响应，新建的存储会自动加密。无界面主机（SSH 会话、CI、无显示环境的 Linux）绝不会自动访问凭据保管库。

要显式控制加密，请在全局 `~/.omp/agent/config.yml` 中设置 `auth.encrypt`（项目配置无法更改此设置），或导出 `OMP_AUTH_ENCRYPT`：

```yaml
# ~/.omp/agent/config.yml
auth:
  encrypt: true   # or OMP_AUTH_ENCRYPT=1
```

设置 `auth.encrypt: false`（或 `OMP_AUTH_ENCRYPT=0`）会在下次启动时解密已加密的行（最后读取一次凭据保管库），之后停止使用操作系统凭据保管库。

要备份主密钥或将其复制到另一台机器：

```sh
omp auth key                           # print the base64 master key (keep secret)
omp auth key | ssh host omp auth key - # install on another machine and re-encrypt its agent.db
```

> **注意：**Google AI Ultra 登录绑定到设备专属密钥，并保留在该机器的 `agent.db` 中，即使你复制数据库或配置身份验证代理也是如此。请在每台机器上分别登录。

<a id="which-credential-wins"></a>

## 哪个凭据优先

当同一提供商存在多个凭据时，omp 按以下顺序选择第一个匹配项：

| 优先级 | 来源 | 说明 |
|---|---|---|
| 1 | `omp --api-key <key>` | 针对所选模型的提供商，仅在本次运行中覆盖凭据。避免在共享主机上使用（在 shell 历史记录和进程列表中可见）。 |
| 2 | `models.yml` 中的 `providers.<id>.apiKey` | 显式覆盖提供商凭据，通常用于自定义 `baseUrl` 或网关。其优先级有意设为高于已存储的 OAuth。 |
| 3 | 已存储的 OAuth 登录 | 自动刷新，并在多个账户之间轮换。 |
| 4 | 通过 `/login` 保存的 API 密钥 | 交互式 `/login` 密钥的优先级高于环境变量。 |
| 5 | 扩展提供商的 `apiKey` 回退 | 当扩展同时注册了 `apiKey` 引用和登录流程时使用。 |
| 6 | 提供商环境变量 | 包括从 `.env` 文件加载的值（例如 `ANTHROPIC_API_KEY`、`OPENAI_API_KEY`、`GEMINI_API_KEY`）。 |
| 7 | 其他已存储的静态 API 密钥 | 例如迁移到代理的密钥。 |

由于已存储的 `/login` 凭据优先于环境变量，导出 `ANTHROPIC_API_KEY` **不会**覆盖现有的 `/login anthropic` 会话。请先运行 `/logout anthropic`，或在 `models.yml` 中固定指定密钥。

<a id="how-env-files-are-loaded"></a>

## 如何加载 `.env` 文件

在查找提供商环境变量之前，omp 会按以下顺序加载 `.env` 文件。对于每个变量，第一个**非空**值生效：

1. 进程环境中已有的非空值
2. `<project>/.env`
3. `~/.omp/agent/.env`（当前智能体目录）
4. `~/.omp/.env`（当前配置根目录）
5. `~/.env`

空的进程变量可以由 `.env` 文件填充。在同一文件内，`OMP_*` 键也会映射到对应的 `PI_*` 名称。切勿将包含密钥的 `.env` 文件提交到源码版本控制系统。

<a id="manage-multiple-accounts-and-sign-out"></a>

## 管理多个账户与退出登录

再次运行 `/login <provider>` 可添加另一个账户、组织或工作区（例如个人 Claude Max 套餐和一个 Team 席位，或多个 ChatGPT 工作区）。omp 会自动在已存储的账户之间轮换；请参阅[速度、用量与成本](./usage.md#rotate-across-multiple-accounts)。

运行 `/logout`（或 `/logout <provider>`）可移除**一个**选定的已存储账户。`/logout` 不会取消设置环境变量、移除 `models.yml` 密钥或清除 `--api-key`；移除凭据后，如果其他来源仍然有效，omp 会告知你。

移除本地行不会撤销提供商处的令牌。如果机器丢失或密钥泄露：

1. 在提供商的安全控制台中撤销 OAuth 授权或 API 密钥（对于 Google AI Ultra，`/logout google-ai-ultra` 还在 `F5` 上提供 **Disconnect Google Account（断开 Google 账户连接）**）。
2. 使用 `/logout` 移除本地条目。
3. 重新登录或替换密钥，并在 `/login` 中验证。

<a id="copy-credentials-between-machines-omp-auth"></a>

## 在机器之间复制凭据（`omp auth`）

使用 `omp auth export` 和 `omp auth import`，将本地存储的凭据从一台机器的 `agent.db` 移至另一台机器：

```sh
# Export to a file (keep it secret and delete after import)
omp auth export > credentials.json
omp auth import credentials.json

# Or copy directly over SSH without writing a file
omp auth export | ssh devbox omp auth import -
```

`omp auth import` 会合并到目标存储中：导入的 OAuth 登录会替换同一账户的现有登录，导入的 API 密钥会替换该提供商已存储的 API 密钥，其他所有凭据保持不变。这两个命令都仅操作本地 `agent.db`，并且在配置了身份验证代理时会拒绝运行。

> **警告：**`omp auth export` 会输出有效密钥，包括 OAuth 刷新令牌。对于使用时会轮换刷新令牌的提供商，只有最新的令牌会被接受。一旦第二台机器刷新令牌，原机器可能会退出登录。要在多台机器之间共享有效的 OAuth 账户且避免令牌冲突，请改用身份验证代理。

<a id="share-credentials-across-machines-omp-auth-broker"></a>

## 跨机器共享凭据（`omp auth-broker`）

当多台受信任的机器需要共享同一个账户池，并将 OAuth 刷新令牌保留在一台主机上时，请使用 `omp auth-broker`。

在代理主机上：

```sh
omp auth-broker login anthropic
omp auth-broker serve                # default bind: 127.0.0.1:8765
omp auth-broker token                # print the bearer token
```

对于 OAuth 浏览器回调必须到达你笔记本电脑的远程代理主机，请通过 SSH 隧道转发回调：

```sh
omp auth-broker login anthropic --via=user@broker
```

仅通过私有网络（例如 Tailscale 或 WireGuard）暴露代理，或将其置于终止 TLS 的反向代理之后，因为代理使用明文 HTTP。

在每台客户端机器上，通过环境变量或全局 `~/.omp/agent/config.yml` 将 omp 指向代理（项目配置绝不能重定向凭据）：

```sh
export OMP_AUTH_BROKER_URL="https://auth.example.internal"
export OMP_AUTH_BROKER_TOKEN="<broker-token>"
omp auth-broker status
```

代理的关键行为：

- **信任边界：**客户端会收到 API 密钥和 OAuth **访问**令牌，以便直接调用提供商；OAuth **刷新**令牌保留在代理上。客户端会在 `~/.omp/cache/auth-broker-snapshot.enc` 缓存短期有效的加密快照。
- **故障时关闭：**如果设置了 `auth.broker.url` 但未设置令牌，启动会失败，而不是静默回退到本地 `agent.db`。
- **迁移与轮换：**使用 `omp auth-broker migrate --from-local` 上传现有本地凭据（根据需要添加 `--include-oauth` 或 `--include-env`）。使用 `omp auth-broker token --regenerate` 轮换代理的 Bearer 令牌，然后重启代理并更新客户端。

<a id="proxy-requests-without-sharing-tokens-omp-auth-gateway"></a>

## 在不共享令牌的情况下代理请求（`omp auth-gateway`）

当信任程度较低的客户端（容器、CI 运行器、辅助工具）需要调用模型，但不应收到提供商 API 密钥或 OAuth 令牌时，请使用 `omp auth-gateway`。

<a id="network-gateway-serve"></a>

### 网络网关（`serve`）

网络网关位于身份验证代理之前，提供 OpenAI、Anthropic、Responses、pi-native、图像、语音、转录、嵌入、重排序和 Spotlight 路由：

```sh
omp auth-gateway serve               # default bind: 127.0.0.1:4000
omp auth-gateway token               # print or --regenerate the gateway bearer
omp auth-gateway check               # verify broker credentials
```

要为特定工具或 CI 作业签发受限令牌，请传入 `--clients=<file>`，其中包含 SHA-256 令牌摘要（`tokenSha256`）、允许的 `models`，以及可选的 `accounts`（来自 `omp usage accounts` 的身份键）：

```json
{
  "ci": {
    "tokenSha256": "<hex-sha256-of-client-token>",
    "models": ["anthropic/claude-opus-5-5", "openai-codex/*"],
    "accounts": {
      "anthropic": ["email:ci@example.com|org:org-team"]
    }
  }
}
```

客户端令牌不能查询 `/v1/usage`，不能使用未列出的模型或账户，并且每 10 秒重新加载一次，无需重启网关。

<a id="local-parent-process-gateway-stdio"></a>

### 本地父进程网关（`stdio`）

对于单个受信任的本地父进程（编辑器、脚本或辅助工具），运行：

```sh
omp auth-gateway stdio
```

`stdio` 不需要端口、Bearer 令牌或身份验证代理，它从 `stdin` 读取 JSON 行请求，并使用 omp 自身的凭据、`models.yml` 和模型角色（包括 `@role` 选择器和 `retry.fallbackChains`）。

<a id="settings"></a>

## 设置

| 设置 | 默认值 | 作用 |
|---|---|---|
| `auth.encrypt` | 未设置 | 强制使用操作系统凭据保管库（`true`、`false` 或 `OMP_AUTH_ENCRYPT`）对 `agent.db` 凭据进行 AES-256-GCM 加密。仅限全局设置。 |
| `auth.broker.url` | 未设置 | 共享 `omp auth-broker serve` 实例的 URL（`OMP_AUTH_BROKER_URL`）。仅限全局设置。 |
| `auth.broker.token` | 未设置 | 身份验证代理的 Bearer 令牌（`OMP_AUTH_BROKER_TOKEN`）。仅限全局设置。 |
| `auth.unpausedProviders` | `[]` | 重新启用因账户风险而暂停的提供商。仅限全局设置。 |

<a id="troubleshooting"></a>

## 故障排查

| 症状 | 解决方法 |
|---|---|
| 导出的 API 密钥被忽略 | 已存储的 `/login` 账户、`models.yml` 密钥或 `--api-key` 优先于环境变量。运行 `/logout <provider>` 或检查 `/login`，查看当前生效的来源。 |
| 执行 `/logout` 后，提供商仍处于已认证状态 | 你还有另一个已存储账户、已导出的环境变量、`.env` 条目或 `models.yml` 密钥。查看 `/logout` 之后的消息，了解剩余来源。 |
| `omp auth export` 拒绝运行 | 已配置身份验证代理；凭据位于代理主机上，而不是本地 `agent.db` 中。在代理主机上运行 `omp auth export`，或清除 `auth.broker.url`。 |
| 浏览器 OAuth 回调在远程机器上失败 | 使用提供商的设备流程（例如 `/login openai-codex-device`），在提示时粘贴回调 URL 或代码，或使用 `omp auth-broker login <provider> --via=user@host`。 |
| 代理客户端无法启动 | 运行 `omp auth-broker status`。确认 URL 可访问，且 `OMP_AUTH_BROKER_TOKEN` 与正在运行的代理匹配（执行 `--regenerate` 后重启代理）。 |

<a id="related"></a>

## 相关内容

- [提供商](./providers.md)：各提供商的登录步骤、套餐路由和注意事项。
- [哪些数据会离开你的机器](./privacy.md)：密钥隐去（`secrets.yml`）和出站网络流量。
- [环境变量](./env.md)：每个提供商和身份验证设置的确切环境变量名称。
- [速度、用量与成本](./usage.md)：账户轮换、用量限制和 `omp usage accounts`。
