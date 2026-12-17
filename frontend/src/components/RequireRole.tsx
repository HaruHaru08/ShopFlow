import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, type Role } from '../auth/AuthContext';

// Bao ve route theo vai tro (F03): chua dang nhap -> /login; sai vai tro -> ve trang chu.
export default function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { role, initializing } = useAuth();
  // Cho bootstrap refresh xong de khong day oan nguoi da dang nhap ve /login khi F5 / mo link sau.
  if (initializing) return null;
  if (!role) return <Navigate to="/login" replace />;
  if (!roles.includes(role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}
