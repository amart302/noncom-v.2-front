import { useState } from 'react';
import { Outlet } from 'react-router';

import { Header } from '@/widgets/header';
import { Sidebar } from '@/widgets/sidebar';

export function WorkspaceLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <>
      <Header sidebarCollapsed={sidebarCollapsed} />
      <div className="flex">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((collapsed) => !collapsed)}
        />
        <main className="min-w-0 flex-1">
          <Outlet context={{ sidebarCollapsed }} />
        </main>
      </div>
    </>
  );
}
