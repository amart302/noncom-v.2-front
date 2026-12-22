import { useOutletContext } from 'react-router';

import { Calendar } from './calendar';
import { DashboardHeader } from './dashboard-header';
import { DashboardSummary } from './dashboard-summary';
import { FirstProject } from './first-project';
import { Metrics } from './metrics';

export function Dashboard() {
  const { sidebarCollapsed } = useOutletContext<{
    sidebarCollapsed: boolean;
  }>();

  return (
    <div className="flex flex-col gap-5 px-12 py-6 font-(family-name:--font-golos) antialiased">
      <DashboardHeader />
      <div className="grid grid-cols-2 gap-4">
        <FirstProject />
        <Calendar />
      </div>
      <Metrics sidebarCollapsed={sidebarCollapsed} />
      <DashboardSummary sidebarCollapsed={sidebarCollapsed} />
    </div>
  );
}
