import { parsePath, Route, Routes, useLocation } from 'react-router';

import { RequireSession } from '@/features/auth';
import { HomePage } from '@/pages/home';
import {
  EditNewsPage,
  NewNewsPage,
  NewsArticlePage,
  NewsPage,
} from '@/pages/news';
import {
  NewPersonPage,
  PeoplePage,
  PeopleWorkspace,
  PersonOverviewPage,
} from '@/pages/people';
import { SignInPage } from '@/pages/sign-in';
import { SignUpPage } from '@/pages/sign-up';
import { Typography } from '@/shared/ui';

import { AppLayout } from './layouts/app-layout';
import { AuthLayout } from './layouts/auth-layout';
import { WorkspaceLayout } from './layouts/workspace-layout';

const App = () => {
  const location = useLocation();
  const section = location.hash.replace(/^#\/?/, '');
  const sectionLocation = parsePath(`/${section}`);
  const routeLocation =
    location.pathname === '/' && section
      ? {
          ...location,
          pathname: sectionLocation.pathname ?? '/',
          search: sectionLocation.search ?? location.search,
          hash: sectionLocation.hash ?? '',
        }
      : location;

  return (
    <Routes location={routeLocation}>
      <Route element={<AuthLayout />}>
        <Route path="sign-in" element={<SignInPage />} />
        <Route path="sign-up" element={<SignUpPage />} />
      </Route>

      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />

        <Route element={<RequireSession />}>
          <Route element={<WorkspaceLayout />}>
            <Route path="people" element={<PeopleWorkspace />}>
              <Route index element={<PeoplePage />} />
              <Route path="new" element={<NewPersonPage />} />
              <Route path=":personId" element={<PersonOverviewPage />} />
            </Route>
            <Route path="news">
              <Route index element={<NewsPage />} />
              <Route path="new" element={<NewNewsPage />} />
              <Route path=":newsId" element={<NewsArticlePage />} />
              <Route path=":newsId/edit" element={<EditNewsPage />} />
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
      </Route>
    </Routes>
  );
};

export default App;
