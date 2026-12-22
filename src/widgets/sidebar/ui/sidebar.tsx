import { cn } from '@/shared/lib';
import { Button } from '@/shared/ui';

import { sidebarCollapseIcon, sidebarExpandIcon } from '../assets';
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
        'relative flex w-56 shrink-0 flex-col bg-(--surface-sidebar) font-(family-name:--font-golos) antialiased min-h-[max(864px,calc(100dvh-68px))]',
        collapsed && 'w-18',
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 w-px bg-(--border-interface)"
      />
      <nav
        aria-label="Навигация по кабинету"
        className={cn(
          'flex flex-1 flex-col gap-3 px-3 pt-4 pb-2',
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
      <div className="flex shrink-0 flex-col gap-2 px-3 pb-3.75">
        <Button
          variant="ghost"
          size="md"
          className={cn(
            'h-9 w-full font-medium text-(--text-secondary) hover:bg-(--surface-accent)',
            !collapsed && 'justify-start',
          )}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Развернуть меню' : 'Свернуть меню'}
          onClick={onToggle}
        >
          <img
            src={collapsed ? sidebarExpandIcon : sidebarCollapseIcon}
            alt=""
            className={collapsed ? 'size-4.5' : 'size-4.25'}
          />
          {!collapsed && 'Свернуть меню'}
        </Button>
        <div className="h-px shrink-0 bg-(--border-interface)" />
        <OrganizationSwitcher collapsed={collapsed} />
      </div>
    </aside>
  );
}
