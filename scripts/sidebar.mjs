import { readFileSync } from 'node:fs';
import { headings } from './markdown.mjs';
import { projectRoot } from './projects.mjs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { pageMetadata } from './page-metadata.mjs';

// Derive both sidebars from their native metadata, without duplicating page lists.
export function documentationSidebar(project) {
  const root = pathToFileURL(`${resolve(projectRoot(project.id), 'docs')}/`);
  const prefix = project.link;
  const meta = JSON.parse(readFileSync(new URL('_meta.json', root), 'utf8'));
  return meta.map((entry) => {
    if (entry.type === 'section-header') return { sectionHeaderText: entry.label };
    if (entry.type === 'divider') return { dividerType: 'solid' };
    const name = typeof entry === 'string' ? entry : entry.name;
    const content = readFileSync(new URL(`${name}.md`, root), 'utf8');
    const text = entry.label ?? pageMetadata(content).title ?? headings(content)
      .find(({ depth }) => depth === 1)?.title.replace(/\s*\{#[^}]+\}\s*$/, '');
    if (!text) throw new Error(`Missing sidebar title: ${project.id}/${name}`);
    return { text, link: name === 'index' ? prefix : `${prefix}${name}.html` };
  });
}
