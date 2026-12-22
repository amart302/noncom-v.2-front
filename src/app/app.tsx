import { Route, Routes } from 'react-router';

import { Beneficiaries, BeneficiaryProfile } from '@/pages/beneficiaries';
import { Dashboard } from '@/pages/dashboard';
import { Typography } from '@/shared/ui';

import { HomeLayout } from './layouts/home-layout';
import { WorkspaceLayout } from './layouts/workspace-layout';

export default function App() {
  return (
    <Routes>
      <Route element={<HomeLayout />}>
        <Route
          index
          element={
            <Typography component="h1" variant="screenTitle">
              Главная
            </Typography>
          }
        />
      </Route>

      <Route element={<WorkspaceLayout />}>
        <Route path="beneficiaries">
          <Route index element={<Beneficiaries />} />
          <Route path=":id" element={<BeneficiaryProfile />} />
        </Route>
        <Route path="dashboard" element={<Dashboard />} />
        <Route
          path="projects"
          element={
            <Typography component="h1" variant="screenTitle">
              Проекты
            </Typography>
          }
        />
      </Route>

      <Route
        path="*"
        element={
          <Typography component="h1" variant="screenTitle">
            Страница не найдена
          </Typography>
        }
      />
    </Routes>
  );
}
