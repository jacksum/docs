import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { projectRoot } from './projects.mjs';
import { resolve } from 'node:path';
import { navigationChanged, parseOfficialDirectory } from './upstream-directory.mjs';
import { commitSnapshot } from './snapshot-transaction.mjs';

const origin = 'https://omp.sh';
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

export async function syncUpstream({ root = projectRoot('omp'), check = false, downloadPage = download } = {}) {
  const [map, directory] = await Promise.all([
    downloadPage(`${origin}/sitemap.xml`), downloadPage(`${origin}/llms.txt`),
  ]);
  const { groups, pages } = parseOfficialDirectory(directory, map);
  const previousText = await readFile(resolve(root, 'source-manifest.json'), 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  const previous = previousText ? JSON.parse(previousText) : { pages: [] };
  const old = new Map(previous.pages.map((page) => [page.slug, page]));
  const directoryChanged = navigationChanged(previous, { groups, pages });
  const changed = [];
  const pending = new Map();
  let next = 0;
  const downloads = await Promise.allSettled(Array.from({ length: 4 }, async () => {
    while (next < pages.length) {
      const page = pages[next++];
      const content = await downloadPage(page.markdownUrl);
      if (!content.startsWith('# ') || /<!doctype|<html/i.test(content)) throw new Error(`Expected a Markdown document: ${page.markdownUrl}`);
      page.sha256 = sha256(content);
      page.file = `upstream/${page.slug}.md`;
      page.target = `docs/${page.slug}.md`;
      if (old.get(page.slug)?.sha256 !== page.sha256) changed.push(page.slug);
      pending.set(page.file, content);
    }
  }));
  const failed = downloads.find(({ status }) => status === 'rejected');
  if (failed) throw failed.reason;
  const removed = [...old.keys()].filter((slug) => !pages.some((page) => page.slug === slug));
  if (!check) {
    const manifest = { origin, directoryUrl: `${origin}/llms.txt`, sitemapUrl: `${origin}/sitemap.xml`, fetchedAt: new Date().toISOString(), groups, pages };
    pending.set('upstream/llms.txt', directory);
    pending.set('upstream/sitemap.xml', map);
    pending.set('source-manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
    await commitSnapshot(root, pending, { validate: async () => {
      const currentText = await readFile(resolve(root, 'source-manifest.json'), 'utf8').catch((error) => {
        if (error.code === 'ENOENT') return null;
        throw error;
      });
      if (currentText !== previousText) throw new Error('Source manifest changed during download; retry the sync');
    } });
  }
  return { changed, removed, directoryChanged, count: pages.length };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const { changed, removed, directoryChanged, count } = await syncUpstream({ check });
  if (check && (changed.length || removed.length || directoryChanged)) {
    if (directoryChanged) console.error('Official directory metadata changed');
    console.error('Changed or new:', changed.join(', ') || '(none)');
    console.error('Removed:', removed.join(', ') || '(none)');
    process.exitCode = 1;
  } else if (check) console.log(`Official sources unchanged: ${count} pages`);
  else console.log(`Fetched ${count} official pages; ${changed.length} changed, ${removed.length} removed`);
}
