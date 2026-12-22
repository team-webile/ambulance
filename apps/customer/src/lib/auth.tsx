import type { RegisterInput, User } from '@aaml/shared';
import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, deviceName, onUnauthorized, session } from './api';
import { disconnectRealtime } from './realtime';
import { unregisterPush } from './push';

interface AuthState {
  /** True until the stored token has been checked. */
  loading: boolean;
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const forget = useCallback(async () => {
    disconnectRealtime();
    await session.clear();
    queryClient.clear();
    setUser(null);
  }, [queryClient]);

  useEffect(() => {
    onUnauthorized(() => void forget());

    (async () => {
      try {
        if (await session.load()) setUser(await api.me.get());
      } catch {
        await forget();
      } finally {
        setLoading(false);
      }
    })();
  }, [forget]);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      user,
      setUser,
      async signIn(email, password) {
        const result = await api.auth.login({ email, password, device_name: deviceName, role: 'customer' });
        await session.save(result.token);
        setUser(result.user);
      },
      async signUp(input) {
        const result = await api.auth.register({ ...input, device_name: deviceName });
        await session.save(result.token);
        setUser(result.user);
      },
      async signOut() {
        await unregisterPush();
        await api.auth.logout().catch(() => undefined);
        await forget();
      },
    }),
    [loading, user, forget],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
