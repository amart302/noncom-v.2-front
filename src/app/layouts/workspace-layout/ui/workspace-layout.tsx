import { Outlet } from 'react-router';

export function WorkspaceLayout() {
  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row">
        <aside>sidebar</aside>
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </>
  );
}
