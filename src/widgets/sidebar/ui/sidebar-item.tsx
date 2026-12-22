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
  const classes =
    'flex h-9 items-center gap-3 rounded-lg px-3 text-[13px]/4.5 text-(--text-primary) whitespace-nowrap';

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
      end={!path}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          classes,
          collapsed && 'justify-center',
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
