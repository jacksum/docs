import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument, isMap } from 'yaml';
import { headings, parse, stripTranslationNotice, textContent } from './markdown.mjs';
import { projects } from '../projects/registry.mjs';
import { projectRoot } from './projects.mjs';

export function pageMetadata(markdown) {
  const header = parse(markdown).children.find((node) => node.type === 'yaml');
  if (!header) return {};
  const document = parseDocument(header.value);
  if (document.errors.length) throw new Error(`Invalid frontmatter: ${document.errors[0].message}`);
  if (!isMap(document.contents)) throw new Error('Frontmatter must be a YAML mapping');
  return document.toJS();
}

export function deriveDescription(markdown) {
  const body = stripTranslationNotice(markdown);
  const tree = parse(body);
  const h1 = tree.children.findIndex((node) => node.type === 'heading' && node.depth === 1);
  const introduction = [];
  for (const node of tree.children.slice(h1 + 1)) {
    if (node.type === 'heading') break;
    if (node.type !== 'paragraph' && node.type !== 'blockquote') continue;
    const value = textContent(node).replace(/\s+/g, ' ').trim();
    if (value) introduction.push(value);
  }
  const valid = (value) => value.length >= 50 && value.length <= 160;
  let result = '';
  for (const paragraph of introduction) {
    for (const sentence of paragraph.match(/[^。！？]+[。！？]?/g) ?? []) {
      if (/[：:]$/.test(sentence.trim())) continue;
      if ((result + sentence).length > 160) break;
      result += sentence;
      if (valid(result)) return result;
    }
  }
  // A short official summary can be expanded with actual section titles without inventing prose.
  const summary = introduction[0] ?? '';
  const topics = [];
  for (const { title } of headings(body).filter(({ depth }) => depth === 2)) {
    topics.push(title);
    const candidate = `${summary}${/[。！？]$/.test(summary) ? '' : '。'}内容包括${topics.join('、')}。`;
    if (valid(candidate)) return candidate;
    if (candidate.length > 160) break;
  }
  throw new Error('Cannot derive a 50-160 character description from the page; add one explicitly');
}

export function withDescription(markdown) {
  const metadata = pageMetadata(markdown);
  if (typeof metadata.description === 'string' && metadata.description.trim()) return markdown;
  const description = deriveDescription(markdown);
  const header = parse(markdown).children.find((node) => node.type === 'yaml');
  if (!header) return `---\ndescription: ${JSON.stringify(description)}\n---\n\n${markdown}`;
  const document = parseDocument(header.value);
  document.set('description', description);
  const items = document.contents.items;
  const index = items.findIndex((item) => item.key?.value === 'description');
  const [entry] = items.splice(index, 1);
  const title = items.findIndex((item) => item.key?.value === 'title');
  items.splice(title + 1, 0, entry);
  return markdown.slice(0, header.position.start.offset) + `---\n${document.toString()}---` + markdown.slice(header.position.end.offset);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const selected = process.argv[2] ? projects.filter(({ id }) => id === process.argv[2]) : projects;
  if (!selected.length) throw new Error(`Unknown project: ${process.argv[2]}`);
  let changed = 0;
  for (const project of selected) {
    const root = projectRoot(project.id);
    for (const name of await readdir(resolve(root, 'docs'))) {
      if (!/\.mdx?$/.test(name)) continue;
      const path = resolve(root, 'docs', name);
      const markdown = await readFile(path, 'utf8');
      const output = withDescription(markdown);
      if (output !== markdown) { await writeFile(path, output); changed++; }
    }
  }
  console.log(`Added source-backed description frontmatter to ${changed} pages`);
}
