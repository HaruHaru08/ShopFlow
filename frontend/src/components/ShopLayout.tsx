import { Link, Outlet } from 'react-router-dom';

// Layout kenh chu shop.
// TODO F63: Giao diện kênh chủ shop (SRS §8, TABLE 8) - các màn hình: đăng ký shop, sản phẩm/SKU, kho, đơn, khuyến mãi, báo cáo, chat, cài đặt.
export default function ShopLayout() {
  return (
    <div>
      <nav>
        <Link to="/shop">Tổng quan (F40)</Link> | <Link to="/shop/products">Sản phẩm (F10/F11)</Link> |{' '}
        <Link to="/shop/inventory">Kho (F13-F17)</Link> | <Link to="/shop/orders">Đơn hàng (F25/F26)</Link> |{' '}
        <Link to="/shop/promotions">Khuyến mãi (F34)</Link> | <Link to="/shop/reports">Báo cáo (F41/F42)</Link> |{' '}
        <Link to="/shop/settings">Cài đặt (F07/F29)</Link> | <Link to="/shop/chat">Chat (F56)</Link>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
