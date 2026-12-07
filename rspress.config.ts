import { readFile, readdir, writeFile, copyFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from '@rspress/core';
import manifest from './source-manifest.json';
import remarkPageDescription from './scripts/remark-page-description.mjs';

const groupTitles: Record<string, string> = {
  'Get started': '开始使用',
  'Using omp': '使用 omp',
  'Sessions & context': '会话与上下文',
  'Models & accounts': '模型与账户',
  'Tools & capabilities': '工具与能力',
  'Agents & collaboration': '智能体与协作',
  'Safety & privacy': '安全与隐私',
  Customize: '自定义',
  'Build & integrate': '开发与集成',
  'Reference & help': '参考与帮助',
};
const pages = new Map(manifest.pages.map((page) => [page.slug, page]));
const title = (slug: string) => {
  const page = pages.get(slug)!;
  try {
    return readFileSync(page.target, 'utf8').match(/^# (.+)$/m)?.[1] ?? page.title;
  } catch {
    return page.title;
  }
};

export default defineConfig({
  root: 'docs',
  title: 'OMP 中文文档',
  description: 'omp.sh/docs 官网文档的非官方简体中文全量翻译。',
  lang: 'zh',
  base: '/docs/',
  siteOrigin: 'https://jacksum.github.io',
  outDir: 'doc_build',
  logo: '/omp.svg',
  icon: '/omp.svg',
  logoText: 'OMP 中文文档',
  globalStyles: resolve('theme.css'),
  route: { cleanUrls: false },
  // Rspress's heading-only checker cannot see HTML aliases. Both verify scripts check them.
  markdown: {
    link: { checkDeadLinks: true, checkAnchors: false },
    remarkPlugins: [[remarkPageDescription, { slugs: manifest.pages.map(({ slug }) => slug) }]],
  },
  search: { searchHooks: resolve('search-hooks.mjs') },
  themeConfig: {
    nav: [
      { text: '快速入门', link: '/quickstart' },
      { text: '翻译说明', link: '/translation' },
      { text: '官网原文', link: 'https://omp.sh/docs' },
    ],
    sidebar: {
      '/': [
        ...manifest.groups.map((group) => ({
          text: groupTitles[group.title] ?? group.title,
          collapsed: false,
          items: group.pages.map((slug) => ({ text: title(slug), link: slug === 'index' ? '/' : `/${slug}` })),
        })),
        { text: '翻译说明与许可证', link: '/translation' },
      ],
    },
    socialLinks: [{ icon: 'github', mode: 'link', content: 'https://github.com/jacksum/docs' }],
    lastUpdated: false,
  },
  plugins: [{
    name: 'retain-upstream-license',
    async afterBuild({ outDir = 'doc_build' }, isProd) {
      if (!isProd) return;
      const license = (await readFile('LICENSE', 'utf8')).trimEnd();
      if (license.includes('-->')) throw new Error('Cannot embed license as an HTML comment');
      // Rspress's 404 HTML includes a Markdown alternate even without a source page.
      await writeFile(resolve(outDir, '404.md'), '# 页面不存在\n\n[返回文档首页](./index.html)。\n');
      for (const file of await readdir(outDir)) {
        const path = resolve(outDir, file);
        if (file.endsWith('.html')) {
          const html = await readFile(path, 'utf8');
          if (!html.includes('</head>')) throw new Error(`Missing HTML head: ${file}`);
          await writeFile(path, html.replace('</head>', `<!--\n${license}\n-->\n</head>`));
        } else if (file.endsWith('.md')) {
          const markdown = await readFile(path, 'utf8');
          await writeFile(path, `${markdown.trimEnd()}\n\n## 上游许可证\n\n\`\`\`text\n${license}\n\`\`\`\n`);
        }
      }
      await copyFile('LICENSE', resolve(outDir, 'LICENSE'));
    },
  }],
});
