'use client';

import { useCallback, useEffect, useState } from 'react';
import { getCurrentUser, login as apiLogin, logout as apiLogout } from '@/lib/api/auth';
import { getAuthToken } from '@/lib/api/client';
import type { LoginPayload, User } from '@/types/auth';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      setError(null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (payload: LoginPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const loggedUser = await apiLogin(payload);
      setUser(loggedUser);
      return loggedUser;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid credentials';
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    apiLogout();
    setUser(null);
  };

  return {
    user,
    isLoading,
    error,
    login,
    logout,
    refreshUser: fetchUser,
    isManager: user?.role === 'manager',
    isStaff: user?.role === 'staff',
    isAuthenticated: !!user,
  };
}
