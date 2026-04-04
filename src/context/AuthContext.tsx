import { useState, useEffect, type ReactNode } from 'react';
import { api } from '../common/api';
import type { AuthUser } from '../common/interfaces/auth-user.interface';
import type { LoginData } from '../common/interfaces/login-data.interface';
import type { RegisterData } from '../common/interfaces/register-data.interface';
import { AuthContext } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api
      .get<AuthUser>('/users/me')
      .then((data) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (data: LoginData) => {
    await api.post('/auth/login', data);
    const me = await api.get<AuthUser>('/users/me');
    setUser(me);
  };

  const register = async (data: RegisterData) => {
    await api.post('/auth/register', data);
    const me = await api.get<AuthUser>('/users/me');
    setUser(me);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
