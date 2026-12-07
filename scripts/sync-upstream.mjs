import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { navigationChanged, parseOfficialDirectory } from './upstream-directory.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const origin = 'https://omp.sh';
const check = process.argv.includes('--check');
const sha256 = (text) => createHash('sha256').update(text).digest('hex');

async function download(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return (await response.text()).replace(/\r\n/g, '\n');
    } catch (error) {
      if (attempt === 2) throw error;
      await new Promise((done) => setTimeout(done, 1000 * (attempt + 1)));
    }
  }
}

const [map, directory] = await Promise.all([
  download(`${origin}/sitemap.xml`), download(`${origin}/llms.txt`),
]);
const { groups, pages } = parseOfficialDirectory(directory, map);
const previous = await readFile(resolve(root, 'source-manifest.json'), 'utf8').then(JSON.parse).catch((error) => {
  if (error.code === 'ENOENT') return { pages: [] };
  throw error;
});
const old = new Map(previous.pages.map((page) => [page.slug, page]));
const directoryChanged = navigationChanged(previous, { groups, pages });
const changed = [];
let next = 0;
await mkdir(resolve(root, 'upstream'), { recursive: true });
await Promise.all(Array.from({ length: 4 }, async () => {
  while (next < pages.length) {
    const page = pages[next++];
    const content = await download(page.markdownUrl);
    if (!content.startsWith('# ') || /<!doctype|<html/i.test(content)) {
      throw new Error(`Expected a Markdown document: ${page.markdownUrl}`);
    }
    page.sha256 = sha256(content);
    page.file = `upstream/${page.slug}.md`;
    page.target = `docs/${page.slug}.md`;
    if (old.get(page.slug)?.sha256 !== page.sha256) changed.push(page.slug);
    if (!check) await writeFile(resolve(root, page.file), content);
  }
}));
const removed = [...old.keys()].filter((slug) => !pages.some((page) => page.slug === slug));
if (check) {
  if (changed.length || removed.length || directoryChanged) {
    if (directoryChanged) console.error('Official directory metadata changed');
    console.error('Changed or new:', changed.join(', ') || '(none)');
    console.error('Removed:', removed.join(', ') || '(none)');
    process.exitCode = 1;
  } else console.log(`Official sources unchanged: ${pages.length} pages`);
} else {
  const manifest = { origin, directoryUrl: `${origin}/llms.txt`, sitemapUrl: `${origin}/sitemap.xml`, fetchedAt: new Date().toISOString(), groups, pages };
  await writeFile(resolve(root, 'source-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  await writeFile(resolve(root, 'upstream/llms.txt'), directory);
  await writeFile(resolve(root, 'upstream/sitemap.xml'), map);
  console.log(`Fetched ${pages.length} official pages; ${changed.length} changed, ${removed.length} removed`);
}
