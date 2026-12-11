import { readFile, readdir, writeFile, copyFile } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';
import { defineConfig } from '@rspress/core';
import { projects, projectForPath } from './projects/registry.mjs';
import { projectLicense, publishedPages, siteRoot } from './scripts/projects.mjs';
import { prepareSite } from './scripts/prepare-site.mjs';
import remarkPageDescription from './scripts/remark-page-description.mjs';
import { documentationSidebar } from './scripts/sidebar.mjs';

prepareSite();
const defaultProject = projects[0];

export default defineConfig({
  root: siteRoot,
  title: 'Pi / OMP 中文文档',
  description: 'Pi 与 Oh My Pi 的非官方简体中文文档。',
  lang: 'zh',
  base: '/docs/',
  siteOrigin: 'https://jacksum.github.io',
  outDir: 'doc_build',
  logo: defaultProject.icon,
  icon: defaultProject.icon,
  logoText: 'Pi / OMP 中文文档',
  globalStyles: resolve('theme/styles.css'),
  route: { cleanUrls: false },
  // HTML anchor aliases are checked by the repository's verification scripts.
  markdown: {
    link: { checkDeadLinks: true, checkAnchors: false },
    remarkPlugins: [[remarkPageDescription, {
      slugs: publishedPages().filter(({ project, url }) => project.sourceType === 'omp-website' && url)
        .map(({ route }) => route.split('/').at(-1)),
    }]],
  },
  search: { searchHooks: resolve('theme/search-hooks.mjs') },
  themeConfig: {
    nav: [],
    sidebar: Object.fromEntries(projects.map((project) => [project.link, documentationSidebar(project)])),
    socialLinks: [{ icon: 'github', mode: 'link', content: 'https://github.com/jacksum/docs' }],
    lastUpdated: false,
  },
  plugins: [{
    name: 'retain-upstream-license',
    async afterBuild({ outDir = 'doc_build' }, isProd) {
      if (!isProd) return;
      await writeFile(resolve(outDir, '404.md'), '# 页面不存在\n\n[返回文档首页](./index.html)。\n');
      async function retainLicense(directory: string): Promise<void> {
        for (const entry of await readdir(directory, { withFileTypes: true })) {
          const path = resolve(directory, entry.name);
          if (entry.isDirectory()) {
            await retainLicense(path);
          } else if (/\.(html|md)$/.test(entry.name)) {
            const route = `/${relative(outDir, path).split(sep).join('/')}`;
            const project = projectForPath(route);
            const notice = project ? projectLicense(project) : (await readFile('LICENSE', 'utf8')).trimEnd();
            if (notice.includes('-->')) throw new Error('Cannot embed license as an HTML comment');
            const content = await readFile(path, 'utf8');
            if (entry.name.endsWith('.html')) {
              if (!content.includes('</head>')) throw new Error(`Missing HTML head: ${path}`);
              await writeFile(path, content.replace('</head>', `<!--\n${notice}\n-->\n</head>`));
            } else if (!content.includes(notice)) {
              await writeFile(path, `${content.trimEnd()}\n\n## 上游许可证\n\n\`\`\`text\n${notice}\n\`\`\`\n`);
            }
          }
        }
      }
      await retainLicense(outDir);
      await copyFile('LICENSE', resolve(outDir, 'LICENSE'));
    },
  }],
});
