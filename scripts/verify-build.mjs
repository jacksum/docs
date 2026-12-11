import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';
import { parse } from 'parse5';
import { headings } from './markdown.mjs';
import { htmlLink } from '../theme/search-hooks.mjs';
import { pageMetadata } from './page-metadata.mjs';
import { projectForPath } from '../projects/registry.mjs';
import { repoRoot, publishedPages, projectLicense, siteRoot } from './projects.mjs';

const output = resolve(repoRoot, 'doc_build');
const pages = [...publishedPages(), { route: '/index', targetPath: resolve(siteRoot, 'index.md') }];
const base = '/docs/';
const origin = 'https://jacksum.github.io';
const routeFor = (path) => `/${relative(output, path).split(sep).join('/')}`;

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
  const project = projectForPath(routeFor(path));
  const license = project ? projectLicense(project) : (await readFile(resolve(repoRoot, 'LICENSE'), 'utf8')).trimEnd();
  assert.ok(document.includes(license), `${relative(output, path)}: missing upstream copyright and license`);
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
  if (project && !path.endsWith(`${sep}404.html`)) {
    assert.ok(sidebarLinks.length > 0, `${relative(output, path)}: missing sidebar`);
    assert.ok(sidebarLinks.every((link) => projectForPath(link.slice(base.length - 1))?.id === project.id), `${relative(output, path)}: sidebar points to the other project`);
    assert.ok(links.includes(`${base.slice(0, -1)}${project.quickstart}`), `${relative(output, path)}: missing project quickstart`);
    assert.ok(links.includes(project.official), `${relative(output, path)}: missing project official documentation`);
    assert.match(document, /aria-label="切换文档"/, `${relative(output, path)}: missing document switcher`);
  }
  html.set(path, { ids, links, document, descriptions, metaDescriptions });
}
for (const page of pages) {
  const path = resolve(output, `${page.route.slice(1)}.html`);
  assert.ok(html.has(path), `${page.route}: missing prerendered page`);
  assert.match(html.get(path).document, /lang="zh/);
  const { description } = pageMetadata(await readFile(page.targetPath, 'utf8'));
  assert.deepEqual(html.get(path).metaDescriptions, [description], `${page.route}: rendered description does not match frontmatter`);
  if (page.project?.sourceType === 'omp-website' && page.url) {
    assert.deepEqual(html.get(path).descriptions, ['p'], `${page.route}: page description must render as a paragraph`);
  }
  if (page.sourcePath) {
    for (const { id } of headings(await readFile(page.sourcePath, 'utf8'))) {
      assert.ok(html.get(path).ids.has(id), `${page.route}: upstream anchor #${id} missing from rendered HTML`);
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
assert.equal((await readFile(resolve(output, 'LICENSE'), 'utf8')).trim(), (await readFile(resolve(repoRoot, 'LICENSE'), 'utf8')).trim());
assert.ok((await stat(resolve(output, 'index.html'))).size > 10_000, 'Overview is not prerendered');
const searchFile = files.find((file) => /search.*\.json$/.test(file));
assert.ok(searchFile, 'Missing local search index');
const index = JSON.parse(await readFile(searchFile, 'utf8'));
assert.equal(index.length, pages.filter(({ project }) => project).length, 'Search does not cover every documentation page');
for (const entry of index) {
  const route = htmlLink(entry.routePath);
  const file = resolve(output, route.endsWith('/') ? `${route.slice(1)}index.html` : route.replace(/^\//, ''));
  assert.ok(html.has(file), `Search points to a missing HTML page: ${route}`);
  assert.equal(entry.description, html.get(file).metaDescriptions[0], `Search metadata differs from HTML: ${route}`);
  for (const heading of entry.toc ?? []) assert.ok(html.get(file).ids.has(heading.id), `Search points to a missing heading: ${route}#${heading.id}`);
}
console.log(`Build verified: ${pages.length} pages, ${html.size} HTML files, ${checked} local links/assets/anchors, retained project licenses and local search index`);
