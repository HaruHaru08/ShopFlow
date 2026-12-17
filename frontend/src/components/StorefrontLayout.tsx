import { useState, type FormEvent } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import './StorefrontLayout.css';

const NAV_CATEGORIES = [
  { label: 'Thời trang', slug: 'thoi-trang' },
  { label: 'Điện tử', slug: 'dien-tu' },
  { label: 'Nhà cửa & Đời sống', slug: 'nha-cua' },
  { label: 'Làm đẹp', slug: 'lam-dep' },
  { label: 'Mẹ & Bé', slug: 'me-va-be' },
  { label: 'Thể thao', slug: 'the-thao' },
];

function getInitials(name?: string): string {
  if (!name) return 'SF';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Layout khu storefront cho khách (F62).
export default function StorefrontLayout() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category) params.set('category', category);
    const qs = params.toString();
    navigate(qs ? `/products?${qs}` : '/products');
  };

  return (
    <div className="sf-storefront">
      {/* Top utility bar */}
      <div className="sf-topbar">
        <div className="sf-container sf-topbar-inner">
          <span className="sf-topbar-promo">Miễn phí vận chuyển cho đơn từ 150.000đ</span>
          <div className="sf-topbar-links">
            <Link to="/shop/register" className="sf-topbar-link">
              Trở thành người bán
            </Link>
            <span className="sf-topbar-sep" aria-hidden="true">|</span>
            <Link to="/orders" className="sf-topbar-link">
              Hỗ trợ
            </Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <header className="sf-header">
        <div className="sf-container sf-header-inner">
          <Link to="/" className="sf-brand" aria-label="ShopFlow Trang chủ">
            <span className="sf-brand-badge" aria-hidden="true">M</span>
            <span className="sf-brand-name">ShopFlow</span>
          </Link>

          <form className="sf-search-bar" onSubmit={onSearch} role="search">
            <select
              className="sf-search-select"
              aria-label="Chọn danh mục tìm kiếm"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Tất cả</option>
              {NAV_CATEGORIES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.label}
                </option>
              ))}
            </select>
            <span className="sf-search-divider" aria-hidden="true" />
            <input
              type="search"
              className="sf-search-input"
              placeholder="Tìm sản phẩm, thương hiệu, tên shop..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="sf-search-btn" aria-label="Tìm kiếm">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20L16.5 16.5" strokeLinecap="round" />
              </svg>
            </button>
          </form>

          <div className="sf-header-actions">
            {/* TODO F52: Nối badge & trang Thông báo */}
            <Link to="/profile" className="sf-icon-btn" aria-label="Thông báo">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="sf-dot-badge" aria-hidden="true" />
            </Link>

            {/* TODO F50: Nối badge & trang Tin nhắn */}
            <Link to="/profile" className="sf-icon-btn" aria-label="Tin nhắn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="sf-count-badge">2</span>
            </Link>

            {/* TODO F22: Lấy số lượng giỏ hàng thật từ CartContext / API */}
            <Link to="/cart" className="sf-icon-btn" aria-label="Giỏ hàng">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="sf-count-badge sf-count-badge-coral">3</span>
            </Link>

            {user ? (
              <Link to="/profile" className="sf-user-pill">
                <span className="sf-user-avatar">{getInitials(user.fullName)}</span>
                <span className="sf-user-name">{user.fullName}</span>
                <svg className="sf-chevron" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </Link>
            ) : (
              <Link to="/login" className="sf-login-pill">
                Đăng nhập
              </Link>
            )}
          </div>
        </div>

        {/* Category navigation bar */}
        <nav className="sf-catbar" aria-label="Danh mục sản phẩm">
          <div className="sf-container sf-catbar-inner">
            <Link to="/products" className="sf-catbar-all">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M3 5h14M3 10h14M3 15h14" strokeLinecap="round" />
              </svg>
              <span>Tất cả danh mục</span>
              <svg className="sf-chevron" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
              </svg>
            </Link>
            {NAV_CATEGORIES.map((item) => (
              <Link
                key={item.slug}
                to={`/products?category=${item.slug}`}
                className="sf-catbar-link"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* Main page content */}
      <main className="sf-main">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="sf-footer">
        <div className="sf-container sf-footer-grid">
          <div className="sf-footer-col">
            <h3 className="sf-footer-title">Về ShopFlow</h3>
            <ul className="sf-footer-list">
              <li><Link to="/">Giới thiệu ShopFlow</Link></li>
              <li><Link to="/">Tuyển dụng</Link></li>
              <li><Link to="/">Điều khoản sử dụng</Link></li>
              <li><Link to="/">Chính sách bảo mật</Link></li>
            </ul>
          </div>

          <div className="sf-footer-col">
            <h3 className="sf-footer-title">Hỗ trợ khách hàng</h3>
            <ul className="sf-footer-list">
              <li><Link to="/orders">Trung tâm trợ giúp</Link></li>
              <li><Link to="/orders">Hướng dẫn mua hàng</Link></li>
              <li><Link to="/orders">Chính sách trả hàng &amp; hoàn tiền</Link></li>
              <li><Link to="/profile">Liên hệ hỗ trợ</Link></li>
            </ul>
          </div>

          <div className="sf-footer-col">
            <h3 className="sf-footer-title">Bán hàng cùng ShopFlow</h3>
            <ul className="sf-footer-list">
              <li><Link to="/shop/register">Đăng ký mở shop</Link></li>
              <li><Link to="/shop">Kênh người bán</Link></li>
              <li><Link to="/shop">Quy định đăng bán</Link></li>
            </ul>
          </div>

          <div className="sf-footer-col">
            <h3 className="sf-footer-title">Thanh toán</h3>
            <div className="sf-payment-badges">
              <span className="sf-pay-badge">COD</span>
              <span className="sf-pay-badge sf-pay-badge-accent">VietQR</span>
            </div>
          </div>
        </div>

        <div className="sf-footer-bottom">
          <div className="sf-container sf-footer-bottom-inner">
            <span>© 2026 ShopFlow. Tất cả quyền được bảo lưu.</span>
            <span>Sàn thương mại điện tử đa nhà bán hàng</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
