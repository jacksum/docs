export const projects = [
  {
    id: 'pi',
    label: 'Pi 中文文档',
    description: '可扩展的终端智能体 · v1.9.0',
    link: '/pi/',
    icon: '/pi-icon.svg',
    quickstart: '/pi/quickstart.html',
    official: 'https://docs.pi.dev/latest/',
  },
  {
    id: 'omp',
    label: 'Oh My Pi 中文文档',
    description: '内置子代理和开发工具',
    link: '/',
    icon: '/omp-official.svg',
    quickstart: '/quickstart.html',
    official: 'https://omp.sh/docs',
  },
];

export function projectForPath(pathname) {
  return projects.find(({ id }) => id === (/^\/pi(?:\/|\.html$|$)/.test(pathname) ? 'pi' : 'omp'));
}

export function projectNavigation(project) {
  return [
    { text: '快速入门', link: project.quickstart },
    { text: '官网原文', link: project.official },
  ];
}
