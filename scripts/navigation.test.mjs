import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { navigationData, verifyNavigation } from './navigation.mjs';

const manifest = JSON.parse(await readFile(new URL('../projects/omp/source-manifest.json', import.meta.url), 'utf8'));

test('native sidebar uses section headings and flat files in official order', () => {
  const meta = navigationData(manifest)['_meta.json'];
  assert.equal(meta.filter(({ type }) => type === 'section-header').length, manifest.groups.length);
  assert.deepEqual(meta.filter(({ type }) => type === 'file').map(({ name }) => name), ['translation', ...manifest.pages.map(({ slug }) => slug)]);
  assert.ok(meta.every((item) => !('items' in item) && !('collapsed' in item)), 'Do not introduce nested collapsible groups');
  assert.deepEqual(meta[0], { type: 'file', name: 'translation' });
});

test('translation information has one leading sidebar entry, not another top-level notice link', () => {
  const files = navigationData(manifest);
  assert.equal(files['_meta.json'].filter((item) => item.name === 'translation').length, 1);
  assert.ok(!files['_nav.json'].some((item) => item.link === '/translation'));
});

test('committed native navigation matches the official source directory', async () => {
  await verifyNavigation(manifest);
});

test('requires every official page and an explicit Chinese label for each group', () => {
  const missing = structuredClone(manifest);
  missing.groups[0].pages.pop();
  assert.throws(() => navigationData(missing), /disagree/);
  const renamed = structuredClone(manifest);
  renamed.groups[0].title = 'A new official group';
  assert.throws(() => navigationData(renamed), /Chinese navigation title/);
});
