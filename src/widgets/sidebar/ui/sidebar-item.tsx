import { NavLink } from 'react-router';

import { cn } from '@/shared/lib';

import type { NavigationItem } from '../config/navigation';

type SidebarItemProps = NavigationItem & {
  collapsed: boolean;
};

export function SidebarItem({
  label,
  path,
  icon,
  collapsed,
}: SidebarItemProps) {
  const classes = cn(
    'flex h-9 items-center gap-3 rounded-lg px-3 text-[13px]/[18px] text-(--text-primary) whitespace-nowrap',
    collapsed && 'justify-center px-0',
  );

  const content = (
    <>
      <span
        aria-hidden="true"
        className="size-4.25 shrink-0 bg-(--text-secondary) group-aria-[current=page]:bg-(--brand-blue)"
        style={{ mask: `url("${icon}") center / contain no-repeat` }}
      />
      <span className={collapsed ? 'sr-only' : 'w-36 shrink-0'}>{label}</span>
    </>
  );

  return (
    <NavLink
      to={path}
      end
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          classes,
          'group hover:bg-(--surface-accent)',
          isActive &&
            'bg-(--surface-blue-tint) font-semibold text-(--text-accent)',
        )
      }
    >
      {content}
    </NavLink>
  );
}
