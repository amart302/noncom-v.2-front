import { Route, Routes } from 'react-router';

import { Typography } from '@/shared/ui';

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Typography component="h1" variant="h1">
            Главная
          </Typography>
        }
      />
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
