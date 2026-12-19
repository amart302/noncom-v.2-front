import { cn } from '@/shared/lib';
import { Button } from '@/shared/ui';

import { sidebarCollapseIcon } from '../assets';
import { navigation } from '../config/navigation';
import { OrganizationSwitcher } from './organization-switcher';
import { SidebarGroup } from './sidebar-group';

type SidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
};

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        'flex w-56 shrink-0 flex-col bg-(--surface-sidebar) font-(family-name:--font-golos) shadow-[inset_-1px_0_0_var(--border-interface)] min-h-[max(864px,calc(100dvh-68px))]',
        collapsed && 'w-18',
      )}
    >
      <nav
        aria-label="Навигация по кабинету"
        className={cn(
          '-mb-2 flex flex-1 flex-col gap-3 px-3 py-4',
          collapsed && 'gap-2',
        )}
      >
        {navigation.map((group, index) => (
          <SidebarGroup
            key={group.label}
            {...group}
            collapsed={collapsed}
            separator={index > 0}
          />
        ))}
      </nav>
      <div className="flex h-31 shrink-0 flex-col gap-2 px-3 pt-2 pb-3.75">
        <Button
          variant="ghost"
          size="md"
          className={cn(
            'h-9 shrink-0 w-full justify-start gap-2 px-3 font-medium text-(--text-secondary) hover:bg-(--surface-accent)',
            collapsed && 'justify-center px-0',
          )}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Развернуть меню' : 'Свернуть меню'}
          onClick={onToggle}
        >
          <img
            src={sidebarCollapseIcon}
            alt=""
            className={cn('size-4.25', collapsed && 'rotate-180')}
          />
          {!collapsed && 'Свернуть меню'}
        </Button>
        <div className="h-px shrink-0 bg-(--border-interface)" />
        <OrganizationSwitcher collapsed={collapsed} />
      </div>
    </aside>
  );
}
