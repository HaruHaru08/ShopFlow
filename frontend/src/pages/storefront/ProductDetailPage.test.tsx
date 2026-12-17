import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProductDetailPage from './ProductDetailPage';

afterEach(() => {
  cleanup();
});

function renderDetail(id = '8') {
  return render(
    <MemoryRouter initialEntries={[`/products/${id}`]}>
      <Routes>
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<div>Giỏ hàng</div>} />
        <Route path="/checkout" element={<div>Thanh toán</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProductDetailPage', () => {
  it('hiển thị thông tin sản phẩm, phân loại, shop và đánh giá theo Figma', () => {
    renderDetail('8');

    expect(screen.getByRole('heading', { name: /Tinh chất Serum Vitamin C 15%/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Thêm vào giỏ hàng' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Mua ngay' })).toBeTruthy();
    expect(screen.getAllByText('Lumina Beauty').length).toBeGreaterThan(0);
    expect(screen.getByText('Mô tả sản phẩm')).toBeTruthy();
    expect(screen.getByText(/Đánh giá sản phẩm/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Thêm vào giỏ hàng' }));
    expect(screen.getByText(/Đã thêm vào giỏ hàng/)).toBeTruthy();
  });

  it('hiển thị trạng thái không tồn tại khi id không hợp lệ', () => {
    renderDetail('9999');

    expect(screen.getByText('Sản phẩm không tồn tại hoặc đã ngừng bán')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Về trang chủ' })).toBeTruthy();
  });
});
