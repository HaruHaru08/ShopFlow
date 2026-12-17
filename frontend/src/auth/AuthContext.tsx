import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { API_BASE_URL, setAccessToken, logout as apiLogout, type AuthUser, type LoginResponse } from '../api/client';

export type Role = 'CUSTOMER' | 'SELLER' | 'ADMIN';

interface AuthState {
  user: AuthUser | undefined;
  role: Role | null;
  /** true khi dang khoi phuc phien tu cookie refresh (bootstrap) — route guard phai cho. */
  initializing: boolean;
  loginWithResponse: (res: LoginResponse) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

const ROLE_PRIORITY: Role[] = ['ADMIN', 'SELLER', 'CUSTOMER'];

function pickRole(roles: string[]): Role | null {
  for (const r of ROLE_PRIORITY) {
    if (roles.includes(r)) return r;
  }
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | undefined>(undefined);
  const [role, setRole] = useState<Role | null>(null);
  const [initializing, setInitializing] = useState(true);

  // Bootstrap: thử refresh im lặng (cookie httpOnly) để phục hồi phiên sau reload.
  useEffect(() => {
    let cancelled = false;
    const bootstrap = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        });
        if (!res.ok) return;
        const body = (await res.json()) as { data?: { accessToken?: string; user?: AuthUser } };
        if (cancelled || !body.data?.accessToken || !body.data.user) return;
        setAccessToken(body.data.accessToken);
        setUser(body.data.user);
        setRole(pickRole(body.data.user.roles));
      } catch {
        // Chưa đăng nhập hoặc lỗi mạng — bỏ qua, người dùng ở trạng thái khách.
      } finally {
        if (!cancelled) setInitializing(false);
      }
    };
    void bootstrap();

    // Client phát event này khi refresh thất bại → về trạng thái khách.
    const onExpired = () => {
      setUser(undefined);
      setRole(null);
    };
    window.addEventListener('sf:session-expired', onExpired);
    return () => {
      cancelled = true;
      window.removeEventListener('sf:session-expired', onExpired);
    };
  }, []);

  const loginWithResponse = (res: LoginResponse) => {
    setAccessToken(res.accessToken);
    setUser(res.user);
    setRole(pickRole(res.user.roles));
  };

  const logout = async () => {
    try {
      await apiLogout();
    } finally {
      setUser(undefined);
      setRole(null);
    }
  };

  return <AuthContext.Provider value={{ user, role, initializing, loginWithResponse, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phai nam trong AuthProvider');
  return ctx;
}
