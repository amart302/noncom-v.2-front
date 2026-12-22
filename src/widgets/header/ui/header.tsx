import { Link } from 'react-router';

import { logoFull, logoIcon } from '@/shared/assets';
import { cn } from '@/shared/lib';
import { Button, Input, Typography } from '@/shared/ui';

import { notificationIcon, searchIcon, userIcon } from '../assets';

export function Header({
  sidebarCollapsed = false,
}: {
  sidebarCollapsed?: boolean;
}) {
  return (
    <header className="relative flex h-17 items-center bg-(--surface) font-(family-name:--font-golos) antialiased">
      <div
        className={cn(
          'relative flex h-17 w-56 shrink-0 items-center bg-(--surface-sidebar)',
          sidebarCollapsed ? 'w-18 justify-center' : 'pl-6',
        )}
      >
        <Link to="/">
          <img
            src={sidebarCollapsed ? logoIcon : logoFull}
            alt="Noncom"
            className={sidebarCollapsed ? 'w-8.25 h-6' : 'w-35.5 h-6'}
          />
        </Link>
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-px bg-(--border-interface)"
        />
      </div>
      <div className="flex flex-1 items-center justify-between gap-6 px-12">
        <Input
          aria-label="Поиск по кабинету"
          placeholder="Поиск по кабинету"
          variant="filled"
          inputSize="lg"
          endIcon={<img src={searchIcon} alt="" className="size-4" />}
          className="w-82"
        />
        <div className="flex shrink-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Новые уведомления"
            className="relative"
          >
            <img src={notificationIcon} alt="" className="size-4.75" />
            <span className="absolute top-1.75 right-1.25 size-2 rounded-full border border-(--surface-white) bg-(--brand-blue)" />
          </Button>
          <div className="h-7 w-px bg-(--border-interface)" />
          <Button variant="ghost" className="h-auto p-0 text-left">
            <span className="flex size-9 items-center justify-center rounded-full border border-(--border-interface) bg-(--surface-profile)">
              <img src={userIcon} alt="" className="size-4.75" />
            </span>
            <span className="flex flex-col gap-1 whitespace-nowrap">
              <Typography
                component="span"
                variant="body"
                className="leading-4.75 font-semibold"
              >
                Дмитрий Волков
              </Typography>
              <Typography
                component="span"
                variant="caption"
                className="text-(--text-secondary)"
              >
                Координатор
              </Typography>
            </span>
          </Button>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-(--border-interface)"
      />
    </header>
  );
}
