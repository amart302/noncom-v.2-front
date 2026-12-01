import { Outlet } from 'react-router';

import { Header } from '@/widgets/header';

import { PointerEffect } from './pointer-effect';

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <Outlet />
      <PointerEffect />
    </div>
  );
}
