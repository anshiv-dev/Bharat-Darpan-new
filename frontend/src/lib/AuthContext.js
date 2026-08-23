'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  clearSession,
  getStoredUser,
  login as apiLogin,
  me,
  register as apiRegister,
  setSession,
  updateMe as apiUpdateMe,
} from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const cached = getStoredUser();
    if (cached) setUser(cached);
    // Refresh from server if we have a token; otherwise skip.
    me()
      .then((res) => {
        if (res && res.user) {
          setUser(res.user);
          setSession({ user: res.user });
        }
      })
      .catch(() => {
        clearSession();
        setUser(null);
      })
      .finally(() => setBootstrapping(false));
  }, []);

  const value = useMemo(
    () => ({
      user,
      bootstrapping,
      isAuthed: !!user,
      async login(payload) {
        const res = await apiLogin(payload);
        setSession(res);
        setUser(res.user);
        return res.user;
      },
      async register(payload) {
        const res = await apiRegister(payload);
        setSession(res);
        setUser(res.user);
        return res.user;
      },
      async updateProfile(payload) {
        const res = await apiUpdateMe(payload);
        if (res && res.user) {
          setSession({ user: res.user });
          setUser(res.user);
        }
        return res.user;
      },
      logout() {
        clearSession();
        setUser(null);
        router.push('/');
      },
    }),
    [user, bootstrapping, router]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
