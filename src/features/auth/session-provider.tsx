import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  getAccessToken,
  removeTokenFromStorage,
  saveTokenStorage,
} from '@/shared/lib';

import {
  type AuthSession,
  getCurrentSession,
  isUnauthorized,
  logout,
} from './auth-api';
import { SessionContext, type SessionState } from './session-context';

const maxTimeout = 2 ** 31 - 1;

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const request = useRef<AbortController>(null);
  const [session, setSession] = useState<SessionState>(() => ({
    status: getAccessToken() ? 'checking' : 'anonymous',
  }));

  const clearSession = useCallback(() => {
    request.current?.abort();
    removeTokenFromStorage();
    setSession({ status: 'anonymous' });
  }, []);

  const checkSession = useCallback(async () => {
    request.current?.abort();
    const token = getAccessToken();
    if (!token) {
      setSession({ status: 'anonymous' });
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setSession({ status: 'checking' });

    try {
      const current = await getCurrentSession(token, controller.signal);
      if (controller.signal.aborted) return;

      const expiresAt = Date.parse(current.expires_at);
      if (!current.user?.id || !Number.isFinite(expiresAt)) {
        setSession({ status: 'unavailable' });
      } else if (expiresAt <= Date.now()) {
        clearSession();
      } else {
        setSession({ status: 'authenticated', user: current.user, expiresAt });
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      if (isUnauthorized(error)) {
        clearSession();
      } else {
        setSession({ status: 'unavailable' });
      }
    } finally {
      if (request.current === controller) request.current = null;
    }
  }, [clearSession]);

  useEffect(() => {
    void checkSession();
    return () => request.current?.abort();
  }, [checkSession]);

  useEffect(() => {
    if (session.status !== 'authenticated') return;

    let timer: number;
    const checkExpiry = () => {
      const remaining = session.expiresAt - Date.now();
      if (remaining <= 0) {
        clearSession();
        return;
      }
      timer = window.setTimeout(checkExpiry, Math.min(remaining, maxTimeout));
    };

    checkExpiry();
    return () => window.clearTimeout(timer);
  }, [clearSession, session]);

  const startSession = ({ token, expires_at }: AuthSession) => {
    saveTokenStorage(token, new Date(expires_at));
    void checkSession();
  };

  const endSession = async () => {
    const token = getAccessToken();
    if (!token) {
      clearSession();
      return;
    }

    try {
      await logout(token);
    } catch (error) {
      if (!isUnauthorized(error)) throw error;
    }

    const storedToken = getAccessToken();
    if (!storedToken || storedToken === token) clearSession();
  };

  return (
    <SessionContext.Provider
      value={{ session, checkSession, startSession, endSession }}
    >
      {children}
    </SessionContext.Provider>
  );
};
