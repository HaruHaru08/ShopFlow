// API client chung cho ca 3 khu vuc (storefront / shop / admin).
// Access token giu trong memory (bien module); refresh token do backend quan ly qua httpOnly cookie.
// Dung duong dan tuong doi mac dinh: nginx (docker) / vite dev proxy se chuyen /api -> backend.
// Nho vay khong phu thuoc host (localhost hay 127.0.0.1) va khong vuong CORS.
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
const BASE_URL: string = API_BASE_URL;

const VIETNAMESE_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: 'Email/SĐT hoặc mật khẩu không đúng',
  ACCOUNT_LOCKED: 'Tài khoản đã bị khóa',
  EMAIL_OR_PHONE_ALREADY_REGISTERED: 'Email hoặc số điện thoại đã được đăng ký',
  RESOURCE_ALREADY_EXISTS: 'Email hoặc số điện thoại đã được đăng ký',
};

const DEFAULT_ERROR = 'Có lỗi xảy ra, vui lòng thử lại';
const NETWORK_ERROR = 'Không thể kết nối máy chủ';

// Các path auth tự xử lý 401, không trigger refresh để tránh vòng lặp.
const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/oauth2'];

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, code: string | undefined, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

let accessToken: string | undefined;

export function setAccessToken(token: string | undefined): void {
  accessToken = token;
}

export function getAccessToken(): string | undefined {
  return accessToken;
}

function toApiError(res: Response, body: unknown): ApiError {
  const code = (body as { code?: string } | null)?.code;
  const backendMessage = (body as { message?: string } | null)?.message;
  const message = VIETNAMESE_MESSAGES[code ?? ''] ?? backendMessage ?? DEFAULT_ERROR;
  return new ApiError(res.status, code, message);
}

let refreshInFlight: Promise<boolean> | undefined;

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch(`${BASE_URL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        });
        if (!res.ok) return false;
        const body = (await res.json()) as { data?: { accessToken?: string } };
        const token = body.data?.accessToken;
        if (!token) return false;
        accessToken = token;
        return true;
      } catch {
        return false;
      } finally {
        refreshInFlight = undefined;
      }
    })();
  }
  return refreshInFlight;
}

function sessionExpired(): void {
  accessToken = undefined;
  window.dispatchEvent(new Event('sf:session-expired'));
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const doFetch = (): Promise<Response> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init?.headers as Record<string, string> | undefined) };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    return fetch(`${BASE_URL}${path}`, { ...init, credentials: 'include', headers });
  };
  const parse = async (res: Response): Promise<T> => {
    const body = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) throw toApiError(res, body);
    return ((body as { data?: T } | null)?.data ?? (body as unknown)) as T;
  };

  let res: Response;
  try {
    res = await doFetch();
  } catch {
    throw new ApiError(0, undefined, NETWORK_ERROR);
  }

  if (res.status === 401 && !AUTH_PATHS.some((p) => path.startsWith(p))) {
    const ok = await refreshAccessToken();
    if (ok) {
      try {
        res = await doFetch();
      } catch {
        sessionExpired();
        throw new ApiError(0, undefined, NETWORK_ERROR);
      }
      if (res.status === 401) {
        sessionExpired();
        throw toApiError(res, await res.json().catch(() => null));
      }
    } else {
      sessionExpired();
    }
  }

  try {
    return await parse(res);
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, undefined, NETWORK_ERROR);
  }
}

export const apiGet = <T>(path: string) => api<T>(path);
export const apiPost = <T>(path: string, body: unknown) => api<T>(path, { method: 'POST', body: JSON.stringify(body) });
export const apiPut = <T>(path: string, body: unknown) => api<T>(path, { method: 'PUT', body: JSON.stringify(body) });
export const apiDelete = <T>(path: string) => api<T>(path, { method: 'DELETE' });

// ===== Nghiệp vụ đăng nhập / đăng ký =====

export interface AuthUser {
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  roles: string[];
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}

export async function login(body: { email: string; password: string; rememberMe?: boolean }): Promise<LoginResponse> {
  const res = await api<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) });
  setAccessToken(res.accessToken);
  return res;
}

export async function register(body: { fullName: string; email: string; phone?: string; password: string }): Promise<{ userId: string }> {
  return api<{ userId: string }>('/auth/register', { method: 'POST', body: JSON.stringify(body) });
}

export async function logout(): Promise<void> {
  try {
    await api('/auth/logout', { method: 'POST', body: JSON.stringify({}) });
  } finally {
    setAccessToken(undefined);
  }
}
