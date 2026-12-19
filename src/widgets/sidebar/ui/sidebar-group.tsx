import { cn } from '@/shared/lib';
import { Typography } from '@/shared/ui';

import type { NavigationItem } from '../config/navigation';
import { SidebarItem } from './sidebar-item';

type SidebarGroupProps = {
  label: string;
  items: NavigationItem[];
  collapsed: boolean;
  separator: boolean;
};

export function SidebarGroup({
  label,
  items,
  collapsed,
  separator,
}: SidebarGroupProps) {
  return (
    <section aria-label={label} className="flex flex-col gap-1">
      <Typography
        component="h2"
        variant="caption"
        className={cn(
          'flex h-5 items-center px-3 font-medium text-(--text-secondary)',
          collapsed && 'sr-only',
        )}
      >
        <span className="w-43 shrink-0">{label}</span>
      </Typography>
      {collapsed && separator && (
        <div className="h-px bg-(--border-interface)" />
      )}
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item.label}>
            <SidebarItem {...item} collapsed={collapsed} />
          </li>
        ))}
      </ul>
    </section>
  );
}
