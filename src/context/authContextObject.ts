import { createContext } from 'react';
import type { LoginCredentials, User } from '../types/auth';

export { getStoredToken, isUserAuthenticated } from '../utils/authStorage';

export interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);
