import { mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname, relative, sep } from 'node:path';
import { projects } from '../projects/registry.mjs';
import { renderHomepage } from './homepage.mjs';
import { projectRoot, repoRoot, siteRoot } from './projects.mjs';

function filesIn(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Site sources must not contain symlinks: ${path}`);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

// Only write changed files so the Rspress dev watcher receives local edits, not a full rebuild.
export function prepareSite() {
  const planned = new Map();
  const mounts = projects.map(({ link }) => link);
  if (new Set(mounts).size !== mounts.length) throw new Error('Duplicate project route');
  function include(source, mount) {
    for (const path of filesIn(source)) {
      const destination = resolve(siteRoot, mount, relative(source, path));
      if (planned.has(destination)) throw new Error(`Site content collision: ${destination}`);
      planned.set(destination, path);
    }
  }
  for (const project of projects) {
    if (!/^\/(?:[a-z0-9-]+\/)*$/.test(project.link)) throw new Error(`Invalid project route: ${project.link}`);
    include(resolve(projectRoot(project.id), 'docs'), project.link.slice(1));
  }
  include(resolve(repoRoot, 'site'), '');
  for (const path of filesIn(siteRoot)) if (!planned.has(path)) rmSync(path);
  for (const [destination, source] of planned) {
    if (!destination.startsWith(`${siteRoot}${sep}`)) throw new Error(`Path outside site root: ${destination}`);
    const content = source === resolve(repoRoot, 'site/index.md')
      ? Buffer.from(renderHomepage(readFileSync(source, 'utf8'), projects))
      : readFileSync(source);
    if (existsSync(destination) && readFileSync(destination).equals(content)) continue;
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, content);
  }
}
