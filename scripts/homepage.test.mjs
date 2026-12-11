import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderHomepage } from './homepage.mjs';
import { pageMetadata } from './page-metadata.mjs';

test('homepage actions come only from registered projects', () => {
  const source = '---\npageType: home\ntitle: Docs\nhero:\n  text: 选择文档\n  actions:\n    - text: Stale\n      link: /old/\n---\n';
  const projects = [{ label: 'A', link: '/a/' }, { label: 'B', link: '/b/' }, { label: 'C', link: '/c/' }];
  const result = pageMetadata(renderHomepage(source, projects));
  assert.deepEqual(result.hero.actions, projects.map(({ label, link }, i) => ({ text: label, link, theme: i ? 'alt' : 'brand' })));
  assert.equal(result.hero.text, '选择文档');
});
