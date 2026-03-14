import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [requiresPasswordChange, setRequiresPasswordChange] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    apiRequest('/auth/me')
      .then((data) => {
        if (!mounted) return;
        setUser(data.user || null);
        setRequiresPasswordChange(data.user?.mustChangePassword || false);
      })
      .catch(() => {
        if (!mounted) return;
        setUser(null);
        setRequiresPasswordChange(false);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      requiresPasswordChange,
      setRequiresPasswordChange,
      loading
    }),
    [user, requiresPasswordChange, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
