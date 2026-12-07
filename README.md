# OMP 中文文档

[omp.sh/docs](https://omp.sh/docs) 官网文档的非官方简体中文全量翻译。翻译范围、来源与许可证见[翻译说明](./docs/translation.md)。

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
| `docs/` | 中文文档与站点静态资源 |
| `upstream/` | 官网 Markdown 原文、文档目录和站点地图快照 |
| `scripts/` | 原文同步、译文导入和校验工具 |
| `.github/` | GitHub Pages 构建与发布流程 |

## 同步官网

检查官网正文、页面增删及目录分组、顺序、标签和简介是否变化，不修改原文快照：

```sh
npm run check:upstream
```

同步原文快照与来源清单：

```sh
npm run sync:upstream
```

根据 Git 差异翻译新增或变更页面，将完整译文放入临时目录，文件名与官网页面的 slug 一致。保留全部 Markdown 结构和代码，不添加翻译声明或手工修改兼容锚点。导入工具会补齐页面简介元数据、添加原文标题兼容锚点，并将官网内部链接转换为中文链接。翻译声明仅保留在目录末尾的[翻译说明](./docs/translation.md)。

导入指定页面，例如 `install`：

```sh
node scripts/import-translations.mjs <译文目录> install
```

省略页面名可导入全部页面。导入工具先校验所有输入，再写入文档和翻译版本清单。官网删除页面时，需确认范围并移除对应译文。发布前运行测试、构建和产物检查。

`npm run verify` 核对来源清单、翻译覆盖、原文哈希、Markdown 结构、代码原样保留和内部锚点。它不能代替语义审校。原文发生变更而译文版本未同步时，构建会失败。

## 导航组织

站点使用 Rspress 原生的 `_meta.json` 和 `_nav.json` 组织导航，侧边栏采用分组标题与平级文章。官网分组和文章顺序来自来源清单，文章名称使用各页标题；不在 Rspress 配置中重复维护侧边栏。

同步官网目录后，运行以下命令生成导航；导入译文时也会自动生成：

```sh
npm run navigation
```

构建会校验导航是否与来源清单一致。分组中文名和顶部入口在导航生成脚本中维护，生成的 JSON 文件不单独手改。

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

上游版权声明与 MIT 许可文本保存在 [LICENSE](./LICENSE)。
