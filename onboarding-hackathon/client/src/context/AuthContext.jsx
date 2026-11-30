// Provides { user, isAuthenticated, login, register, logout } to the whole app.
// The session (token + user) is kept in localStorage so a page refresh keeps you logged in.
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { authApi } from '../api/services';
import { TOKEN_KEY, USER_KEY } from '../api/httpClient';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return localStorage.getItem(TOKEN_KEY) ? JSON.parse(localStorage.getItem(USER_KEY)) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const saveSession = useCallback(({ user: nextUser, token }) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    return nextUser;
  }, []);

  const login = useCallback(
    async (email, password) => saveSession(await authApi.login(email, password)),
    [saveSession]
  );

  const register = useCallback(
    async (name, email, password) => saveSession(await authApi.register(name, email, password)),
    [saveSession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, register, logout }),
    [user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
