import { cn } from '@/shared/lib';
import { Typography } from '@/shared/ui';

import { organizationIcon, organizationSwitcherIcon } from '../assets';

export function OrganizationSwitcher({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        'flex h-12 shrink-0 items-center gap-2 rounded-lg border border-(--border-interface) bg-(--surface) px-2 hover:bg-(--surface-accent)',
        collapsed && 'justify-center px-0',
      )}
      title={collapsed ? 'Фонд «Добро»' : undefined}
    >
      <div className="relative size-8 shrink-0 rounded-full bg-(--surface-blue-tint)">
        <img
          src={organizationIcon}
          alt=""
          className="absolute top-1.75 left-1.75 size-4.25"
        />
      </div>
      <div className={cn('w-28 shrink-0', collapsed && 'sr-only')}>
        <Typography
          component="div"
          variant="action"
          className="truncate leading-[17px]"
        >
          Фонд «Добро»
        </Typography>
        <Typography
          component="div"
          variant="caption"
          className="text-(--text-secondary)"
        >
          Кабинет
        </Typography>
      </div>
      {!collapsed && (
        <img
          src={organizationSwitcherIcon}
          alt=""
          className="size-3.75 shrink-0"
        />
      )}
    </div>
  );
}
