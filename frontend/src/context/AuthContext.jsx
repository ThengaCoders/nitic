import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/authService';
import { authToken } from '../utils/authToken';

const AuthContext = createContext(null);

function computeInitials(name) {
  const parts = String(name || 'U')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function enrichUser(user) {
  if (!user) return null;
  return {
    ...user,
    avatar: user.avatar || computeInitials(user.name)
  };
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(() => authToken.hasValidToken());

  const clearSession = useCallback(() => {
    authToken.clearToken();
    setCurrentUser(null);
    queryClient.clear();
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    if (!authToken.hasValidToken()) {
      clearSession();
      setIsAuthLoading(false);
      return null;
    }

    try {
      const user = await authService.getMe();
      const enriched = enrichUser(user);
      setCurrentUser(enriched);
      return enriched;
    } catch {
      clearSession();
      return null;
    } finally {
      setIsAuthLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    let active = true;

    if (authToken.hasValidToken()) {
      authService
        .getMe()
        .then((user) => {
          if (active) {
            setCurrentUser(enrichUser(user));
          }
        })
        .catch(() => {
          if (active) {
            clearSession();
          }
        })
        .finally(() => {
          if (active) {
            setIsAuthLoading(false);
          }
        });
    }

    const unsubscribe = authToken.subscribeUnauthorized(() => {
      setCurrentUser(null);
      queryClient.clear();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [clearSession, queryClient]);

  const login = useCallback(
    async (credentials) => {
      const result = await authService.login(credentials);
      authToken.setToken(result.token);
      const enriched = enrichUser(result.user);
      setCurrentUser(enriched);
      queryClient.clear();
      return enriched;
    },
    [queryClient]
  );

  const register = useCallback(
    async (payload) => {
      const result = await authService.register(payload);
      authToken.setToken(result.token);
      const enriched = enrichUser(result.user);
      setCurrentUser(enriched);
      queryClient.clear();
      return enriched;
    },
    [queryClient]
  );

  const updateCurrentUser = useCallback((user) => {
    setCurrentUser(enrichUser(user));
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = {
    currentUser,
    isAuthenticated: Boolean(currentUser),
    isAuthLoading,
    login,
    register,
    logout,
    refreshUser,
    updateCurrentUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
