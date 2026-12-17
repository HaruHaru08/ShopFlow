import { useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import './AdminLayout.css';

type IconName =
  | 'dashboard'
  | 'shop'
  | 'category'
  | 'users'
  | 'review-products'
  | 'orders'
  | 'commission'
  | 'voucher'
  | 'review-stars'
  | 'activity-log'
  | 'search'
  | 'bell'
  | 'logout'
  | 'menu'
  | 'chevron';

const ICONS: Record<IconName, ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </>
  ),
  shop: (
    <>
      <path d="M3 9l1.5-5h15L21 9" />
      <path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9" />
      <path d="M9 21v-6a3 3 0 0 1 6 0v6" />
    </>
  ),
  category: (
    <>
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  'review-products': (
    <>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="9 12 11 14 15 10" />
    </>
  ),
  orders: (
    <>
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </>
  ),
  commission: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
      <path d="M12 18V6" />
    </>
  ),
  voucher: (
    <>
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2" />
      <path d="M13 17v2" />
      <path d="M13 11v2" />
    </>
  ),
  'review-stars': (
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  ),
  'activity-log': (
    <>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </>
  ),
  chevron: <path d="M9 5l7 7-7 7" />,
};

function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

interface NavItem {
  path: string;
  aliases?: string[];
  label: string;
  icon: IconName;
}

const NAV_ITEMS: NavItem[] = [
  { path: '/admin', label: 'Dashboard', icon: 'dashboard' },
  { path: '/admin/shops', label: 'Quản lý shop', icon: 'shop' },
  { path: '/admin/categories', label: 'Quản lý danh mục', icon: 'category' },
  { path: '/admin/users', label: 'Quản lý người dùng', icon: 'users' },
  { path: '/admin/products', label: 'Kiểm duyệt sản phẩm', icon: 'review-products' },
  { path: '/admin/orders', label: 'Quản lý đơn hàng', icon: 'orders' },
  { path: '/admin/commission', label: 'Quản lý hoa hồng', icon: 'commission' },
  { path: '/admin/vouchers', label: 'Quản lý voucher sàn', icon: 'voucher' },
  { path: '/admin/reviews', label: 'Kiểm duyệt đánh giá', icon: 'review-stars' },
  { path: '/admin/activity-log', aliases: ['/admin/audit'], label: 'Nhật ký hoạt động', icon: 'activity-log' },
];

const ROUTE_LABELS: Array<{ path: string; label: string }> = [
  { path: '/admin', label: 'Thống kê toàn sàn' },
  { path: '/admin/shops', label: 'Quản lý shop' },
  { path: '/admin/categories', label: 'Quản lý danh mục' },
  { path: '/admin/users', label: 'Quản lý người dùng' },
  { path: '/admin/products', label: 'Kiểm duyệt sản phẩm' },
  { path: '/admin/orders', label: 'Quản lý đơn hàng' },
  { path: '/admin/commission', label: 'Quản lý hoa hồng' },
  { path: '/admin/vouchers', label: 'Quản lý voucher sàn' },
  { path: '/admin/reviews', label: 'Kiểm duyệt đánh giá' },
  { path: '/admin/activity-log', label: 'Nhật ký hoạt động' },
  { path: '/admin/audit', label: 'Nhật ký hoạt động' },
];

function getBreadcrumbLabel(pathname: string): string {
  const match = [...ROUTE_LABELS]
    .sort((a, b) => b.path.length - a.path.length)
    .find((route) => pathname === route.path || pathname.startsWith(`${route.path}/`));
  return match?.label ?? 'Thống kê toàn sàn';
}

function isNavActive(pathname: string, item: NavItem): boolean {
  const paths = [item.path, ...(item.aliases ?? [])];
  return paths.some((path) =>
    item.path === '/admin' ? pathname === '/admin' : pathname === path || pathname.startsWith(`${path}/`),
  );
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'QT';
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const displayName = user?.fullName?.trim() || 'Quản trị viên';
  const contact = user?.email || user?.phone || '';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Điều hướng MarketPlace Admin">
        <div className="sidebar-header">
          <Link to="/admin" className="sidebar-brand" onClick={() => setSidebarOpen(false)}>
            <span className="brand-mark" aria-hidden="true">M</span>
            <span className="brand-text">MarketPlace Admin</span>
          </Link>
        </div>

        <nav className="sidebar-nav" aria-label="Menu quản trị sàn">
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => {
              const isActive = isNavActive(location.pathname, item);
              return (
                <li key={item.path} className="nav-item">
                  <Link
                    to={item.path}
                    className={`nav-link${isActive ? ' active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon name={item.icon} className="nav-icon" />
                    <span className="nav-label">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <div className="admin-user">
            <div className="user-avatar" aria-hidden="true">{getInitials(displayName)}</div>
            <div className="user-info">
              <span className="user-name">{displayName}</span>
              {contact && <span className="user-email">{contact}</span>}
            </div>
          </div>
          <button type="button" className="logout-button" onClick={handleLogout}>
            <Icon name="logout" className="logout-icon" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Đóng menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle"
              aria-label={sidebarOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((open) => !open)}
            >
              <Icon name="menu" />
            </button>
            <nav className="admin-breadcrumb" aria-label="Breadcrumb">
              <span className="breadcrumb-root">Dashboard</span>
              <Icon name="chevron" className="breadcrumb-separator" />
              <span className="breadcrumb-current">{getBreadcrumbLabel(location.pathname)}</span>
            </nav>
          </div>

          <div className="topbar-right">
            {/* Search - hidden on mobile (< md) */}
            <form className="admin-search" role="search" onSubmit={(e) => e.preventDefault()}>
              <Icon name="search" className="admin-search-icon" />
              <input
                type="search"
                className="admin-search-input"
                placeholder="Tìm shop, đơn hàng, sản phẩm..."
                aria-label="Tìm kiếm toàn sàn"
              />
            </form>
            <button type="button" className="notification-button" aria-label="Thông báo">
              <Icon name="bell" />
              <span className="notification-dot" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
