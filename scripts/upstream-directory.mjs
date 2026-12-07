const origin = 'https://omp.sh';

export function parseOfficialDirectory(directory, sitemap) {
  const sitemapPages = [...sitemap.matchAll(/<loc>(https:\/\/omp\.sh\/docs(?:\/[^<]+)?)<\/loc>/g)]
    .map(([, url]) => url === `${origin}/docs` ? 'index' : url.split('/').at(-1));
  const groups = [];
  const pages = [];
  for (const line of directory.split('\n')) {
    const group = line.match(/^## (.+)$/);
    if (group) groups.push({ title: group[1], pages: [] });
    const page = line.match(/^- \[([^\]]+)\]\((https:\/\/omp\.sh\/docs\/([\w-]+)\.md)\): (.+)$/);
    if (!page) continue;
    const [, title, markdownUrl, slug, description] = page;
    if (!groups.length) throw new Error('Page without a navigation group');
    groups.at(-1).pages.push(slug);
    pages.push({ slug, title, description, url: slug === 'index' ? `${origin}/docs` : `${origin}/docs/${slug}`, markdownUrl });
  }
  if (!pages.length || new Set(pages.map(({ slug }) => slug)).size !== pages.length) {
    throw new Error('Empty or duplicate official directory');
  }
  if (JSON.stringify([...sitemapPages].sort()) !== JSON.stringify(pages.map(({ slug }) => slug).sort())) {
    throw new Error('Official sitemap and llms.txt disagree; review the directory before syncing');
  }
  return { groups, pages };
}

export function navigationChanged(previous, current) {
  const navigation = ({ groups = [], pages = [] }) => ({
    groups: groups.map(({ title, pages }) => ({ title, pages })),
    pages: pages.map(({ slug, title, description, url, markdownUrl }) => ({ slug, title, description, url, markdownUrl })),
  });
  return JSON.stringify(navigation(previous)) !== JSON.stringify(navigation(current));
}
