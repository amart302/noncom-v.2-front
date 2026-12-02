import { Outlet } from 'react-router';

import { Sidebar } from '@/widgets/sidebar';

import styles from './workspace-layout.module.scss';

export function WorkspaceLayout() {
  return (
    <div className={styles['workspace-layout']}>
      <Sidebar />
      <main className={styles['workspace-layout__content']}>
        <Outlet />
      </main>
    </div>
  );
}
