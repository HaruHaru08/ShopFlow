import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import './AdminReviewsPage.css';

interface Review {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  shopId: string;
  shopName: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  title: string;
  content: string;
  images: string[];
  status: 'pending' | 'approved' | 'rejected' | 'hidden';
  violationType?: 'spam' | 'inappropriate' | 'fake' | 'irrelevant' | 'other';
  violationNote?: string;
  helpfulCount: number;
  reportedCount: number;
  createdAt: string;
  updatedAt: string;
}

const mockReviews: Review[] = [
  {
    id: '1',
    productId: 'prod-1',
    productName: 'Áo thun nam Basic Premium',
    productImage: 'https://picsum.photos/seed/review1/100/100',
    shopId: 'shop-1',
    shopName: 'Shop Thời Trang Nam',
    userId: 'user-1',
    userName: 'Nguyễn Minh Anh',
    userAvatar: 'MA',
    rating: 5,
    title: 'Chất lượng tuyệt vời',
    content: 'Áo thun mặc rất mát, vải cotton 100% thoáng khí, size chuẩn. Giao hàng nhanh, đóng gói đẹp. Sẽ mua lại lần sau!',
    images: ['https://picsum.photos/seed/review1-1/300/300'],
    status: 'approved',
    helpfulCount: 12,
    reportedCount: 0,
    createdAt: '2024-01-20 14:30',
    updatedAt: '2024-01-20 15:00',
  },
  {
    id: '2',
    productId: 'prod-2',
    productName: 'Váy hoa cổ điển',
    productImage: 'https://picsum.photos/seed/review2/100/100',
    shopId: 'shop-2',
    shopName: 'Boutique Nữ',
    userId: 'user-2',
    userName: 'Trần Văn Bình',
    userAvatar: 'TB',
    rating: 1,
    title: 'Sản phẩm kém chất lượng',
    content: 'Váy nhận được khác hẳn ảnh, vải mỏng manh, đường may xấu xí. Không khuyến khích mua.',
    images: [],
    status: 'pending',
    helpfulCount: 2,
    reportedCount: 3,
    createdAt: '2024-01-19 10:15',
    updatedAt: '2024-01-19 10:15',
  },
  {
    id: '3',
    productId: 'prod-3',
    productName: 'Sneaker chạy bộ Pro',
    productImage: 'https://picsum.photos/seed/review3/100/100',
    shopId: 'shop-3',
    shopName: 'Giày Thể Thao',
    userId: 'user-3',
    userName: 'Lê Thị Cúc',
    userAvatar: 'LC',
    rating: 4,
    title: 'Đi rất êm ái',
    content: 'Đệm.react rất tốt, chạy bộ 10km không mỏi chân. Size hơi lớn một chút nên các bạn nên size down.',
    images: ['https://picsum.photos/seed/review3-1/300/300', 'https://picsum.photos/seed/review3-2/300/300'],
    status: 'approved',
    helpfulCount: 28,
    reportedCount: 0,
    createdAt: '2024-01-18 09:45',
    updatedAt: '2024-01-18 10:00',
  },
  {
    id: '4',
    productId: 'prod-4',
    productName: 'Túi xách da thật',
    productImage: 'https://picsum.photos/seed/review4/100/100',
    shopId: 'shop-4',
    shopName: 'Phụ Kiện Cao Cấp',
    userId: 'user-4',
    userName: 'Phạm Quốc Dũng',
    userAvatar: 'PD',
    rating: 5,
    title: 'Đẹp như hình, da thật',
    content: 'Túi xách da thật rất đẹp, mùi da thơm nồng nàn, khóa kéo trơn tru. Đóng hộp quà tặng rất sang trọng.',
    images: ['https://picsum.photos/seed/review4-1/300/300'],
    status: 'hidden',
    violationType: 'fake',
    violationNote: 'Người mua không thực sự mua sản phẩm',
    helpfulCount: 5,
    reportedCount: 2,
    createdAt: '2024-01-17 16:00',
    updatedAt: '2024-01-18 11:00',
  },
  {
    id: '5',
    productId: 'prod-5',
    productName: 'Đồng hồ thông minh X5',
    productImage: 'https://picsum.photos/seed/review5/100/100',
    shopId: 'shop-5',
    shopName: 'Tech Gear',
    userId: 'user-5',
    userName: 'Hoàng Mai',
    userAvatar: 'HM',
    rating: 2,
    title: 'Pin yếu, app hay giật',
    content: 'Đồng hồ đẹp nhưng pin chỉ dùng được 1 ngày, app đồng bộ hay bị lỗi. Không đáng đồng tiền bát gạo.',
    images: [],
    status: 'rejected',
    violationType: 'inappropriate',
    violationNote: 'Nội dung vi phạm quy định cộng đồng',
    helpfulCount: 8,
    reportedCount: 1,
    createdAt: '2024-01-16 11:20',
    updatedAt: '2024-01-17 14:00',
  },
  {
    id: '6',
    productId: 'prod-1',
    productName: 'Áo thun nam Basic Premium',
    productImage: 'https://picsum.photos/seed/review6/100/100',
    shopId: 'shop-1',
    shopName: 'Shop Thời Trang Nam',
    userId: 'user-6',
    userName: 'Vũ Thị Lan',
    userAvatar: 'VL',
    rating: 4,
    title: 'Đẹp, size chuẩn',
    content: 'Mua cho chồng, mặc vừa vặn, màu sắc đẹp như ảnh. Chỉ tiếc là giao hơi chậm 1 ngày.',
    images: [],
    status: 'approved',
    helpfulCount: 3,
    reportedCount: 0,
    createdAt: '2024-01-15 13:10',
    updatedAt: '2024-01-15 13:10',
  },
  {
    id: '7',
    productId: 'prod-6',
    productName: 'Quần jean nam slimfit',
    productImage: 'https://picsum.photos/seed/review7/100/100',
    shopId: 'shop-1',
    shopName: 'Shop Thời Trang Nam',
    userId: 'user-7',
    userName: 'Đặng Văn Nam',
    userAvatar: 'DN',
    rating: 3,
    title: 'Bình thường',
    content: 'Quần jean okay, form dáng đẹp nhưng vải hơi cứng, cần mặc vài lần thì mềm. Giá hơi cao so với chất lượng.',
    images: ['https://picsum.photos/seed/review7-1/300/300'],
    status: 'pending',
    helpfulCount: 1,
    reportedCount: 0,
    createdAt: '2024-01-14 15:30',
    updatedAt: '2024-01-14 15:30',
  },
  {
    id: '8',
    productId: 'prod-7',
    productName: 'Áo khoác gió nữ',
    productImage: 'https://picsum.photos/seed/review8/100/100',
    shopId: 'shop-2',
    shopName: 'Boutique Nữ',
    userId: 'user-8',
    userName: 'Bùi Thị Hương',
    userAvatar: 'BH',
    rating: 5,
    title: 'Rất thích kiểu dáng',
    content: 'Áo khoác gió thiết kế thời trang, mặc vừa vặn, che nắng tốt. Mua màu be rất dễ phối đồ.',
    images: ['https://picsum.photos/seed/review8-1/300/300', 'https://picsum.photos/seed/review8-2/300/300'],
    status: 'approved',
    helpfulCount: 15,
    reportedCount: 0,
    createdAt: '2024-01-13 12:00',
    updatedAt: '2024-01-13 12:00',
  },
];

const statusLabels: Record<Review['status'], string> = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Đã từ chối',
  hidden: 'Đã ẩn',
};

const statusClasses: Record<Review['status'], string> = {
  pending: 'status-pending',
  approved: 'status-approved',
  rejected: 'status-rejected',
  hidden: 'status-hidden',
};

const violationLabels: Record<NonNullable<Review['violationType']>, string> = {
  spam: 'Spam',
  inappropriate: 'Nội dung không phù hợp',
  fake: 'Đánh giá giả',
  irrelevant: 'Không liên quan',
  other: 'Khác',
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>(mockReviews);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Review['status']>('all');
  const [ratingFilter, setRatingFilter] = useState<'all' | number>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  const filteredReviews = useMemo(() => {
    return reviews.filter(r => {
      const matchSearch = r.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchRating = ratingFilter === 'all' || r.rating === ratingFilter;
      return matchSearch && matchStatus && matchRating;
    });
  }, [reviews, searchQuery, statusFilter, ratingFilter]);

  const totalPages = Math.ceil(filteredReviews.length / 10);
  const paginatedReviews = useMemo(() => {
    const start = (currentPage - 1) * 10;
    return filteredReviews.slice(start, start + 10);
  }, [filteredReviews, currentPage]);

  const isAllSelected = paginatedReviews.length > 0 && paginatedReviews.every(r => selectedIds.has(r.id));

  const toggleSelectAll = useCallback(() => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedReviews.map(r => r.id)));
    }
  }, [isAllSelected, paginatedReviews]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleApprove = useCallback((id: string) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' } : r));
  }, []);

  const handleReject = useCallback((id: string) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'rejected' } : r));
  }, []);

  const handleHide = useCallback((id: string, violationType: Review['violationType'], note: string) => {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, status: 'hidden', violationType, violationNote: note } : r));
  }, []);

  const handleBulkApprove = useCallback(() => {
    setReviews(prev => prev.map(r => selectedIds.has(r.id) ? { ...r, status: 'approved' } : r));
    setSelectedIds(new Set());
  }, [selectedIds]);

  const handleBulkHide = useCallback(() => {
    const violationType = prompt('Loại vi phạm (spam/inappropriate/fake/irrelevant/other):') as Review['violationType'];
    const note = prompt('Ghi chú vi phạm:') || '';
    if (violationType) {
      setReviews(prev => prev.map(r => selectedIds.has(r.id) ? { ...r, status: 'hidden', violationType, violationNote: note } : r));
      setSelectedIds(new Set());
    }
  }, [selectedIds]);

  return (
    <section className="admin-reviews-page">
      <header className="page-header">
        <div className="header-left">
          <h1>Kiểm duyệt đánh giá</h1>
          <p className="page-desc">Quản lý, duyệt và ẩn các đánh giá vi phạm quy định cộng đồng</p>
        </div>
        <div className="header-right">
          <button type="button" className="btn btn-primary">
            <span className="material-symbols-outlined">download</span>
            Xuất báo cáo
          </button>
        </div>
      </header>

      {selectedIds.size > 0 && (
        <div className="bulk-actions-bar">
          <span className="selected-count">Đã chọn {selectedIds.size} đánh giá</span>
          <div className="bulk-buttons">
            <button type="button" className="btn btn-success" onClick={handleBulkApprove}>
              <span className="material-symbols-outlined">check_circle</span>
              Duyệt
            </button>
            <button type="button" className="btn btn-warning" onClick={handleBulkHide}>
              <span className="material-symbols-outlined">visibility_off</span>
              Ẩn (vi phạm)
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setSelectedIds(new Set())}>
              Hủy chọn
            </button>
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="material-symbols-outlined">search</span>
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm, người dùng, nội dung..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | Review['status'])} className="filter-select">
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ duyệt</option>
            <option value="approved">Đã duyệt</option>
            <option value="rejected">Đã từ chối</option>
            <option value="hidden">Đã ẩn</option>
          </select>
          <select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value === 'all' ? 'all' : parseInt(e.target.value))} className="filter-select">
            <option value="all">Tất cả sao</option>
            <option value="5">5 sao</option>
            <option value="4">4 sao</option>
            <option value="3">3 sao</option>
            <option value="2">2 sao</option>
            <option value="1">1 sao</option>
          </select>
        </div>
        <div className="toolbar-right">
          <span className="results-count">Hiển thị {paginatedReviews.length} / {filteredReviews.length} đánh giá</span>
          <div className="view-toggle" role="group" aria-label="Chế độ xem">
            <button type="button" className={`view-btn ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')} aria-label="Xem dạng bảng">
              <span className="material-symbols-outlined">table_rows</span>
            </button>
            <button type="button" className={`view-btn ${viewMode === 'card' ? 'active' : ''}`} onClick={() => setViewMode('card')} aria-label="Xem dạng thẻ">
              <span className="material-symbols-outlined">view_module</span>
            </button>
          </div>
        </div>
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-icon summary-total"><span className="material-symbols-outlined">rate_review</span></div>
          <div className="summary-info">
            <div className="summary-value">{reviews.length}</div>
            <div className="summary-label">Tổng đánh giá</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-pending"><span className="material-symbols-outlined">pending</span></div>
          <div className="summary-info">
            <div className="summary-value">{reviews.filter(r => r.status === 'pending').length}</div>
            <div className="summary-label">Chờ duyệt</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-reported"><span className="material-symbols-outlined">report</span></div>
          <div className="summary-info">
            <div className="summary-value">{reviews.filter(r => r.reportedCount > 0).length}</div>
            <div className="summary-label">Đã bị báo cáo</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-hidden"><span className="material-symbols-outlined">visibility_off</span></div>
          <div className="summary-info">
            <div className="summary-value">{reviews.filter(r => r.status === 'hidden').length}</div>
            <div className="summary-label">Đã ẩn vi phạm</div>
          </div>
        </div>
      </div>

      <div className="table-card">
        {viewMode === 'table' ? (
          <>
            {paginatedReviews.length > 0 ? (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '48px' }}>
                        <input type="checkbox" checked={isAllSelected} onChange={toggleSelectAll} aria-label="Chọn tất cả" />
                      </th>
                      <th className="product-col">Sản phẩm</th>
                      <th className="shop-col">Shop</th>
                      <th className="user-col">Người dùng</th>
                      <th className="rating-col">Đánh giá</th>
                      <th className="content-col">Nội dung</th>
                      <th className="media-col">Hình ảnh</th>
                      <th className="status-col">Trạng thái</th>
                      <th className="interaction-col">Tương tác</th>
                      <th className="date-col">Ngày tạo</th>
                      <th className="actions-col">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedReviews.map((review) => (
                      <tr key={review.id} className={selectedIds.has(review.id) ? 'selected' : ''}>
                        <td className="checkbox-col">
                          <input type="checkbox" checked={selectedIds.has(review.id)} onChange={() => toggleSelect(review.id)} />
                        </td>
                        <td className="product-col">
                          <div className="product-cell">
                            <img src={review.productImage} alt={review.productName} className="product-thumb" />
                            <div className="product-info">
                              <Link to={`/admin/products/${review.productId}`} className="product-name">{review.productName}</Link>
                            </div>
                          </div>
                        </td>
                        <td className="shop-col">
                          <Link to={`/admin/shops/${review.shopId}`} className="shop-link">{review.shopName}</Link>
                        </td>
                        <td className="user-col">
                          <div className="user-cell">
                            <div className="user-avatar">{review.userAvatar}</div>
                            <div className="user-info">
                              <Link to={`/admin/users/${review.userId}`} className="user-name">{review.userName}</Link>
                              <span className="user-id">ID: {review.userId}</span>
                            </div>
                          </div>
                        </td>
                        <td className="rating-col">
                          <div className="rating-display">
                            <span className="rating-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                            <span className="rating-value">{review.rating}.0</span>
                          </div>
                        </td>
                        <td className="content-col">
                          <div className="review-content">
                            <div className="review-title">{review.title}</div>
                            <div className="review-text">{review.content}</div>
                          </div>
                        </td>
                        <td className="media-col">
                          {review.images.length > 0 ? (
                            <div className="review-images">
                              {review.images.slice(0, 3).map((img, idx) => (
                                <img key={idx} src={img} alt={`Review image ${idx + 1}`} className="review-image" />
                              ))}
                              {review.images.length > 3 && (
                                <span className="more-images">+{review.images.length - 3}</span>
                              )}
                            </div>
                          ) : (
                            <span className="no-images">—</span>
                          )}
                        </td>
                        <td className="status-col">
                          <span className={`status-badge ${statusClasses[review.status]}`}>
                            {statusLabels[review.status]}
                          </span>
                          {review.status === 'hidden' && review.violationType && (
                            <span className="violation-badge" title={review.violationNote}>
                              {violationLabels[review.violationType]}
                            </span>
                          )}
                        </td>
                        <td className="interaction-col">
                          <div className="interaction-stats">
                            <span className="interaction-item">
                              <span className="material-symbols-outlined">thumb_up</span>
                              {review.helpfulCount}
                            </span>
                            <span className="interaction-item">
                              <span className="material-symbols-outlined">flag</span>
                              {review.reportedCount}
                            </span>
                          </div>
                        </td>
                        <td className="date-col">{review.createdAt}</td>
                        <td className="actions-col">
                          <div className="action-menu">
                            <button type="button" className="action-trigger" aria-label="More actions">
                              <span className="material-symbols-outlined">more_vert</span>
                            </button>
                            <div className="action-dropdown">
                              <button type="button" className="action-item" onClick={() => alert(`Xem chi tiết đánh giá ${review.id}`)}>
                                <span className="material-symbols-outlined">visibility</span>
                                Xem chi tiết
                              </button>
                              <hr className="action-divider" />
                              {review.status === 'pending' && (
                                <>
                                  <button type="button" className="action-item action-approve" onClick={() => handleApprove(review.id)}>
                                    <span className="material-symbols-outlined">check_circle</span>
                                    Duyệt
                                  </button>
                                  <button type="button" className="action-item action-reject" onClick={() => handleReject(review.id)}>
                                    <span className="material-symbols-outlined">cancel</span>
                                    Từ chối
                                  </button>
                                </>
                              )}
                              {(review.status === 'approved' || review.status === 'rejected') && (
                                <button type="button" className="action-item action-hide" onClick={() => {
                                  const violationType = prompt('Loại vi phạm (spam/inappropriate/fake/irrelevant/other):') as Review['violationType'];
                                  const note = prompt('Ghi chú vi phạm:') || '';
                                  if (violationType) handleHide(review.id, violationType, note);
                                }}>
                                  <span className="material-symbols-outlined">visibility_off</span>
                                  Ẩn (vi phạm)
                                </button>
                              )}
                              {review.status === 'hidden' && (
                                <button type="button" className="action-item action-restore" onClick={() => handleApprove(review.id)}>
                                  <span className="material-symbols-outlined">restore</span>
                                  Khôi phục
                                </button>
                              )}
                              <hr className="action-divider" />
                              <button type="button" className="action-item action-audit" onClick={() => alert(`Ghi audit log cho đánh giá ${review.id} (F46)`)}>
                                <span className="material-symbols-outlined">history</span>
                                Xem audit log
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <span className="material-symbols-outlined">rate_review</span>
                <p>Không tìm thấy đánh giá nào</p>
              </div>
            )}
          </>
        ) : (
          <div className="grid-wrapper">
            {paginatedReviews.length > 0 ? (
              <div className="review-grid">
                {paginatedReviews.map((review) => (
                  <article key={review.id} className={`review-card ${selectedIds.has(review.id) ? 'selected' : ''}`}>
                    <div className="review-card-header">
                      <div className="product-info-row">
                        <img src={review.productImage} alt={review.productName} className="product-thumb" />
                        <div className="product-links">
                          <Link to={`/admin/products/${review.productId}`} className="product-name">{review.productName}</Link>
                          <Link to={`/admin/shops/${review.shopId}`} className="shop-link">{review.shopName}</Link>
                        </div>
                      </div>
                      <span className={`status-badge ${statusClasses[review.status]}`}>
                        {statusLabels[review.status]}
                      </span>
                    </div>
                    <div className="review-card-body">
                      <div className="user-row">
                        <div className="user-avatar">{review.userAvatar}</div>
                        <div className="user-info">
                          <Link to={`/admin/users/${review.userId}`} className="user-name">{review.userName}</Link>
                          <span className="user-id">ID: {review.userId}</span>
                        </div>
                        <div className="rating-display">
                          <span className="rating-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                        </div>
                      </div>
                      <div className="review-content">
                        <div className="review-title">{review.title}</div>
                        <div className="review-text">{review.content}</div>
                      </div>
                      {review.images.length > 0 && (
                        <div className="review-images">
                          {review.images.slice(0, 4).map((img, idx) => (
                            <img key={idx} src={img} alt={`Review image ${idx + 1}`} className="review-image" />
                          ))}
                          {review.images.length > 4 && (
                            <span className="more-images">+{review.images.length - 4}</span>
                          )}
                        </div>
                      )}
                      {review.status === 'hidden' && review.violationType && (
                        <div className="violation-info">
                          <span className="violation-badge">{violationLabels[review.violationType]}</span>
                          <span className="violation-note">{review.violationNote}</span>
                        </div>
                      )}
                    </div>
                    <div className="review-card-footer">
                      <div className="interaction-stats">
                        <span className="interaction-item">
                          <span className="material-symbols-outlined">thumb_up</span>
                          {review.helpfulCount}
                        </span>
                        <span className="interaction-item">
                          <span className="material-symbols-outlined">flag</span>
                          {review.reportedCount}
                        </span>
                      </div>
                      <div className="review-date">{review.createdAt}</div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="material-symbols-outlined">rate_review</span>
                <p>Không tìm thấy đánh giá nào</p>
              </div>
            )}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="pagination" aria-label="Phân trang">
            <button type="button" className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} type="button" className={`page-btn page-number ${currentPage === page ? 'active' : ''}`} onClick={() => setCurrentPage(page)}>
                {page}
              </button>
            ))}
            <button type="button" className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}