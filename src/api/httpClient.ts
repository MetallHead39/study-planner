import { getStoredToken } from '../utils/authStorage';

const envApiUrl = import.meta.env.VITE_API_URL as string | undefined;
const BASE_URL =
  envApiUrl && envApiUrl.startsWith('http')
    ? envApiUrl.replace(/\/+$/, '')
    : 'https://dummyjson.com';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface HttpClientOptions extends RequestInit {
  requiresAuth?: boolean;
}

export const httpClient = async <T>(
  endpoint: string,
  options: HttpClientOptions = {}
): Promise<T> => {
  const { requiresAuth = true, headers: customHeaders, ...restOptions } = options;

  const headers = new Headers(customHeaders);
  if (!headers.has('Content-Type') && restOptions.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  // Централізоване підставляння Bearer-токена для авторизованих запитів
  if (requiresAuth) {
    const token = getStoredToken();
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...restOptions,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `HTTP помилка: ${response.status}`;
      try {
        const errorBody = (await response.json()) as { message?: string };
        if (errorBody?.message) {
          errorMessage = errorBody.message;
        }
      } catch {
        // Ігноруємо помилку парсингу тіла відповіді
      }
      throw new ApiError(errorMessage, response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }
    console.error('API request failed:', error);
    throw error;
  }
};
