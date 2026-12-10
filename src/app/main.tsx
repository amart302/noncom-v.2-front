import './styles/vendors/tailwind.css';
import './styles/globals.scss';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';

import { SessionProvider } from '@/features/auth';

import App from './app';
import { Notifications } from './notifications';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SessionProvider>
        <App />
        <Notifications />
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
);
