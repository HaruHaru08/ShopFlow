import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MOCK_FEATURED_SHOPS, MOCK_PRODUCTS } from '../../mocks/storefront';
import { formatPrice, renderProductGraphic } from '../../components/ProductGraphic';
import './ShopPage.css';

export default function ShopPage() {
  const { id } = useParams<{ id: string }>();

  const shop = useMemo(
    () => MOCK_FEATURED_SHOPS.find((s) => s.id === Number(id)) ?? MOCK_FEATURED_SHOPS[0],
    [id],
  );

  const products = useMemo(
    () => MOCK_PRODUCTS.filter((p) => p.shopId === shop.id),
    [shop.id],
  );

  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'rating'>('newest');

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, sortBy]);

  return (
    <div className="sf-shop-page">
      <div className="sf-container sf-shop-stack">
        {/* Shop Header */}
        <header className="sf-shop-header" aria-label={`Thông tin cửa hàng ${shop.name}`}>
          <div className="sf-shop-hero">
            <div className="sf-shop-avatar-large sf-tone-{shop.tone}">{shop.code}</div>
            <div className="sf-shop-info">
              <h1 className="sf-shop-name">{shop.name}</h1>
              <div className="sf-shop-meta">
                <span className="sf-shop-rating">★ {shop.rating.toFixed(1).replace('.', ',')}</span>
                <span aria-hidden="true">·</span>
                <span>{shop.productCount} sản phẩm</span>
              </div>
              <div className="sf-shop-actions">
                <Link to="/chat" className="sf-btn-outline-indigo">
                  Chat với shop
                </Link>
                <button type="button" className="sf-btn-ghost">
                  Theo dõi
                </button>
              </div>
            </div>
          </div>
          <div className="sf-shop-stats">
            <div className="sf-stat">
              <span className="sf-stat-value">4.9</span>
              <span className="sf-stat-label">Đánh giá trung bình</span>
            </div>
            <div className="sf-stat">
              <span className="sf-stat-value">1.2k</span>
              <span className="sf-stat-label">Người theo dõi</span>
            </div>
            <div className="sf-stat">
              <span className="sf-stat-value">500+</span>
              <span className="sf-stat-label">Đã bán</span>
            </div>
          </div>
        </header>

        {/* Product Section */}
        <section className="sf-section" aria-label="Sản phẩm của shop">
          <div className="sf-section-head sf-shop-products-head">
            <div className="sf-products-title-group">
              <h2 className="sf-section-title">Sản phẩm ({products.length})</h2>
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
                <button
                  type="button"
                  className={`sf-sort-pill ${sortBy === 'rating' ? 'is-active' : ''}`}
                  aria-pressed={sortBy === 'rating'}
                  onClick={() => setSortBy('rating')}
                >
                  Đánh giá cao
                </button>
              </div>
            </div>
          </div>

          {sortedProducts.length === 0 ? (
            <div className="sf-empty-state">
              <div className="sf-empty-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M20 7l-8-4-8 4v10l8 4 8-4V7z" strokeLinejoin="round" />
                  <path d="M12 3v18M8 7l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 className="sf-empty-title">Chưa có sản phẩm nào</h3>
              <p className="sf-empty-desc">Shop này đang cập nhật sản phẩm mới.</p>
            </div>
          ) : (
            <div className="sf-product-grid">
              {sortedProducts.map((product) => (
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
                      <span className="sf-product-rating">
                        ★ {product.rating.toFixed(1).replace('.', ',')}
                        {product.reviewCount ? ` (${product.reviewCount})` : ''}
                      </span>
                      {product.soldCount && (
                        <span className="sf-product-sold">Đã bán {product.soldCount}</span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Shop Info Section */}
        <section className="sf-section sf-shop-info-section" aria-label="Thông tin chi tiết shop">
          <h2 className="sf-section-title">Thông tin cửa hàng</h2>
          <div className="sf-shop-info-grid">
            <div className="sf-info-card">
              <div className="sf-info-icon sf-tone-indigo">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="12" cy="10" r="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <h3 className="sf-info-title">Địa chỉ lấy hàng</h3>
                <p className="sf-info-desc">123 Đường ABC, Phường 1, Quận 1, TP. Hồ Chí Minh</p>
              </div>
            </div>
            <div className="sf-info-card">
              <div className="sf-info-icon sf-tone-emerald">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <h3 className="sf-info-title">Hotline hỗ trợ</h3>
                <p className="sf-info-desc">0912 345 678 (8:00 - 22:00)</p>
              </div>
            </div>
            <div className="sf-info-card">
              <div className="sf-info-icon sf-tone-coral">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M12 6v6l4 2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <h3 className="sf-info-title">Thời gian hoạt động</h3>
                <p className="sf-info-desc">Thứ 2 - CN: 8:00 - 22:00</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}