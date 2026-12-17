import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import StorefrontLayout from './StorefrontLayout';

afterEach(() => {
  cleanup();
});

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({
    user: undefined,
    role: null,
    loginWithResponse: vi.fn(),
    logout: vi.fn(),
  }),
}));

function renderLayout(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<StorefrontLayout />}>
          <Route index element={<div>Trang chủ test</div>} />
          <Route path="products" element={<div>Trang tìm kiếm test</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('StorefrontLayout', () => {
  it('hiển thị thanh tiện ích trên cùng, header tìm kiếm, thanh danh mục và footer', () => {
    renderLayout();

    expect(screen.getByText('Miễn phí vận chuyển cho đơn từ 150.000đ')).toBeTruthy();
    expect(screen.getByText('Trở thành người bán')).toBeTruthy();
    expect(screen.getByText('Hỗ trợ')).toBeTruthy();

    expect(screen.getByPlaceholderText('Tìm sản phẩm, thương hiệu, tên shop...')).toBeTruthy();
    expect(screen.getByText('Đăng nhập')).toBeTruthy();

    expect(screen.getByText('Tất cả danh mục')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Thời trang' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Điện tử' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Nhà cửa & Đời sống' })).toBeTruthy();

    expect(screen.getByText('Về ShopFlow')).toBeTruthy();
    expect(screen.getByText('Hỗ trợ khách hàng')).toBeTruthy();
    expect(screen.getByText('Bán hàng cùng ShopFlow')).toBeTruthy();
    expect(screen.getByText('Thanh toán')).toBeTruthy();
    expect(screen.getByText('© 2026 ShopFlow. Tất cả quyền được bảo lưu.')).toBeTruthy();
  });

  it('chuyển sang trang tìm kiếm khi submit từ khóa', () => {
    renderLayout();

    const input = screen.getByPlaceholderText('Tìm sản phẩm, thương hiệu, tên shop...');
    fireEvent.change(input, { target: { value: 'tai nghe' } });
    fireEvent.submit(input.closest('form')!);

    expect(screen.getByText('Trang tìm kiếm test')).toBeTruthy();
  });
});
