import { createContext, useContext, useEffect, useState } from 'react';
import {
  getCurrentUser,
  getToken,
  login as loginService,
  logout as logoutService,
} from '../services/authService.js';

const AuthContext = createContext(null);

function getExpirationTime(token) {
  const encodedPayload = token.split('.')[1];
  if (!encodedPayload) throw new Error('Token inválido');

  const base64 = encodedPayload
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(encodedPayload.length / 4) * 4, '=');

  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  const payload = JSON.parse(new TextDecoder().decode(bytes));

  if (!Number.isFinite(payload.exp)) {
    throw new Error('Token sin expiración');
  }

  return payload.exp * 1000;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getCurrentUser);
  const [sessionExpired, setSessionExpired] = useState(false);

  async function login(credentials) {
    const nextUser = await loginService(credentials);
    setSessionExpired(false);
    setUser(nextUser);
    return nextUser;
  }

  function logout() {
    logoutService();
    setUser(null);
  }

  function dismissSessionExpired() {
    setSessionExpired(false);
  }

  useEffect(() => {
    const token = getToken();

    // En modo mocks no hay token, así que no se programa expiración.
    if (!user || !token) return;

    let expirationTime;

    try {
      expirationTime = getExpirationTime(token);
    } catch {
      logoutService();
      setUser(null);
      setSessionExpired(true);
      return;
    }

    const timeout = window.setTimeout(() => {
      logoutService();
      setUser(null);
      setSessionExpired(true);
    }, Math.max(expirationTime - Date.now(), 0));

    return () => window.clearTimeout(timeout);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        logout,
        sessionExpired,
        dismissSessionExpired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider.');
  }

  return context;
}