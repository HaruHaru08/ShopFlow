import { createContext, useContext, useState, type ReactNode } from 'react';

export type Role = 'CUSTOMER' | 'SELLER' | 'ADMIN';

interface AuthState {
  role: Role | null;
  token: string | null;
  login: (token: string, role: Role) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // TODO F02: khoi phuc session tu localStorage khi reload; goi GET /api/v1/me de lay role that (F48)
  const [token, setToken] = useState<string | null>(localStorage.getItem('accessToken'));
  const [role, setRole] = useState<Role | null>((localStorage.getItem('role') as Role | null) ?? null);

  const login = (t: string, r: Role) => {
    localStorage.setItem('accessToken', t);
    localStorage.setItem('role', r);
    setToken(t);
    setRole(r);
  };
  const logout = () => {
    // TODO F02: goi POST /api/v1/auth/logout de thu hoi refresh token
    localStorage.removeItem('accessToken');
    localStorage.removeItem('role');
    setToken(null);
    setRole(null);
  };

  return <AuthContext.Provider value={{ role, token, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phai nam trong AuthProvider');
  return ctx;
}
