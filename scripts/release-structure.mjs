import assert from 'node:assert/strict';
import { parse, walk } from './markdown.mjs';

export function canonicalReleaseLink(link, page) {
  const root = `https://github.com/earendil-works/pi/blob/release/packages/coding-agent/docs/`;
  if (link.startsWith('/images/')) link = `.${link}`;
  const url = new URL(link, `${root}${page.slug}.md`);
  // References to examples and source are pinned as a tag or commit in translations.
  if (/^https:\/\/github\.com\/earendil-works\/pi\/(?:tree|blob)\/(?:main|v\d+\.\d+\.\d+|[a-f0-9]{40})\/?$/.test(url.href)) return 'https://github.com/earendil-works/pi';
  return url.href.replace(/^(https:\/\/github\.com\/earendil-works\/pi)\/(?:blob|tree)\/(?:main|release|v\d+\.\d+\.\d+|[a-f0-9]{40})\//, '$1/blob/release/').replace(/\/$/, '');
}

export function releaseStructure(text, page) {
  const result = { paragraphs: 0, blockquotes: 0, inlineCode: [], links: [] };
  const tree = parse(text);
  const definitions = new Map();
  walk(tree, (node) => { if (node.type === 'definition') definitions.set(node.identifier, node.url); });
  walk(tree, (node) => {
    if (node.type === 'paragraph' && !node.children.every((child) => child.type === 'image' || (child.type === 'html' && /^<a\s+id=/.test(child.value)))) result.paragraphs++;
    if (node.type === 'blockquote') result.blockquotes++;
    if (node.type === 'inlineCode') result.inlineCode.push(node.value);
    if (['link', 'image'].includes(node.type)) result.links.push(canonicalReleaseLink(node.url, page));
    if (['linkReference', 'imageReference'].includes(node.type)) {
      assert.ok(definitions.has(node.identifier), `Missing link definition: ${node.identifier}`);
      result.links.push(canonicalReleaseLink(definitions.get(node.identifier), page));
    }
    if (node.type === 'html') {
      for (const [, src] of node.value.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) result.links.push(canonicalReleaseLink(src, page));
    }
  });
  result.inlineCode.sort();
  result.links.sort();
  return result;
}

export function verifyReleaseStructure(source, translated, page) {
  const expected = releaseStructure(source, page);
  const exceptions = page.structureAdaptation;
  if (exceptions) {
    assert.ok(exceptions.reason?.trim(), `${page.slug}: explain structural exceptions`);
    for (const field of ['paragraphs', 'blockquotes']) {
      if (exceptions[field] !== undefined) expected[field] += exceptions[field];
    }
    for (const field of ['inlineCode', 'links']) {
      for (const value of exceptions[field]?.remove ?? []) {
        const index = expected[field].indexOf(value);
        assert.ok(index >= 0, `${page.slug}: stale ${field} exception: ${value}`);
        expected[field].splice(index, 1);
      }
      expected[field].push(...exceptions[field]?.add ?? []);
      expected[field].sort();
    }
  }
  assert.deepEqual(releaseStructure(translated, page), expected, `${page.slug}: paragraphs, quotes, inline code or links differ from source`);
}
