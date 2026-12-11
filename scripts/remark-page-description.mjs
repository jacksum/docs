const text = (node) => node.value ?? (node.children ?? []).map(text).join('');

// The official Markdown export quotes the page description, but its HTML uses a header paragraph.
const normalizePath = (path) => String(path ?? '').replaceAll('\\', '/');
export default function remarkPageDescription({ paths }) {
  const pages = new Set(paths.map(normalizePath));
  return (tree, file) => {
    if (!pages.has(normalizePath(file.path))) return;
    const heading = tree.children.findIndex((node) => node.type === 'heading' && node.depth === 1);
    if (heading < 0) return;
    for (let index = heading + 1; index < tree.children.length; index++) {
      const node = tree.children[index];
      if (node.type === 'html' && node.value.trim().startsWith('<!--')) continue;
      if (node.type === 'mdxFlowExpression' && node.value.trim().startsWith('/*')) continue;
      if (node.type === 'blockquote' && text(node).startsWith('非官方简体中文翻译。')) continue;
      // Only the introductory block is a description; never unwrap later quotes or warnings.
      if (node.type !== 'blockquote' || node.children.length !== 1 || node.children[0].type !== 'paragraph') return;
      const paragraph = node.children[0];
      tree.children[index] = {
        ...paragraph,
        data: { ...paragraph.data, hProperties: { ...paragraph.data?.hProperties, className: ['omp-page-description'] } },
      };
      return;
    }
  };
}
