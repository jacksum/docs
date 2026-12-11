export const projects = [
  {
    id: 'pi',
    sourceType: 'release',
    label: 'Pi 中文文档',
    description: '可扩展的终端智能体 · v1.9.0',
    link: '/pi/',
    icon: '/pi-icon.svg',
    quickstart: '/pi/quickstart.html',
    official: 'https://docs.pi.dev/latest/',
  },
  {
    id: 'omp',
    sourceType: 'omp-website',
    label: 'Oh My Pi 中文文档',
    description: '内置子代理和开发工具',
    link: '/omp/',
    icon: '/omp-official.svg',
    quickstart: '/omp/quickstart.html',
    official: 'https://omp.sh/docs',
  },
];

export function projectForPath(pathname) {
  return [...projects].sort((a, b) => b.link.length - a.link.length)
    .find(({ link }) => link === '/' || pathname === link.slice(0, -1) || pathname.startsWith(link));
}

export function projectNavigation(project) {
  return [
    { text: '快速入门', link: project.quickstart },
    { text: '官网原文', link: project.official },
  ];
}
