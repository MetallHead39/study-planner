import type { User } from '../types/auth';

const TOKEN_STORAGE_KEY = 'study-planner-access-token';
const USER_STORAGE_KEY = 'study-planner-auth-user';

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch (error) {
    console.error('Не вдалося зберегти токен авторизації:', error);
  }
}

export function getStoredUser(): User | null {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      'username' in parsed &&
      'email' in parsed
    ) {
      return parsed as User;
    }
    return null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: User): void {
  try {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch (error) {
    console.error('Не вдалося зберегти профіль користувача:', error);
  }
}

export function clearStoredAuth(): void {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
  } catch (error) {
    console.error('Не вдалося очистити дані сесії:', error);
  }
}

export function isUserAuthenticated(): boolean {
  const token = getStoredToken();
  return Boolean(token && token.trim().length > 0);
}
