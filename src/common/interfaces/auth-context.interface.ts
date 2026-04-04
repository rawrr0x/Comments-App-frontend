import type { AuthUser } from './auth-user.interface';
import type { LoginData } from './login-data.interface';
import type { RegisterData } from './register-data.interface';

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}
