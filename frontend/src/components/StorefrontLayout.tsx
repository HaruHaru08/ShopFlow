import { Link, Outlet } from 'react-router-dom';

// Layout khu storefront cho khach (F62).
export default function StorefrontLayout() {
  return (
    <div>
      <nav>
        <Link to="/">Trang chủ</Link> | <Link to="/products">Sản phẩm</Link> |{' '}
        <Link to="/cart">Giỏ hàng (F22)</Link> | <Link to="/orders">Đơn của tôi (F27)</Link> |{' '}
        <Link to="/profile">Hồ sơ (F21/F48)</Link> | <Link to="/login">Đăng nhập (F02)</Link>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
