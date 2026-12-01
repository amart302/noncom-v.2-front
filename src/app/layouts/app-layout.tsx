import { Outlet } from 'react-router';

import { Header } from '@/widgets/header';

import { IconFilters } from './icon-filters';
import { PointerEffect } from './pointer-effect';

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
