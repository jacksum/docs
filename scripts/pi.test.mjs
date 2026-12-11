import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { pageMetadata } from './page-metadata.mjs';
import { projects, projectForPath, projectNavigation } from '../projects/registry.mjs';
import { documentationSidebar } from './sidebar.mjs';
import { verify as verifyRelease } from './adapters/release.mjs';

const manifest = JSON.parse(await readFile(new URL('../projects/pi/source-manifest.json', import.meta.url), 'utf8'));

const root = new URL('../projects/pi/docs/', import.meta.url);

test('Pi snapshot keeps every page in its own flat sidebar', async () => {
  const files = (await readdir(root)).filter((name) => name.endsWith('.md')).sort();
  const meta = JSON.parse(await readFile(new URL('_meta.json', root), 'utf8'));
  const entries = meta.filter((item) => typeof item === 'string' || item.type === 'file')
    .map((item) => `${typeof item === 'string' ? item : item.name}.md`).sort();
  assert.deepEqual(files, entries);
  assert.equal(files.length, manifest.pages.length + 1, 'Keep the complete release snapshot and translation notice');
  for (const name of files) {
    const markdown = await readFile(new URL(name, root), 'utf8');
    const { description } = pageMetadata(markdown);
    assert.ok(typeof description === 'string' && description.trim(), `${name}: missing description`);
  }
});

test('Pi sidebar routes stay within the Pi documentation', async () => {
  const sidebar = documentationSidebar(projects.find(({ id }) => id === 'pi'));
  const pages = sidebar.filter(({ link }) => link);
  assert.equal(pages.length, manifest.pages.length + 1);
  assert.ok(pages.every(({ link }) => link.startsWith('/pi/')));
  assert.ok(pages.some(({ text, link }) => text === '快速上手' && link === '/pi/quickstart.html'));
});

test('Pi retains the pinned upstream provenance and its separate copyright', async () => {
  const notice = await readFile(new URL('translation.md', root), 'utf8');
  assert.ok(notice.includes(manifest.commit));
  assert.ok(notice.includes(manifest.version));
  assert.match(notice, /MIT License/);
  assert.match(notice, /Copyright \(c\) 2026 Earendil Inc\./);
  assert.match(notice, /Copyright \(c\) 2025 Mario Zechner/);
});

test('Pi translations match the pinned release source and documented examples', async () => {
  await verifyRelease(projects.find(({ id }) => id === 'pi'));
});

test('document switcher keeps both entry points and page-specific navigation', () => {
  assert.deepEqual(projects.map(({ link }) => link), ['/pi/', '/omp/']);
  for (const path of ['/pi/', '/pi/quickstart.html', '/pi/extensions']) {
    assert.equal(projectForPath(path).id, 'pi');
  }
  for (const path of ['/omp/', '/omp/quickstart.html', '/omp/privacy.html']) {
    assert.equal(projectForPath(path).id, 'omp');
  }
  assert.deepEqual(projectNavigation(projectForPath('/pi/')), [
    { text: '快速入门', link: '/pi/quickstart.html' },
    { text: '官网原文', link: 'https://docs.pi.dev/latest/' },
  ]);
  assert.deepEqual(projectNavigation(projectForPath('/omp/')), [
    { text: '快速入门', link: '/omp/quickstart.html' },
    { text: '官网原文', link: 'https://omp.sh/docs' },
  ]);
});
