// TODO (A): provide { user, token, login, logout } to the app; persist token in localStorage.
import { createContext, useContext } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  return <AuthContext.Provider value={null}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
