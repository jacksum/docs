import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { pageMetadata } from './page-metadata.mjs';
import { projects, projectForPath, projectNavigation } from '../shared/projects.mjs';
import { documentationSidebar } from './sidebar.mjs';

const root = new URL('../docs/pi/', import.meta.url);

test('Pi snapshot keeps every page in its own flat sidebar', async () => {
  const files = (await readdir(root)).filter((name) => name.endsWith('.md')).sort();
  const meta = JSON.parse(await readFile(new URL('_meta.json', root), 'utf8'));
  const entries = meta.filter((item) => typeof item === 'string' || item.type === 'file')
    .map((item) => `${typeof item === 'string' ? item : item.name}.md`).sort();
  assert.deepEqual(files, entries);
  assert.equal(files.length, 43, 'Keep the complete v1.6.0 snapshot');
  for (const name of files) {
    const markdown = await readFile(new URL(name, root), 'utf8');
    const { description } = pageMetadata(markdown);
    assert.ok(typeof description === 'string' && description.trim(), `${name}: missing description`);
  }
});

test('Pi sidebar routes stay within the Pi documentation', async () => {
  const sidebar = documentationSidebar('pi');
  const pages = sidebar.filter(({ link }) => link);
  assert.equal(pages.length, 43);
  assert.ok(pages.every(({ link }) => link.startsWith('/pi/')));
  assert.ok(pages.some(({ text, link }) => text === '快速上手' && link === '/pi/quickstart.html'));
});

test('Pi retains the pinned upstream provenance and its separate copyright', async () => {
  const notice = await readFile(new URL('translation.md', root), 'utf8');
  assert.match(notice, /faac585884ae2c013a6b1400f3e9e77f10b34bac/);
  assert.match(notice, /v1\.6\.0/);
  assert.match(notice, /MIT License/);
  assert.match(notice, /Copyright \(c\) 2025 Mario Zechner/);
});

test('document switcher keeps both entry points and page-specific navigation', () => {
  assert.deepEqual(projects.map(({ link }) => link), ['/pi/', '/']);
  for (const path of ['/pi/', '/pi/quickstart.html', '/pi/extensions']) {
    assert.equal(projectForPath(path).id, 'pi');
  }
  for (const path of ['/', '/quickstart.html', '/privacy.html']) {
    assert.equal(projectForPath(path).id, 'omp');
  }
  assert.deepEqual(projectNavigation(projectForPath('/pi/')), [
    { text: '快速入门', link: '/pi/quickstart.html' },
    { text: '官网原文', link: 'https://docs.pi.dev/latest/' },
  ]);
  assert.deepEqual(projectNavigation(projectForPath('/')), [
    { text: '快速入门', link: '/quickstart.html' },
    { text: '官网原文', link: 'https://omp.sh/docs' },
  ]);
});
