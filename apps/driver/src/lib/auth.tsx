import { ApiError, type User } from '@aaml/shared';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, deviceName, onUnauthorized, session } from './api';
import { clearQueue } from './locationQueue';
import { setTrackingMode } from './tracking';
import { unregisterPush } from './push';

interface AuthState {
  /** True until the stored token has been checked. */
  loading: boolean;
  /** The token couldn't be checked (offline or the server failed). The user stays signed in until they retry. */
  unreachable: boolean;
  retry: () => Promise<void>;
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthState | null>(null);

/**
 * Checks the stored token. Only a rejected token (401) counts as signed out: with no signal or a
 * server error the user stays signed in and sees a retry screen.
 */
async function checkSession(): Promise<User | null | 'unreachable'> {
  try {
    return (await session.load()) ? await api.me.get() : null;
  } catch (error) {
    return error instanceof ApiError && error.status === 401 ? null : 'unreachable';
  }
}

/** Driver accounts are created by AAML admins, so there is no sign-up here. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [unreachable, setUnreachable] = useState(false);

  const forget = useCallback(async () => {
    // Stop sharing location and drop unsent points: they belong to the account signing out.
    await setTrackingMode('off').catch(() => undefined);
    await clearQueue();
    await session.clear();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  useEffect(() => {
    onUnauthorized(() => void forget());

    (async () => {
      const result = await checkSession();
      if (result === 'unreachable') setUnreachable(true);
      else if (result) setUser(result);
      else await forget();
      setLoading(false);
    })();
  }, [forget]);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      unreachable,
      async retry() {
        setLoading(true);
        setUnreachable(false);
        const result = await checkSession();
        if (result === 'unreachable') setUnreachable(true);
        else if (result) setUser(result);
        else await forget();
        setLoading(false);
      },
      user,
      setUser,
      async signIn(email, password) {
        const result = await api.auth.login({ email, password, device_name: deviceName, role: 'driver' });
        await session.save(result.token);
        setUser(result.user);
      },
      async signOut() {
        await unregisterPush();
        await api.auth.logout().catch(() => undefined);
        await forget();
      },
    }),
    [loading, unreachable, user, forget],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
