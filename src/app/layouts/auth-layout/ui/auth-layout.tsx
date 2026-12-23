import { Link, Outlet } from 'react-router';

import { logoFull } from '@/shared/assets';

import clouds from '../assets/clouds.png';

export function AuthLayout() {
  return (
    <main
      className="relative flex min-h-dvh items-center justify-center bg-cover bg-center px-4 py-22 font-(family-name:--font-golos) antialiased"
      style={{ backgroundImage: `url(${clouds})` }}
    >
      <Link to="/" className="absolute top-10 left-6 sm:left-12">
        <img src={logoFull} alt="noncom — на главную" />
      </Link>
      <Outlet />
    </main>
  );
}
