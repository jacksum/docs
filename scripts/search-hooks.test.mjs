import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlLink, afterSearch } from '../theme/search-hooks.mjs';

test('search links address actual HTML files without losing fragments or external URLs', () => {
  assert.equal(htmlLink('/context'), '/context.html');
  assert.equal(htmlLink('/context#自动上下文压缩'), '/context.html#自动上下文压缩');
  assert.equal(htmlLink('/context?example=1#section'), '/context.html?example=1#section');
  assert.equal(htmlLink('/context.html#section'), '/context.html#section');
  assert.equal(htmlLink('/'), '/');
  assert.equal(htmlLink('#local'), '#local');
  assert.equal(htmlLink('https://omp.sh/docs'), 'https://omp.sh/docs');
});

test('afterSearch normalizes default results in place without duplicating groups or changing metadata', () => {
  const input = [{ group: 'local', renderType: 'default', result: [{ title: '上下文', link: '/context#compact', query: '压缩', highlightInfoList: [] }] }];
  assert.equal(afterSearch('压缩', input), undefined);
  assert.equal(input.length, 1);
  assert.equal(input[0].result[0].link, '/context.html#compact');
  assert.equal(input[0].result[0].title, '上下文');
  const custom = [{ group: 'custom', renderType: 'custom', result: { link: 'https://example.com' } }];
  afterSearch('压缩', custom);
  assert.equal(custom[0].result.link, 'https://example.com');
});
