import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, readdir, rename, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { syncUpstream } from './sync-upstream.mjs';
import { commitSnapshot } from './snapshot-transaction.mjs';

async function fixture(t) {
  const root = await mkdtemp(resolve(tmpdir(), 'docs-sync-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await cp(new URL('../projects/omp/upstream/', import.meta.url), resolve(root, 'upstream'), { recursive: true });
  await cp(new URL('../projects/omp/source-manifest.json', import.meta.url), resolve(root, 'source-manifest.json'));
  return root;
}
async function snapshot(root) {
  return Promise.all(['source-manifest.json', ...(await readdir(resolve(root, 'upstream'))).map((name) => `upstream/${name}`)]
    .map(async (path) => [path, await readFile(resolve(root, path), 'utf8')]));
}

test('failed downloads preserve every original snapshot file', async (t) => {
  const root = await fixture(t);
  const before = await snapshot(root);
  await assert.rejects(syncUpstream({ root, downloadPage: async (url) => {
    const name = new URL(url).pathname.split('/').at(-1);
    if (name === 'index.md') return '# New overview\n';
    if (name.endsWith('.md')) throw new Error('Network unavailable');
    return readFile(resolve(root, 'upstream', name), 'utf8');
  } }), /Network unavailable/);
  assert.deepEqual(await snapshot(root), before);
});

test('successful sync commits a matching manifest and all downloaded pages', async (t) => {
  const root = await fixture(t);
  await syncUpstream({ root, downloadPage: async (url) => {
    const name = new URL(url).pathname.split('/').at(-1);
    const content = await readFile(resolve(root, 'upstream', name), 'utf8');
    return name.endsWith('.md') ? `${content}\n` : content;
  } });
  const manifest = JSON.parse(await readFile(resolve(root, 'source-manifest.json'), 'utf8'));
  const { sha256 } = await import('./markdown.mjs');
  for (const page of manifest.pages) assert.equal(sha256(await readFile(resolve(root, page.file), 'utf8')), page.sha256);
  assert.ok(!(await readdir(root)).some((name) => name.startsWith('.sync-')));
});

test('commit failure restores replaced files and removes newly installed files', async (t) => {
  const root = await fixture(t);
  const before = await snapshot(root);
  let failed = false;
  await assert.rejects(commitSnapshot(root, new Map([
    ['upstream/index.md', '# Changed'],
    ['upstream/new.md', '# New'],
    ['source-manifest.json', '{}'],
  ]), { renameFile: async (from, to) => {
    if (!failed && from.includes(`${process.platform === 'win32' ? '\\' : '/'}new${process.platform === 'win32' ? '\\' : '/'}source-manifest.json`)) {
      failed = true;
      throw new Error('Simulated write failure');
    }
    await rename(from, to);
  } }), /Simulated write failure/);
  assert.deepEqual(await snapshot(root), before);
  await assert.rejects(readFile(resolve(root, 'upstream/new.md')), { code: 'ENOENT' });
});

test('revalidation failure leaves the original snapshot unchanged', async (t) => {
  const root = await fixture(t);
  const before = await snapshot(root);
  await assert.rejects(commitSnapshot(root, new Map([['upstream/index.md', '# Changed']]), {
    validate: async () => { throw new Error('Snapshot changed concurrently'); },
  }), /changed concurrently/);
  assert.deepEqual(await snapshot(root), before);
});

test('a pre-existing sync lock prevents snapshot replacement', async (t) => {
  const root = await fixture(t);
  const { mkdir } = await import('node:fs/promises');
  await mkdir(resolve(root, '.sync-lock'));
  await assert.rejects(commitSnapshot(root, new Map([['upstream/index.md', '# Changed']])), /locked/);
});
