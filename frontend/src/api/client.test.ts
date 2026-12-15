import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api, apiPost, getAccessToken, login, logout, setAccessToken } from './client';

// Mô phỏng fetch: mỗi phần tử là một Response (hoặc hàm nhận init để kiểm tra request).
let fetchMock: ReturnType<typeof vi.fn>;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

const USER = { id: 'u1', fullName: 'Test', email: 't@test.vn', roles: ['CUSTOMER'] };

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  setAccessToken(undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('api()', () => {
  it('gắn Bearer token + credentials: include', async () => {
    setAccessToken('tok-123');
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: true, data: { ok: 1 } }));

    await api('/admin/shops');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:8080/api/v1/admin/shops');
    expect(init.credentials).toBe('include');
    expect(init.headers.Authorization).toBe('Bearer tok-123');
  });

  it('401 → refresh đúng 1 lần rồi retry (fetch tổng cộng 3 lần)', async () => {
    setAccessToken('expired');
    // Lần 1: 401. Lần 2: /auth/refresh OK trả token mới. Lần 3: retry OK.
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false, message: 'expired', code: 'UNAUTHORIZED' }, 401));
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: true, data: { accessToken: 'fresh', user: USER } }));
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: true, data: { ok: 1 } }));

    const data = await api<{ ok: number }>('/admin/shops');

    expect(data.ok).toBe(1);
    expect(getAccessToken()).toBe('fresh');
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][0]).toContain('/auth/refresh');
    expect(fetchMock.mock.calls[2][0]).toContain('/admin/shops');
    expect(fetchMock.mock.calls[2][1].headers.Authorization).toBe('Bearer fresh');
  });

  it('retry vẫn 401 → KHÔNG refresh lần nữa, ném ApiError + phát sf:session-expired', async () => {
    setAccessToken('expired');
    // Lần 1: 401. Lần 2: refresh OK (token mới). Lần 3: retry vẫn 401.
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false, code: 'UNAUTHORIZED' }, 401));
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: true, data: { accessToken: 'fresh', user: USER } }));
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false, code: 'UNAUTHORIZED' }, 401));

    const spy = vi.fn();
    window.addEventListener('sf:session-expired', spy);

    await expect(api('/admin/shops')).rejects.toBeInstanceOf(ApiError);
    expect(getAccessToken()).toBeUndefined();
    expect(spy).toHaveBeenCalledTimes(1);
    // 401 đầu → 1 refresh → retry 401 → dừng: tổng 3 lần fetch, refresh chỉ 1 lần
    expect(fetchMock).toHaveBeenCalledTimes(3);
    window.removeEventListener('sf:session-expired', spy);
  });

  it('refresh thất bại (không cookie) → xóa token + phát sf:session-expired, KHÔNG retry', async () => {
    setAccessToken('expired');
    fetchMock.mockResolvedValue(jsonResponse({ success: false, code: 'INVALID_CREDENTIALS' }, 401)); // cả refresh cũng 401

    const spy = vi.fn();
    window.addEventListener('sf:session-expired', spy);

    await expect(api('/admin/shops')).rejects.toBeInstanceOf(ApiError);
    expect(getAccessToken()).toBeUndefined();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(2); // request gốc + refresh, không retry
    window.removeEventListener('sf:session-expired', spy);
  });

  it('path /auth/* khi 401 → KHÔNG tự refresh, ném ApiError ngay', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false, code: 'INVALID_CREDENTIALS', message: 'sai' }, 401));

    await expect(apiPost('/auth/login', { identifier: 'a@b.vn', password: 'x' })).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('ApiError — map code sang tiếng Việt', () => {
  it.each([
    ['INVALID_CREDENTIALS', 'Email/SĐT hoặc mật khẩu không đúng'],
    ['ACCOUNT_LOCKED', 'Tài khoản đã bị khóa'],
    ['EMAIL_OR_PHONE_ALREADY_REGISTERED', 'Email hoặc số điện thoại đã được đăng ký'],
    ['RESOURCE_ALREADY_EXISTS', 'Email hoặc số điện thoại đã được đăng ký'],
  ])('%s → "%s"', async (code, expected) => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false, code, message: 'backend msg' }, 401));
    const err = (await api('/x').catch((e) => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe(expected);
  });

  it('code lạ → dùng message của backend; không message → mặc định', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false, code: 'SOMETHING', message: 'backend msg' }, 400));
    expect(((await api('/x').catch((e) => e)) as ApiError).message).toBe('backend msg');

    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false }, 500));
    expect(((await api('/x').catch((e) => e)) as ApiError).message).toBe('Có lỗi xảy ra, vui lòng thử lại');
  });

  it('lỗi mạng → "Không thể kết nối máy chủ"', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    expect(((await api('/x').catch((e) => e)) as ApiError).message).toBe('Không thể kết nối máy chủ');
  });
});

describe('login/logout helpers', () => {
  it('login lưu access token trong memory (không localStorage) và trả response', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: true, data: { accessToken: 'tok', user: USER } }));

    const res = await login({ identifier: 'a@b.vn', password: 'x' });

    expect(res.accessToken).toBe('tok');
    expect(getAccessToken()).toBe('tok');
    expect(localStorage.getItem('accessToken')).toBeNull();
  });

  it('logout gọi API rồi xóa token khỏi memory', async () => {
    setAccessToken('tok');
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: true, data: null }));

    await logout();

    expect(getAccessToken()).toBeUndefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/logout');
  });
});
