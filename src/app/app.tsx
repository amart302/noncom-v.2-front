import { Route, Routes } from 'react-router';

import { HomePage } from '@/pages/home';
import { Typography } from '@/shared/ui';

import { AppLayout } from './layouts';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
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
