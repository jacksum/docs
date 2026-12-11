import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { projects, projectForPath } from '../projects/registry.mjs';
import { prepareSite } from './prepare-site.mjs';
import { projectRoot, publishedPages, siteRoot, sourceManifest, projectLicense } from './projects.mjs';

// Assembly is generated from project sources; no test changes the maintained documents.
test('registered projects have symmetric manifests and valid local source paths', async () => {
  assert.equal(new Set(projects.map(({ id }) => id)).size, projects.length);
  assert.equal(new Set(projects.map(({ link }) => link)).size, projects.length);
  for (const project of projects) {
    const manifest = sourceManifest(project);
    const revisions = JSON.parse(await readFile(resolve(projectRoot(project.id), 'translation-manifest.json'), 'utf8'));
    assert.deepEqual(revisions.pages.map(({ slug }) => slug), manifest.pages.map(({ slug }) => slug));
    for (const page of manifest.pages) {
      for (const path of [page.file ?? page.source, page.target]) {
        assert.ok(!path.startsWith('/') && !path.includes('..'), `Invalid project-local path: ${path}`);
        assert.ok((await stat(resolve(projectRoot(project.id), path))).isFile());
      }
    }
    assert.match(projectLicense(project), /^MIT License/);
  }
});

test('assembly preserves every source page and published route and removes stale generated files', async () => {
  prepareSite();
  for (const page of publishedPages()) {
    const staged = resolve(siteRoot, `${page.route.slice(1)}.md`);
    assert.deepEqual(await readFile(staged), await readFile(page.targetPath), page.route);
  }
  const stale = resolve(siteRoot, '__stale-test__.md');
  await writeFile(stale, '# stale');
  prepareSite();
  await assert.rejects(stat(stale), { code: 'ENOENT' });
  assert.ok((await stat(resolve(siteRoot, 'public/.nojekyll'))).isFile());
  await assert.rejects(stat(resolve(siteRoot, 'acp.md')), { code: 'ENOENT' });
  assert.ok((await stat(resolve(siteRoot, 'omp/index.md'))).isFile());
  const before = (await stat(resolve(siteRoot, 'index.md'))).mtimeMs;
  prepareSite();
  assert.equal((await stat(resolve(siteRoot, 'index.md'))).mtimeMs, before, 'Unchanged pages should not trigger HMR');
});

test('project selection uses longest route prefix without mistaking similarly named paths', () => {
  assert.equal(projectForPath('/pi/sdk.html').id, 'pi');
  assert.equal(projectForPath('/pine/example.html'), undefined);
  assert.equal(projectForPath('/'), undefined);
  assert.equal(projectForPath('/omp/acp.html').id, 'omp');
  assert.throws(() => projectRoot('../outside'), /Unknown documentation project/);
});
