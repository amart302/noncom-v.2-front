import { Outlet } from 'react-router';

import { Header } from '@/widgets/header';

export function WorkspaceLayout() {
  return (
    <>
      <Header />
      <div className="flex flex-col gap-4 md:flex-row">
        <aside>sidebar</aside>
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </>
  );
}
