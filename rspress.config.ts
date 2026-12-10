import { readFile, readdir, writeFile, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig } from '@rspress/core';
import manifest from './source-manifest.json';
import remarkPageDescription from './scripts/remark-page-description.mjs';
import { documentationSidebar } from './scripts/sidebar.mjs';

export default defineConfig({
  root: 'docs',
  title: 'Pi / OMP 中文文档',
  description: 'Pi 与 Oh My Pi 的非官方简体中文文档。',
  lang: 'zh',
  base: '/docs/',
  siteOrigin: 'https://jacksum.github.io',
  outDir: 'doc_build',
  logo: '/omp-official.svg',
  icon: '/omp-official.svg',
  logoText: 'Pi / OMP 中文文档',
  globalStyles: resolve('theme.css'),
  route: { cleanUrls: false },
  // Rspress's heading-only checker cannot see HTML aliases. Both verify scripts check them.
  markdown: {
    link: { checkDeadLinks: true, checkAnchors: false },
    remarkPlugins: [[remarkPageDescription, { slugs: manifest.pages.map(({ slug }) => slug) }]],
  },
  search: { searchHooks: resolve('search-hooks.mjs') },
  themeConfig: {
    nav: [],
    sidebar: { '/': documentationSidebar(), '/pi/': documentationSidebar('pi') },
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
      async function retainLicense(directory: string, notice: string): Promise<void> {
        for (const entry of await readdir(directory, { withFileTypes: true })) {
          const path = resolve(directory, entry.name);
          if (entry.isDirectory()) {
            const childNotice = directory === resolve(outDir) && entry.name === 'pi'
              ? (await readFile('docs/pi/translation.md', 'utf8')).match(/```text\r?\n(MIT License[\s\S]*?)\r?\n```/)?.[1]
              : notice;
            if (!childNotice) throw new Error('Missing Pi license');
            await retainLicense(path, childNotice);
          } else if (entry.name.endsWith('.html')) {
            const html = await readFile(path, 'utf8');
            if (!html.includes('</head>')) throw new Error(`Missing HTML head: ${path}`);
            await writeFile(path, html.replace('</head>', `<!--\n${notice}\n-->\n</head>`));
          } else if (entry.name.endsWith('.md')) {
            const markdown = await readFile(path, 'utf8');
            if (!markdown.includes(notice)) {
              await writeFile(path, `${markdown.trimEnd()}\n\n## 上游许可证\n\n\`\`\`text\n${notice}\n\`\`\`\n`);
            }
          }
        }
      }
      await retainLicense(resolve(outDir), license);
      await copyFile('LICENSE', resolve(outDir, 'LICENSE'));
    },
  }],
});
