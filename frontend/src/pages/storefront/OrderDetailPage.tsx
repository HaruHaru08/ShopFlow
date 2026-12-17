import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { renderProductGraphic, formatPrice, type StorefrontProduct } from '../../components/ProductGraphic';
import { type StorefrontVoucher } from '../../mocks/storefront';
import './OrderDetailPage.css';

type OrderStatus = 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled' | 'returned';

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
  status: OrderStatus;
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
  shippingAddress: {
    name: string;
    phone: string;
    fullAddress: string;
  };
  trackingNumber?: string;
  estimatedDelivery?: string;
  trackingHistory?: TrackingEvent[];
  appliedVoucher?: StorefrontVoucher | null;
  canCancel: boolean;
  canReorder: boolean;
  canReview: boolean;
  canReturn: boolean;
  cancelReason?: string;
  cancelledAt?: string;
}

interface TrackingEvent {
  time: string;
  status: string;
  description: string;
  location?: string;
  isCurrent: boolean;
}

const STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; icon: string }> = {
  pending: { label: 'Chờ xác nhận', color: '#f59e0b', icon: '⏳' },
  confirmed: { label: 'Đã xác nhận', color: '#3b82f6', icon: '✅' },
  shipping: { label: 'Đang giao hàng', color: '#8b5cf6', icon: '🚚' },
  delivered: { label: 'Đã giao', color: '#10b981', icon: '✅' },
  cancelled: { label: 'Đã hủy', color: '#ef4444', icon: '❌' },
  returned: { label: 'Đổi/Trả', color: '#ec4899', icon: '🔄' },
};

const PAYMENT_METHOD_LABELS: Record<'cod' | 'bank' | 'ewallet', string> = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  bank: 'Chuyển khoản ngân hàng',
  ewallet: 'Ví điện tử (Momo/ZaloPay)',
};

const PAYMENT_STATUS_LABELS: Record<'pending' | 'paid' | 'refunded', string> = {
  pending: 'Chờ thanh toán',
  paid: 'Đã thanh toán',
  refunded: 'Đã hoàn tiền',
};

const MOCK_ORDERS: Record<number, Order> = {
  1: {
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
    shippingAddress: {
      name: 'Nguyễn Văn A',
      phone: '090 123 4567',
      fullAddress: '123 Đường ABC, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    },
    trackingNumber: 'VNM123456789',
    estimatedDelivery: '2024-01-18',
    trackingHistory: [
      { time: '2024-01-15T10:35:00', status: 'pending', description: 'Đơn hàng đã được đặt', location: 'Hệ thống', isCurrent: false },
      { time: '2024-01-15T11:00:00', status: 'confirmed', description: 'Shop đã xác nhận đơn hàng', location: 'Lumina Beauty', isCurrent: false },
      { time: '2024-01-16T08:30:00', status: 'shipping', description: 'Đơn hàng đang được đóng gói', location: 'Kho Lumina Beauty', isCurrent: false },
      { time: '2024-01-16T14:00:00', status: 'shipping', description: 'Đơn hàng đã được chuyển cho đơn vị vận chuyển', location: 'Bưu cục Quận 1', isCurrent: false },
      { time: '2024-01-17T09:00:00', status: 'shipping', description: 'Đơn hàng đang trên đường giao', location: 'TP. Hồ Chí Minh', isCurrent: false },
      { time: '2024-01-18T14:20:00', status: 'delivered', description: 'Đơn hàng đã được giao thành công', location: 'Tại nơi nhận', isCurrent: true },
    ],
    appliedVoucher: { id: 'VOUCHER-10', title: 'Giảm 10% tối đa 50.000đ', condition: 'Đơn từ 200.000đ', expiry: '31/12/2026', tone: 'indigo' },
    canCancel: false,
    canReorder: true,
    canReview: true,
    canReturn: true,
  },
  2: {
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
    shippingAddress: {
      name: 'Nguyễn Văn A',
      phone: '090 123 4567',
      fullAddress: '456 Đường XYZ, Phường 12, Quận 3, TP. Hồ Chí Minh',
    },
    trackingNumber: 'VNM987654321',
    estimatedDelivery: '2024-01-20',
    trackingHistory: [
      { time: '2024-01-18T09:20:00', status: 'pending', description: 'Đơn hàng đã được đặt', location: 'Hệ thống', isCurrent: false },
      { time: '2024-01-18T10:00:00', status: 'confirmed', description: 'Shop đã xác nhận đơn hàng', location: 'TechZone VN', isCurrent: false },
      { time: '2024-01-19T08:00:00', status: 'shipping', description: 'Đơn hàng đã được chuyển cho đơn vị vận chuyển', location: 'Bưu cục Quận 3', isCurrent: true },
    ],
    appliedVoucher: { id: 'FREESHIP-25K', title: 'Freeship tối đa 25.000đ', condition: 'Đơn từ 150.000đ', expiry: '31/12/2026', tone: 'emerald' },
    canCancel: false,
    canReorder: false,
    canReview: false,
    canReturn: false,
  },
  3: {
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
    shippingAddress: {
      name: 'Nguyễn Văn A',
      phone: '090 123 4567',
      fullAddress: '123 Đường ABC, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    },
    estimatedDelivery: '2024-01-23',
    trackingHistory: [
      { time: '2024-01-20T14:50:00', status: 'pending', description: 'Đơn hàng đã được đặt', location: 'Hệ thống', isCurrent: false },
      { time: '2024-01-20T15:00:00', status: 'confirmed', description: 'Shop đã xác nhận đơn hàng', location: 'SportMax Store', isCurrent: true },
    ],
    canCancel: true,
    canReorder: false,
    canReview: false,
    canReturn: false,
  },
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const orderId = Number(id);
  const order = MOCK_ORDERS[orderId];

  const [activeTab, setActiveTab] = useState<'detail' | 'tracking' | 'review'>('detail');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!order) {
      navigate('/orders', { replace: true });
    }
  }, [order, navigate]);

  if (!order) {
    return null;
  }

  const statusConfig = STATUS_CONFIG[order.status];
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const formatDateOnly = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const handleCancelOrder = () => {
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    if (!cancelReason.trim()) return;
    setCancelling(true);
    try {
      // TODO F27: API POST /orders/{id}/cancel
      await new Promise(r => setTimeout(r, 1000));
      setMessage({ type: 'success', text: 'Hủy đơn hàng thành công' });
      setShowCancelModal(false);
      setCancelReason('');
      // In real app: navigate back or refresh
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Hủy đơn hàng thất bại' });
    } finally {
      setCancelling(false);
    }
  };

  const handleReorder = () => {
    // TODO F27: Add all items to cart
    navigate('/cart', { state: { reorderItems: order.items.map(i => ({ productId: i.productId, quantity: i.quantity })) } });
  };

  const handleReview = () => {
    const reviewableItems = order.items.filter(i => i.reviewStatus === 'pending');
    if (reviewableItems.length > 0) {
      navigate(`/orders/${orderId}/review`, { state: { items: reviewableItems } });
    }
  };

  const handleReturn = () => {
    navigate(`/orders/${orderId}/return`);
  };

  const copyTrackingNumber = () => {
    if (order.trackingNumber) {
      navigator.clipboard.writeText(order.trackingNumber);
      setMessage({ type: 'success', text: 'Đã sao chép mã vận đơn' });
    }
  };

  const getProgressSteps = () => {
    const steps: { key: OrderStatus; label: string; completed: boolean; current: boolean }[] = [
      { key: 'pending', label: 'Đặt hàng', completed: true, current: false },
      { key: 'confirmed', label: 'Xác nhận', completed: ['confirmed', 'shipping', 'delivered'].includes(order.status), current: order.status === 'confirmed' },
      { key: 'shipping', label: 'Vận chuyển', completed: ['shipping', 'delivered'].includes(order.status), current: order.status === 'shipping' },
      { key: 'delivered', label: 'Giao thành công', completed: order.status === 'delivered', current: order.status === 'delivered' },
    ];
    if (order.status === 'cancelled') {
      return [{ key: 'cancelled', label: 'Đã hủy', completed: true, current: true }];
    }
    if (order.status === 'returned') {
      return [...steps, { key: 'returned', label: 'Đổi/Trả', completed: true, current: true }];
    }
    return steps;
  };

  return (
    <section className="sf-order-detail-page">
      <div className="sf-container">
        {/* Back Button */}
        <button className="sf-back-btn" onClick={() => navigate(-1)} aria-label="Quay lại">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Quay lại đơn hàng
        </button>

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

        {/* Order Header */}
        <header className="sf-order-header">
          <div className="sf-order-header-main">
            <div className="sf-order-code-group">
              <h1 className="sf-order-code">Đơn hàng <strong>{order.code}</strong></h1>
              <span className="sf-order-date">Đặt lúc {formatDateTime(order.createdAt)}</span>
            </div>
            <div className="sf-order-status-badge" style={{ '--status-color': statusConfig.color } as React.CSSProperties}>
              <span className="sf-status-icon" aria-hidden="true">{statusConfig.icon}</span>
              <span className="sf-status-label">{order.statusLabel}</span>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="sf-progress-steps" role="list" aria-label="Tiến trình đơn hàng">
            {getProgressSteps().map((step, idx) => (
              <div key={step.key} className={`sf-progress-step ${step.completed ? 'completed' : ''} ${step.current ? 'current' : ''}`} role="listitem">
                <div className="sf-step-marker" style={{ '--step-color': step.completed || step.current ? statusConfig.color : 'var(--sf-border)' } as React.CSSProperties}>
                  {step.completed && <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>}
                </div>
                <div className="sf-step-line" style={{ '--line-color': idx < getProgressSteps().length - 1 && getProgressSteps()[idx + 1].completed ? statusConfig.color : 'var(--sf-border)' } as React.CSSProperties} />
                <span className="sf-step-label">{step.label}</span>
              </div>
            ))}
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="sf-detail-tabs" role="tablist" aria-label="Chi tiết đơn hàng">
          <button role="tab" aria-selected={activeTab === 'detail'} className={`sf-detail-tab ${activeTab === 'detail' ? 'is-active' : ''}`} onClick={() => setActiveTab('detail')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Chi tiết
          </button>
          {(order.trackingNumber || order.status === 'shipping' || order.status === 'delivered') && (
            <button role="tab" aria-selected={activeTab === 'tracking'} className={`sf-detail-tab ${activeTab === 'tracking' ? 'is-active' : ''}`} onClick={() => setActiveTab('tracking')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z" />
                <line x1="12" y1="12" x2="12" y2="12" />
              </svg>
              Theo dõi đơn hàng
            </button>
          )}
          {order.canReview && (
            <button role="tab" aria-selected={activeTab === 'review'} className={`sf-detail-tab ${activeTab === 'review' ? 'is-active' : ''}`} onClick={() => setActiveTab('review')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              Đánh giá
            </button>
          )}
        </nav>

        {/* Tab Panels */}
        {activeTab === 'detail' && (
          <div className="sf-detail-panel" role="tabpanel">
            <div className="sf-detail-grid">
              {/* Left: Items + Summary */}
              <div className="sf-detail-main">
                {/* Order Items */}
                <section className="sf-detail-section" aria-labelledby="items-heading">
                  <h2 id="items-heading" className="sf-section-title">Sản phẩm ({itemCount} món)</h2>
                  <div className="sf-items-list">
                    {order.items.map((item, idx) => (
                      <article key={`${orderId}-${idx}`} className="sf-detail-item">
                        <div className="sf-detail-item-thumb {item.productTone}">
                          {renderProductGraphic(item.productIcon)}
                        </div>
                        <div className="sf-detail-item-info">
                          <h3 className="sf-detail-item-name">{item.productName}</h3>
                          <div className="sf-detail-item-meta">
                            {item.discountPercent && (
                              <span className="sf-badge-discount">-{item.discountPercent}%</span>
                            )}
                            <span className="sf-detail-item-qty">× {item.quantity}</span>
                            <span className="sf-detail-item-price">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                          {order.status === 'delivered' && item.reviewStatus === 'pending' && (
                            <button className="sf-btn-review-item" onClick={handleReview}>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                              </svg>
                              Đánh giá sản phẩm này
                            </button>
                          )}
                          {order.status === 'delivered' && item.reviewStatus === 'completed' && (
                            <span className="sf-reviewed-badge">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                              </svg>
                              Đã đánh giá
                            </span>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Order Summary */}
                <section className="sf-detail-section" aria-labelledby="summary-heading">
                  <h2 id="summary-heading" className="sf-section-title">Tóm tắt thanh toán</h2>
                  <div className="sf-summary-box">
                    <div className="sf-summary-rows">
                      <div className="sf-summary-row">
                        <span>Tạm tính ({itemCount} sản phẩm)</span>
                        <span>{formatPrice(order.subtotal)}</span>
                      </div>
                      {order.discount > 0 && (
                        <div className="sf-summary-row sf-discount-row">
                          <span>
                            Giảm giá
                            {order.appliedVoucher && <span className="sf-applied-code"> ({order.appliedVoucher.title})</span>}
                          </span>
                          <span>-{formatPrice(order.discount)}</span>
                        </div>
                      )}
                      <div className="sf-summary-row">
                        <span>Phí vận chuyển</span>
                        <span>{order.shippingFee === 0 ? 'Miễn phí' : formatPrice(order.shippingFee)}</span>
                      </div>
                      <div className="sf-summary-row sf-total-row">
                        <span>Tổng thanh toán</span>
                        <strong>{formatPrice(order.total)}</strong>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* Right: Info Cards */}
              <aside className="sf-detail-sidebar">
                {/* Shipping Address */}
                <section className="sf-info-card" aria-labelledby="address-heading">
                  <h3 id="address-heading" className="sf-info-card-title">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    Địa chỉ giao hàng
                  </h3>
                  <address className="sf-shipping-address">
                    <p className="sf-address-name">{order.shippingAddress.name}</p>
                    <p className="sf-address-phone">{order.shippingAddress.phone}</p>
                    <p className="sf-address-full">{order.shippingAddress.fullAddress}</p>
                  </address>
                </section>

                {/* Payment Info */}
                <section className="sf-info-card" aria-labelledby="payment-heading">
                  <h3 id="payment-heading" className="sf-info-card-title">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                      <line x1="1" y1="10" x2="23" y2="10" />
                    </svg>
                    Thanh toán
                  </h3>
                  <div className="sf-payment-info">
                    <div className="sf-payment-method">
                      <span className="sf-payment-label">Phương thức</span>
                      <span className="sf-payment-value">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
                    </div>
                    <div className="sf-payment-status-badge sf-payment-{order.paymentStatus}">
                      {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                    </div>
                  </div>
                </section>

                {/* Tracking Info */}
                {order.trackingNumber && (
                  <section className="sf-info-card" aria-labelledby="tracking-heading">
                    <h3 id="tracking-heading" className="sf-info-card-title">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z" />
                      </svg>
                      Vận đơn
                    </h3>
                    <div className="sf-tracking-info">
                      <div className="sf-tracking-code-group">
                        <code className="sf-tracking-code">{order.trackingNumber}</code>
                        <button className="sf-btn-copy" onClick={copyTrackingNumber} aria-label="Sao chép mã vận đơn">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                          </svg>
                        </button>
                      </div>
                      {order.estimatedDelivery && (
                        <p className="sf-estimated-delivery">Dự kiến giao: <strong>{formatDateOnly(order.estimatedDelivery)}</strong></p>
                      )}
                      <a href={`https://www.ghn.vn/tracking/${order.trackingNumber}`} target="_blank" rel="noopener noreferrer" className="sf-btn-track">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                        Xem chi tiết trên trang vận chuyển
                      </a>
                    </div>
                  </section>
                )}

                {/* Cancel Reason */}
                {order.cancelReason && (
                  <section className="sf-info-card sf-cancel-info" aria-labelledby="cancel-heading">
                    <h3 id="cancel-heading" className="sf-info-card-title">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="15" y1="9" x2="9" y2="15" />
                        <line x1="9" y1="9" x2="15" y2="15" />
                      </svg>
                      Lý do hủy
                    </h3>
                    <p className="sf-cancel-reason">{order.cancelReason}</p>
                    {order.cancelledAt && (
                      <p className="sf-cancel-time">Đã hủy lúc {formatDateTime(order.cancelledAt)}</p>
                    )}
                  </section>
                )}

                {/* Actions */}
                <section className="sf-info-card sf-actions-card">
                  <div className="sf-action-buttons">
                    {order.canCancel && (
                      <button className="sf-btn-danger sf-btn-block" onClick={handleCancelOrder}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="15" y1="9" x2="9" y2="15" />
                          <line x1="9" y1="9" x2="15" y2="15" />
                        </svg>
                        Hủy đơn hàng
                      </button>
                    )}
                    {order.canReorder && (
                      <button className="sf-btn-secondary sf-btn-block" onClick={handleReorder}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <polyline points="1 4 1 10 7 10" />
                          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                        </svg>
                        Mua lại
                      </button>
                    )}
                    {order.canReturn && (
                      <button className="sf-btn-ghost sf-btn-block" onClick={handleReturn}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <polyline points="1 4 1 10 7 10" />
                          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                        </svg>
                        Yêu cầu đổi/trả
                      </button>
                    )}
                    <a href="/" className="sf-btn-link sf-btn-block">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 2 12v9a7 7 0 0 0 7 7c4 0 7.22-2.23 8.79-5.21" />
                      </svg>
                      Tiếp tục mua sắm
                    </a>
                  </div>
                </section>
              </aside>
            </div>
          </div>
        )}

        {activeTab === 'tracking' && (
          <div className="sf-detail-panel" role="tabpanel">
            <div className="sf-tracking-panel">
              {order.trackingHistory && order.trackingHistory.length > 0 ? (
                <div className="sf-timeline">
                  {order.trackingHistory.map((event) => (
                    <div key={event.time} className={`sf-timeline-item ${event.isCurrent ? 'current' : ''}`}>
                      <div className="sf-timeline-marker" style={{ '--marker-color': event.isCurrent ? statusConfig.color : 'var(--sf-border)' } as React.CSSProperties}>
                        {event.isCurrent && <div className="sf-timeline-pulse" style={{ '--pulse-color': statusConfig.color } as React.CSSProperties} />}
                      </div>
                      <div className="sf-timeline-content">
                        <div className="sf-timeline-header">
                          <span className="sf-timeline-status">{event.description}</span>
                          <time className="sf-timeline-time">{formatDateTime(event.time)}</time>
                        </div>
                        {event.location && (
                          <p className="sf-timeline-location">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            {event.location}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="sf-tracking-empty">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z" />
                  </svg>
                  <h3>Chưa có thông tin theo dõi</h3>
                  <p>Thông tin vận đơn sẽ cập nhật khi shop bàn giao cho đơn vị vận chuyển</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'review' && (
          <div className="sf-detail-panel" role="tabpanel">
            <div className="sf-review-panel">
              <div className="sf-review-intro">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                <h3>Đánh giá đơn hàng {order.code}</h3>
                <p>Chia sẻ trải nghiệm của bạn để người khác tham khảo nhé!</p>
              </div>
              <div className="sf-review-items">
                {order.items.filter(i => i.reviewStatus === 'pending').map((item, idx) => (
                  <article key={`${orderId}-review-${idx}`} className="sf-review-item">
                    <div className="sf-review-item-thumb {item.productTone}">
                      {renderProductGraphic(item.productIcon)}
                    </div>
                    <div className="sf-review-item-info">
                      <h4 className="sf-review-item-name">{item.productName}</h4>
                      <span className="sf-review-item-qty">× {item.quantity}</span>
                    </div>
                    <button className="sf-btn-primary" onClick={handleReview}>
                      Viết đánh giá
                    </button>
                  </article>
                ))}
                {order.items.filter(i => i.reviewStatus === 'completed').map((item, idx) => (
                  <article key={`${orderId}-reviewed-${idx}`} className="sf-review-item is-reviewed">
                    <div className="sf-review-item-thumb {item.productTone}">
                      {renderProductGraphic(item.productIcon)}
                    </div>
                    <div className="sf-review-item-info">
                      <h4 className="sf-review-item-name">{item.productName}</h4>
                      <span className="sf-review-item-qty">× {item.quantity}</span>
                    </div>
                    <span className="sf-reviewed-badge">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                        <polyline points="22 4 12 14.01 9 11.01" />
                      </svg>
                      Đã đánh giá
                    </span>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="sf-modal-overlay" onClick={() => setShowCancelModal(false)} role="dialog" aria-modal="true" aria-labelledby="cancel-modal-title">
            <div className="sf-modal" onClick={e => e.stopPropagation()}>
              <header className="sf-modal-header">
                <h3 id="cancel-modal-title" className="sf-modal-title">Hủy đơn hàng</h3>
                <button type="button" className="sf-modal-close" onClick={() => setShowCancelModal(false)} aria-label="Đóng">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </header>
              <div className="sf-modal-body">
                <p>Bạn có chắc chắn muốn hủy đơn hàng <strong>{order.code}</strong>?</p>
                <label className="sf-form-field">
                  <span className="sf-field-label">Lý do hủy <span className="sf-required">*</span></span>
                  <select
                    className="sf-select"
                    value={cancelReason}
                    onChange={e => setCancelReason(e.target.value)}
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
                <button type="button" className="sf-btn-secondary" onClick={() => setShowCancelModal(false)}>
                  Giữ đơn hàng
                </button>
                <button
                  type="button"
                  className="sf-btn-danger"
                  onClick={handleConfirmCancel}
                  disabled={!cancelReason.trim() || cancelling}
                >
                  {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
                </button>
              </footer>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}