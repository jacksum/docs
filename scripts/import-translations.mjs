import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTranslation, sha256, structure } from './markdown.mjs';
import { withDescription } from './page-metadata.mjs';
import { writeNavigation } from './navigation.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const input = process.argv[2];
if (!input) throw new Error('Usage: node scripts/import-translations.mjs <translated-markdown-directory> [slug ...]');
const directory = resolve(input);
const manifest = JSON.parse(await readFile(resolve(root, 'source-manifest.json'), 'utf8'));
const known = new Set(manifest.pages.map(({ slug }) => slug));
const requested = process.argv.slice(3);
for (const slug of requested) if (!known.has(slug)) throw new Error(`Unknown page: ${slug}`);
const pages = manifest.pages.filter(({ slug }) => !requested.length || requested.includes(slug));
const lockPath = resolve(root, 'translation-manifest.json');
const lock = await readFile(lockPath, 'utf8').then(JSON.parse).catch((error) => {
  if (error.code === 'ENOENT') return { pages: [] };
  throw error;
});
const revisions = new Map(lock.pages.map((page) => [page.slug, page]));
const prepared = [];
for (const page of pages) {
  const source = await readFile(resolve(root, page.file), 'utf8');
  assert.equal(sha256(source), page.sha256, `${page.slug}: source checksum mismatch`);
  const translated = await readFile(resolve(directory, `${page.slug}.md`), 'utf8');
  const metadata = await readFile(resolve(directory, `${page.slug}.json`), 'utf8').then(JSON.parse).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (metadata) assert.equal(metadata.sourceSha256, page.sha256, `${page.slug}: translation belongs to another source revision`);
  assert.deepEqual(structure(translated, page.slug, known), structure(source, page.slug, known), `${page.slug}: incomplete translation or modified code`);
  const output = withDescription(renderTranslation(source, translated, page, known));
  assert.deepEqual(structure(output, page.slug, known), structure(source, page.slug, known), `${page.slug}: import changed structure`);
  prepared.push({ path: resolve(root, page.target), content: output });
  revisions.set(page.slug, { slug: page.slug, sourceSha256: page.sha256 });
}
await mkdir(resolve(root, 'docs'), { recursive: true });
for (const { path, content } of prepared) await writeFile(path, content);
await writeFile(lockPath, JSON.stringify({ pages: manifest.pages.flatMap(({ slug }) => revisions.has(slug) ? [revisions.get(slug)] : []) }, null, 2) + '\n');
await writeNavigation(manifest);
console.log(`Imported ${prepared.length} complete translations`);
