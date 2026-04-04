import type { User } from './user.interface';
import type { LoginData } from './login-data.interface';
import type { RegisterData } from './register-data.interface';

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
}
