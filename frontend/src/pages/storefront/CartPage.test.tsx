import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CartPage from './CartPage';

afterEach(() => {
  cleanup();
});

function renderCart() {
  return render(
    <MemoryRouter initialEntries={['/cart']}>
      <Routes>
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<div>Trang thanh toán</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CartPage', () => {
  it('hiển thị giỏ hàng nhóm theo shop, tóm tắt đơn hàng và shop tạm ngừng bán', () => {
    renderCart();

    expect(screen.getByRole('heading', { name: 'Giỏ hàng' })).toBeTruthy();
    expect(screen.getByText('Lumina Beauty')).toBeTruthy();
    expect(screen.getByText('TechZone VN')).toBeTruthy();
    expect(screen.getByText('Tạm ngừng bán')).toBeTruthy();
    expect(screen.getByText('Tóm tắt đơn hàng')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Thanh toán \(2 shop\)/ })).toBeTruthy();
  });

  it('hiển thị trạng thái trống khi xóa hết sản phẩm', () => {
    renderCart();

    const deleteButtons = screen.getAllByRole('button', { name: /Xóa/ });
    deleteButtons.forEach((btn) => fireEvent.click(btn));

    expect(screen.getByText('Giỏ hàng của bạn đang trống')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Khám phá sản phẩm' })).toBeTruthy();
  });
});
