import { Route, Routes } from 'react-router';

import { LoginPage, RegisterPage } from '@/pages/auth';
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
            <Typography component="h1" variant="h1">
              Главная
            </Typography>
          }
        />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="register" element={<RegisterPage />} />
        <Route path="login" element={<LoginPage />} />
      </Route>

      <Route element={<WorkspaceLayout />}>
        <Route
          path="dashboard"
          element={
            <Typography component="h1" variant="h1">
              Рабочий стол
            </Typography>
          }
        />
      </Route>

      <Route
        path="*"
        element={
          <Typography component="h1" variant="h1">
            Страница не найдена
          </Typography>
        }
      />
    </Routes>
  );
}
