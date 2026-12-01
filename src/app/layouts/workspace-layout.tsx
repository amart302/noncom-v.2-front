import './workspace-layout.scss';

import { Outlet } from 'react-router';

import { Sidebar } from '@/widgets/sidebar';

export function WorkspaceLayout() {
  return (
    <div className="workspace-layout">
      <Sidebar />
      <main className="workspace-layout__content">
        <Outlet />
      </main>
    </div>
  );
}
