import { render, screen, waitFor, act, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import { setAccessToken } from '../api/client';

let fetchMock: ReturnType<typeof vi.fn>;

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

const CUSTOMER = { id: 'u1', fullName: 'Người dùng', email: 'c@test.vn', roles: ['CUSTOMER'] };

// Probe đọc state trong context để assert.
let probe: ReturnType<typeof useAuth>;
function Probe() {
  probe = useAuth();
  return <div data-testid="role">{probe.role ?? 'null'}</div>;
}

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  setAccessToken(undefined);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('AuthContext', () => {
  it('bootstrap: có cookie refresh hợp lệ → phục hồi user + role từ /auth/refresh', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ success: true, data: { accessToken: 'tok', user: CUSTOMER } })
    );
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId('role').textContent).toBe('CUSTOMER'));
    expect(probe.user?.id).toBe('u1');
    expect(fetchMock.mock.calls[0][0]).toContain('/auth/refresh');
  });

  it('bootstrap: refresh thất bại → role null, không ném lỗi', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false }, 401));
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(screen.getByTestId('role').textContent).toBe('null');
  });

  it('loginWithResponse: role ưu tiên ADMIN > SELLER > CUSTOMER', () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );

    act(() => {
      probe.loginWithResponse({
        accessToken: 'tok',
        expiresIn: 900,
        user: { ...CUSTOMER, roles: ['CUSTOMER', 'SELLER', 'ADMIN'] },
      });
    });
    expect(probe.role).toBe('ADMIN');
    expect(probe.user?.id).toBe('u1');
  });

  it('event sf:session-expired → xóa user + role', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: true, data: { accessToken: 'tok', user: CUSTOMER } }));
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    await waitFor(() => expect(probe.role).toBe('CUSTOMER'));

    act(() => {
      window.dispatchEvent(new Event('sf:session-expired'));
    });
    expect(probe.role).toBeNull();
    expect(probe.user).toBeUndefined();
  });

  it('initializing: true cho đến khi bootstrap refresh xong (thành công hay thất bại)', async () => {
    let resolveFetch: (r: Response) => void = () => {};
    fetchMock.mockReturnValueOnce(new Promise<Response>((res) => { resolveFetch = res; }));
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    expect(probe.initializing).toBe(true);

    resolveFetch(jsonResponse({ success: false }, 401));
    await waitFor(() => expect(probe.initializing).toBe(false));
    expect(probe.role).toBeNull();
  });

  it('logout: gọi API rồi xóa state', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: false }, 401)); // bootstrap refresh: chưa đăng nhập
    fetchMock.mockResolvedValueOnce(jsonResponse({ success: true, data: null })); // logout
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>
    );
    act(() => {
      probe.loginWithResponse({ accessToken: 'tok', expiresIn: 900, user: CUSTOMER });
    });

    await act(async () => {
      await probe.logout();
    });
    expect(probe.role).toBeNull();
    const calledUrls = fetchMock.mock.calls.map((c) => String(c[0]));
    expect(calledUrls.some((u) => u.includes('/auth/logout'))).toBe(true);
  });
});
