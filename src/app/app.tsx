import { Route, Routes } from 'react-router';

import { HomeLayout } from './layouts/home-layout';
import { WorkspaceLayout } from './layouts/workspace-layout';

export default function App() {
  return (
    <Routes>
      <Route element={<HomeLayout />}>
        <Route index element={<h1>Главная</h1>} />
      </Route>

      <Route element={<WorkspaceLayout />}>
        <Route path="dashboard" element={<h1>Рабочий стол</h1>} />
      </Route>

      <Route path="*" element={<h1>Страница не найдена</h1>} />
    </Routes>
  );
}
