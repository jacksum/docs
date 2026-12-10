import { removeBase, useLocation, withBase } from '@rspress/core/runtime';
import { Layout as DefaultLayout, Link, NavList, type LayoutProps } from '@rspress/core/theme-original';
import { DocumentSwitcher } from '../shared/DocumentSwitcher';
import { projectForPath, projectNavigation } from '../shared/projects.mjs';

export * from '@rspress/core/theme-original';

export function Layout({ beforeNavTitle, afterRightNavItems, ...props }: LayoutProps) {
  const { pathname } = useLocation();
  const project = projectForPath(removeBase(pathname))!;

  return (
    <DefaultLayout
      {...props}
      beforeNavTitle={<>{beforeNavTitle}<DocumentSwitcher key={project.id} current={project.id} /></>}
      navTitle={
        <div className="rp-nav__title">
          <Link href={project.link} className="rp-nav__title__link">
            <div className="rp-nav__title__logo">
              <img src={withBase(project.icon)} alt="" className="rspress-logo rp-nav__title__logo-image" />
            </div>
            <span>{project.label}</span>
          </Link>
        </div>
      }
      afterRightNavItems={<><NavList items={projectNavigation(project)} />{afterRightNavItems}</>}
    />
  );
}
