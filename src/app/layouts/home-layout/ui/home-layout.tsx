import { Outlet } from 'react-router';

export function HomeLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer />
    </div>
  );
}
