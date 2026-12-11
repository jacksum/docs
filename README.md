# docs-translate

本站收录 Pi 和 Oh My Pi 的非官方简体中文文档：

- [OMP 文档](./projects/omp/docs/index.md)：[omp.sh/docs](https://omp.sh/docs) 官网文档的全量翻译，范围与来源见[翻译说明](./projects/omp/docs/translation.md)。
- [Pi 文档](./projects/pi/docs/index.md)：版本依据见[翻译说明](./projects/pi/docs/translation.md)。

## 本地开发

需要 Node.js 22.12.0 或更高版本。

```sh
npm ci
npm run dev
```

`npm run dev` 启动 Rspress，并监听项目正文和公共资源，将改动同步到生成的站点内容。修改项目注册信息后重启开发服务。

发布前运行：

```sh
npm test
npm run build
npm run verify:build
npm run preview
```

构建包含配置类型检查与译文校验。可单独运行 `npm run typecheck` 或 `npm run verify`；`npm run verify -- pi` 仅检查 Pi。

## 目录

| 目录 | 用途 |
|---|---|
| `projects/` | 项目注册信息及各项目独立的正文、原文快照、来源和翻译清单 |
| `site/` | 文档选择首页和共享的稳定 URL 公共资源 |
| `theme/` | Rspress 主题、文档切换组件、样式和搜索链接处理 |
| `scripts/` | 站点组装、来源同步、翻译导入、导航和校验工具 |
| `.github/` | GitHub Pages 构建与发布流程 |
| `.rspress-content/` | 自动组装的 Rspress 内容根，忽略入库，不手改 |
| `doc_build/` | 发布产物，忽略入库 |

## 项目与路由

`projects/registry.mjs` 注册项目 ID、来源类型、显示信息、发布路径、图标和入口。每个项目使用相同目录结构：

```text
projects/<id>/
  docs/
  upstream/
  source-manifest.json
  translation-manifest.json
```

清单中的文件路径相对于各项目目录。`scripts/prepare-site.mjs` 根据注册信息组装 `.rspress-content/`；`rspress.config.ts` 以它为内容根。正文只有 `projects/<id>/docs/` 一份维护来源。

源码目录与网址独立：OMP 使用 `/docs/omp/`，Pi 使用 `/docs/pi/`，`/docs/` 为文档选择首页。生成内容分别位于 `.rspress-content/omp/` 和 `.rspress-content/pi/`。侧边栏由 Rspress 原生读取各项目 `_meta.json`，支持目录顺序和标签的热更新；文档切换组件按当前路径选择标题、图标和链接。

新增项目时，建立上述目录并注册独立发布路径。校验通过 `scripts/verify.mjs` 按 `sourceType` 分派到 `scripts/adapters/`。现有适配器分别处理 OMP 官网与 Pi 发行版文档格式；不同来源格式需新增适配器，不能仅改项目名称。站点组装、首页入口、主题、许可证保留及产物检查共用项目注册信息。首页按钮由注册表生成，`site/index.md` 只维护页面文案。

## 同步 OMP 官网

以下命令仅处理 `projects/omp/`。

```sh
npm run check:upstream
npm run sync:upstream
```

检查命令不修改快照。同步命令先下载全部页面，再暂存并替换原文与清单；下载失败保留原状态，替换失败则回滚。写入期间使用项目内的 `.sync-lock` 防止冲突。若异常中断留下锁或备份，先确认没有同步进程并核对备份再处理，不直接删除恢复数据。

同步后，根据差异翻译新增和变更页面，将译文存入临时目录，文件名与官网 slug 一致；保留 Markdown 结构与代码。

```sh
node scripts/import-translations.mjs <译文目录> install
```

省略 `install` 可导入全部页面。导入工具补齐简介、兼容锚点和中文内部链接，并更新翻译清单与导航。删除页面需确认范围后移除对应译文。分组名称在 `scripts/navigation.mjs` 中维护；运行 `npm run navigation` 重新生成 OMP 导航。

## 同步 Pi 发行版

`projects/pi/source-manifest.json` 记录发行版、提交 ID、原文路径与哈希；`translation-manifest.json` 记录译文对应的原文哈希。

对比目标发行版的 `packages/coding-agent/docs/`，翻译差异并补齐新增页面，同步两份清单、原文快照、Pi 导航、翻译说明及注册信息中的版本。本站补充示例的例外记录在来源清单的 `codeAdaptation` 中。段落拆分、行内代码格式和链接锚点等已审阅差异记录在 `structureAdaptation` 中；校验逐项核对这些例外，仍会拒绝额外的遗漏或修改。

## 页面元数据

页面通过 [description frontmatter](https://rspress.rs/api/config/config-frontmatter#description) 提供内容简介，用于页面元信息和搜索摘要；翻译声明只放在各项目侧边栏首项的翻译说明中。

```sh
npm run metadata -- omp
```

省略项目 ID 可为所有项目补齐缺失简介，已有非空简介保持不变。OMP 校验要求简介为 50-160 字符纯文本。机械校验不能代替语义审校。

## 发布与许可

推送到 `main` 或手动触发 GitHub Actions 后，工作流安装依赖、运行测试、构建并检查产物，再将 `doc_build/` 发布到 GitHub Pages。Pages 发布来源需设为 **GitHub Actions**。

各项目的上游许可证保存在 `upstream/LICENSE`，翻译说明保留对应版权声明。构建按页面所属项目将许可证写入 HTML 和 Markdown 导出。仓库根 [LICENSE](./LICENSE) 独立保留。
