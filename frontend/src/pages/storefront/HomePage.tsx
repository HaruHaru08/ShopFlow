import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MOCK_CATEGORIES,
  MOCK_FEATURED_SHOPS,
  MOCK_PRODUCTS,
  MOCK_VOUCHERS,
  type StorefrontCategory,
} from '../../mocks/storefront';
import { formatPrice, renderProductGraphic } from '../../components/ProductGraphic';
import './HomePage.css';

type SortKey = 'newest' | 'price_asc' | 'price_desc';

function renderCategoryIcon(icon: StorefrontCategory['icon']) {
  switch (icon) {
    case 'shirt':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M16 4l4 3-2 4-2-1v10H8V10l-2 1-2-4 4-3a4 4 0 0 0 8 0z" strokeLinejoin="round" />
        </svg>
      );
    case 'smartphone':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <path d="M11 17h2" strokeLinecap="round" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 3l2.6 5.4 6 .9-4.3 4.2 1 6-5.3-2.8L6.7 19.5l1-6L3.4 9.3l6-.9L12 3z" strokeLinejoin="round" />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" strokeLinejoin="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M12 20s-7-4.4-9-8.5C1.5 8.4 3.5 5 6.8 5c2 0 3.7 1.1 5.2 2.8C13.5 6.1 15.2 5 17.2 5 20.5 5 22.5 8.4 21 11.5 19 15.6 12 20 12 20z" strokeLinejoin="round" />
        </svg>
      );
    case 'globe':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 0 0 0 18M12 3a13.5 13.5 0 0 1 0 18" />
        </svg>
      );
    case 'watch':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="5" />
          <path d="M9.5 7V3h5v4M9.5 17v4h5v-4M12 10v2.2l1.5 1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'cup':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9z" />
          <path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2M8 4v2M11 4v2M14 4v2" strokeLinecap="round" />
        </svg>
      );
  }
}

export default function HomePage() {
  const [savedVouchers, setSavedVouchers] = useState<Record<string, boolean>>({});
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [showAllProducts, setShowAllProducts] = useState(false);

  const toggleVoucher = (id: string) => {
    // TODO F31: Gọi API POST /vouchers/:id/claim
    setSavedVouchers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const visibleProducts = useMemo(() => {
    const sorted = [...MOCK_PRODUCTS];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      sorted.sort((a, b) => b.price - a.price);
    }
    return showAllProducts ? sorted : sorted.slice(0, 10);
  }, [sortBy, showAllProducts]);

  return (
    <div className="sf-home">
      <div className="sf-container sf-home-stack">
        {/* Hero Section */}
        <section className="sf-hero" aria-label="Khuyến mãi nổi bật">
          <div className="sf-hero-main">
            <span className="sf-hero-pill">Ưu đãi toàn sàn</span>
            <h1 className="sf-hero-title">Siêu sale 12.12 — Giảm đến 50%</h1>
            <p className="sf-hero-desc">
              Săn voucher mỗi ngày, miễn phí vận chuyển toàn quốc và ưu đãi chính hãng từ hàng trăm shop uy tín.
            </p>
            <div className="sf-hero-bottom">
              <Link to="/products" className="sf-hero-cta">
                Mua ngay
              </Link>
              <div className="sf-hero-dots" aria-hidden="true">
                <span className="sf-dot active" />
                <span className="sf-dot" />
                <span className="sf-dot" />
              </div>
            </div>
          </div>

          <div className="sf-hero-side">
            <Link to="/products?filter=freeship" className="sf-promo-card sf-promo-blue">
              <span className="sf-promo-kicker">FREESHIP XTRA</span>
              <strong className="sf-promo-title">Freeship đơn từ 0đ</strong>
              <span className="sf-promo-sub">Áp dụng hàng nghìn sản phẩm gắn nhãn.</span>
              <span className="sf-promo-link">Lấy mã ngay →</span>
            </Link>

            <Link to="/shops/1" className="sf-promo-card sf-promo-peach">
              <span className="sf-promo-kicker">LÀM ĐẸP CHÍNH HÃNG</span>
              <strong className="sf-promo-title">Lumina Beauty giảm 15%</strong>
              <span className="sf-promo-sub">Tặng kèm sample cho đơn từ 300.000đ.</span>
              <span className="sf-promo-link">Khám phá ngay →</span>
            </Link>
          </div>
        </section>

        {/* Platform Vouchers */}
        <section className="sf-section" aria-label="Voucher của sàn">
          <div className="sf-section-head">
            <h2 className="sf-section-title">Voucher của sàn</h2>
            <Link to="/products" className="sf-section-more">
              Xem tất cả
            </Link>
          </div>

          <div className="sf-voucher-grid">
            {MOCK_VOUCHERS.map((voucher) => {
              const saved = Boolean(savedVouchers[voucher.id]);
              return (
                <article key={voucher.id} className="sf-voucher-card">
                  <div className={`sf-voucher-icon sf-tone-${voucher.tone}`} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7z" />
                      <path d="M10 9v6M14 9v6" strokeLinecap="round" strokeDasharray="2 2" />
                    </svg>
                  </div>
                  <div className="sf-voucher-body">
                    <h3 className="sf-voucher-title">{voucher.title}</h3>
                    <p className="sf-voucher-meta">
                      {voucher.condition} · HSD {voucher.expiry}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={`sf-voucher-btn ${saved ? 'is-saved' : ''}`}
                    onClick={() => toggleVoucher(voucher.id)}
                  >
                    {saved ? 'Đã lưu' : 'Lưu mã'}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Featured Categories */}
        <section className="sf-cat-box" aria-label="Danh mục nổi bật">
          <h2 className="sf-section-title">Danh mục nổi bật</h2>
          <div className="sf-cat-grid">
            {MOCK_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className="sf-cat-item"
              >
                <span className={`sf-cat-circle sf-tone-${cat.tone}`}>
                  {renderCategoryIcon(cat.icon)}
                </span>
                <span className="sf-cat-label">{cat.label}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Latest Products */}
        <section className="sf-section" aria-label="Sản phẩm mới nhất">
          <div className="sf-section-head sf-products-head">
            <div className="sf-products-title-group">
              <h2 className="sf-section-title">Sản phẩm mới nhất</h2>
              <div className="sf-sort-pills" role="group" aria-label="Sắp xếp sản phẩm">
                <button
                  type="button"
                  className={`sf-sort-pill ${sortBy === 'newest' ? 'is-active' : ''}`}
                  aria-pressed={sortBy === 'newest'}
                  onClick={() => setSortBy('newest')}
                >
                  Mới nhất
                </button>
                <button
                  type="button"
                  className={`sf-sort-pill ${sortBy === 'price_asc' ? 'is-active' : ''}`}
                  aria-pressed={sortBy === 'price_asc'}
                  onClick={() => setSortBy('price_asc')}
                >
                  Giá thấp đến cao
                </button>
                <button
                  type="button"
                  className={`sf-sort-pill ${sortBy === 'price_desc' ? 'is-active' : ''}`}
                  aria-pressed={sortBy === 'price_desc'}
                  onClick={() => setSortBy('price_desc')}
                >
                  Giá cao đến thấp
                </button>
              </div>
            </div>
            <Link to="/products" className="sf-section-more">
              Xem tất cả
            </Link>
          </div>

          <div className="sf-product-grid">
            {visibleProducts.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.id}`}
                className="sf-product-card"
              >
                <div className={`sf-product-thumb sf-thumb-${product.tone}`}>
                  {product.discountPercent && (
                    <span className="sf-badge-discount">-{product.discountPercent}%</span>
                  )}
                  {product.outOfStock && (
                    <span className="sf-badge-stock">Hết hàng</span>
                  )}
                  <div className="sf-product-graphic">
                    {renderProductGraphic(product.icon)}
                  </div>
                </div>
                <div className="sf-product-body">
                  <h3 className="sf-product-name">{product.name}</h3>
                  <p className="sf-product-price">
                    {product.priceMax
                      ? `${formatPrice(product.price)} - ${formatPrice(product.priceMax)}`
                      : formatPrice(product.price)}
                  </p>
                  <div className="sf-product-meta">
                    <span className="sf-product-shop">
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                        <path d="M2.5 6.5V13.5H13.5V6.5M1.5 6.5L3 2.5H13L14.5 6.5H1.5Z" strokeLinejoin="round" />
                      </svg>
                      {product.shopName}
                    </span>
                    <span className="sf-product-rating">★ {product.rating.toFixed(1).replace('.', ',')}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {!showAllProducts && MOCK_PRODUCTS.length > 10 && (
            <div className="sf-load-more-wrap">
              <button
                type="button"
                className="sf-load-more-btn"
                onClick={() => setShowAllProducts(true)}
              >
                Xem thêm sản phẩm
              </button>
            </div>
          )}
        </section>

        {/* Featured Shops */}
        <section className="sf-section" aria-label="Shop nổi bật">
          <div className="sf-section-head">
            <h2 className="sf-section-title">Shop nổi bật</h2>
            <Link to="/products" className="sf-section-more">
              Khám phá thêm
            </Link>
          </div>

          <div className="sf-shop-grid">
            {MOCK_FEATURED_SHOPS.map((shop) => (
              <article key={shop.id} className="sf-shop-card">
                <div className={`sf-shop-avatar sf-tone-${shop.tone}`}>{shop.code}</div>
                <h3 className="sf-shop-name">{shop.name}</h3>
                <p className="sf-shop-meta">
                  {shop.rating.toFixed(1).replace('.', ',')} ★ · {shop.productCount} sản phẩm
                </p>
                <Link to={`/shops/${shop.id}`} className="sf-shop-btn">
                  Xem shop
                </Link>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
