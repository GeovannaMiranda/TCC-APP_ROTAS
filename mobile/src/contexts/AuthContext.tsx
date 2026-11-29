import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { createSafeContext } from '@/core/context/createSafeContext';
import { ApiError } from '@/core/http/ApiError';
import { apiClient, authService, sessionStorage } from '@/services';
import type { Session, User, UserPayload } from '@/types/domain';

interface AuthContextValue {
  user: User | null;
  initializing: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(payload: UserPayload): Promise<void>;
  signOut(): Promise<void>;
  updateProfile(payload: Partial<UserPayload>): Promise<void>;
}

const [Provider, useAuth] = createSafeContext<AuthContextValue>('Auth');

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  const startSession = useCallback(async (session: Session) => {
    apiClient.setToken(session.token);
    await sessionStorage.save(session);
    setUser(session.user);
  }, []);

  const signOut = useCallback(async () => {
    apiClient.setToken(null);
    await sessionStorage.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    apiClient.setUnauthorizedHandler(() => void signOut());

    const restore = async () => {
      const session = await sessionStorage.load();
      if (!session) return;
      apiClient.setToken(session.token);
      setUser(session.user);
      try {
        setUser(await authService.me());
      } catch (error) {
        if (error instanceof ApiError && error.isUnauthorized) await signOut();
      }
    };
    restore().finally(() => setInitializing(false));
  }, [signOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      signOut,
      signIn: async (email, password) => startSession(await authService.login(email, password)),
      signUp: async (payload) => startSession(await authService.register(payload)),
      updateProfile: async (payload) => {
        const updated = await authService.updateProfile(payload);
        const session = await sessionStorage.load();
        if (session) await sessionStorage.save({ ...session, user: updated });
        setUser(updated);
      },
    }),
    [user, initializing, signOut, startSession],
  );

  return <Provider value={value}>{children}</Provider>;
}

export { useAuth };
