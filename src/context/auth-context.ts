import { createContext } from 'react';
import type { AuthContextValue } from '../common/interfaces/auth-context.interface';

export const AuthContext = createContext<AuthContextValue | null>(null);
