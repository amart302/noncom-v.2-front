import { Route, Routes } from 'react-router';

import { AuthPage } from '@/pages/auth';
import {
  Beneficiaries,
  BeneficiaryProfile,
  BeneficiaryRequest,
} from '@/pages/beneficiaries';
import { Dashboard } from '@/pages/dashboard';
import { Typography } from '@/shared/ui';

import { AuthLayout } from './layouts/auth-layout';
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

      <Route element={<AuthLayout />}>
        <Route
          path="forgot-password"
          element={<AuthPage key="recovery" mode="recovery" />}
        />
        <Route path="login" element={<AuthPage key="login" mode="login" />} />
        <Route
          path="register"
          element={<AuthPage key="register" mode="register" />}
        />
      </Route>

      <Route element={<WorkspaceLayout />}>
        <Route path="beneficiaries">
          <Route index element={<Beneficiaries />} />
          <Route path="102/requests/4582" element={<BeneficiaryRequest />} />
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
