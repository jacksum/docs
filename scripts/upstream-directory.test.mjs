import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { navigationChanged, parseOfficialDirectory } from './upstream-directory.mjs';

const root = fileURLToPath(new URL('../projects/omp/', import.meta.url));
const checker = new URL('./sync-upstream.mjs', import.meta.url).href;

function runCheck(change) {
  const script = `
    import { readFile } from 'node:fs/promises';
    const directory = await readFile('upstream/llms.txt', 'utf8');
    const changed = ${change};
    globalThis.fetch = async (url) => {
      const path = new URL(url).pathname;
      const body = path === '/llms.txt' ? changed : path === '/sitemap.xml'
        ? await readFile('upstream/sitemap.xml', 'utf8')
        : await readFile('upstream/' + path.split('/').at(-1), 'utf8');
      return new Response(body, { status: 200 });
    };
    const { syncUpstream } = await import(${JSON.stringify(checker)});
    const { changed: pages, removed, directoryChanged } = await syncUpstream({ check: true });
    if (pages.length || removed.length || directoryChanged) {
      console.error('Official directory metadata changed');
      process.exitCode = 1;
    } else console.log('Official sources unchanged');
  `;
  return spawnSync(process.execPath, ['--input-type=module', '-e', script], { cwd: root, encoding: 'utf8', timeout: 15_000 });
}

test('check:upstream reports a changed navigation group even when every page is unchanged', async () => {
  const before = await readFile(new URL('../projects/omp/source-manifest.json', import.meta.url), 'utf8');
  const result = runCheck("directory.replace('## Get started', '## Getting started')");
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /directory.*changed/i);
  assert.equal(await readFile(new URL('../projects/omp/source-manifest.json', import.meta.url), 'utf8'), before, 'Check-only mode changed the manifest');
});

test('check:upstream still succeeds when all source content and directory metadata are unchanged', () => {
  const result = runCheck('directory');
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Official sources unchanged/);
});

test('directory comparisons cover labels, descriptions, grouping and order but ignore snapshot timestamps', async () => {
  const directory = await readFile(new URL('../projects/omp/upstream/llms.txt', import.meta.url), 'utf8');
  const sitemap = await readFile(new URL('../projects/omp/upstream/sitemap.xml', import.meta.url), 'utf8');
  const original = parseOfficialDirectory(directory, sitemap);
  for (const change of [
    (value) => { value.pages[0].title += ' renamed'; },
    (value) => { value.pages[0].description += ' changed'; },
    (value) => { value.groups[0].title += ' renamed'; },
    (value) => { value.groups[0].pages.reverse(); },
    (value) => { value.pages.reverse(); },
  ]) {
    const updated = structuredClone(original);
    change(updated);
    assert.ok(navigationChanged(original, updated));
  }
  assert.equal(navigationChanged({ ...original, fetchedAt: 'old' }, { ...original, fetchedAt: 'new' }), false);
  assert.throws(() => parseOfficialDirectory(directory, sitemap.replace('<loc>https://omp.sh/docs/install</loc>', '')), /disagree/);
});
