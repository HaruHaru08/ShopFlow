import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage from './HomePage';

afterEach(() => {
  cleanup();
});

function renderHome() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  it('hiển thị đầy đủ các khu vực chính theo thiết kế Figma', () => {
    renderHome();

    expect(screen.getByText('Siêu sale 12.12 — Giảm đến 50%')).toBeTruthy();
    expect(screen.getByText('Freeship đơn từ 0đ')).toBeTruthy();
    expect(screen.getByText('Lumina Beauty giảm 15%')).toBeTruthy();

    expect(screen.getByText('Voucher của sàn')).toBeTruthy();
    expect(screen.getByText('Danh mục nổi bật')).toBeTruthy();
    expect(screen.getByText('Sản phẩm mới nhất')).toBeTruthy();
    expect(screen.getByText('Shop nổi bật')).toBeTruthy();

    expect(screen.getByText('Kem chống nắng nâng tông SPF50+ Lumina')).toBeTruthy();
    expect(screen.getByText('Xem thêm sản phẩm')).toBeTruthy();
  });

  it('cho phép lưu voucher và sắp xếp sản phẩm theo giá', () => {
    renderHome();

    const saveButtons = screen.getAllByRole('button', { name: 'Lưu mã' });
    expect(saveButtons.length).toBe(3);
    fireEvent.click(saveButtons[0]);
    expect(screen.getByRole('button', { name: 'Đã lưu' })).toBeTruthy();

    const ascBtn = screen.getByRole('button', { name: 'Giá thấp đến cao' });
    fireEvent.click(ascBtn);
    expect(ascBtn.getAttribute('aria-pressed')).toBe('true');
  });
});
