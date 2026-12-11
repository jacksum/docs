import { parseDocument } from 'yaml';

export function renderHomepage(markdown, projects) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) throw new Error('Homepage must have frontmatter');
  const document = parseDocument(match[1]);
  if (document.errors.length) throw document.errors[0];
  document.setIn(['hero', 'actions'], projects.map((project, index) => ({
    theme: index === 0 ? 'brand' : 'alt',
    text: project.label,
    link: project.link,
  })));
  return `---\n${document.toString()}---${markdown.slice(match[0].length)}`;
}
