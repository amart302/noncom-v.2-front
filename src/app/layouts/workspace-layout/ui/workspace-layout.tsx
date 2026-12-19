import { useState } from 'react';
import { Outlet } from 'react-router';

import { Header } from '@/widgets/header';
import { Sidebar } from '@/widgets/sidebar';

export function WorkspaceLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <>
      <Header sidebarCollapsed={sidebarCollapsed} />
      <div className="flex flex-col md:flex-row">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
        />
        <main
          className="min-w-0 flex-1"
          data-sidebar-collapsed={sidebarCollapsed}
        >
          <Outlet />
        </main>
      </div>
    </>
  );
}
