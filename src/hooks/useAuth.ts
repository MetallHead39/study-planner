import { useContext } from 'react';
import { AuthContext } from '../context/authContextObject';

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth повинен використовуватися всередині <AuthProvider>');
  }
  return context;
}
