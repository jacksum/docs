import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { verifyReleaseStructure, canonicalReleaseLink } from './release-structure.mjs';

const source = '# Guide\n\nFirst paragraph with `enabled`.\n\nSecond paragraph.\n\n> Warning.\n\n[Next](next.md)\n';
const translated = '# 指南\n\n第一段含 `enabled`。\n\n第二段。\n\n> 警告。\n\n[下一页](./next.md)\n';
const page = { slug: 'guide' };

test('translation omissions, altered literals and replaced link targets fail verification', () => {
  verifyReleaseStructure(source, translated, page);
  for (const mutation of [
    translated.replace('第二段。\n\n', ''),
    translated.replace('> 警告。\n\n', ''),
    translated.replace('`enabled`', '`disabled`'),
    translated.replace('./next.md', './other.md'),
  ]) assert.throws(() => verifyReleaseStructure(source, mutation, page), /differ from source/);
});

test('explicit adaptations do not waive subsequent missing paragraphs', () => {
  const adapted = { ...page, structureAdaptation: { reason: '原文段落在译文中拆分。', paragraphs: 1 } };
  const extra = `${translated}\n补充段落。\n`;
  verifyReleaseStructure(source, extra, adapted);
  assert.throws(() => verifyReleaseStructure(source, translated, adapted), /differ from source/);
});

test('reference links and HTML images match equivalent Markdown links and images', () => {
  const a = '# Guide\n\n[Next][next]\n\n[next]: next.md\n\n<p><img src="images/test.png"></p>\n';
  const b = '# 指南\n\n[下页](./next.md)\n\n![图片](/images/test.png)\n';
  verifyReleaseStructure(a, b, page);
  assert.equal(canonicalReleaseLink('../examples/demo.ts', page), canonicalReleaseLink('https://github.com/earendil-works/pi/blob/v1.9.0/packages/coding-agent/examples/demo.ts', page));
});

test('removing the actual Pi introduction is rejected despite unchanged headings and code', async () => {
  const manifest = JSON.parse(await readFile(new URL('../projects/pi/source-manifest.json', import.meta.url), 'utf8'));
  const page = manifest.pages.find(({ slug }) => slug === 'index');
  const source = await readFile(new URL(`../projects/pi/${page.source}`, import.meta.url), 'utf8');
  const translated = await readFile(new URL(`../projects/pi/${page.target}`, import.meta.url), 'utf8');
  verifyReleaseStructure(source, translated, page);
  const missing = translated.replace(/\nPi 是一个[^\n]+\n/, '\n');
  assert.notEqual(missing, translated);
  assert.throws(() => verifyReleaseStructure(source, missing, page), /differ from source/);
});
