import { Route, Routes, useLocation } from 'react-router';

import { HomePage } from '@/pages/home';
import { NewPersonPage, PeoplePage, PeopleWorkspace } from '@/pages/people';
import { Typography } from '@/shared/ui';

import { AppLayout } from './layouts/app-layout';
import { WorkspaceLayout } from './layouts/workspace-layout';

export default function App() {
  const location = useLocation();
  const section = location.hash.replace(/^#\/?/, '');
  const routeLocation =
    location.pathname === '/' && section
      ? { ...location, pathname: `/${section}`, hash: '' }
      : location;

  return (
    <Routes location={routeLocation}>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route element={<WorkspaceLayout />}>
          <Route path="people" element={<PeopleWorkspace />}>
            <Route index element={<PeoplePage />} />
            <Route path="new" element={<NewPersonPage />} />
          </Route>
          <Route
            path="*"
            element={
              <Typography component="h1" variant="h1" className="route-enter">
                Страница не найдена
              </Typography>
            }
          />
        </Route>
      </Route>
    </Routes>
  );
}
