import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, type Session } from '@/api/client';
import type { User } from '@/types/domain';
import { AuthContext, permissionChecker, type AuthStatus } from './auth-context';

export interface AuthProviderProps {
  children: ReactNode;
  /** Lets tests mount a signed-in shell without going through the login form. */
  initialSession?: Session | null;
}

/**
 * Holds the signed-in user for the app.
 *
 * Every session call goes through `src/api/client.ts`, where it is a stub. No
 * token is kept here: `auth_sessions` stores only a `token_hash` server-side,
 * so the browser's session handling (cookie, header, refresh) is a decision for
 * the backend contract.
 * TODO: wire to backend API — session persistence across reloads needs a real
 * session endpoint; today a reload signs the user out.
 */
export function AuthProvider({ children, initialSession = null }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(initialSession);
  const [status, setStatus] = useState<AuthStatus>(
    initialSession ? 'authenticated' : 'loading',
  );

  useEffect(() => {
    if (initialSession) return;

    let cancelled = false;
    api
      .getCurrentSession()
      .then((restored) => {
        if (cancelled) return;
        setSession(restored);
        setStatus(restored ? 'authenticated' : 'unauthenticated');
      })
      .catch(() => {
        if (!cancelled) setStatus('unauthenticated');
      });

    return () => {
      cancelled = true;
    };
  }, [initialSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    const next = await api.login({ email, password });
    setSession(next);
    setStatus('authenticated');
    return next.user;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      // Clear locally even if the stub (later: the request) fails, so the user
      // is never left looking at a session they believe they ended.
      setSession(null);
      setStatus('unauthenticated');
    }
  }, []);

  const user: User | null = session?.user ?? null;

  const value = useMemo(
    () => ({
      status,
      user,
      session,
      signIn,
      signOut,
      hasPermission: permissionChecker(user),
    }),
    [status, user, session, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
