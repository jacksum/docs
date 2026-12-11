import { removeBase, useLocation, withBase } from '@rspress/core/runtime';
import { Layout as DefaultLayout, Link, NavList, type LayoutProps } from '@rspress/core/theme-original';
import { SidebarControls } from './SidebarControls';
import { DocumentSwitcher } from './DocumentSwitcher';
import { projectForPath, projectNavigation } from '../projects/registry.mjs';

export * from '@rspress/core/theme-original';

export function Layout({ beforeDoc, beforeNavTitle, afterRightNavItems, ...props }: LayoutProps) {
  const { pathname } = useLocation();
  const project = projectForPath(removeBase(pathname));

  return (
    <DefaultLayout
      {...props}
      beforeDoc={<>{beforeDoc}{project && <SidebarControls />}</>}
      beforeNavTitle={<>{beforeNavTitle}<DocumentSwitcher key={project?.id ?? 'home'} current={project?.id ?? ''} /></>}
      navTitle={
        <div className="rp-nav__title">
          <Link href={project?.link ?? '/'} className="rp-nav__title__link">
            {project && <div className="rp-nav__title__logo">
              <img src={withBase(project.icon)} alt="" className="rspress-logo rp-nav__title__logo-image" />
            </div>}
            <span>{project?.label ?? 'docs-translate'}</span>
          </Link>
        </div>
      }
      afterRightNavItems={<>{project && <NavList items={projectNavigation(project)} />}{afterRightNavItems}</>}
    />
  );
}
