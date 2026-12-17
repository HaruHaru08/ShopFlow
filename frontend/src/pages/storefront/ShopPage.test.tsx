import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ShopPage from './ShopPage';

afterEach(() => {
  cleanup();
});

function renderShop(id = '1') {
  return render(
    <MemoryRouter initialEntries={[`/shops/${id}`]}>
      <Routes>
        <Route path="/shops/:id" element={<ShopPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ShopPage', () => {
  it('hiển thị banner gian hàng, voucher của shop và lưới sản phẩm theo Figma', () => {
    renderShop('1');

    expect(screen.getByText('GIAN HÀNG CHÍNH HÃNG')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Lumina Beauty' })).toBeTruthy();
    expect(screen.getByText('✓ Đã duyệt')).toBeTruthy();
    expect(screen.getByText('Voucher của shop')).toBeTruthy();

    const copyButtons = screen.getAllByRole('button', { name: 'Sao chép mã' });
    expect(copyButtons.length).toBe(3);
    fireEvent.click(copyButtons[0]);
    expect(screen.getByRole('button', { name: 'Đã sao chép' })).toBeTruthy();
  });

  it('hiển thị trạng thái tạm ngừng khi shop không tồn tại', () => {
    renderShop('9999');

    expect(screen.getByText('Shop không tồn tại hoặc đang tạm ngừng hoạt động')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Về trang chủ' })).toBeTruthy();
  });
});
