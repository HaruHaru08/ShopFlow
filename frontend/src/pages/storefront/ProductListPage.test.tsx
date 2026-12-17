import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProductListPage from './ProductListPage';

afterEach(() => {
  cleanup();
});

function renderProductList(initialEntry = '/products') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/products" element={<ProductListPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProductListPage', () => {
  it('hiển thị bộ lọc sidebar, từ khóa tìm kiếm và danh sách sản phẩm theo Figma', () => {
    renderProductList('/products?q=serum');

    expect(screen.getByText(/Kết quả cho “serum”/)).toBeTruthy();
    expect(screen.getByText('Danh mục')).toBeTruthy();
    expect(screen.getByText('Khoảng giá')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Áp dụng' })).toBeTruthy();
    expect(screen.getByText('Chỉ hiện sản phẩm còn hàng')).toBeTruthy();
    expect(screen.getByText('Tinh chất Serum Vitamin C 15% sáng da mờ thâm')).toBeTruthy();
  });

  it('hiển thị trạng thái không tìm thấy sản phẩm và cho phép xóa bộ lọc', () => {
    renderProductList('/products?q=khongtontaiday123');

    expect(screen.getByText('Không tìm thấy sản phẩm phù hợp')).toBeTruthy();
    const clearButtons = screen.getAllByRole('button', { name: 'Xóa bộ lọc' });
    fireEvent.click(clearButtons[0]);

    expect(screen.getByText('Kem chống nắng nâng tông SPF50+ Lumina')).toBeTruthy();
  });
});
