import { Navigate, Outlet } from 'react-router';

import { Button, NoticeToast, Typography } from '@/shared/ui';

import { useSession } from './session-context';

export const RequireSession = () => {
  const { session, checkSession } = useSession();

  if (session.status === 'anonymous') {
    return <Navigate to="/#sign-in" replace />;
  }

  if (session.status === 'checking') {
    return (
      <main className="p-6">
        <Typography role="status">Проверяем сессию…</Typography>
      </main>
    );
  }

  if (session.status === 'unavailable') {
    return (
      <main className="flex flex-col items-start gap-4 p-6">
        <NoticeToast message="Не удалось проверить сессию." />
        <Button onClick={() => void checkSession()}>
          <Typography component="span" variant="inherit">
            Повторить
          </Typography>
        </Button>
      </main>
    );
  }

  return <Outlet />;
};
