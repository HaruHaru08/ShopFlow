import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import AdminCategoriesPage from './AdminCategoriesPage';

afterEach(() => {
  cleanup();
});

function renderPage() {
  return render(<AdminCategoriesPage />);
}

function getTree() {
  return screen.getByRole('region', { name: 'Cây danh mục' });
}

describe('AdminCategoriesPage — quản lý danh mục theo thiết kế Figma', () => {
  it('hiển thị tiêu đề, mô tả, nút thêm danh mục và cây danh mục đầy đủ', () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'Quản lý danh mục' })).toBeTruthy();
    expect(
      screen.getByText('Thêm, sửa, xóa danh mục dùng chung cho toàn sàn.'),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Thêm danh mục' })).toBeTruthy();

    const tree = getTree();
    expect(within(tree).getByRole('heading', { level: 2, name: 'Cây danh mục' })).toBeTruthy();
    expect(within(tree).getByText('11 danh mục')).toBeTruthy();
    expect(within(tree).getByPlaceholderText('Tìm danh mục...')).toBeTruthy();

    for (const name of ['Thời trang', 'Điện tử', 'Nhà cửa & Đời sống', 'Làm đẹp', 'Mẹ & Bé']) {
      expect(within(tree).getByText(name)).toBeTruthy();
    }
    for (const name of ['Áo', 'Quần', 'Giày dép', 'Điện thoại', 'Laptop', 'Phụ kiện']) {
      expect(within(tree).getByText(name)).toBeTruthy();
    }

    expect(within(tree).getByText('1.240 sản phẩm')).toBeTruthy();
    expect(within(tree).getByText('520 sản phẩm')).toBeTruthy();
    expect(within(tree).getByText('860 sản phẩm')).toBeTruthy();
    expect(within(tree).getByText('645 sản phẩm')).toBeTruthy();
  });

  it('mặc định mở sẵn bảng sửa danh mục Điện thoại với đúng dữ liệu', () => {
    renderPage();

    const panel = screen.getByRole('region', { name: 'Sửa danh mục' });
    expect(within(panel).getByRole('heading', { level: 2, name: 'Sửa danh mục' })).toBeTruthy();
    expect(within(panel).getByText('Điện thoại')).toBeTruthy();
    expect((within(panel).getByLabelText('Tên danh mục') as HTMLInputElement).value).toBe(
      'Điện thoại',
    );
    expect((within(panel).getByLabelText('Danh mục cha') as HTMLSelectElement).value).toBe('2');
    expect((within(panel).getByLabelText('Mô tả') as HTMLTextAreaElement).value).toBe(
      'Điện thoại thông minh, máy tính bảng và thiết bị di động chính hãng trên toàn sàn.',
    );
    expect((within(panel).getByLabelText('Thứ tự hiển thị') as HTMLInputElement).value).toBe('1');
    expect(
      within(panel).getByRole('switch', { name: 'Đang hiển thị' }).getAttribute('aria-checked'),
    ).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: 'Sửa Laptop' }));

    const panelAfter = screen.getByRole('region', { name: 'Sửa danh mục' });
    expect(within(panelAfter).getByText('Laptop')).toBeTruthy();
    expect((within(panelAfter).getByLabelText('Tên danh mục') as HTMLInputElement).value).toBe(
      'Laptop',
    );
    expect((within(panelAfter).getByLabelText('Thứ tự hiển thị') as HTMLInputElement).value).toBe(
      '2',
    );
  });

  it('thu gọn và mở rộng nhánh danh mục', () => {
    renderPage();
    const tree = getTree();

    expect(within(tree).getByText('Áo')).toBeTruthy();
    fireEvent.click(within(tree).getByRole('button', { name: 'Thu gọn Thời trang' }));

    expect(within(tree).queryByText('Áo')).toBeNull();
    expect(within(tree).queryByText('Quần')).toBeNull();
    expect(within(tree).getByRole('button', { name: 'Mở rộng Thời trang' })).toBeTruthy();

    fireEvent.click(within(tree).getByRole('button', { name: 'Mở rộng Thời trang' }));
    expect(within(tree).getByText('Áo')).toBeTruthy();
  });

  it('lọc danh mục theo từ khóa và hiển thị trạng thái rỗng khi không có kết quả', () => {
    renderPage();
    const tree = getTree();
    const searchInput = within(tree).getByPlaceholderText('Tìm danh mục...');

    fireEvent.change(searchInput, { target: { value: 'Điện thoại' } });

    expect(within(tree).getByText('Điện thoại')).toBeTruthy();
    expect(within(tree).getByText('Điện tử')).toBeTruthy();
    expect(within(tree).queryByText('Laptop')).toBeNull();
    expect(within(tree).queryByText('Thời trang')).toBeNull();

    fireEvent.change(searchInput, { target: { value: 'không tồn tại' } });

    expect(within(tree).getByText('Không tìm thấy danh mục nào')).toBeTruthy();
  });

  it('cho phép hủy hoặc lưu chỉnh sửa tên, mô tả, thứ tự và trạng thái hiển thị', () => {
    renderPage();
    const panel = screen.getByRole('region', { name: 'Sửa danh mục' });
    const nameInput = within(panel).getByLabelText('Tên danh mục') as HTMLInputElement;

    fireEvent.change(nameInput, { target: { value: 'Tên tạm' } });
    fireEvent.click(within(panel).getByRole('button', { name: 'Hủy' }));
    expect((within(panel).getByLabelText('Tên danh mục') as HTMLInputElement).value).toBe(
      'Điện thoại',
    );

    fireEvent.change(within(panel).getByLabelText('Tên danh mục'), {
      target: { value: 'Điện thoại thông minh' },
    });
    fireEvent.change(within(panel).getByLabelText('Mô tả'), {
      target: { value: 'Mô tả mới cho danh mục điện thoại.' },
    });
    fireEvent.change(within(panel).getByLabelText('Thứ tự hiển thị'), {
      target: { value: '3' },
    });
    fireEvent.click(within(panel).getByRole('switch', { name: 'Đang hiển thị' }));

    expect(
      within(panel).getByRole('switch', { name: 'Đang ẩn' }).getAttribute('aria-checked'),
    ).toBe('false');

    fireEvent.click(within(panel).getByRole('button', { name: 'Lưu thay đổi' }));

    const tree = getTree();
    expect(within(tree).getByText('Điện thoại thông minh')).toBeTruthy();
    expect(
      within(tree)
        .getByRole('switch', { name: 'Hiển thị Điện thoại thông minh' })
        .getAttribute('aria-checked'),
    ).toBe('false');

    const panelAfter = screen.getByRole('region', { name: 'Sửa danh mục' });
    expect(within(panelAfter).getByText('Điện thoại thông minh')).toBeTruthy();
    expect((within(panelAfter).getByLabelText('Mô tả') as HTMLTextAreaElement).value).toBe(
      'Mô tả mới cho danh mục điện thoại.',
    );
    expect((within(panelAfter).getByLabelText('Thứ tự hiển thị') as HTMLInputElement).value).toBe(
      '3',
    );
  });

  it('bật/tắt trạng thái hiển thị ngay trên cây danh mục', () => {
    renderPage();
    const tree = getTree();
    const toggle = within(tree).getByRole('switch', { name: 'Hiển thị Laptop' });

    expect(toggle.getAttribute('aria-checked')).toBe('true');
    fireEvent.click(toggle);
    expect(
      within(tree).getByRole('switch', { name: 'Hiển thị Laptop' }).getAttribute('aria-checked'),
    ).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: 'Sửa Laptop' }));
    const panel = screen.getByRole('region', { name: 'Sửa danh mục' });
    expect((within(panel).getByLabelText('Tên danh mục') as HTMLInputElement).value).toBe(
      'Laptop',
    );
    expect(
      within(panel).getByRole('switch', { name: 'Đang ẩn' }).getAttribute('aria-checked'),
    ).toBe('false');
  });

  it('mở hộp thoại xác nhận và xóa danh mục cùng toàn bộ danh mục con', () => {
    renderPage();
    const tree = getTree();

    fireEvent.click(within(tree).getByRole('button', { name: 'Xóa Điện tử' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Xóa danh mục?' })).toBeTruthy();
    expect(dialog.textContent).toContain('Bạn có chắc muốn xóa danh mục');
    expect(dialog.textContent).toContain('3 danh mục con');
    expect(dialog.textContent).toContain('860 sản phẩm');
    expect(within(dialog).getByRole('button', { name: 'Hủy' })).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: 'Xóa danh mục' })).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Hủy' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(tree).getByText('Điện tử')).toBeTruthy();

    fireEvent.click(within(tree).getByRole('button', { name: 'Xóa Điện tử' }));
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Xóa danh mục' }),
    );

    expect(screen.queryByRole('dialog')).toBeNull();
    const treeAfter = getTree();
    expect(within(treeAfter).queryByText('Điện tử')).toBeNull();
    expect(within(treeAfter).queryByText('Điện thoại')).toBeNull();
    expect(within(treeAfter).queryByText('Laptop')).toBeNull();
    expect(within(treeAfter).queryByText('Phụ kiện')).toBeNull();
    expect(within(treeAfter).getByText('7 danh mục')).toBeTruthy();

    const panel = screen.getByRole('region', { name: 'Sửa danh mục' });
    expect((within(panel).getByLabelText('Tên danh mục') as HTMLInputElement).value).toBe(
      'Thời trang',
    );
  });

  it('thêm danh mục mới và kiểm tra không cho lưu tên rỗng', () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'Thêm danh mục' }));

    let panel = screen.getByRole('region', { name: 'Thêm danh mục mới' });
    const nameInput = within(panel).getByLabelText('Tên danh mục') as HTMLInputElement;
    expect(nameInput.value).toBe('');

    fireEvent.click(within(panel).getByRole('button', { name: 'Lưu danh mục' }));
    expect(within(panel).getByRole('alert').textContent).toContain('Vui lòng nhập tên danh mục');

    fireEvent.change(nameInput, { target: { value: 'Đồ chơi' } });
    fireEvent.change(within(panel).getByLabelText('Danh mục cha'), { target: { value: '' } });
    fireEvent.change(within(panel).getByLabelText('Thứ tự hiển thị'), { target: { value: '6' } });
    fireEvent.click(within(panel).getByRole('button', { name: 'Lưu danh mục' }));

    const tree = getTree();
    expect(within(tree).getByText('Đồ chơi')).toBeTruthy();
    expect(within(tree).getByText('12 danh mục')).toBeTruthy();

    panel = screen.getByRole('region', { name: 'Sửa danh mục' });
    expect((within(panel).getByLabelText('Tên danh mục') as HTMLInputElement).value).toBe(
      'Đồ chơi',
    );
  });
});
