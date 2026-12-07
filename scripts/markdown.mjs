import { createHash } from 'node:crypto';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkFrontmatter from 'remark-frontmatter';
import GithubSlugger from 'github-slugger';

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkFrontmatter);
export const parse = (text) => parser.parse(text);
export const sha256 = (text) => createHash('sha256').update(text).digest('hex');
export function walk(node, visit) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}
export function textContent(node) {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'image') return node.alt ?? '';
  return (node.children ?? []).map(textContent).join('');
}
export function headings(text) {
  const result = [];
  const slugger = new GithubSlugger();
  walk(parse(text), (node) => {
    if (node.type !== 'heading') return;
    const title = textContent(node);
    result.push({ depth: node.depth, title, id: slugger.slug(title), start: node.position.start.offset, end: node.position.end.offset });
  });
  return result;
}
export function stripTranslationNotice(text) {
  return text.replace(/<!-- translation-source -->\n[\s\S]*?<!-- \/translation-source -->\n*/g, '');
}
export function resolveOfficialLink(url, currentSlug, knownSlugs) {
  if (url.startsWith('#')) return { slug: currentSlug, search: '', hash: url.slice(1) };
  const absolute = new URL(url, `https://omp.sh/docs/${currentSlug}`);
  if (absolute.origin !== 'https://omp.sh') return null;
  const match = absolute.pathname.match(/^\/docs(?:\/([\w-]+)(?:\.md|\.html)?)?\/?$/);
  if (!match) return null;
  const slug = match[1] || 'index';
  if (!knownSlugs.has(slug)) throw new Error(`Unknown official document: ${url}`);
  return { slug, search: absolute.search, hash: absolute.hash.slice(1) };
}
export function localizeLink(url, currentSlug, knownSlugs) {
  const target = resolveOfficialLink(url, currentSlug, knownSlugs);
  if (!target || url.startsWith('#')) return url;
  return `./${target.slug}.md${target.search}${target.hash ? `#${target.hash}` : ''}`;
}
export function canonicalLink(url, currentSlug, knownSlugs) {
  const target = resolveOfficialLink(url, currentSlug, knownSlugs);
  if (!target) return url;
  return `${target.slug}${target.search}${target.hash ? `#${target.hash}` : ''}`;
}
export function structure(text, currentSlug, knownSlugs) {
  const result = { headings: [], code: [], inlineCode: [], links: [], tables: [], lists: [], paragraphs: 0, blockquotes: 0, thematicBreaks: 0 };
  const body = stripTranslationNotice(text);
  walk(parse(body), (node) => {
    if (node.type === 'heading') result.headings.push(node.depth);
    if (node.type === 'code') result.code.push(body.slice(node.position.start.offset, node.position.end.offset));
    if (node.type === 'inlineCode') result.inlineCode.push(node.value);
    if (node.type === 'link' || node.type === 'image' || node.type === 'definition') result.links.push(canonicalLink(node.url, currentSlug, knownSlugs));
    if (node.type === 'table') result.tables.push(node.children.map((row) => row.children.length));
    if (node.type === 'list') result.lists.push({ ordered: node.ordered, start: node.start, items: node.children.length });
    if (node.type === 'paragraph' && !/^<a id="[^"]+"><\/a>$/.test(node.children.map((child) => child.type === 'html' ? child.value : '\u0000').join(''))) result.paragraphs++;
    if (node.type === 'blockquote') result.blockquotes++;
    if (node.type === 'thematicBreak') result.thematicBreaks++;
  });
  // Chinese syntax can reorder links and inline literals within a sentence.
  result.inlineCode.sort();
  result.links.sort();
  return result;
}
export function renderTranslation(source, translated, page, knownSlugs) {
  const originalHeadings = headings(source);
  const translatedHeadings = headings(translated);
  if (JSON.stringify(originalHeadings.map(({ depth }) => depth)) !== JSON.stringify(translatedHeadings.map(({ depth }) => depth))) {
    throw new Error(`Heading mismatch: ${page.slug}`);
  }
  const edits = [];
  const generatedIds = new Set(translatedHeadings.map(({ id }) => id));
  for (let i = 0; i < originalHeadings.length; i++) {
    const original = originalHeadings[i];
    const target = translatedHeadings[i];
    if (!generatedIds.has(original.id)) {
      edits.push({ start: target.start, end: target.start, text: `<a id="${original.id}"></a>\n\n` });
    }
  }
  walk(parse(translated), (node) => {
    if (node.type !== 'link' && node.type !== 'image' && node.type !== 'definition') return;
    const url = localizeLink(node.url, page.slug, knownSlugs);
    if (url === node.url) return;
    const start = node.position.start.offset;
    const raw = translated.slice(start, node.position.end.offset);
    const index = raw.lastIndexOf(node.url);
    if (index === -1) throw new Error(`Cannot locate link ${node.url} in ${page.slug}`);
    edits.push({ start: start + index, end: start + index + node.url.length, text: url });
  });
  const h1 = translatedHeadings.find(({ depth }) => depth === 1);
  if (!h1) throw new Error(`Missing H1: ${page.slug}`);
  edits.push({ start: h1.end, end: h1.end, text: `\n\n<!-- translation-source -->\n> 非官方简体中文翻译。[阅读官网原文](${page.url}) · [翻译说明与许可证](./translation.md)\n<!-- /translation-source -->` });
  let result = translated;
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    result = result.slice(0, edit.start) + edit.text + result.slice(edit.end);
  }
  return result;
}
