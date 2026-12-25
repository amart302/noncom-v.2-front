import { Outlet } from 'react-router';

export function WorkspaceLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header />
      <div className="flex flex-1">
        <aside />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
