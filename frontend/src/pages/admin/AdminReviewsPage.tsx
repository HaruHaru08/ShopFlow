import { useState, useEffect } from 'react';
import './AdminReviewsPage.css';

type ReviewTab = 'all' | 'visible' | 'reported' | 'hidden';

interface Review {
  id: number;
  author: { name: string; avatar: string; avatarBg: string };
  date: string;
  rating: number;
  content: string;
  product: { name: string; shop: string };
  status: 'visible' | 'reported' | 'hidden';
  reportedReason?: string;
  reportedCount?: number;
  images?: string[];
}

const REVIEWS: Review[] = [
  {
    id: 1,
    author: { name: 'Đặng Hữu Phước', avatar: 'ĐP', avatarBg: 'status-error-bg' },
    date: '10/12/2026',
    rating: 1,
    content: 'Shop làm ăn vô trách nhiệm, giao hàng chậm còn nói chuyện thô lỗ với khách. Đồ như rác, đừng ai dại mà mua ở đây nữa!',
    product: { name: 'Serum Vitamin C 30ml', shop: 'Lumina Beauty' },
    status: 'reported',
    reportedReason: 'Nội dung xúc phạm, thô tục',
    reportedCount: 3,
    images: ['img1.jpg', 'img2.jpg'],
  },
  {
    id: 2,
    author: { name: 'Nguyễn Văn An', avatar: 'NA', avatarBg: 'primary' },
    date: '09/12/2026',
    rating: 5,
    content: 'Sản phẩm rất tốt, đúng như mô tả. Ship nhanh, đóng gói kỹ. Sẽ mua lại lần sau!',
    product: { name: 'iPhone 15 Pro Max 256GB', shop: 'TechZone VN' },
    status: 'visible',
  },
  {
    id: 3,
    author: { name: 'Trần Thị Bình', avatar: 'TB', avatarBg: 'status-success-text' },
    date: '08/12/2026',
    rating: 4,
    content: 'Kem dưỡng ẩm mượt, không bết dính. Mùi hương nhẹ nhàng. Giá hơi cao nhưng chất lượng xứng đáng.',
    product: { name: 'Kem dưỡng ẩm Ceramide', shop: 'Lumina Beauty' },
    status: 'visible',
  },
  {
    id: 4,
    author: { name: 'Lê Minh Cường', avatar: 'LC', avatarBg: 'brand-violet' },
    date: '07/12/2026',
    rating: 2,
    content: 'Sản phẩm bị lỗi, màn hình nhấp nháy. Đã yêu cầu đổi trả nhưng shop chậm phản hồi.',
    product: { name: 'Laptop Gaming ASUS ROG', shop: 'TechZone VN' },
    status: 'reported',
    reportedReason: 'Spam, không liên quan đến sản phẩm',
    reportedCount: 1,
  },
  {
    id: 5,
    author: { name: 'Phạm Thị Dung', avatar: 'PD', avatarBg: 'status-warning-bg' },
    date: '06/12/2026',
    rating: 3,
    content: 'Bình thường, không có gì đặc biệt. Chất lượng tương đương giá tiền.',
    product: { name: 'Áo thun nam Basic', shop: 'UrbanWear Studio' },
    status: 'visible',
  },
  {
    id: 6,
    author: { name: 'Hoàng Văn Em', avatar: 'HE', avatarBg: 'status-info-text' },
    date: '05/12/2026',
    rating: 1,
    content: 'Hàng giả, mua tiền triệu mà như hàng rác. Shop bắt khách chốt đơn mới ship. Tránh xa!',
    product: { name: 'Giày Nike Air Force 1', shop: 'Kicks Hub VN' },
    status: 'hidden',
  },
];

const TAB_CONFIG = {
  all: { label: 'Tất cả', count: REVIEWS.length },
  visible: { label: 'Hiển thị', count: REVIEWS.filter(r => r.status === 'visible').length },
  reported: { label: 'Bị báo cáo', count: REVIEWS.filter(r => r.status === 'reported').length },
  hidden: { label: 'Đã ẩn', count: REVIEWS.filter(r => r.status === 'hidden').length },
} as const;

export default function AdminReviewsPage() {
  const [activeTab, setActiveTab] = useState<ReviewTab>('all');
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState(0);
  const [shopFilter, setShopFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: 'hide'; review?: Review } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  const filteredReviews = REVIEWS.filter(r => {
    if (activeTab !== 'all' && r.status !== activeTab) return false;
    if (search && !r.content.toLowerCase().includes(search.toLowerCase()) &&
        !r.author.name.toLowerCase().includes(search.toLowerCase()) &&
        !r.product.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (ratingFilter > 0 && r.rating !== ratingFilter) return false;
    if (shopFilter && r.product.shop !== shopFilter) return false;
    return true;
  });

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      visible: 'Hiển thị',
      reported: 'Bị báo cáo',
      hidden: 'Đã ẩn',
    };
    return labels[status] || status;
  };

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      visible: 'status-success',
      reported: 'status-error',
      hidden: 'status-neutral',
    };
    return classes[status] || 'status-neutral';
  };

  const getAvatarBgClass = (bg: string) => {
    const classes: Record<string, string> = {
      primary: 'bg-primary text-on-primary',
      'status-error-bg': 'bg-status-error-bg text-status-error-text',
      'status-success-text': 'bg-status-success-text text-white',
      'brand-violet': 'bg-brand-violet text-on-primary',
      'status-warning-bg': 'bg-status-warning-bg text-status-warning-text',
      'status-info-text': 'bg-status-info-text text-white',
    };
    return classes[bg] || 'bg-primary text-on-primary';
  };

  const openHideModal = (review: Review) => {
    setModal({ type: 'hide', review });
  };

  const closeModal = () => setModal(null);

  const handleHide = () => {
    if (modal?.review) {
      // TODO: Call API to hide review
      closeModal();
    }
  };

  const renderStars = (rating: number, size: 'sm' | 'md' = 'sm') => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <svg key={i} className={`star ${size}`} viewBox="0 0 24 24" aria-hidden="true">
          {i <= rating ? (
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor" />
          ) : (
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="none" stroke="currentColor" strokeWidth="1.8" />
          )}
        </svg>
      );
    }
    return stars;
  };

  const renderSkeleton = () => (
    <div className="admin-reviews-page" aria-busy="true">
      <header className="page-header">
        <div className="skeleton page-title"></div>
        <div className="skeleton page-subtitle"></div>
      </header>
      <div className="skeleton tabs"></div>
      <div className="skeleton toolbar"></div>
      <div className="skeleton card-table"></div>
    </div>
  );

  if (loading) return renderSkeleton();

  return (
    <div className="admin-reviews-page">
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">Kiểm duyệt đánh giá</h1>
          <p className="page-subtitle">Ẩn các đánh giá vi phạm quy định cộng đồng.</p>
        </div>
      </header>

      <div role="tablist" aria-label="Trạng thái đánh giá" className="tabs">
        {Object.entries(TAB_CONFIG).map(([key, config]) => (
          <button
            key={key}
            role="tab"
            aria-selected={activeTab === key}
            type="button"
            className={`tab-btn ${activeTab === key ? 'active' : ''}`}
            onClick={() => setActiveTab(key as ReviewTab)}
          >
            <span>{config.label}</span>
            <span className="tab-count">{config.count.toLocaleString('vi-VN')}</span>
          </button>
        ))}
      </div>

      <section className="card card-table" aria-label={`Danh sách đánh giá ${TAB_CONFIG[activeTab].label.toLowerCase()}`}>
        <div className="toolbar">
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="search"
              aria-label="Tìm theo nội dung, người đánh giá"
              placeholder="Tìm theo nội dung, người đánh giá…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
          <select
            aria-label="Lọc theo số sao"
            value={ratingFilter}
            onChange={e => setRatingFilter(Number(e.target.value))}
            className="filter-select"
          >
            <option value={0}>Số sao: Tất cả</option>
            <option value={5}>5 sao</option>
            <option value={4}>4 sao</option>
            <option value={3}>3 sao</option>
            <option value={2}>2 sao</option>
            <option value={1}>1 sao</option>
          </select>
          <select
            aria-label="Lọc theo shop"
            value={shopFilter}
            onChange={e => setShopFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Shop: Tất cả</option>
            <option value="TechZone VN">TechZone VN</option>
            <option value="Lumina Beauty">Lumina Beauty</option>
            <option value="Gia Dụng Xanh Official">Gia Dụng Xanh Official</option>
            <option value="Kicks Hub VN">Kicks Hub VN</option>
            <option value="UrbanWear Studio">UrbanWear Studio</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Người đánh giá</th>
                <th scope="col">Số sao</th>
                <th scope="col">Nội dung</th>
                <th scope="col">Sản phẩm / Shop</th>
                <th scope="col">Ngày</th>
                <th scope="col">Trạng thái</th>
                <th scope="col" className="actions-col">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.map((review) => (
                <tr
                  key={review.id}
                  className={review.status === 'reported' ? 'reported-row' : review.status === 'hidden' ? 'hidden-row' : ''}
                >
                  <td>
                    <div className="author-cell">
                      <div className={`author-avatar ${getAvatarBgClass(review.author.avatarBg)}`}>
                        {review.author.avatar}
                      </div>
                      <div className="author-info">
                        <span className="author-name">{review.author.name}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="rating-cell" aria-label={`${review.rating} trên 5 sao`}>
                      {renderStars(review.rating)}
                    </div>
                  </td>
                  <td>
                    <div className="content-cell">
                      <p className="review-content">{review.content}</p>
                      {review.reportedReason && (
                        <span className="reported-badge">
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>
                          Được báo cáo: {review.reportedReason} ({review.reportedCount} lần)
                        </span>
                      )}
                      {review.images && review.images.length > 0 && (
                        <div className="review-images">
                          {review.images.map((_img, idx) => (
                            <div key={idx} className="review-image-placeholder">
                              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                                <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                <polyline points="21 15 16 10 5 21"></polyline>
                              </svg>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="product-cell">
                      <span className="product-name">{review.product.name}</span>
                      <span className="product-shop">{review.product.shop}</span>
                    </div>
                  </td>
                  <td className="date-cell">{review.date}</td>
                  <td>
                    <span className={`status-badge ${getStatusClass(review.status)}`}>
                      {getStatusLabel(review.status)}
                    </span>
                  </td>
                  <td className="actions-col">
                    <div className="action-buttons">
                      {review.status === 'reported' && (
                        <button
                          type="button"
                          className="action-btn action-hide"
                          aria-label={`Ẩn đánh giá của ${review.author.name}`}
                          onClick={() => openHideModal(review)}
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-4.47 0-8.26-3.62-8.94-8.94"></path>
                            <path d="M1 1l22 22"></path>
                          </svg>
                        </button>
                      )}
                      {review.status === 'hidden' && (
                        <button
                          type="button"
                          className="action-btn action-restore"
                          aria-label={`Khôi phục đánh giá của ${review.author.name}`}
                          onClick={() => { /* TODO: restore */ }}
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <path d="M23 4v6h-6"></path>
                            <path d="M1 20v-6h6"></path>
                            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredReviews.length === 0 && (
                <tr>
                  <td colSpan={7} className="empty-state">
                    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                    <p>Không có đánh giá nào</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination-footer">
          <span className="pagination-info">Hiển thị 1–{filteredReviews.length} trên {filteredReviews.length} đánh giá</span>
          <nav className="pagination" aria-label="Phân trang">
            <button type="button" className="page-btn" disabled aria-label="Trang trước">Trước</button>
            <button type="button" className="page-btn page-number active" aria-current="page" aria-label="Trang 1">1</button>
            <button type="button" className="page-btn" aria-label="Trang sau">Sau</button>
          </nav>
        </div>
      </section>

      {/* Hide Modal */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <header className="modal-header">
              <h2 id="modal-title" className="modal-title">Ẩn đánh giá</h2>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Đóng">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </header>
            <div className="modal-body">
              <p className="modal-message">Bạn có chắc chắn muốn ẩn đánh giá này? Hành động này không thể hoàn tác từ giao diện.</p>
              <div className="review-preview">
                <div className="preview-author">
                  <div className={`author-avatar ${getAvatarBgClass(modal.review?.author.avatarBg || 'primary')}`}>
                    {modal.review?.author.avatar}
                  </div>
                  <div>
                    <span className="preview-name">{modal.review?.author.name}</span>
                    <span className="preview-date">{modal.review?.date}</span>
                  </div>
                </div>
                <p className="preview-content">{modal.review?.content}</p>
                {modal.review?.reportedReason && (
                  <span className="reported-badge">
                    Được báo cáo: {modal.review.reportedReason}
                  </span>
                )}
              </div>
            </div>
            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Hủy</button>
              <button type="button" className="btn btn-danger" onClick={handleHide}>Ẩn đánh giá</button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}