import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import { useAuth } from '../auth/AuthContext';

vi.mock('../auth/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);
const logoutMock = vi.fn();

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function setup(initialEntry = '/admin') {
  mockedUseAuth.mockReturnValue({
    user: {
      id: '1',
      fullName: 'Quản trị viên',
      email: 'admin@shopflow.vn',
      roles: ['ADMIN'],
    },
    role: 'ADMIN',
    initializing: false,
    loginWithResponse: vi.fn(),
    logout: logoutMock,
  });

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<div>NỘI DUNG DASHBOARD</div>} />
          <Route path="shops" element={<div>NỘI DUNG SHOP</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('AdminLayout — khung giao diện theo thiết kế Stitch', () => {
  it('hiển thị sidebar tối với đủ các mục điều hướng và thông tin quản trị viên', () => {
    setup();

    expect(screen.getByText('MarketPlace Admin')).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Menu quản trị sàn' })).toBeTruthy();

    const links: Array<[string, string]> = [
      ['Dashboard', '/admin'],
      ['Quản lý shop', '/admin/shops'],
      ['Quản lý danh mục', '/admin/categories'],
      ['Quản lý người dùng', '/admin/users'],
      ['Kiểm duyệt sản phẩm', '/admin/products'],
      ['Quản lý đơn hàng', '/admin/orders'],
      ['Quản lý hoa hồng', '/admin/commission'],
      ['Quản lý voucher sàn', '/admin/vouchers'],
      ['Kiểm duyệt đánh giá', '/admin/reviews'],
      ['Nhật ký hoạt động', '/admin/activity-log'],
    ];
    for (const [label, href] of links) {
      const link = screen.getByRole('link', { name: label });
      expect(link.getAttribute('href')).toBe(href);
    }

    expect(screen.getByText('QT')).toBeTruthy();
    expect(screen.getByText('Quản trị viên')).toBeTruthy();
    expect(screen.getByText('admin@shopflow.vn')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Đăng xuất' })).toBeTruthy();
  });

  it('hiển thị breadcrumb và ô tìm kiếm trên thanh trên cùng', () => {
    setup();

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' }).textContent).toContain('Dashboard');
    expect(screen.getByText('Thống kê toàn sàn')).toBeTruthy();
    expect(screen.getByPlaceholderText('Tìm shop, đơn hàng, sản phẩm...')).toBeTruthy();
    expect(screen.getByText('NỘI DUNG DASHBOARD')).toBeTruthy();
  });

  it('đổi breadcrumb theo trang đang mở', () => {
    setup('/admin/shops');

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' }).textContent).toContain('Quản lý shop');
    expect(screen.getByText('NỘI DUNG SHOP')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Quản lý shop' }).getAttribute('aria-current')).toBe('page');
  });

  it('bấm Đăng xuất thì gọi logout', () => {
    setup();

    fireEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});
