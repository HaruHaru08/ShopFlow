import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import './AdminLayout.css';

const NAV_ITEMS = [
  { path: '/admin', label: 'Tổng quan', icon: 'dashboard' },
  { path: '/admin/shops', label: 'Quản lý shop', icon: 'store' },
  { path: '/admin/categories', label: 'Danh mục', icon: 'category' },
  { path: '/admin/users', label: 'Người dùng', icon: 'people' },
  { path: '/admin/products', label: 'Kiểm duyệt SP', icon: 'inventory_2' },
  { path: '/admin/orders', label: 'Đơn toàn sàn', icon: 'shopping_cart' },
  { path: '/admin/vouchers', label: 'Voucher sàn', icon: 'local_offer' },
  { path: '/admin/reviews', label: 'Đánh giá', icon: 'rate_review' },
  { path: '/admin/audit', label: 'Nhật ký hoạt động', icon: 'history' },
] as const;

export default function AdminLayout() {
  const location = useLocation();
  const { logout, role } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-wrapper">
              <img src="/assets/figma/logo.svg" alt="ShopFlow" className="logo-svg" />
            </div>
            <span className="logo-text">ShopFlow Admin</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path} className="nav-item">
                  <Link
                    to={item.path}
                    className={`nav-link ${isActive ? 'active' : ''}`}
                    data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <span className="material-symbols-outlined nav-icon">{item.icon}</span>
                    <span className="nav-label">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="admin-user">
            <div className="user-avatar">AD</div>
            <div className="user-info">
              <span className="user-name">Admin</span>
              <span className="user-role">{role}</span>
            </div>
          </div>
          <button type="button" className="logout-button" onClick={handleLogout}>
            <span className="material-symbols-outlined">logout</span>
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main">
        {/* Top Bar */}
        <header className="admin-topbar">
          <div className="topbar-left">
            <button type="button" className="menu-toggle" aria-label="Toggle menu">
              <span className="material-symbols-outlined">menu</span>
            </button>
            <h1 className="page-title">Tổng quan toàn sàn</h1>
          </div>
          <div className="topbar-right">
            <button type="button" className="notification-button" aria-label="Thông báo">
              <span className="material-symbols-outlined">notifications</span>
              <span className="notification-badge">3</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}