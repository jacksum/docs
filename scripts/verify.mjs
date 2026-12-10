import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalLink, headings, parse, resolveOfficialLink, sha256, stripTranslationNotice, structure, walk } from './markdown.mjs';
import { navigationChanged, parseOfficialDirectory } from './upstream-directory.mjs';
import { pageMetadata } from './page-metadata.mjs';
import { verifyNavigation } from './navigation.mjs';
import { verifyPi } from './verify-pi.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFile(resolve(root, path), 'utf8');
const proseContent = (node) => node.type === 'text' ? node.value : ['code', 'inlineCode', 'html'].includes(node.type) ? '' : (node.children ?? []).map(proseContent).join('');
const manifest = JSON.parse(await read('source-manifest.json'));
const translations = JSON.parse(await read('translation-manifest.json'));
const snapshotDate = manifest.fetchedAt.slice(0, 10);
assert.ok((await read('docs/translation.md')).includes(`**${snapshotDate}（UTC）的 OMP 官网文档快照**`), 'Update the translation notice snapshot date to match source-manifest.json');
const known = new Set(manifest.pages.map(({ slug }) => slug));
assert.equal(known.size, manifest.pages.length, 'Duplicate source pages');
const directory = await read('upstream/llms.txt');
const sitemap = await read('upstream/sitemap.xml');
const officialDirectory = parseOfficialDirectory(directory, sitemap);
assert.ok(!navigationChanged(manifest, officialDirectory), 'Source manifest navigation does not match the official directory snapshot');
assert.deepEqual(manifest.groups.flatMap(({ pages }) => pages), [...known], 'Navigation is incomplete or out of order');
await verifyNavigation(manifest);
assert.deepEqual(translations.pages.map(({ slug }) => slug), [...known], 'Missing or extra translation revisions');
const revisions = new Map(translations.pages.map((page) => [page.slug, page.sourceSha256]));
const files = (await readdir(resolve(root, 'docs'))).filter((name) => name.endsWith('.md')).sort();
assert.deepEqual(files, [...known].map((slug) => `${slug}.md`).concat('translation.md').sort(), 'Missing or extra published Markdown pages');
for (const name of files) {
  const { description } = pageMetadata(await read(`docs/${name}`));
  assert.ok(typeof description === 'string' && description.length >= 50 && description.length <= 160, `${name}: description frontmatter must contain 50-160 characters`);
  assert.ok(!/`|\*\*|\]\(/.test(description), `${name}: description must be plain text`);
}
const contents = new Map();
const ids = new Map();
let codeBlocks = 0, tableRows = 0;
for (const page of manifest.pages) {
  const source = await read(page.file);
  const translated = await read(page.target);
  assert.equal(sha256(source), page.sha256, `${page.slug}: damaged source snapshot`);
  assert.equal(revisions.get(page.slug), page.sha256, `${page.slug}: source changed; translate before publishing`);
  assert.deepEqual(structure(translated, page.slug, known), structure(source, page.slug, known), `${page.slug}: headings, paragraphs, lists, tables, code or links differ from source`);
  assert.ok(!translated.includes('<!-- translation-source -->') && !translated.includes('非官方简体中文翻译。'), `${page.slug}: translation notice belongs only on translation.md`);
  assert.ok(!/OMP_KEEP_\d+|TODO_TRANSLATE|\[翻译待补\]/.test(translated), `${page.slug}: unfinished translation`);
  const body = stripTranslationNotice(translated);
  const tree = parse(body);
  let prose = '';
  walk(tree, (node) => {
    if (node.type === 'text') prose += node.value;
    if (node.type === 'code') codeBlocks++;
    if (node.type === 'tableRow') tableRows++;
    if (node.type === 'paragraph' || node.type === 'tableCell') {
      const text = proseContent(node);
      // Long English prose outside examples should not silently remain untranslated.
      const withoutLiterals = text.replace(/https?:\/\/\S+/g, '').replace(/[A-Z][A-Z0-9_]+/g, '');
      if (!/[\u3400-\u9fff]/.test(withoutLiterals) && /(?:\b[a-zA-Z]+\b[\s,;:]+){9}/.test(withoutLiterals)) {
        throw new Error(`${page.slug}: possible untranslated prose: ${text.slice(0, 180)}`);
      }
    }
  });
  assert.ok((prose.match(/[\u3400-\u9fff]/g) || []).length >= 100, `${page.slug}: missing Chinese prose`);
  assert.ok(!/\u2014|\u2013| -- /.test(prose), `${page.slug}: forbidden dash in prose`);
  const pageIds = new Set(headings(body).map(({ id }) => id));
  for (const [, id] of body.matchAll(/<a id="([^"]+)"><\/a>/g)) pageIds.add(id);
  for (const { id } of headings(source)) assert.ok(pageIds.has(id), `${page.slug}: lost upstream anchor #${id}`);
  ids.set(page.slug, pageIds);
  contents.set(page.slug, translated);
}
ids.set('translation', new Set(headings(await read('docs/translation.md')).map(({ id }) => id)));
for (const [slug, text] of contents) {
  walk(parse(stripTranslationNotice(text)), (node) => {
    if (node.type !== 'link' && node.type !== 'image' && node.type !== 'definition') return;
    const target = resolveOfficialLink(node.url, slug, known);
    if (!target) return;
    assert.ok(!node.url.startsWith('https://omp.sh/docs'), `${slug}: unlocalized link ${node.url}`);
    if (target.hash) assert.ok(ids.get(target.slug)?.has(decodeURIComponent(target.hash)), `${slug}: broken link ${canonicalLink(node.url, slug, known)}`);
  });
}
assert.match(await read('LICENSE'), /^MIT License\n/);
await verifyPi();
console.log(`Translation verified: ${known.size}/${manifest.pages.length} official pages, ${codeBlocks} verbatim code blocks, ${tableRows} table rows; structure, revisions and internal anchors match`);
