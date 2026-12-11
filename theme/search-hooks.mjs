// Local search returns extensionless routes; GitHub Pages needs the emitted HTML filenames.
export function htmlLink(link) {
  const suffixAt = link.search(/[?#]/);
  const path = suffixAt < 0 ? link : link.slice(0, suffixAt);
  const suffix = suffixAt < 0 ? '' : link.slice(suffixAt);
  if (!path || path.endsWith('/') || path.endsWith('.html') || /^[a-z][a-z\d+.-]*:/i.test(path)) return link;
  return `${path}.html${suffix}`;
}

export function afterSearch(_query, groups) {
  for (const group of groups) {
    if (group.renderType !== 'default' || !Array.isArray(group.result)) continue;
    for (const item of group.result) item.link = htmlLink(item.link);
  }
}
