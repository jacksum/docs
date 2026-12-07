import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveDescription, pageMetadata, withDescription } from './page-metadata.mjs';
import { structure } from './markdown.mjs';

const body = '# 记忆\n\n> 启用记忆，让 omp 将决策、约定和偏好从一个会话延续到下一个会话。\n\n记忆让 omp 能够跨会话记住信息：仓库如何构建、你做了哪些决定，以及希望如何进行审查。\n\n## 启用记忆\n\n使用 `/memory` 查看记忆。\n';

test('generates Chinese plain-text metadata from the page without changing its body structure', () => {
  const output = withDescription(body);
  const metadata = pageMetadata(output);
  assert.ok(metadata.description.length >= 50 && metadata.description.length <= 160);
  assert.match(metadata.description, /记忆/);
  assert.doesNotMatch(metadata.description, /`|\*\*|^非官方简体中文翻译/);
  assert.deepEqual(structure(output, 'memory', new Set(['memory'])), structure(body, 'memory', new Set(['memory'])));
  assert.equal(withDescription(output), output);
});

test('preserves explicit metadata and inserts generated descriptions after the title', () => {
  const explicit = `---\ntitle: 记忆\ndescription: 已经审校的说明\n---\n\n${body}`;
  assert.equal(withDescription(explicit), explicit);
  const generated = withDescription(`---\ntitle: 记忆\nsidebar: false\n---\n\n${body}`);
  assert.match(generated, /^---\ntitle: 记忆\ndescription:/);
  assert.equal(pageMetadata(generated).sidebar, false);
  assert.ok(generated.endsWith(body));
});

test('does not use translation attribution as the page description', () => {
  const withNotice = body.replace('# 记忆\n', '# 记忆\n\n<!-- translation-source -->\n> 非官方简体中文翻译。[原文](https://omp.sh/docs/memory)\n<!-- /translation-source -->\n');
  assert.equal(deriveDescription(withNotice), deriveDescription(body));
});

test('reports malformed or non-mapping frontmatter rather than silently ignoring it', () => {
  assert.throws(() => pageMetadata('---\ndescription: [broken\n---\n\n# 页面\n'), /Invalid frontmatter/);
  assert.throws(() => pageMetadata('---\n- not-a-mapping\n---\n\n# 页面\n'), /mapping/);
});
