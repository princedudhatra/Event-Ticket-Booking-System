import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser, loginRequest, registerRequest } from '../api/authApi';
import { STORAGE_KEYS } from '../constants';
import { DEMO_ACCOUNTS } from '../data/mockData';
import { AuthContext } from './authContextValue';

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEYS.TOKEN));
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(STORAGE_KEYS.TOKEN)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrateUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      // Skip network hydration for local demo tokens
      if (token.startsWith('demo-token-')) {
        if (active) setLoading(false);
        return;
      }

      try {
        const currentUser = await fetchCurrentUser();
        if (active) {
          setUser(currentUser);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    hydrateUser();

    const handleUnauthorized = () => clearSession();
    window.addEventListener('auth:unauthorized', handleUnauthorized);

    return () => {
      active = false;
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [token, clearSession]);

  const login = useCallback(async (credentials) => {
    const { token: accessToken, user: loggedInUser } = await loginRequest(credentials);
    localStorage.setItem(STORAGE_KEYS.TOKEN, accessToken);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(loggedInUser));
    setToken(accessToken);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const loginDemo = useCallback((role = 'user') => {
    const account = role === 'admin' ? DEMO_ACCOUNTS.admin : DEMO_ACCOUNTS.user;
    const demoUser = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
    };
    localStorage.setItem(STORAGE_KEYS.TOKEN, account.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(demoUser));
    setToken(account.token);
    setUser(demoUser);
    return demoUser;
  }, []);

  const register = useCallback(
    async (payload) => {
      const registeredUser = await registerRequest(payload);
      // Automatically sign in the newly registered user for a seamless onboarding flow
      return login({ email: payload.email, password: payload.password }).catch(() => registeredUser);
    },
    [login]
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const isDemo = Boolean(token && token.startsWith('demo-token-'));

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      isDemo,
      login,
      loginDemo,
      register,
      logout,
    }),
    [user, token, loading, isDemo, login, loginDemo, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
