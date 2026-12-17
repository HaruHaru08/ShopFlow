import { useState, useEffect } from 'react';
import { renderProductGraphic, formatPrice, type StorefrontProduct } from '../../components/ProductGraphic';
import { MOCK_PRODUCTS, MOCK_FEATURED_SHOPS, type StorefrontShop } from '../../mocks/storefront';
import './WishlistPage.css';

interface WishlistItem {
  product: StorefrontProduct;
  shop: StorefrontShop;
  addedAt: string;
}

const MOCK_WISHLIST: WishlistItem[] = [
  { product: MOCK_PRODUCTS[0], shop: MOCK_FEATURED_SHOPS[0], addedAt: '2024-01-20T10:30:00' },
  { product: MOCK_PRODUCTS[2], shop: MOCK_FEATURED_SHOPS[0], addedAt: '2024-01-18T14:15:00' },
  { product: MOCK_PRODUCTS[5], shop: MOCK_FEATURED_SHOPS[1], addedAt: '2024-01-15T09:45:00' },
  { product: MOCK_PRODUCTS[8], shop: MOCK_FEATURED_SHOPS[2], addedAt: '2024-01-12T16:20:00' },
  { product: MOCK_PRODUCTS[10], shop: MOCK_FEATURED_SHOPS[1], addedAt: '2024-01-10T11:00:00' },
  { product: MOCK_PRODUCTS[11], shop: MOCK_FEATURED_SHOPS[4], addedAt: '2024-01-08T13:30:00' },
];

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);

  useEffect(() => {
    const loadWishlist = async () => {
      setLoading(true);
      // TODO F35: Replace with actual API call: GET /wishlist
      await new Promise(r => setTimeout(r, 400));
      setItems(MOCK_WISHLIST);
      setLoading(false);
    };
    loadWishlist();
  }, []);

  const showToast = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleRemove = (productId: number) => {
    setRemovingId(productId);
    // TODO F35: API DELETE /wishlist/{productId}
    setTimeout(() => {
      setItems(prev => prev.filter(item => item.product.id !== productId));
      setRemovingId(null);
      showToast('success', 'Đã xóa khỏi danh sách yêu thích');
    }, 300);
  };

  const handleAddToCart = (item: WishlistItem) => {
    // TODO F35: API POST /cart { productId, quantity: 1 }
    showToast('success', `Đã thêm "${item.product.name}" vào giỏ hàng`);
    // In real app: navigate('/cart') or update cart count
  };

  const handleAddAllToCart = () => {
    // TODO F35: API POST /cart/bulk-add
    showToast('success', `Đã thêm ${items.length} sản phẩm vào giỏ hàng`);
  };

  const handleShare = async () => {
    const urls = items.map(item => `${window.location.origin}/product/${item.product.id}`).join('\n');
    try {
      await navigator.clipboard.writeText(urls);
      showToast('success', 'Đã sao chép liên kết chia sẻ');
    } catch {
      showToast('error', 'Không thể sao chép');
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="sf-wishlist-page">
        <div className="sf-container">
          <div className="sf-wishlist-skeleton">
            <div className="sf-skeleton-title"></div>
            <div className="sf-skeleton-toolbar"></div>
            <div className="sf-skeleton-grid">
              <div className="sf-skeleton-card"></div>
              <div className="sf-skeleton-card"></div>
              <div className="sf-skeleton-card"></div>
              <div className="sf-skeleton-card"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="sf-wishlist-page">
      <div className="sf-container">
        {/* Header */}
        <header className="sf-page-header">
          <div className="sf-header-main">
            <h1 className="sf-page-title">Sản phẩm đã lưu</h1>
            <p className="sf-page-subtitle">{items.length} sản phẩm trong danh sách yêu thích</p>
          </div>
          {items.length > 0 && (
            <div className="sf-header-actions">
              <button className="sf-btn-secondary" onClick={handleShare}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
                Chia sẻ
              </button>
              <button className="sf-btn-primary" onClick={handleAddAllToCart}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                Thêm tất cả vào giỏ
              </button>
            </div>
          )}
        </header>

        {message && (
          <div className={`sf-toast sf-toast-${message.type}`} role="alert">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {message.type === 'success' ? (
                <>
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </>
              ) : (
                <>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </>
              )}
            </svg>
            <span>{message.text}</span>
          </div>
        )}

        {/* Toolbar */}
        {items.length > 0 && (
          <div className="sf-toolbar">
            <div className="sf-toolbar-left">
              <label className="sf-sort-label">Sắp xếp:</label>
              <select className="sf-sort-select" defaultValue="newest" onChange={e => {
                const sorted = [...items];
                switch (e.target.value) {
                  case 'price-asc': sorted.sort((a, b) => a.product.price - b.product.price); break;
                  case 'price-desc': sorted.sort((a, b) => b.product.price - a.product.price); break;
                  case 'name': sorted.sort((a, b) => a.product.name.localeCompare(b.product.name)); break;
                  default: sorted.sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime());
                }
                setItems(sorted);
              }}>
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="price-asc">Giá tăng dần</option>
                <option value="price-desc">Giá giảm dần</option>
                <option value="name">Tên A-Z</option>
              </select>
            </div>
            <div className="sf-toolbar-right">
              <label className="sf-view-toggle" title="Xem lưới">
                <input type="radio" name="view" checked={viewMode === 'grid'} onChange={() => setViewMode('grid')} className="sr-only" />
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
              </label>
              <label className={`sf-view-toggle ${viewMode === 'list' ? 'active' : ''}`} title="Xem danh sách">
                <input type="radio" name="view" checked={viewMode === 'list'} onChange={() => setViewMode('list')} className="sr-only" />
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </label>
            </div>
          </div>
        )}

        {/* Empty State */}
        {items.length === 0 && (
          <div className="sf-empty-state">
            <div className="sf-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <h2 className="sf-empty-title">Danh sách yêu thích trống</h2>
            <p className="sf-empty-desc">Nhấn biểu tượng tim trên sản phẩm để lưu vào đây</p>
            <a href="/" className="sf-btn-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 2 12v9a7 7 0 0 0 7 7c4 0 7.22-2.23 8.79-5.21" />
              </svg>
              Khám phá sản phẩm
            </a>
          </div>
        )}

        {/* Grid View */}
        {items.length > 0 && viewMode === 'grid' && (
          <div className="sf-wishlist-grid" role="list">
            {items.map((item, idx) => (
              <article key={item.product.id} className={`sf-wishlist-card ${removingId === item.product.id ? 'removing' : ''}`} role="listitem" style={{ animationDelay: `${idx * 50}ms` }}>
                <button className="sf-wishlist-remove" onClick={() => handleRemove(item.product.id)} aria-label="Xóa khỏi danh sách yêu thích">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
                <div className="sf-wishlist-thumb {item.product.tone}">
                  {renderProductGraphic(item.product.icon)}
                </div>
                <div className="sf-wishlist-info">
                  <div className="sf-wishlist-shop">
                    <span className="sf-shop-badge sf-tone-{item.shop.tone}">{item.shop.code}</span>
                    <span className="sf-shop-name">{item.shop.name}</span>
                  </div>
                  <h3 className="sf-wishlist-name">{item.product.name}</h3>
                  <div className="sf-wishlist-meta">
                    <span className="sf-wishlist-price">{formatPrice(item.product.price)}</span>
                    {item.product.discountPercent && (
                      <span className="sf-badge-discount">-{item.product.discountPercent}%</span>
                    )}
                    {item.product.outOfStock && (
                      <span className="sf-badge-stock">Hết hàng</span>
                    )}
                  </div>
                  <p className="sf-wishlist-added">Đã lưu: {formatDate(item.addedAt)}</p>
                  <div className="sf-wishlist-actions">
                    <button className="sf-btn-primary sf-btn-sm" onClick={() => handleAddToCart(item)} disabled={item.product.outOfStock}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                      </svg>
                      Thêm vào giỏ
                    </button>
                    <a href={`/product/${item.product.id}`} className="sf-btn-secondary sf-btn-sm">
                      Xem chi tiết
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* List View */}
        {items.length > 0 && viewMode === 'list' && (
          <div className="sf-wishlist-list" role="list">
            {items.map((item, idx) => (
              <article key={item.product.id} className={`sf-wishlist-row ${removingId === item.product.id ? 'removing' : ''}`} role="listitem" style={{ animationDelay: `${idx * 50}ms` }}>
                <button className="sf-wishlist-remove" onClick={() => handleRemove(item.product.id)} aria-label="Xóa khỏi danh sách yêu thích">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
                <div className="sf-wishlist-thumb {item.product.tone}">
                  {renderProductGraphic(item.product.icon)}
                </div>
                <div className="sf-wishlist-info sf-wishlist-info-list">
                  <div className="sf-wishlist-shop">
                    <span className="sf-shop-badge sf-tone-{item.shop.tone}">{item.shop.code}</span>
                    <span className="sf-shop-name">{item.shop.name}</span>
                  </div>
                  <h3 className="sf-wishlist-name">{item.product.name}</h3>
                  <div className="sf-wishlist-meta">
                    <span className="sf-wishlist-price">{formatPrice(item.product.price)}</span>
                    {item.product.discountPercent && (
                      <span className="sf-badge-discount">-{item.product.discountPercent}%</span>
                    )}
                    {item.product.outOfStock && (
                      <span className="sf-badge-stock">Hết hàng</span>
                    )}
                  </div>
                  <p className="sf-wishlist-added">Đã lưu: {formatDate(item.addedAt)}</p>
                </div>
                <div className="sf-wishlist-actions sf-wishlist-actions-list">
                  <button className="sf-btn-primary sf-btn-sm" onClick={() => handleAddToCart(item)} disabled={item.product.outOfStock}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                      <line x1="3" y1="6" x2="21" y2="6" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    Thêm vào giỏ
                  </button>
                  <a href={`/product/${item.product.id}`} className="sf-btn-secondary sf-btn-sm">
                    Xem chi tiết
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}