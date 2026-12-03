import { createContext, useContext } from 'react';

import type { AuthSession, CurrentSession } from './auth-api';

export type SessionState =
  | { status: 'checking' | 'anonymous' | 'unavailable' }
  | {
      status: 'authenticated';
      user: CurrentSession['user'];
      expiresAt: number;
    };

type SessionContextValue = {
  session: SessionState;
  checkSession: () => Promise<void>;
  startSession: (session: AuthSession) => void;
  endSession: () => Promise<void>;
};

export const SessionContext = createContext<SessionContextValue | null>(null);

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) throw new Error('SessionProvider is missing');
  return context;
};
