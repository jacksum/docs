import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parse } from './markdown.mjs';
import remarkPageDescription from './remark-page-description.mjs';

const transform = remarkPageDescription({ paths: ['D:/workspace/docs/.rspress-content/omp/memory.md'] });

test('renders the page description as a paragraph while preserving the notice and later warnings', () => {
  const tree = parse('# 记忆\n\n<!-- translation-source -->\n> 非官方简体中文翻译。[原文](https://omp.sh/docs/memory)\n<!-- /translation-source -->\n\n> 启用记忆，让 omp 跨会话记住信息。\n\n正文。\n\n> 警告：清除操作无法撤销。\n');
  const before = tree.children.filter((node) => node.type === 'blockquote');
  transform(tree, { path: 'D:\\workspace\\docs\\.rspress-content\\omp\\memory.md' });
  const lead = tree.children.find((node) => node.data?.hProperties?.className?.includes('omp-page-description'));
  assert.equal(lead.type, 'paragraph');
  assert.equal(lead.children[0].value, '启用记忆，让 omp 跨会话记住信息。');
  assert.deepEqual(tree.children.filter((node) => node.type === 'blockquote'), [before[0], before[2]]);
});

test('does not reinterpret quotes after body text or on non-official pages', () => {
  for (const [markdown, path] of [
    ['# 记忆\n\n正文。\n\n> 真正的引用。\n', '/docs/pi/memory.md'],
    ['# 翻译说明\n\n> 原样保留的引用。\n', '/docs/translation.md'],
  ]) {
    const tree = parse(markdown);
    const before = structuredClone(tree);
    transform(tree, { path });
    assert.deepEqual(tree, before);
  }
});

test('same-named pages in another project keep their introductory warnings', () => {
  const apply = remarkPageDescription({ paths: ['/docs/omp/security.md'] });
  for (const path of ['/docs/pi/security.md', '/docs/other/security.md']) {
    const tree = parse('# 安全\n\n> 警告：不要泄漏密钥。\n');
    const original = structuredClone(tree);
    apply(tree, { path });
    assert.deepEqual(tree, original);
  }
});

test('all official pages have exactly one description promoted, with every other block preserved', async () => {
  const manifest = JSON.parse(await readFile(new URL('../projects/omp/source-manifest.json', import.meta.url), 'utf8'));
  const apply = remarkPageDescription({ paths: manifest.pages.map(({ slug }) => `/docs/omp/${slug}.md`) });
  for (const page of manifest.pages) {
    const tree = parse(await readFile(new URL(`../projects/omp/${page.target}`, import.meta.url), 'utf8'));
    const quotes = tree.children.filter((node) => node.type === 'blockquote');
    const before = structuredClone(tree);
    apply(tree, { path: `/docs/omp/${page.slug}.md` });
    const index = tree.children.findIndex((node) => node.data?.hProperties?.className?.includes('omp-page-description'));
    assert.ok(index >= 0, `${page.slug}: missing description paragraph`);
    assert.equal(tree.children[index].type, 'paragraph');
    assert.equal(tree.children.filter((node) => node.type === 'blockquote').length, quotes.length - 1);
    const restored = structuredClone(tree);
    restored.children[index] = before.children[index];
    assert.deepEqual(restored, before, `${page.slug}: unrelated content changed`);
  }
});
