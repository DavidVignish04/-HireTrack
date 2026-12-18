import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchCurrentUser,
  loginDemoUser,
  loginUser,
  logoutUser,
  registerUser,
  resetDemoWorkspace,
} from '../api/authApi';
import { getStoredToken, setStoredToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await fetchCurrentUser();
      setUser(data.user);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateUser();
  }, [hydrateUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setStoredToken(null);
      setUser(null);
    };
    window.addEventListener('hiretrack:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('hiretrack:unauthorized', handleUnauthorized);
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const loginDemo = async () => {
    const data = await loginDemoUser();
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const resetDemo = async () => {
    const data = await resetDemoWorkspace();
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await logoutUser();
      }
    } catch {
      // Clear local session even if token already expired
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        loginDemo,
        resetDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
