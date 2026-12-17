import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../../auth/AuthContext';
import RegisterPage from './RegisterPage';
import { ApiError, login as apiLogin, register as apiRegister } from '../../api/client';

vi.mock('../../api/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api/client')>();
  return { ...actual, register: vi.fn(), login: vi.fn() };
});

const mockedRegister = vi.mocked(apiRegister);
const mockedLogin = vi.mocked(apiLogin);

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function renderRegister() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<div>LOGIN_PAGE</div>} />
          <Route path="/" element={<div>HOME_PAGE</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

function fillValidForm(overrides: Partial<{ fullName: string; identifier: string; password: string; confirm: string }> = {}) {
  const v = {
    fullName: 'Nguyễn Văn A',
    identifier: '0901234567',
    password: 'Abcd@1234',
    confirm: 'Abcd@1234',
    ...overrides,
  };
  fireEvent.change(screen.getByLabelText('Họ và tên'), { target: { value: v.fullName } });
  fireEvent.change(screen.getByLabelText('Email hoặc số điện thoại'), { target: { value: v.identifier } });
  fireEvent.change(screen.getByLabelText('Mật khẩu'), { target: { value: v.password } });
  fireEvent.change(screen.getByLabelText('Nhập lại mật khẩu'), { target: { value: v.confirm } });
  fireEvent.click(screen.getByRole('checkbox'));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ success: false }, 401)));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('RegisterPage — validate từng ô input', () => {
  it('bấm Đăng ký khi bỏ trống: hiện đủ lỗi dưới từng ô, không gọi API', async () => {
    renderRegister();
    fireEvent.click(screen.getByRole('button', { name: /^Đăng ký$/ }));

    expect(await screen.findByText('Vui lòng nhập họ và tên')).toBeTruthy();
    expect(screen.getByText('Vui lòng nhập email hoặc số điện thoại')).toBeTruthy();
    expect(screen.getByText('Vui lòng nhập mật khẩu')).toBeTruthy();
    expect(screen.getByText('Vui lòng nhập lại mật khẩu')).toBeTruthy();
    expect(screen.getByText('Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật')).toBeTruthy();
    expect(mockedRegister).not.toHaveBeenCalled();
  });

  it('hiện lỗi ngay khi nhập sai: email/SĐT, mật khẩu ngắn, nhập lại không khớp', async () => {
    renderRegister();

    fireEvent.change(screen.getByLabelText('Email hoặc số điện thoại'), { target: { value: '123' } });
    expect(await screen.findByText('Email hoặc số điện thoại không hợp lệ')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Mật khẩu'), { target: { value: '123' } });
    expect(await screen.findByText('Mật khẩu tối thiểu 8 ký tự')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Nhập lại mật khẩu'), { target: { value: '456' } });
    expect(await screen.findByText('Mật khẩu nhập lại không khớp')).toBeTruthy();
  });
});

describe('RegisterPage — đăng ký xong tự đăng nhập + modal thành công', () => {
  it('đăng ký bằng số điện thoại: gọi register rồi login, hiện modal rồi về trang chủ', async () => {
    mockedRegister.mockResolvedValue({ userId: '9' });
    mockedLogin.mockResolvedValue({
      accessToken: 'tok-new',
      expiresIn: 900,
      user: { id: '9', phone: '0901234567', fullName: 'Nguyễn Văn A', roles: ['CUSTOMER'] },
    });
    renderRegister();
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /^Đăng ký$/ }));

    expect(await screen.findByText('Đăng ký thành công')).toBeTruthy();
    expect(mockedRegister).toHaveBeenCalledWith({
      fullName: 'Nguyễn Văn A',
      email: '',
      phone: '0901234567',
      password: 'Abcd@1234',
    });
    expect(mockedLogin).toHaveBeenCalledWith({ email: '0901234567', password: 'Abcd@1234', rememberMe: false });
    await waitFor(() => expect(screen.getByText('HOME_PAGE')).toBeTruthy(), { timeout: 4000 });
  });

  it('email đã đăng ký: hiện lỗi dưới ô Email hoặc số điện thoại', async () => {
    mockedRegister.mockRejectedValue(
      new ApiError(409, 'EMAIL_OR_PHONE_ALREADY_REGISTERED', 'Email hoặc số điện thoại đã được đăng ký'),
    );
    renderRegister();
    fillValidForm({ identifier: 'ban@example.com' });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng ký$/ }));

    expect(await screen.findByText('Email hoặc số điện thoại đã được đăng ký')).toBeTruthy();
    expect(mockedLogin).not.toHaveBeenCalled();
  });
});
