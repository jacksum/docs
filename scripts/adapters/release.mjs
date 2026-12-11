import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { projectRoot } from '../projects.mjs';
import { resolve } from 'node:path';
import { parse, walk, headings, sha256 } from '../markdown.mjs';
import { verifyReleaseStructure } from '../release-structure.mjs';
import { pageMetadata } from '../page-metadata.mjs';

function signature(text) {
  const result = { code: [], headings: [], tables: [], lists: [] };
  walk(parse(text), (node) => {
    if (node.type === 'code') result.code.push(node.value);
    if (node.type === 'heading') result.headings.push(node.depth);
    if (node.type === 'table') result.tables.push(node.children.map((row) => row.children.length));
    if (node.type === 'list') result.lists.push([node.ordered, node.start, node.children.length]);
  });
  return result;
}

export async function verify(project) {
  const root = projectRoot(project.id);
  const read = (path) => readFile(resolve(root, path), 'utf8');
  const manifest = JSON.parse(await read('source-manifest.json'));
  const upstreamDirectory = JSON.parse(await read('upstream/docs.json'));
  const officialFiles = [];
  function visit(value) {
    if (!value || typeof value !== 'object') return;
    if (typeof value.path === 'string' && value.path.endsWith('.md')) officialFiles.push(value.path.slice(0, -3));
    for (const child of Object.values(value)) {
      if (Array.isArray(child)) child.forEach(visit);
      else if (child && typeof child === 'object') visit(child);
    }
  }
  visit(upstreamDirectory);
  assert.deepEqual(manifest.pages.map(({ slug }) => slug).sort(), officialFiles.sort(), 'Pi source manifest does not match the official directory');
  const files = (await readdir(resolve(root, 'docs'))).filter((name) => name.endsWith('.md')).sort();
  assert.deepEqual(files, [...officialFiles, 'translation'].map((slug) => `${slug}.md`).sort(), 'Missing or extra Pi pages');
  const notice = await read('docs/translation.md');
  assert.ok(notice.includes(manifest.version) && notice.includes(manifest.commit), 'Pi translation version is stale');
  const license = await read('upstream/LICENSE');
  for (const line of license.split('\n').filter((line) => line.startsWith('Copyright'))) {
    assert.ok(notice.includes(line), 'Pi translation notice must retain current upstream copyright');
  }
  const revisions = JSON.parse(await read('translation-manifest.json'));
  assert.deepEqual(revisions.pages, manifest.pages.map(({ slug, sha256 }) => ({ slug, sourceSha256: sha256 })), 'Translation revisions do not match the release snapshot');
  assert.ok(project.description.includes(manifest.version), 'Project switcher version is stale');
  for (const page of manifest.pages) {
    const source = await read(page.source);
    const translated = await read(page.target);
    assert.equal(sha256(source), page.sha256, `${page.slug}: damaged source snapshot`);
    verifyReleaseStructure(source, translated, page);
    const original = signature(source), actual = signature(translated);
    if (page.codeAdaptation) {
      assert.ok(page.codeAdaptation.reason);
      assert.equal(sha256(JSON.stringify(actual.code)), page.codeAdaptation.sha256, `${page.slug}: review changes to adapted examples`);
    } else {
      assert.deepEqual(actual.code, original.code, `${page.slug}: code examples differ from source`);
    }
    assert.deepEqual(actual.headings, original.headings, `${page.slug}: heading structure differs from source`);
    assert.deepEqual(actual.tables, original.tables, `${page.slug}: table structure differs from source`);
    assert.deepEqual(actual.lists, original.lists, `${page.slug}: list structure differs from source`);
    const ids = new Set(headings(translated).map(({ id }) => id));
    for (const match of translated.matchAll(/(?:\\?\{#([^}]+)\}|<a id="([^"]+)"><\/a>)/g)) ids.add(match[1] || match[2]);
    for (const { id } of headings(source)) assert.ok(ids.has(id), `${page.slug}: lost source anchor #${id}`);
    const { description } = pageMetadata(translated);
    assert.ok(typeof description === 'string' && description.trim(), `${page.slug}: missing description`);
    assert.ok(!/TODO_TRANSLATE|\[翻译待补\]/.test(translated), `${page.slug}: unfinished translation`);
    assert.ok(!/翻译说明|本文档为版本快照|本文对应|本站译自|非官方.*翻译/.test(translated), `${page.slug}: translation notices belong only on translation.md`);
  }
  console.log(`Pi verified: ${manifest.version}, ${manifest.pages.length} source pages; source hashes, structure, code and original anchors match`);
}
