import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const groupTitles = {
  'Get started': '开始使用',
  'Using omp': '使用 omp',
  'Sessions & context': '会话与上下文',
  'Models & accounts': '模型与账户',
  'Tools & capabilities': '工具与能力',
  'Agents & collaboration': '智能体与协作',
  'Safety & privacy': '安全与隐私',
  Customize: '自定义',
  'Build & integrate': '开发与集成',
  'Reference & help': '参考与帮助',
};

export function navigationData(manifest) {
  assert.deepEqual(manifest.groups.flatMap(({ pages }) => pages), manifest.pages.map(({ slug }) => slug), 'Official page order and navigation groups disagree');
  return {
    '_meta.json': [
      ...manifest.groups.flatMap((group) => {
        assert.ok(groupTitles[group.title], `Add a Chinese navigation title for official group: ${group.title}`);
        return [
          { type: 'section-header', label: groupTitles[group.title] },
          ...group.pages.map((slug) => ({ type: 'file', name: slug })),
        ];
      }),
      { type: 'divider' },
      { type: 'file', name: 'translation' },
    ],
    '_nav.json': [
      { text: '快速入门', link: '/quickstart' },
      { text: '官网原文', link: 'https://omp.sh/docs' },
    ],
  };
}

export async function writeNavigation(manifest) {
  for (const [name, value] of Object.entries(navigationData(manifest))) {
    await writeFile(resolve(root, 'docs', name), JSON.stringify(value, null, 2) + '\n');
  }
}

export async function verifyNavigation(manifest) {
  for (const [name, expected] of Object.entries(navigationData(manifest))) {
    const actual = JSON.parse(await readFile(resolve(root, 'docs', name), 'utf8'));
    assert.deepEqual(actual, expected, `${name}: navigation is stale; run npm run navigation`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = JSON.parse(await readFile(resolve(root, 'source-manifest.json'), 'utf8'));
  await writeNavigation(manifest);
  console.log(`Generated native Rspress navigation: ${manifest.groups.length} section headings, ${manifest.pages.length} official pages`);
}
