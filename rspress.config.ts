import { readFile, readdir, writeFile, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig } from '@rspress/core';
import manifest from './source-manifest.json';
import remarkPageDescription from './scripts/remark-page-description.mjs';

export default defineConfig({
  root: 'docs',
  title: 'OMP 中文文档',
  description: 'omp.sh/docs 官网文档的非官方简体中文全量翻译。',
  lang: 'zh',
  base: '/docs/',
  siteOrigin: 'https://jacksum.github.io',
  outDir: 'doc_build',
  logo: '/omp-official.svg',
  icon: '/omp-official.svg',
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
