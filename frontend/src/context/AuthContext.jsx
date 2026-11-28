import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { notificationService } from '../services/notificationService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem('pt_user');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('pt_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('pt_token')));
  const [unreadCount, setUnreadCount] = useState(0);

  const clearSession = useCallback(() => {
    localStorage.removeItem('pt_token');
    localStorage.removeItem('pt_user');
    setToken(null);
    setUser(null);
    setUnreadCount(0);
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    if (!localStorage.getItem('pt_token')) return;
    try {
      const res = await notificationService.getAll({ limit: 1 });
      if (typeof res.unreadCount === 'number') {
        setUnreadCount(res.unreadCount);
      }
    } catch {
      // Ignore silent badge refresh error when backend is offline
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('pt_token')) {
      setLoading(false);
      return null;
    }
    try {
      const res = await authService.getMe();
      const fetchedUser = res.user || res.data;
      setUser(fetchedUser);
      localStorage.setItem('pt_user', JSON.stringify(fetchedUser));
      await refreshUnreadCount();
      return fetchedUser;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession, refreshUnreadCount]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const onUnauthorized = () => clearSession();
    window.addEventListener('pt:unauthorized', onUnauthorized);
    return () => window.removeEventListener('pt:unauthorized', onUnauthorized);
  }, [clearSession]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    const jwt = res.token;
    const loggedUser = res.user;
    localStorage.setItem('pt_token', jwt);
    localStorage.setItem('pt_user', JSON.stringify(loggedUser));
    setToken(jwt);
    setUser(loggedUser);
    await refreshUnreadCount();
    return loggedUser;
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    const jwt = res.token;
    const newUser = res.user;
    localStorage.setItem('pt_token', jwt);
    localStorage.setItem('pt_user', JSON.stringify(newUser));
    setToken(jwt);
    setUser(newUser);
    return newUser;
  };

  const updateToken = useCallback((newToken) => {
    if (newToken) {
      localStorage.setItem('pt_token', newToken);
      setToken(newToken);
    }
  }, []);

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Proceed with local logout even if network call fails
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        unreadCount,
        setUnreadCount,
        refreshUnreadCount,
        refreshUser,
        updateToken,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
