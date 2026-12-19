import { Route, Routes } from 'react-router';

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
        <Route
          path="dashboard"
          element={
            <Typography component="h1" variant="screenTitle">
              Рабочий стол
            </Typography>
          }
        />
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
