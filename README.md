# Pi / OMP 中文文档

本站收录 Pi 和 Oh My Pi 的非官方简体中文文档：

- [OMP 文档](./docs/index.md)：[omp.sh/docs](https://omp.sh/docs) 官网文档的全量翻译，范围、来源与许可证见[OMP 翻译说明](./docs/translation.md)。
- [Pi 文档](./docs/pi/index.md)：v1.9.0 文档快照，发布路径为 `/docs/pi/`，来源与许可证见[Pi 翻译说明](./docs/pi/translation.md)。

## 本地开发

需要 Node.js 22.12.0 或更高版本。

```sh
npm ci
npm run dev
```

构建并检查发布产物：

```sh
npm test
npm run build
npm run verify:build
npm run preview
```

构建会先对 Rspress 配置执行类型检查，也可单独运行 `npm run typecheck`。站点使用 `/docs/` 作为基础路径，本地访问地址以命令输出为准。

## 目录

| 目录 | 用途 |
|---|---|
| `docs/` | OMP 中文文档、Pi 版本快照与站点静态资源 |
| `upstream/` | OMP 官网与 Pi 版本文档原文、文档目录和站点地图快照 |
| `scripts/` | 原文同步、译文导入、导航生成和校验工具 |
| `shared/` | 文档切换组件与项目入口配置 |
| `theme/` | 按当前文档显示标题、图标和顶部链接的 Rspress 主题 |
| `.github/` | GitHub Pages 构建与发布流程 |

## 同步 OMP 官网

以下同步、导入和导航生成命令维护 OMP 文档，不覆盖 `docs/pi/` 中的 Pi 快照。

检查官网正文、页面增删及目录分组、顺序、标签和简介是否变化，不修改原文快照：

```sh
npm run check:upstream
```

同步原文快照与来源清单：

```sh
npm run sync:upstream
```

根据 Git 差异翻译新增或变更页面，将完整译文放入临时目录，文件名与官网页面的 slug 一致。保留全部 Markdown 结构和代码，不添加翻译声明或手工修改兼容锚点。导入工具会补齐页面简介元数据、添加原文标题兼容锚点，并将官网内部链接转换为中文链接。翻译声明仅保留在侧边栏首项的[翻译说明](./docs/translation.md)。

导入指定页面，例如 `install`：

```sh
node scripts/import-translations.mjs <译文目录> install
```

省略页面名可导入全部页面。导入工具先校验所有输入，再写入文档和翻译版本清单。官网删除页面时，需确认范围并移除对应译文。发布前运行测试、构建和产物检查。

`npm run verify` 核对来源清单、翻译覆盖、原文哈希、Markdown 结构、代码原样保留和内部锚点。它不能代替语义审校。原文发生变更而译文版本未同步时，构建会失败。

## Pi 版本同步

Pi 的版本依据集中在 `pi-source-manifest.json`，记录上游发行版、提交 ID、页面路径和原文 SHA-256。对应原文及官方目录保存在 `upstream/pi/`，译文保存在 `docs/pi/`。

升级时，对比目标发行版的 `packages/coding-agent/docs/`，翻译变更页面并补齐新增页面，再同步原文快照、来源清单、Pi 导航、翻译说明和切换框版本。保留原文锚点与代码；本站补充示例的差异及校验值记录在来源清单的 `codeAdaptation` 中。运行测试、构建和产物检查后发布。

## 导航组织

站点侧边栏使用各目录的 `_meta.json` 作为单一来源，采用分组标题与平级文章。构建配置通过 `scripts/sidebar.mjs` 分别生成 OMP 和 Pi 的路由侧边栏。OMP 的分组和文章顺序来自来源清单，文章名称使用各页标题。

同步官网目录后，运行以下命令生成导航；导入译文时也会自动生成：

```sh
npm run navigation
```

构建会校验 OMP 导航是否与来源清单一致。OMP 分组中文名在导航生成脚本中维护，生成的 JSON 文件不单独手改。

顶部「切换文档」下拉框在 Pi 和 OMP 之间切换，标题、图标、侧边栏、「快速入门」和「官网原文」随当前路径显示。项目入口集中配置在 `shared/projects.mjs`；`theme/index.tsx` 为桌面和手机菜单提供对应链接。根 `_nav.json` 保持空数组，避免重复显示静态入口。

## 页面元数据

每个页面通过 [Rspress `description` frontmatter](https://rspress.rs/api/config/config-frontmatter#description)提供 50-160 字符的纯文本简介，用于页面元信息和搜索摘要。简介根据该页译文的标题简介、开头正文或章节标题生成，不使用翻译声明代替页面内容。

为缺少简介的页面补齐元数据：

```sh
npm run metadata
```

已有非空 `description` 不会被覆盖，可按内容手动审校。构建前校验会检查元数据格式和长度；产物检查会确认 HTML 与搜索索引使用同一份简介。

## 发布

推送到 `main` 或手动触发 GitHub Actions 后，工作流安装锁定依赖、运行测试、检查配置类型、构建并检查产物，再将 `doc_build/` 发布到 GitHub Pages。仓库的 Pages 发布来源需设置为 **GitHub Actions**。

## 许可

OMP 上游版权声明与 MIT 许可文本保存在 [LICENSE](./LICENSE)。Pi 上游版权声明与 MIT 许可文本保存在 [Pi 翻译说明](./docs/pi/translation.md)。构建产物按所属文档保留对应的许可文本。
