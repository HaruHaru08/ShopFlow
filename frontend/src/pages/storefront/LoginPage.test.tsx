import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../../auth/AuthContext';
import LoginPage from './LoginPage';
import { login as apiLogin } from '../../api/client';

vi.mock('../../api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api/client')>();
  return { ...actual, apiPost: vi.fn(), login: vi.fn() };
});

const mockedLogin = vi.mocked(apiLogin);

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function renderLogin() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<div>ADMIN_PAGE</div>} />
          <Route path="/shop" element={<div>SHOP_PAGE</div>} />
          <Route path="/" element={<div>HOME_PAGE</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  // Bootstrap refresh thất bại (chưa đăng nhập) — không ảnh hưởng test form.
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ success: false }, 401)));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('LoginPage — validate từng ô input', () => {
  it('bấm Đăng nhập khi bỏ trống: hiện lỗi dưới từng ô, không gọi API', async () => {
    renderLogin();
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/ }));

    expect(await screen.findByText('Vui lòng nhập email hoặc số điện thoại')).toBeTruthy();
    expect(screen.getByText('Vui lòng nhập mật khẩu')).toBeTruthy();
    expect(screen.getByLabelText('Email hoặc số điện thoại').getAttribute('aria-invalid')).toBe('true');
    expect(mockedLogin).not.toHaveBeenCalled();
  });

  it('nhập sai định dạng thì hiện lỗi ngay dưới ô, nhập đúng thì mất lỗi', async () => {
    renderLogin();
    const identifier = screen.getByLabelText('Email hoặc số điện thoại');

    fireEvent.change(identifier, { target: { value: 'abc' } });
    expect(await screen.findByText('Email hoặc số điện thoại không hợp lệ')).toBeTruthy();

    fireEvent.change(identifier, { target: { value: 'admin@shopflow.vn' } });
    await waitFor(() => expect(screen.queryByText('Email hoặc số điện thoại không hợp lệ')).toBeNull());
  });

  it('rời ô mật khẩu khi còn trống: hiện lỗi ngay dưới ô', async () => {
    renderLogin();
    fireEvent.blur(screen.getByLabelText('Mật khẩu'));
    expect(await screen.findByText('Vui lòng nhập mật khẩu')).toBeTruthy();
  });
});

describe('LoginPage — modal đăng nhập thành công', () => {
  it('hiện modal "Đăng nhập thành công" rồi tự chuyển trang theo vai trò', async () => {
    mockedLogin.mockResolvedValue({
      accessToken: 'tok-admin',
      expiresIn: 900,
      user: { id: '1', email: 'admin@shopflow.vn', fullName: 'Quản trị viên', roles: ['ADMIN'] },
    });
    renderLogin();

    fireEvent.change(screen.getByLabelText('Email hoặc số điện thoại'), {
      target: { value: 'admin@shopflow.vn' },
    });
    fireEvent.change(screen.getByLabelText('Mật khẩu'), { target: { value: 'Admin@2026' } });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/ }));

    expect(await screen.findByText('Đăng nhập thành công')).toBeTruthy();
    expect(mockedLogin).toHaveBeenCalledWith({
      email: 'admin@shopflow.vn',
      password: 'Admin@2026',
      rememberMe: false,
    });
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('ADMIN_PAGE')).toBeTruthy(), { timeout: 4000 });
  });
});
