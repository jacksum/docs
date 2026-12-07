import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canonicalLink, headings, localizeLink, renderTranslation, stripTranslationNotice, structure } from './markdown.mjs';

const slugs = new Set(['index', 'install', 'sdk']);

test('localizes official routes, Markdown routes, fragments and overview', () => {
  assert.equal(localizeLink('https://omp.sh/docs/install#first-run', 'sdk', slugs), './install.md#first-run');
  assert.equal(localizeLink('https://omp.sh/docs/install.md', 'sdk', slugs), './install.md');
  assert.equal(localizeLink('https://omp.sh/docs/install?example=1#first-run', 'sdk', slugs), './install.md?example=1#first-run');
  assert.equal(localizeLink('https://omp.sh/docs', 'sdk', slugs), './index.md');
  assert.equal(localizeLink('#same-page', 'sdk', slugs), '#same-page');
  assert.equal(localizeLink('https://github.com/can1357/oh-my-pi', 'sdk', slugs), 'https://github.com/can1357/oh-my-pi');
  assert.equal(canonicalLink('./install.md#first-run', 'sdk', slugs), 'install#first-run');
  assert.throws(() => localizeLink('https://omp.sh/docs/unknown', 'sdk', slugs), /Unknown official/);
});

test('keeps original anchors and code while translating the surrounding document', () => {
  const source = '# Overview\n\n## Install\n\nUse `omp`.\n\n```sh\necho "hello"\n```\n\n[SDK](https://omp.sh/docs/sdk).\n';
  const translated = '# 概览\n\n## 安装\n\n使用 `omp`。\n\n```sh\necho "hello"\n```\n\n[SDK](https://omp.sh/docs/sdk)。\n';
  const rendered = renderTranslation(source, translated, { slug: 'index', url: 'https://omp.sh/docs' }, slugs);
  assert.match(rendered, /<a id="overview"><\/a>/);
  assert.match(rendered, /<a id="install"><\/a>/);
  assert.match(rendered, /\[SDK\]\(\.\/sdk.md\)/);
  assert.deepEqual(structure(source, 'index', slugs), structure(rendered, 'index', slugs));
  assert.match(stripTranslationNotice(rendered), /echo "hello"/);
  assert.doesNotMatch(stripTranslationNotice(rendered), /非官方/);
  assert.doesNotMatch(rendered, /translation-source|非官方简体中文翻译|翻译说明与许可证/);
});

test('removes legacy per-article notices instead of reproducing them on re-import', () => {
  const source = '# Overview\n\nA paragraph.\n';
  const translated = '# 概览\n\n<!-- translation-source -->\n> 非官方简体中文翻译。[阅读官网原文](https://omp.sh/docs)\n<!-- /translation-source -->\n\n一段文字。\n';
  const rendered = renderTranslation(source, translated, { slug: 'index', url: 'https://omp.sh/docs' }, slugs);
  assert.doesNotMatch(rendered, /translation-source|非官方简体中文翻译|阅读官网原文/);
  assert.deepEqual(structure(rendered, 'index', slugs), structure(source, 'index', slugs));
});

test('does not add duplicate aliases for untranslated headings', () => {
  const source = '# SDK\n\n## API\n\nA paragraph.\n';
  const translated = '# SDK\n\n## API\n\n一段文字。\n';
  const rendered = renderTranslation(source, translated, { slug: 'sdk', url: 'https://omp.sh/docs/sdk' }, slugs);
  assert.doesNotMatch(rendered, /<a id=/);
  assert.deepEqual(headings(source).map(({ id }) => id), ['sdk', 'api']);
});

test('detects omitted table rows, changed commands and reordered sections', () => {
  const source = '# A\n\n| Key | Value |\n|---|---|\n| a | b |\n\n```sh\nomp --version\n```\n';
  const original = structure(source, 'index', slugs);
  assert.notDeepEqual(original, structure(source.replace('| a | b |\n', ''), 'index', slugs));
  assert.notDeepEqual(original, structure(source.replace('omp --version', 'omp update'), 'index', slugs));
  assert.notDeepEqual(original, structure(source.replace('# A', '## A'), 'index', slugs));
});

test('allows literal order changes required by Chinese syntax but not losses', () => {
  const source = '# A\n\nUse `x` if `y` is true.\n';
  assert.deepEqual(structure(source, 'index', slugs), structure('# 甲\n\n若 `y` 为真，使用 `x`。\n', 'index', slugs));
  assert.notDeepEqual(structure(source, 'index', slugs), structure('# 甲\n\n使用 `x`。\n', 'index', slugs));
});
