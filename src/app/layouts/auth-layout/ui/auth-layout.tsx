import { Link, Outlet } from 'react-router';

import { Typography } from '@/shared/ui';

export const AuthLayout = () => {
  return (
    <main className="flex min-h-dvh flex-col px-4 py-8 sm:py-12">
      <div className="m-auto flex w-full flex-col items-center gap-6">
        <Outlet />
        <Typography
          component={Link}
          to="/"
          variant="inherit"
          className="text-sm underline underline-offset-4"
        >
          На главную
        </Typography>
      </div>
    </main>
  );
};
