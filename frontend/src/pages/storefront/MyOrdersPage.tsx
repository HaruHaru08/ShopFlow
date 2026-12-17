import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { renderProductGraphic, formatPrice, type StorefrontProduct } from '../../components/ProductGraphic';
import './MyOrdersPage.css';

type OrderStatus = 'all' | 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled' | 'returned';

interface OrderItem {
  productId: number;
  productName: string;
  productIcon: StorefrontProduct['icon'];
  productTone: StorefrontProduct['tone'];
  quantity: number;
  price: number;
  discountPercent?: number;
  reviewStatus?: 'none' | 'pending' | 'completed';
}

interface Order {
  id: number;
  code: string;
  status: Exclude<OrderStatus, 'all'>;
  statusLabel: string;
  statusColor: string;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  paymentMethod: 'cod' | 'bank' | 'ewallet';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  shippingAddress: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  canCancel: boolean;
  canReorder: boolean;
  canReview: boolean;
}

const STATUS_CONFIG: Record<Exclude<OrderStatus, 'all'>, { label: string; color: string }> = {
  pending: { label: 'Chờ xác nhận', color: '#f59e0b' },
  confirmed: { label: 'Đã xác nhận', color: '#3b82f6' },
  shipping: { label: 'Đang giao hàng', color: '#8b5cf6' },
  delivered: { label: 'Đã giao', color: '#10b981' },
  cancelled: { label: 'Đã hủy', color: '#ef4444' },
  returned: { label: 'Đổi/Trả', color: '#ec4899' },
};

const STATUS_TABS: { key: OrderStatus; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'pending', label: 'Chờ xác nhận' },
  { key: 'confirmed', label: 'Đã xác nhận' },
  { key: 'shipping', label: 'Đang giao' },
  { key: 'delivered', label: 'Đã giao' },
  { key: 'cancelled', label: 'Đã hủy' },
  { key: 'returned', label: 'Đổi/Trả' },
];

const MOCK_ORDERS: Order[] = [
  {
    id: 1,
    code: 'SHF-202401001',
    status: 'delivered',
    statusLabel: 'Đã giao',
    statusColor: '#10b981',
    createdAt: '2024-01-15T10:30:00',
    updatedAt: '2024-01-18T14:20:00',
    items: [
      { productId: 1, productName: 'Kem chống nắng nâng tông SPF50+ Lumina', productIcon: 'bottle', productTone: 'sand', quantity: 2, price: 300000, discountPercent: 15, reviewStatus: 'completed' },
      { productId: 3, productName: 'Son lì mịn môi Velvet Matte #04 Đỏ đất', productIcon: 'lipstick', productTone: 'lilac', quantity: 1, price: 240000, discountPercent: 20, reviewStatus: 'pending' },
    ],
    subtotal: 840000,
    shippingFee: 0,
    discount: 138000,
    total: 702000,
    paymentMethod: 'cod',
    paymentStatus: 'paid',
    shippingAddress: 'Nguyễn Văn A · 090 123 4567 · 123 Đường ABC, Phường 1, Quận 1, TP. Hồ Chí Minh',
    trackingNumber: 'VNM123456789',
    estimatedDelivery: '2024-01-18',
    canCancel: false,
    canReorder: true,
    canReview: true,
  },
  {
    id: 2,
    code: 'SHF-202401015',
    status: 'shipping',
    statusLabel: 'Đang giao hàng',
    statusColor: '#8b5cf6',
    createdAt: '2024-01-18T09:15:00',
    updatedAt: '2024-01-19T08:00:00',
    items: [
      { productId: 2, productName: 'Tai nghe Bluetooth chống ồn ANC Pro Gen 3', productIcon: 'earbuds', productTone: 'slate', quantity: 1, price: 890000, reviewStatus: 'none' },
      { productId: 7, productName: 'Tinh chất Serum Vitamin C 15% sáng da mờ thâm', productIcon: 'serum', productTone: 'lilac', quantity: 3, price: 229000, reviewStatus: 'none' },
    ],
    subtotal: 1577000,
    shippingFee: 25000,
    discount: 0,
    total: 1602000,
    paymentMethod: 'bank',
    paymentStatus: 'paid',
    shippingAddress: 'Nguyễn Văn A · 090 123 4567 · 456 Đường XYZ, Phường 2, Quận 3, TP. Hồ Chí Minh',
    trackingNumber: 'VNM987654321',
    estimatedDelivery: '2024-01-20',
    canCancel: false,
    canReorder: false,
    canReview: false,
  },
  {
    id: 3,
    code: 'SHF-202401022',
    status: 'confirmed',
    statusLabel: 'Đã xác nhận',
    statusColor: '#3b82f6',
    createdAt: '2024-01-20T14:45:00',
    updatedAt: '2024-01-20T15:00:00',
    items: [
      { productId: 5, productName: 'Giày chạy bộ đế êm thoáng khí UltraRun', productIcon: 'shoe', productTone: 'sky', quantity: 1, price: 520000, reviewStatus: 'none' },
      { productId: 9, productName: 'Túi tote canvas dày dặn đựng vừa laptop 14"', productIcon: 'bag', productTone: 'sky', quantity: 2, price: 125000, reviewStatus: 'none' },
    ],
    subtotal: 770000,
    shippingFee: 25000,
    discount: 0,
    total: 795000,
    paymentMethod: 'ewallet',
    paymentStatus: 'paid',
    shippingAddress: 'Nguyễn Văn A · 090 123 4567 · 123 Đường ABC, Phường 1, Quận 1, TP. Hồ Chí Minh',
    estimatedDelivery: '2024-01-23',
    canCancel: true,
    canReorder: false,
    canReview: false,
  },
  {
    id: 4,
    code: 'SHF-202401025',
    status: 'pending',
    statusLabel: 'Chờ xác nhận',
    statusColor: '#f59e0b',
    createdAt: '2024-01-22T11:20:00',
    updatedAt: '2024-01-22T11:20:00',
    items: [
      { productId: 10, productName: 'Bình giữ nhiệt inox 304 dung tích 750ml', productIcon: 'thermos', productTone: 'cream', quantity: 1, price: 195000, reviewStatus: 'none' },
      { productId: 12, productName: 'Áo khoác gió thể thao chống nước nhẹ', productIcon: 'shirt', productTone: 'mint', quantity: 1, price: 340000, discountPercent: 15, reviewStatus: 'none' },
    ],
    subtotal: 535000,
    shippingFee: 0,
    discount: 51000,
    total: 484000,
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    shippingAddress: 'Nguyễn Văn A · 090 123 4567 · 123 Đường ABC, Phường 1, Quận 1, TP. Hồ Chí Minh',
    canCancel: true,
    canReorder: false,
    canReview: false,
  },
  {
    id: 5,
    code: 'SHF-202401010',
    status: 'cancelled',
    statusLabel: 'Đã hủy',
    statusColor: '#ef4444',
    createdAt: '2024-01-10T16:30:00',
    updatedAt: '2024-01-11T10:00:00',
    items: [
      { productId: 4, productName: 'Nồi chiên không dầu điện tử 6L cảm ứng', productIcon: 'fryer', productTone: 'stone', quantity: 1, price: 1450000, reviewStatus: 'none' },
    ],
    subtotal: 1450000,
    shippingFee: 0,
    discount: 0,
    total: 1450000,
    paymentMethod: 'bank',
    paymentStatus: 'refunded',
    shippingAddress: 'Nguyễn Văn A · 090 123 4567 · 123 Đường ABC, Phường 1, Quận 1, TP. Hồ Chí Minh',
    canCancel: false,
    canReorder: true,
    canReview: false,
  },
  {
    id: 6,
    code: 'SHF-202401005',
    status: 'returned',
    statusLabel: 'Đổi/Trả',
    statusColor: '#ec4899',
    createdAt: '2024-01-05T13:10:00',
    updatedAt: '2024-01-12T09:30:00',
    items: [
      { productId: 6, productName: 'Đồng hồ thông minh FitWatch S2 màn AMOLED', productIcon: 'watch', productTone: 'slate', quantity: 1, price: 1250000, discountPercent: 10, reviewStatus: 'none' },
    ],
    subtotal: 1250000,
    shippingFee: 0,
    discount: 125000,
    total: 1125000,
    paymentMethod: 'ewallet',
    paymentStatus: 'refunded',
    shippingAddress: 'Nguyễn Văn A · 090 123 4567 · 123 Đường ABC, Phường 1, Quận 1, TP. Hồ Chí Minh',
    trackingNumber: 'RTN555666777',
    canCancel: false,
    canReorder: true,
    canReview: false,
  },
];

export default function MyOrdersPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<OrderStatus>('all');
  const [loading, setLoading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState<{ orderId: number; reason: string } | null>(null);

  // Simulate loading
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return MOCK_ORDERS;
    return MOCK_ORDERS.filter(o => o.status === activeTab);
  }, [activeTab]);

  const getStatusConfig = (status: Exclude<OrderStatus, 'all'>) => STATUS_CONFIG[status];

  const handleViewDetail = (orderId: number) => {
    navigate(`/orders/${orderId}`);
  };

  const handleCancelOrder = (orderId: number) => {
    setShowCancelModal({ orderId, reason: '' });
  };

  const handleConfirmCancel = async () => {
    if (!showCancelModal) return;
    setLoading(true);
    // TODO F27: Replace with actual API call: POST /orders/{id}/cancel
    // await apiPost(`/orders/${showCancelModal.orderId}/cancel`, { reason: showCancelModal.reason });
    await new Promise(r => setTimeout(r, 800));
    setShowCancelModal(null);
    setLoading(false);
    // In real app, would refetch or update local state
  };

  const handleReorder = (order: Order) => {
    // TODO F27: Add all items to cart and navigate to cart
    // const cartItems = order.items.map(item => ({ productId: item.productId, quantity: item.quantity }));
    // await apiPost('/cart/bulk-add', { items: cartItems });
    navigate('/cart', { state: { reorderItems: order.items.map(i => ({ productId: i.productId, quantity: i.quantity })) } });
  };

  const handleReview = (order: Order) => {
    const reviewableItems = order.items.filter(i => i.reviewStatus === 'pending');
    if (reviewableItems.length > 0) {
      navigate(`/orders/${order.id}/review`, { state: { items: reviewableItems } });
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const formatDateOnly = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="sf-my-orders-page">
        <div className="sf-container">
          <div className="sf-orders-skeleton">
            <div className="sf-skeleton-title"></div>
            <div className="sf-skeleton-tabs"></div>
            <div className="sf-skeleton-card"></div>
            <div className="sf-skeleton-card"></div>
            <div className="sf-skeleton-card"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="sf-my-orders-page">
      <div className="sf-container">
        <header className="sf-page-header">
          <h1 className="sf-page-title">Đơn hàng của tôi</h1>
          <p className="sf-page-subtitle">Theo dõi và quản lý các đơn hàng đã đặt</p>
        </header>

        {/* Status Tabs */}
        <nav className="sf-status-tabs" role="tablist" aria-label="Lọc đơn hàng theo trạng thái">
          {STATUS_TABS.map(tab => {
            const count = tab.key === 'all' ? MOCK_ORDERS.length : MOCK_ORDERS.filter(o => o.status === tab.key).length;
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={activeTab === tab.key}
                className={`sf-status-tab ${activeTab === tab.key ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                <span className="sf-tab-count">{count}</span>
              </button>
            );
          })}
        </nav>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="sf-empty-state">
            <div className="sf-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <h2 className="sf-empty-title">
              {activeTab === 'all' ? 'Bạn chưa có đơn hàng nào' : `Không có đơn hàng ${STATUS_TABS.find(t => t.key === activeTab)?.label.toLowerCase()}`}
            </h2>
            <p className="sf-empty-desc">
              {activeTab === 'all'
                ? 'Hãy bắt đầu mua sắm để có đơn hàng đầu tiên nhé!'
                : 'Đơn hàng ở trạng thái này sẽ hiển thị ở đây khi có.'}
            </p>
            {activeTab === 'all' && (
              <a href="/" className="sf-btn-primary">
                Tiếp tục mua sắm
              </a>
            )}
          </div>
        ) : (
          <div className="sf-orders-list" role="list">
            {filteredOrders.map(order => {
              const statusConfig = getStatusConfig(order.status);
              const showTracking = order.trackingNumber && (order.status === 'shipping' || order.status === 'delivered');
              const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

              return (
                <article key={order.id} className="sf-order-card" role="listitem">
                  <header className="sf-order-header">
                    <div className="sf-order-code-group">
                      <span className="sf-order-code">Mã đơn: <strong>{order.code}</strong></span>
                      <span className="sf-order-date">Đặt lúc {formatDate(order.createdAt)}</span>
                    </div>
                    <span className="sf-order-status" style={{ '--status-color': statusConfig.color } as React.CSSProperties}>
                      {order.statusLabel}
                    </span>
                  </header>

                  <div className="sf-order-items">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <div key={`${order.id}-${idx}`} className="sf-order-item">
                        <div className="sf-order-item-thumb {item.productTone}">
                          {renderProductGraphic(item.productIcon)}
                        </div>
                        <div className="sf-order-item-info">
                          <span className="sf-order-item-name">{item.productName}</span>
                          <div className="sf-order-item-meta">
                            <span className="sf-order-item-qty">× {item.quantity}</span>
                            <span className="sf-order-item-price">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="sf-order-item-more">
                        <button type="button" className="sf-btn-link" onClick={() => handleViewDetail(order.id)}>
                          +{order.items.length - 3} sản phẩm khác
                        </button>
                      </div>
                    )}
                  </div>

                  <footer className="sf-order-footer">
                    <div className="sf-order-summary">
                      <div className="sf-summary-row">
                        <span>Tạm tính ({itemCount} sản phẩm)</span>
                        <span>{formatPrice(order.subtotal)}</span>
                      </div>
                      {order.discount > 0 && (
                        <div className="sf-summary-row sf-discount-row">
                          <span>Giảm giá</span>
                          <span>-{formatPrice(order.discount)}</span>
                        </div>
                      )}
                      {order.shippingFee > 0 && (
                        <div className="sf-summary-row">
                          <span>Phí ship</span>
                          <span>{formatPrice(order.shippingFee)}</span>
                        </div>
                      )}
                      <div className="sf-summary-row sf-total-row">
                        <span>Thành tiền</span>
                        <strong>{formatPrice(order.total)}</strong>
                      </div>
                    </div>

                    <div className="sf-order-actions">
                      <button
                        type="button"
                        className="sf-btn-secondary"
                        onClick={() => handleViewDetail(order.id)}
                      >
                        Xem chi tiết
                      </button>

                      {order.canCancel && (
                        <button
                          type="button"
                          className="sf-btn-danger"
                          onClick={() => handleCancelOrder(order.id)}
                        >
                          Hủy đơn hàng
                        </button>
                      )}

                      {order.canReorder && (
                        <button
                          type="button"
                          className="sf-btn-ghost"
                          onClick={() => handleReorder(order)}
                        >
                          Mua lại
                        </button>
                      )}

                      {order.canReview && (
                        <button
                          type="button"
                          className="sf-btn-primary"
                          onClick={() => handleReview(order)}
                        >
                          Đánh giá
                        </button>
                      )}
                    </div>
                  </footer>

                  {/* Expandable Details */}
                  <details className="sf-order-details">
                    <summary className="sf-details-toggle">
                      <span>Thông tin chi tiết</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </summary>
                    <div className="sf-details-content">
                      <div className="sf-details-grid">
                        <div className="sf-detail-group">
                          <h4 className="sf-detail-title">Địa chỉ giao hàng</h4>
                          <p className="sf-detail-value">{order.shippingAddress}</p>
                        </div>
                        <div className="sf-detail-group">
                          <h4 className="sf-detail-title">Thanh toán</h4>
                          <div className="sf-detail-value">
                            <span className="sf-payment-badge sf-payment-{order.paymentMethod}">
                              {order.paymentMethod === 'cod' ? 'Thanh toán khi nhận hàng (COD)' :
                               order.paymentMethod === 'bank' ? 'Chuyển khoản ngân hàng' : 'Ví điện tử'}
                            </span>
                            <span className={`sf-payment-status sf-payment-${order.paymentStatus}`}>
                              {order.paymentStatus === 'paid' ? 'Đã thanh toán' :
                               order.paymentStatus === 'pending' ? 'Chờ thanh toán' : 'Đã hoàn tiền'}
                            </span>
                          </div>
                        </div>
                        {showTracking && (
                          <div className="sf-detail-group">
                            <h4 className="sf-detail-title">Vận đơn</h4>
                            <div className="sf-detail-value">
                              <span className="sf-tracking-code">{order.trackingNumber}</span>
                              {order.estimatedDelivery && (
                                <span className="sf-estimated-delivery">Dự kiến giao: {formatDateOnly(order.estimatedDelivery)}</span>
                              )}
                            </div>
                          </div>
                        )}
                        <div className="sf-detail-group">
                          <h4 className="sf-detail-title">Cập nhật gần nhất</h4>
                          <p className="sf-detail-value">{formatDate(order.updatedAt)}</p>
                        </div>
                      </div>
                    </div>
                  </details>
                </article>
              );
            })}
          </div>
        )}

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="sf-modal-overlay" onClick={() => setShowCancelModal(null)} role="dialog" aria-modal="true" aria-labelledby="cancel-modal-title">
            <div className="sf-modal" onClick={e => e.stopPropagation()}>
              <header className="sf-modal-header">
                <h3 id="cancel-modal-title" className="sf-modal-title">Hủy đơn hàng</h3>
                <button type="button" className="sf-modal-close" onClick={() => setShowCancelModal(null)} aria-label="Đóng">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </header>
              <div className="sf-modal-body">
                <p>Bạn có chắc chắn muốn hủy đơn hàng <strong>{MOCK_ORDERS.find(o => o.id === showCancelModal.orderId)?.code}</strong>?</p>
                <label className="sf-form-field">
                  <span className="sf-field-label">Lý do hủy <span className="sf-required">*</span></span>
                  <select
                    className="sf-select"
                    value={showCancelModal.reason}
                    onChange={e => setShowCancelModal({ ...showCancelModal, reason: e.target.value })}
                  >
                    <option value="">Chọn lý do</option>
                    <option value="changed_mind">Thay đổi ý định</option>
                    <option value="found_better_price">Tìm được giá tốt hơn</option>
                    <option value="delivery_too_slow">Giao hàng quá chậm</option>
                    <option value="wrong_address">Sai địa chỉ giao hàng</option>
                    <option value="other">Lý do khác</option>
                  </select>
                </label>
              </div>
              <footer className="sf-modal-footer">
                <button type="button" className="sf-btn-secondary" onClick={() => setShowCancelModal(null)}>
                  Giữ đơn hàng
                </button>
                <button
                  type="button"
                  className="sf-btn-danger"
                  onClick={handleConfirmCancel}
                  disabled={!showCancelModal.reason || loading}
                >
                  {loading ? 'Đang hủy...' : 'Xác nhận hủy'}
                </button>
              </footer>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}