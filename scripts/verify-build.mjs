import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import { headings } from './markdown.mjs';
import { htmlLink } from '../search-hooks.mjs';
import { pageMetadata } from './page-metadata.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, 'doc_build');
const manifest = JSON.parse(await readFile(resolve(root, 'source-manifest.json'), 'utf8'));
const base = '/docs/';
const origin = 'https://jacksum.github.io';
const license = (await readFile(resolve(root, 'LICENSE'), 'utf8')).trim();
const piLicense = (await readFile(resolve(root, 'docs/pi/translation.md'), 'utf8')).match(/```text\r?\n(MIT License[\s\S]*?)\r?\n```/)?.[1];
assert.ok(piLicense, 'Missing Pi license');
const piManifest = JSON.parse(await readFile(resolve(root, 'pi-source-manifest.json'), 'utf8'));
const piPages = [...piManifest.pages.map(({ slug }) => ({ slug: `pi/${slug}` })), { slug: 'pi/translation' }];

async function filesIn(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesIn(path));
    else files.push(path);
  }
  return files;
}
function visit(node, fn) {
  fn(node);
  for (const child of node.childNodes ?? []) visit(child, fn);
}
const files = await filesIn(output);
const known = new Set(files);
assert.ok(!files.some((file) => file.endsWith('.map')), 'Public build must not contain source maps');
const html = new Map();
for (const path of files.filter((file) => file.endsWith('.html'))) {
  const document = await readFile(path, 'utf8');
  const expectedLicense = relative(output, path).split(sep)[0] === 'pi' ? piLicense : license;
  assert.ok(document.includes(expectedLicense), `${relative(output, path)}: missing upstream copyright and license`);
  assert.ok(!document.includes('翻译文档已下线'), `${path}: obsolete notice`);
  const ids = new Set(), links = [], descriptions = [], metaDescriptions = [], sidebarLinks = [];
  visit(parse(document), (node) => {
    const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
    if (attrs.class?.split(/\s+/).includes('rp-doc-layout__sidebar')) {
      visit(node, (child) => {
        const href = child.tagName === 'a' && child.attrs?.find(({ name }) => name === 'href')?.value;
        if (href) sidebarLinks.push(href);
      });
    }
    if (attrs.class?.split(/\s+/).includes('omp-page-description')) descriptions.push(node.tagName);
    if (node.tagName === 'meta' && attrs.name === 'description') metaDescriptions.push(attrs.content);
    if (attrs.id) {
      assert.ok(!ids.has(attrs.id), `${relative(output, path)}: duplicate id ${attrs.id}`);
      ids.add(attrs.id);
    }
    if (node.tagName === 'a' && attrs.href) links.push(attrs.href);
    if (node.tagName === 'link' && attrs.href) links.push(attrs.href);
    if ((node.tagName === 'script' || node.tagName === 'img') && attrs.src) links.push(attrs.src);
  });
  if (!path.endsWith(`${sep}404.html`)) {
    const isPi = relative(output, path).split(sep)[0] === 'pi';
    const prefix = isPi ? '/docs/pi/' : '/docs/';
    assert.ok(sidebarLinks.length > 0, `${relative(output, path)}: missing sidebar`);
    assert.ok(sidebarLinks.every((link) => link.startsWith(prefix) && (isPi || !link.startsWith('/docs/pi/'))), `${relative(output, path)}: sidebar points to the other project`);
    assert.ok(links.includes(`${prefix}quickstart.html`), `${relative(output, path)}: missing project quickstart`);
    assert.ok(links.includes(isPi ? 'https://docs.pi.dev/latest/' : 'https://omp.sh/docs'), `${relative(output, path)}: missing project official documentation`);
    assert.match(document, /aria-label="切换文档"/, `${relative(output, path)}: missing document switcher`);
  }
  html.set(path, { ids, links, document, descriptions, metaDescriptions });
}
for (const page of [...manifest.pages, { slug: 'translation' }, ...piPages]) {
  const path = resolve(output, `${page.slug}.html`);
  assert.ok(html.has(path), `${page.slug}: missing prerendered page`);
  assert.match(html.get(path).document, /lang="zh/);
  const { description } = pageMetadata(await readFile(resolve(root, 'docs', `${page.slug}.md`), 'utf8'));
  assert.deepEqual(html.get(path).metaDescriptions, [description], `${page.slug}: rendered description does not match frontmatter`);
  if (page.url) {
    assert.deepEqual(html.get(path).descriptions, ['p'], `${page.slug}: page description must render as a paragraph, not a quotation`);
    for (const { id } of headings(await readFile(resolve(root, page.file), 'utf8'))) {
      assert.ok(html.get(path).ids.has(id), `${page.slug}: upstream anchor #${id} missing from rendered HTML`);
    }
  }
}
let checked = 0;
for (const [path, { links }] of html) {
  const url = new URL(`${base}${relative(output, path).split(sep).join('/')}`, origin);
  for (const link of links) {
    if (/^(?:data:|mailto:|tel:|javascript:)/.test(link)) continue;
    const target = new URL(link, url);
    if (target.origin !== origin) continue;
    assert.ok(target.pathname.startsWith(base), `${relative(output, path)}: link escapes GitHub Pages base: ${link}`);
    const name = decodeURIComponent(target.pathname.slice(base.length));
    let file = resolve(output, name + (target.pathname.endsWith('/') ? 'index.html' : ''));
    assert.ok(file.startsWith(`${output}${sep}`), `Path escapes output: ${link}`);
    if (!known.has(file) && known.has(`${file}.html`)) file += '.html';
    assert.ok(known.has(file), `${relative(output, path)}: missing target ${link}`);
    if (target.hash && html.has(file)) {
      const id = decodeURIComponent(target.hash.slice(1));
      assert.ok(html.get(file).ids.has(id), `${relative(output, path)}: missing target anchor ${link}`);
    }
    checked++;
  }
}
assert.ok(known.has(resolve(output, '.nojekyll')), 'Missing .nojekyll');
assert.equal((await readFile(resolve(output, 'LICENSE'), 'utf8')).trim(), license);
assert.ok((await stat(resolve(output, 'index.html'))).size > 10_000, 'Overview is not prerendered');
const searchFile = files.find((file) => /search.*\.json$/.test(file));
assert.ok(searchFile, 'Missing local search index');
const index = JSON.parse(await readFile(searchFile, 'utf8'));
assert.equal(index.length, manifest.pages.length + 1 + piPages.length, 'Search does not cover every published page');
for (const entry of index) {
  const route = htmlLink(entry.routePath);
  const file = resolve(output, route.endsWith('/') ? `${route.slice(1)}index.html` : route.replace(/^\//, ''));
  assert.ok(html.has(file), `Search points to a missing HTML page: ${route}`);
  assert.equal(entry.description, html.get(file).metaDescriptions[0], `Search metadata differs from HTML: ${route}`);
  for (const heading of entry.toc ?? []) assert.ok(html.get(file).ids.has(heading.id), `Search points to a missing heading: ${route}#${heading.id}`);
}
console.log(`Build verified: ${manifest.pages.length} OMP official pages + translation notice, ${piPages.length} Pi pages, ${html.size} HTML files, ${checked} local links/assets/anchors, retained MIT licenses and local search index`);
