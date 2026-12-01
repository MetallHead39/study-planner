import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError } from '../api/httpClient';
import { authRepository } from '../repositories/authRepository';
import type { LoginCredentials, User } from '../types/auth';
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredToken,
  setStoredUser,
} from '../utils/authStorage';
import { AuthContext } from './authContextObject';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    getStoredToken()
  );
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(getStoredToken() && !getStoredUser())
  );

  // Відновлення та валідація активної сесії при старті застосунку
  useEffect(() => {
    if (!accessToken) return;

    const controller = new AbortController();

    authRepository
      .getCurrentUser(controller.signal)
      .then((currentUser) => {
        setUser(currentUser);
        setStoredUser(currentUser);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        if (error instanceof ApiError && error.status === 401) {
          clearStoredAuth();
          setAccessToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [accessToken]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const authData = await authRepository.login(credentials);
    const loggedInUser: User = {
      id: authData.id,
      username: authData.username,
      email: authData.email,
      firstName: authData.firstName,
      lastName: authData.lastName,
      gender: authData.gender,
      image: authData.image,
      role: authData.role,
    };

    setStoredToken(authData.accessToken);
    setStoredUser(loggedInUser);
    setAccessToken(authData.accessToken);
    setUser(loggedInUser);

    return loggedInUser;
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(accessToken),
      isLoading,
      login,
      logout,
    }),
    [user, accessToken, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
