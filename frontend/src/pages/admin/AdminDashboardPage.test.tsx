import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboardPage from './AdminDashboardPage';

afterEach(() => {
  cleanup();
});

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <AdminDashboardPage />
    </MemoryRouter>,
  );
}

describe('AdminDashboardPage — bố cục theo thiết kế Stitch', () => {
  it('hiển thị tiêu đề trang, mô tả và bộ lọc thời gian + nút xuất báo cáo', () => {
    renderDashboard();

    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard - Thống kê toàn sàn' }),
    ).toBeTruthy();
    expect(
      screen.getByText('Tổng quan doanh thu, đơn hàng, hoa hồng và kiểm duyệt gian hàng toàn sàn'),
    ).toBeTruthy();

    const rangeGroup = screen.getByRole('group', { name: 'Khoảng thời gian' });
    expect(within(rangeGroup).getByRole('button', { name: 'Hôm nay' })).toBeTruthy();
    expect(within(rangeGroup).getByRole('button', { name: '7 ngày' }).getAttribute('aria-pressed')).toBe('true');
    expect(within(rangeGroup).getByRole('button', { name: '30 ngày' })).toBeTruthy();
    expect(within(rangeGroup).getByRole('button', { name: 'Tùy chọn' })).toBeTruthy();

    expect(screen.getByRole('button', { name: 'Xuất báo cáo' })).toBeTruthy();
  });

  it('hiển thị đủ 6 thẻ chỉ số tổng quan', () => {
    renderDashboard();

    const stats = [
      ['Tổng doanh thu sàn', '4.850.000.000đ', '+16,8%'],
      ['Tổng đơn hàng', '14.280', '+11,4%'],
      ['Tổng số shop', '1.245', '+4,2%'],
      ['Tổng người dùng', '86.420', '+9,5%'],
      ['Hoa hồng thu được', '242.500.000đ', '+15,1%'],
      ['Shop chờ duyệt', '14', '+3 mới'],
    ];

    const statsGrid = screen.getByRole('region', { name: 'Chỉ số tổng quan' });
    for (const [label, value, change] of stats) {
      const card = within(statsGrid).getByText(label).closest('article');
      expect(card).toBeTruthy();
      expect(within(card!).getByText(value)).toBeTruthy();
      expect(within(card!).getByText(change)).toBeTruthy();
    }
  });

  it('hiển thị biểu đồ doanh thu và số đơn hàng theo thời gian', () => {
    renderDashboard();

    expect(screen.getByRole('heading', { level: 2, name: 'Doanh thu và số đơn hàng theo thời gian' })).toBeTruthy();
    expect(screen.getByText('Giai đoạn 03/12/2026 - 09/12/2026')).toBeTruthy();
    expect(screen.getByText('Doanh thu (triệu đ)')).toBeTruthy();
    expect(screen.getByText('Số đơn hàng')).toBeTruthy();
    expect(screen.getByRole('img', { name: /Biểu đồ doanh thu và số đơn hàng/ })).toBeTruthy();
    expect(screen.getByText('800tr')).toBeTruthy();
    expect(screen.getByText('200tr')).toBeTruthy();
    expect(screen.getByText('2.500')).toBeTruthy();
    expect(screen.getByText('1.000')).toBeTruthy();
  });

  it('hiển thị Top 5 danh mục bán chạy và tỷ lệ đơn hàng theo trạng thái', () => {
    renderDashboard();

    const categories = screen.getByRole('region', { name: 'Top 5 danh mục bán chạy' });
    expect(within(categories).getByText('Doanh thu (VNĐ)')).toBeTruthy();
    expect(within(categories).getByText('Điện thoại & Phụ kiện')).toBeTruthy();
    expect(within(categories).getByText('1.420.000.000đ')).toBeTruthy();
    expect(within(categories).getByText('Thời trang nữ')).toBeTruthy();
    expect(within(categories).getByText('1.150.000.000đ')).toBeTruthy();
    expect(within(categories).getByText('Mỹ phẩm & Làm đẹp')).toBeTruthy();
    expect(within(categories).getByText('890.000.000đ')).toBeTruthy();
    expect(within(categories).getByText('Đồ gia dụng')).toBeTruthy();
    expect(within(categories).getByText('720.000.000đ')).toBeTruthy();
    expect(within(categories).getByText('Mẹ & Bé')).toBeTruthy();
    expect(within(categories).getByText('510.000.000đ')).toBeTruthy();

    const status = screen.getByRole('region', { name: 'Tỷ lệ đơn hàng theo trạng thái' });
    expect(within(status).getByText('14.280 đơn')).toBeTruthy();
    // "Hoàn thành" xuất hiện ở giữa vòng donut và trong chú giải.
    expect(within(status).getAllByText('Hoàn thành')).toHaveLength(2);
    expect(within(status).getByText('60%')).toBeTruthy();
    expect(within(status).getByText('20% (2.856)')).toBeTruthy();
    expect(within(status).getByText('11% (1.571)')).toBeTruthy();
    expect(within(status).getByText('9% (1.285)')).toBeTruthy();
  });

  it('hiển thị Top 5 shop, hoạt động gần đây và shop mới chờ duyệt', () => {
    renderDashboard();

    const topShops = screen.getByRole('region', { name: 'Top 5 shop doanh thu cao nhất' });
    expect(within(topShops).getByText('TechZone VN')).toBeTruthy();
    expect(within(topShops).getByText('Lumina Beauty')).toBeTruthy();
    expect(within(topShops).getByText('HomeStyle Store')).toBeTruthy();
    expect(within(topShops).getByText('Fashio Aura')).toBeTruthy();
    expect(within(topShops).getByText('Mẹ & Bé An Tâm')).toBeTruthy();

    const activity = screen.getByRole('region', { name: 'Hoạt động gần đây' });
    expect(within(activity).getByText('Đã duyệt 12 sản phẩm mới của TechZone VN')).toBeTruthy();
    expect(within(activity).getByText('Đối soát hoa hồng kỳ 12/2026 hoàn tất')).toBeTruthy();
    expect(within(activity).getByText(/Kích hoạt voucher sàn GIAM50K/)).toBeTruthy();

    const pending = screen.getByRole('region', { name: 'Shop mới chờ duyệt' });
    expect(within(pending).getByText('14 chờ')).toBeTruthy();
    expect(within(pending).getByText('Gia Dụng Xanh Official')).toBeTruthy();
    expect(within(pending).getByText('Vibe Sneaker Studio')).toBeTruthy();
    expect(within(pending).getByText('Tiệm Sách Phương Nam')).toBeTruthy();
  });

  it('đổi khoảng thời gian thì cập nhật nút đang chọn và mốc giai đoạn', () => {
    renderDashboard();

    fireEvent.click(screen.getByRole('button', { name: '30 ngày' }));

    expect(screen.getByRole('button', { name: '30 ngày' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: '7 ngày' }).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('Giai đoạn 10/11/2026 - 09/12/2026')).toBeTruthy();
  });

  it('duyệt shop chờ duyệt thì xoá khỏi danh sách và giảm số lượng chờ', () => {
    renderDashboard();

    const pending = screen.getByRole('region', { name: 'Shop mới chờ duyệt' });
    fireEvent.click(within(pending).getByRole('button', { name: 'Duyệt Gia Dụng Xanh Official' }));

    expect(within(pending).queryByText('Gia Dụng Xanh Official')).toBeNull();
    expect(within(pending).getByText('13 chờ')).toBeTruthy();
  });
});
