import { httpClient } from '../api/httpClient';
import type { AuthResponse, LoginCredentials, User } from '../types/auth';

export const authRepository = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    return httpClient<AuthResponse>('/auth/login', {
      method: 'POST',
      requiresAuth: false,
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password,
        expiresInMins: credentials.expiresInMins ?? 60,
      }),
    });
  },

  getCurrentUser: async (signal?: AbortSignal): Promise<User> => {
    return httpClient<User>('/auth/me', {
      method: 'GET',
      requiresAuth: true,
      signal,
    });
  },
};
