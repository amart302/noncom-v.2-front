import { cn } from '@/shared/lib';
import { Button, Typography } from '@/shared/ui';

import { organizationIcon, organizationSwitcherIcon } from '../assets';

export function OrganizationSwitcher({ collapsed }: { collapsed: boolean }) {
  return (
    <Button
      variant="outline"
      className={cn(
        'h-12 w-full shrink-0 justify-start gap-2 bg-(--surface) px-2 text-left hover:bg-(--surface-accent)',
        collapsed && 'pr-1.5',
      )}
      title={collapsed ? 'Фонд «Добро»' : undefined}
    >
      <span className="relative size-8 shrink-0 rounded-full bg-(--surface-blue-tint)">
        <img
          src={organizationIcon}
          alt=""
          className="absolute top-1.75 left-1.75 size-4.25"
        />
      </span>
      <span
        className={cn('flex w-28 shrink-0 flex-col', collapsed && 'sr-only')}
      >
        <Typography
          component="span"
          variant="action"
          className="truncate leading-4.25"
        >
          Фонд «Добро»
        </Typography>
        <Typography
          component="span"
          variant="caption"
          className="text-(--text-secondary)"
        >
          Кабинет
        </Typography>
      </span>
      {!collapsed && (
        <img
          src={organizationSwitcherIcon}
          alt=""
          className="size-3.75 shrink-0"
        />
      )}
    </Button>
  );
}
