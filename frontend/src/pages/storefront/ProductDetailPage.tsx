import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MOCK_FEATURED_SHOPS, MOCK_PRODUCTS } from '../../mocks/storefront';
import { formatPrice, renderProductGraphic } from '../../components/ProductGraphic';
import './ProductDetailPage.css';

interface ProductReview {
  id: number;
  initials: string;
  author: string;
  rating: number;
  date: string;
  variant: string;
  content: string;
  hasMedia?: boolean;
  shopReply?: string;
}

// TODO F20/F35: Thay bằng API GET /products/:id/reviews
const MOCK_REVIEWS: ProductReview[] = [
  {
    id: 1,
    initials: 'TV',
    author: 'Trần Thảo Vy',
    rating: 5,
    date: '10/12/2026',
    variant: '30ml · Thường',
    content: 'Kết cấu serum thấm nhanh, không bị dính khi thoa dưới kem chống nắng. Dùng 2 tuần thấy vùng thâm mụn mờ đi rõ rệt.',
    hasMedia: true,
    shopReply: 'Lumina Beauty cảm ơn bạn đã tin tưởng và chia sẻ cảm nhận. Chúc bạn luôn có làn da rạng rỡ!',
  },
  {
    id: 2,
    initials: 'HN',
    author: 'Lê Hoàng Nam',
    rating: 5,
    date: '08/12/2026',
    variant: '50ml · Thường',
    content: 'Đóng gói rất kỹ, chai thủy tinh tối màu giữ tinh chất tốt. Giao hàng nội thành trong ngày, sẽ quay lại mua chai 100ml.',
    hasMedia: true,
    shopReply: 'Cảm ơn anh Nam đã ủng hộ Lumina Beauty! Shop luôn bọc chống sốc cẩn thận cho mọi đơn hàng.',
  },
  {
    id: 3,
    initials: 'NH',
    author: 'Phạm Ngọc Hà',
    rating: 4,
    date: '05/12/2026',
    variant: '30ml · Thường',
    content: 'Mùi hương cam nhẹ dễ chịu, không bị châm chích. Giao hàng hơi chậm hơn dự kiến một ngày nhưng sản phẩm chất lượng.',
  },
  {
    id: 4,
    initials: 'TT',
    author: 'Nguyễn Thu Trang',
    rating: 5,
    date: '01/12/2026',
    variant: '100ml · Thường',
    content: 'Chai lớn dùng rất tiết kiệm, hạn sử dụng còn dài (đến 11/2028). Rất hài lòng với chất lượng của Lumina Beauty.',
    hasMedia: true,
  },
];

const RATING_BREAKDOWN = [
  { star: 5, count: 88, percent: 70 },
  { star: 4, count: 24, percent: 20 },
  { star: 3, count: 10, percent: 8 },
  { star: 2, count: 4, percent: 4 },
  { star: 1, count: 2, percent: 2 },
];

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const product = useMemo(
    () => MOCK_PRODUCTS.find((item) => item.id === Number(id)),
    [id],
  );

  const shop = useMemo(
    () =>
      MOCK_FEATURED_SHOPS.find((s) => s.id === product?.shopId) ??
      MOCK_FEATURED_SHOPS[0],
    [product],
  );

  const [selectedThumb, setSelectedThumb] = useState(0);
  const [selectedSize, setSelectedSize] = useState('30ml');
  const [selectedType, setSelectedType] = useState('Thường');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');
  const [reviewFilter, setReviewFilter] = useState<'all' | '5' | '4' | '3' | '2' | '1' | 'media'>('all');
  const [cartNotice, setCartNotice] = useState<string | null>(null);

  if (!product) {
    return (
      <div className="sf-detail-page">
        <div className="sf-container">
          <div className="sf-not-found-card">
            <div className="sf-not-found-icon" aria-hidden="true">×</div>
            <span className="sf-not-found-code">Lỗi 404</span>
            <h1 className="sf-not-found-title">Sản phẩm không tồn tại hoặc đã ngừng bán</h1>
            <p className="sf-not-found-desc">
              Sản phẩm này có thể đã bị ẩn, cửa hàng đang tạm khóa hoặc đường dẫn bạn truy cập không còn hợp lệ.
            </p>
            <Link to="/" className="sf-not-found-btn">
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const stockCount = product.outOfStock ? 0 : 24;
  const reviewCount = product.reviewCount ?? 128;
  const soldCount = product.soldCount ?? 640;
  const discount = product.discountPercent ?? 10;
  const originalPrice = Math.round(product.price / (1 - discount / 100));

  const filteredReviews = MOCK_REVIEWS.filter((r) => {
    if (reviewFilter === 'all') return true;
    if (reviewFilter === 'media') return Boolean(r.hasMedia);
    return r.rating === Number(reviewFilter);
  });

  const handleAddToCart = () => {
    // TODO F22: Gọi API POST /cart/items
    setCartNotice(`Đã thêm vào giỏ hàng (${quantity} × ${selectedSize} · ${selectedType})`);
  };

  const handleBuyNow = () => {
    // TODO F24: Chuyển sang trang thanh toán với sản phẩm đã chọn
    navigate('/checkout');
  };

  return (
    <div className="sf-detail-page">
      <div className="sf-container sf-detail-stack">
        {/* Breadcrumb */}
        <nav className="sf-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span aria-hidden="true">›</span>
          <Link to={`/products?category=${product.category}`}>Làm đẹp</Link>
          <span aria-hidden="true">›</span>
          <span className="sf-breadcrumb-current">{product.name}</span>
        </nav>

        {/* Main Product Card */}
        <section className="sf-detail-card">
          <div className="sf-detail-gallery">
            <div className={`sf-detail-main-img sf-thumb-${product.tone}`}>
              {product.outOfStock ? (
                <span className="sf-badge-stock">Hết hàng</span>
              ) : (
                <span className="sf-badge-discount">-{discount}%</span>
              )}
              <div className="sf-detail-graphic">
                {renderProductGraphic(product.icon)}
              </div>
            </div>

            <div className="sf-detail-thumbs">
              {[0, 1, 2, 3, 4].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Ảnh sản phẩm ${idx + 1}`}
                  className={`sf-detail-thumb ${selectedThumb === idx ? 'is-active' : ''}`}
                  onClick={() => setSelectedThumb(idx)}
                >
                  <span className="sf-thumb-mini">{renderProductGraphic(product.icon)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="sf-detail-info">
            {product.outOfStock && (
              <span className="sf-detail-oos-pill">• Hết hàng</span>
            )}
            <h1 className="sf-detail-title">{product.name}</h1>

            <div className="sf-detail-stats">
              <span className="sf-detail-star">★ {product.rating.toFixed(1).replace('.', ',')}</span>
              <span>{reviewCount} đánh giá</span>
              <span aria-hidden="true">·</span>
              <span>Đã bán {soldCount}</span>
            </div>

            <div className="sf-detail-price-box">
              <span className="sf-detail-price">
                {product.priceMax
                  ? `${formatPrice(product.price)} – ${formatPrice(product.priceMax)}`
                  : `${formatPrice(product.price)} – ${formatPrice(product.price + 20000)}`}
              </span>
              {!product.outOfStock ? (
                <>
                  <span className="sf-detail-old-price">{formatPrice(originalPrice)}</span>
                  <span className="sf-detail-save-tag">Giảm {discount}%</span>
                </>
              ) : (
                <span className="sf-detail-oos-note">Tạm hết hàng trên tất cả phân loại</span>
              )}
            </div>

            {/* Variants */}
            <div className="sf-variant-block">
              <span className="sf-variant-label">Dung tích</span>
              <div className="sf-variant-options">
                {['30ml', '50ml', '100ml'].map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`sf-variant-btn ${selectedSize === size ? 'is-active' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="sf-variant-block">
              <span className="sf-variant-label">Phiên bản</span>
              <div className="sf-variant-options">
                <button
                  type="button"
                  className={`sf-variant-btn ${selectedType === 'Thường' ? 'is-active' : ''}`}
                  onClick={() => setSelectedType('Thường')}
                >
                  Thường
                </button>
                <button
                  type="button"
                  className="sf-variant-btn is-disabled"
                  disabled
                >
                  Dành cho da nhạy cảm <span className="sf-oos-inline">(Hết hàng)</span>
                </button>
              </div>
            </div>

            {/* Quantity */}
            <div className="sf-qty-row">
              <span className="sf-variant-label">Số lượng</span>
              <div className="sf-qty-stepper">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={product.outOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  disabled={product.outOfStock || quantity >= stockCount}
                  onClick={() => setQuantity((q) => Math.min(stockCount, q + 1))}
                >
                  +
                </button>
              </div>
              <span className={`sf-stock-note ${product.outOfStock ? 'is-empty' : ''}`}>
                {product.outOfStock
                  ? '• Hết hàng (0 sản phẩm)'
                  : `• Còn ${stockCount} sản phẩm`}
              </span>
            </div>

            {cartNotice && (
              <div className="sf-cart-notice" role="status">
                {cartNotice}
              </div>
            )}

            <div className="sf-detail-actions">
              <button
                type="button"
                className="sf-btn-outline-indigo"
                disabled={product.outOfStock}
                onClick={handleAddToCart}
              >
                Thêm vào giỏ hàng
              </button>
              <button
                type="button"
                className="sf-btn-solid-indigo"
                disabled={product.outOfStock}
                onClick={handleBuyNow}
              >
                Mua ngay
              </button>
            </div>
          </div>
        </section>

        {/* Shop Info Bar */}
        <section className="sf-shop-bar" aria-label="Thông tin cửa hàng">
          <div className="sf-shop-bar-left">
            <div className={`sf-shop-avatar sf-tone-${shop.tone}`}>{shop.code}</div>
            <div>
              <div className="sf-shop-bar-name-row">
                <strong>{shop.name}</strong>
                <span className="sf-online-pill">• Đang hoạt động</span>
              </div>
              <p className="sf-shop-bar-meta">
                ★ {shop.rating.toFixed(1).replace('.', ',')} · {shop.productCount} sản phẩm
              </p>
            </div>
          </div>

          <div className="sf-shop-bar-actions">
            {/* TODO F50: Mở hộp thoại chat với shop */}
            <Link to={`/shops/${shop.id}`} className="sf-shop-chat-btn">
              Chat với shop
            </Link>
            <Link to={`/shops/${shop.id}`} className="sf-shop-view-btn">
              Xem shop
            </Link>
          </div>
        </section>

        {/* Description & Reviews Card */}
        <section className="sf-detail-tabs-card">
          <div className="sf-detail-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'description'}
              className={`sf-detail-tab ${activeTab === 'description' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('description')}
            >
              Mô tả sản phẩm
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reviews'}
              className={`sf-detail-tab ${activeTab === 'reviews' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('reviews')}
            >
              Đánh giá ({reviewCount})
            </button>
          </div>

          {activeTab === 'description' && (
            <div className="sf-spec-section">
              <h2 className="sf-spec-heading">Thông tin chi tiết</h2>
              <p className="sf-spec-intro">
                {product.name} từ {shop.name} với công thức tinh khiết giúp nâng niu làn da và mang lại hiệu quả rõ rệt mỗi ngày.
              </p>
              <table className="sf-spec-table">
                <tbody>
                  <tr>
                    <th>Thương hiệu</th>
                    <td>{shop.name}</td>
                  </tr>
                  <tr>
                    <th>Thành phần</th>
                    <td>L-Ascorbic Acid 15%, Ferulic Acid 0.5%, Hyaluronic Acid, Niacinamide</td>
                  </tr>
                  <tr>
                    <th>Xuất xứ</th>
                    <td>Việt Nam</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Always render reviews section below or when tab selected — matching Figma full page flow */}
          <div className="sf-reviews-section">
            <h2 className="sf-spec-heading">Đánh giá sản phẩm ({reviewCount})</h2>

            <div className="sf-rating-overview">
              <div className="sf-rating-score-box">
                <div className="sf-rating-big">
                  <strong>{product.rating.toFixed(1).replace('.', ',')}</strong>
                  <span>/5</span>
                </div>
                <div className="sf-rating-stars" aria-hidden="true">★★★★★</div>
                <span className="sf-rating-count">{reviewCount} đánh giá</span>
              </div>

              <div className="sf-rating-bars">
                {RATING_BREAKDOWN.map((row) => (
                  <div key={row.star} className="sf-rating-bar-row">
                    <span>{row.star} ★</span>
                    <div className="sf-rating-track">
                      <div className="sf-rating-fill" style={{ width: `${row.percent}%` }} />
                    </div>
                    <span className="sf-rating-bar-count">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="sf-review-filters">
              {[
                { key: 'all', label: 'Tất cả' },
                { key: '5', label: '5 sao' },
                { key: '4', label: '4 sao' },
                { key: '3', label: '3 sao' },
                { key: '2', label: '2 sao' },
                { key: '1', label: '1 sao' },
                { key: 'media', label: 'Có hình ảnh' },
              ].map((pill) => (
                <button
                  key={pill.key}
                  type="button"
                  className={`sf-review-pill ${reviewFilter === pill.key ? 'is-active' : ''}`}
                  onClick={() => setReviewFilter(pill.key as typeof reviewFilter)}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="sf-review-list">
              {filteredReviews.map((review) => (
                <article key={review.id} className="sf-review-item">
                  <div className="sf-review-head">
                    <div className="sf-review-author-wrap">
                      <span className="sf-review-avatar">{review.initials}</span>
                      <div>
                        <strong className="sf-review-author">{review.author}</strong>
                        <div className="sf-review-stars" aria-label={`${review.rating} sao`}>
                          {'★'.repeat(review.rating)}
                        </div>
                      </div>
                    </div>
                    <span className="sf-review-date">{review.date}</span>
                  </div>
                  <p className="sf-review-variant">Phân loại hàng: {review.variant}</p>
                  <p className="sf-review-content">{review.content}</p>
                  {review.shopReply && (
                    <div className="sf-shop-reply">
                      <strong>Phản hồi của shop</strong>
                      <p>{review.shopReply}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
