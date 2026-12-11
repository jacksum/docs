import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects } from '../projects/registry.mjs';

export const repoRoot = fileURLToPath(new URL('../', import.meta.url));
export const siteRoot = resolve(repoRoot, '.rspress-content');
export function projectRoot(id) {
  if (!projects.some((project) => project.id === id)) throw new Error(`Unknown documentation project: ${id}`);
  return resolve(repoRoot, 'projects', id);
}
export function sourceManifest(project) {
  return JSON.parse(readFileSync(resolve(projectRoot(project.id), 'source-manifest.json'), 'utf8'));
}
export function projectLicense(project) {
  const notice = readFileSync(resolve(projectRoot(project.id), 'docs/translation.md'), 'utf8');
  return notice.match(/```text\r?\n(MIT License[\s\S]*?)\r?\n```/)?.[1]
    ?? readFileSync(resolve(projectRoot(project.id), 'upstream/LICENSE'), 'utf8').trimEnd();
}
export function publishedPages() {
  return projects.flatMap((project) => {
    const manifest = sourceManifest(project);
    return [...manifest.pages, { slug: 'translation' }].map((page) => ({
      ...page,
      project,
      route: `${project.link}${page.slug}`,
      sourcePath: page.file || page.source ? resolve(projectRoot(project.id), page.file ?? page.source) : undefined,
      targetPath: resolve(projectRoot(project.id), 'docs', `${page.slug}.md`),
    }));
  });
}
