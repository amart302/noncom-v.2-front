import { Outlet } from 'react-router';

import { IconFilters } from '@/app/layouts/icon-filters';
import { PointerEffect } from '@/app/layouts/pointer-effect';
import { Header } from '@/widgets/header';

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <IconFilters />
      <Header />
      <Outlet />
      <PointerEffect />
    </div>
  );
}
