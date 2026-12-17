import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { formatPrice, type StorefrontProduct } from '../../components/ProductGraphic';
import { MOCK_PRODUCTS, MOCK_VOUCHERS, type StorefrontVoucher } from '../../mocks/storefront';
import './CheckoutPage.css';

interface CartItem {
  product: StorefrontProduct;
  quantity: number;
}

interface ShippingAddress {
  id: number;
  name: string;
  phone: string;
  address: string;
  isDefault: boolean;
}

interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: string;
}

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
  icon: string;
}

const MOCK_CART_ITEMS: CartItem[] = [
  { product: MOCK_PRODUCTS[0], quantity: 2 }, // Kem chống nắng
  { product: MOCK_PRODUCTS[2], quantity: 1 }, // Son lì
  { product: MOCK_PRODUCTS[7], quantity: 3 }, // Serum Vitamin C
];

const MOCK_ADDRESSES: ShippingAddress[] = [
  {
    id: 1,
    name: 'Nguyễn Văn A',
    phone: '090 123 4567',
    address: '123 Đường ABC, Phường 1, Quận 1, TP. Hồ Chí Minh',
    isDefault: true,
  },
  {
    id: 2,
    name: 'Nguyễn Văn A',
    phone: '090 123 4567',
    address: '456 Đường XYZ, Phường 2, Quận 3, TP. Hồ Chí Minh',
    isDefault: false,
  },
];

const MOCK_SHIPPING_METHODS: ShippingMethod[] = [
  { id: 'standard', name: 'Giao hàng tiêu chuẩn', description: 'Giao trong 3-5 ngày làm việc', price: 25000, estimatedDays: '3-5 ngày' },
  { id: 'express', name: 'Giao hàng nhanh', description: 'Giao trong 1-2 ngày làm việc', price: 45000, estimatedDays: '1-2 ngày' },
  { id: 'same-day', name: 'Giao hàng hôm nay', description: 'Đặt trước 12h, giao cùng ngày', price: 75000, estimatedDays: 'Hôm nay' },
];

const MOCK_PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'cod', name: 'Thanh toán khi nhận hàng (COD)', description: 'Thanh toán tiền mặt khi nhận hàng', icon: '💵' },
  { id: 'bank', name: 'Chuyển khoản ngân hàng', description: 'Quét mã QR hoặc chuyển khoản', icon: '🏦' },
  { id: 'ewallet', name: 'Ví điện tử (Momo/ZaloPay)', description: 'Thanh toán qua ứng dụng ví điện tử', icon: '📱' },
];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Get cart from state (passed from CartPage) or use mock
  const state = location.state as { cartItems?: CartItem[]; appliedVoucher?: StorefrontVoucher | null } | null;
  const [cartItems] = useState<CartItem[]>(state?.cartItems ?? MOCK_CART_ITEMS);
  const [appliedVoucher, setAppliedVoucher] = useState<StorefrontVoucher | null>(state?.appliedVoucher ?? null);

  const [selectedAddressId, setSelectedAddressId] = useState<number>(1);
  const [selectedShippingId, setSelectedShippingId] = useState<string>('standard');
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('cod');
  const [voucherInput, setVoucherInput] = useState('');
  const [showVoucherList, setShowVoucherList] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    note: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const selectedShipping = MOCK_SHIPPING_METHODS.find(m => m.id === selectedShippingId)!;
  const shippingFee = appliedVoucher?.id === 'FREESHIP-25K' ? 0 : selectedShipping.price;

  let discount = 0;
  if (appliedVoucher) {
    if (appliedVoucher.id === 'VOUCHER-10') {
      discount = Math.min(Math.round(subtotal * 0.1), 50000);
    } else if (appliedVoucher.id === 'VOUCHER-30K') {
      discount = 30000;
    }
  }

  const total = subtotal - discount + shippingFee;
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Vui lòng nhập họ tên';
    if (!formData.email.trim()) newErrors.email = 'Vui lòng nhập email';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email không hợp lệ';
    if (!formData.phone.trim()) newErrors.phone = 'Vui lòng nhập số điện thoại';
    else if (!/^(0[3|5|7|8|9])+([0-9]{8})$/.test(formData.phone.replace(/\s/g, ''))) newErrors.phone = 'Số điện thoại không hợp lệ';
    if (!formData.note.trim()) {
      // Note is optional, but we can keep it
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      // TODO F23/F24: Replace with actual API call: POST /orders
      // await apiPost('/orders', { ...formData, cartItems, shippingMethod: selectedShippingId, paymentMethod: selectedPaymentId, voucher: appliedVoucher?.id });
      await new Promise(r => setTimeout(r, 1500));
      setSubmitSuccess(true);
      setTimeout(() => navigate('/orders', { replace: true }), 2000);
    } catch (err: unknown) {
      setErrors({ submit: err instanceof Error ? err.message : 'Đặt hàng thất bại' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVoucherApply = () => {
    const voucher = MOCK_VOUCHERS.find(v => v.id === voucherInput.toUpperCase());
    if (voucher) {
      setAppliedVoucher(voucher);
      setVoucherInput('');
      setShowVoucherList(false);
    }
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
  };

  if (submitSuccess) {
    return (
      <div className="sf-checkout-page">
        <div className="sf-container">
          <div className="sf-success-state">
            <div className="sf-success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2 className="sf-success-title">Đặt hàng thành công!</h2>
            <p className="sf-success-desc">Cảm ơn bạn đã mua hàng. Chúng tôi sẽ liên hệ xác nhận sớm nhất.</p>
            <p className="sf-success-note">Đang chuyển hướng đến trang đơn hàng...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="sf-checkout-page">
      <div className="sf-container">
        <header className="sf-checkout-header">
          <h1 className="sf-page-title">Thanh toán</h1>
          <p className="sf-page-subtitle">Kiểm tra thông tin và xác nhận đơn hàng</p>
        </header>

        {errors.submit && (
          <div className="sf-error-banner" role="alert">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{errors.submit}</span>
          </div>
        )}

        <div className="sf-checkout-layout">
          {/* Left: Form Sections */}
          <div className="sf-checkout-form">
            {/* Shipping Address */}
            <section className="sf-form-section" aria-labelledby="address-heading">
              <header className="sf-section-header">
                <h2 id="address-heading" className="sf-section-title">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Địa chỉ giao hàng
                </h2>
                <button className="sf-btn-link" type="button">Quản lý địa chỉ</button>
              </header>

              <div className="sf-address-options" role="radiogroup" aria-label="Chọn địa chỉ giao hàng">
                {MOCK_ADDRESSES.map(addr => (
                  <label key={addr.id} className={`sf-address-option ${selectedAddressId === addr.id ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="shipping-address"
                      value={String(addr.id)}
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="sf-radio-input"
                    />
                    <span className="sf-radio-custom" aria-hidden="true"></span>
                    <div className="sf-address-info">
                      <div className="sf-address-line">
                        <span className="sf-address-name">{addr.name}</span>
                        <span className="sf-address-phone">{addr.phone}</span>
                        {addr.isDefault && <span className="sf-badge-default">Mặc định</span>}
                      </div>
                      <p className="sf-address-detail">{addr.address}</p>
                    </div>
                  </label>
                ))}
                <button
                  type="button"
                  className="sf-address-add"
                  onClick={() => navigate('/profile/addresses')}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Thêm địa chỉ mới
                </button>
              </div>
            </section>

            {/* Contact Info */}
            <section className="sf-form-section" aria-labelledby="contact-heading">
              <h2 id="contact-heading" className="sf-section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                Thông tin liên hệ
              </h2>

              <div className="sf-form-grid">
                <div className="sf-form-field">
                  <label htmlFor="fullName" className="sf-field-label">Họ và tên <span className="sf-required">*</span></label>
                  <input
                    type="text"
                    id="fullName"
                    className={`sf-input ${errors.fullName ? 'sf-error' : ''}`}
                    placeholder="Nguyễn Văn A"
                    value={formData.fullName}
                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                    onBlur={() => validateForm()}
                    autoComplete="name"
                    disabled={submitting}
                    aria-invalid={errors.fullName ? 'true' : 'false'}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                  />
                  {errors.fullName && <p id="fullName-error" className="sf-field-error">{errors.fullName}</p>}
                </div>

                <div className="sf-form-field">
                  <label htmlFor="email" className="sf-field-label">Email <span className="sf-required">*</span></label>
                  <input
                    type="email"
                    id="email"
                    className={`sf-input ${errors.email ? 'sf-error' : ''}`}
                    placeholder="example@gmail.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    onBlur={() => validateForm()}
                    autoComplete="email"
                    disabled={submitting}
                    aria-invalid={errors.email ? 'true' : 'false'}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                  {errors.email && <p id="email-error" className="sf-field-error">{errors.email}</p>}
                </div>

                <div className="sf-form-field">
                  <label htmlFor="phone" className="sf-field-label">Số điện thoại <span className="sf-required">*</span></label>
                  <input
                    type="tel"
                    id="phone"
                    className={`sf-input ${errors.phone ? 'sf-error' : ''}`}
                    placeholder="090 123 4567"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    onBlur={() => validateForm()}
                    autoComplete="tel"
                    disabled={submitting}
                    aria-invalid={errors.phone ? 'true' : 'false'}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                  />
                  {errors.phone && <p id="phone-error" className="sf-field-error">{errors.phone}</p>}
                </div>

                <div className="sf-form-field sf-full-width">
                  <label htmlFor="note" className="sf-field-label">Ghi chú cho đơn hàng</label>
                  <textarea
                    id="note"
                    className="sf-textarea"
                    placeholder="Yêu cầu đặc biệt về giao hàng, đóng gói..."
                    value={formData.note}
                    onChange={e => setFormData({ ...formData, note: e.target.value })}
                    rows={3}
                    disabled={submitting}
                  />
                </div>
              </div>
            </section>

            {/* Shipping Method */}
            <section className="sf-form-section" aria-labelledby="shipping-heading">
              <h2 id="shipping-heading" className="sf-section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                  <path d="M21 12c0 4.42-3.58 8-8 8-1.79 0-3.45-.65-4.76-1.73l-1.27-.83c-.53-.34-1.2-.34-1.73 0l-1.15.73A7.97 7.97 0 0 1 3 12c0-4.42 3.58-8 8-8 1.48 0 2.86.44 4.06 1.19l1.2.82c.53.36 1.2.36 1.73 0l1.3-.82A7.93 7.93 0 0 1 21 12z" />
                </svg>
                Phương thức vận chuyển
              </h2>

              <div className="sf-shipping-options" role="radiogroup" aria-label="Chọn phương thức vận chuyển">
                {MOCK_SHIPPING_METHODS.map(method => {
                  const isFree = appliedVoucher?.id === 'FREESHIP-25K';
                  const displayPrice = isFree && method.id === 'standard' ? 0 : method.price;
                  return (
                    <label key={method.id} className={`sf-shipping-option ${selectedShippingId === method.id ? 'is-selected' : ''}`}>
                      <input
                        type="radio"
                        name="shipping-method"
                        value={method.id}
                        checked={selectedShippingId === method.id}
                        onChange={() => setSelectedShippingId(method.id)}
                        className="sf-radio-input"
                      />
                      <span className="sf-radio-custom" aria-hidden="true"></span>
                      <div className="sf-shipping-info">
                        <div className="sf-shipping-main">
                          <span className="sf-shipping-name">{method.name}</span>
                          <span className="sf-shipping-desc">{method.description}</span>
                        </div>
                        <div className="sf-shipping-meta">
                          <span className="sf-shipping-time">{method.estimatedDays}</span>
                          <span className="sf-shipping-price">
                            {isFree && method.id === 'standard' ? (
                              <span className="sf-free-ship">Miễn phí vận chuyển</span>
                            ) : (
                              formatPrice(displayPrice)
                            )}
                          </span>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Payment Method */}
            <section className="sf-form-section" aria-labelledby="payment-heading">
              <h2 id="payment-heading" className="sf-section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
                Phương thức thanh toán
              </h2>

              <div className="sf-payment-options" role="radiogroup" aria-label="Chọn phương thức thanh toán">
                {MOCK_PAYMENT_METHODS.map(method => (
                  <label key={method.id} className={`sf-payment-option ${selectedPaymentId === method.id ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment-method"
                      value={method.id}
                      checked={selectedPaymentId === method.id}
                      onChange={() => setSelectedPaymentId(method.id)}
                      className="sf-radio-input"
                    />
                    <span className="sf-radio-custom" aria-hidden="true"></span>
                    <div className="sf-payment-info">
                      <div className="sf-payment-icon" aria-hidden="true">{method.icon}</div>
                      <div className="sf-payment-details">
                        <span className="sf-payment-name">{method.name}</span>
                        <span className="sf-payment-desc">{method.description}</span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </section>

            {/* Voucher */}
            <section className="sf-form-section" aria-labelledby="voucher-heading">
              <h2 id="voucher-heading" className="sf-section-title">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21.39 11.24a1 1 0 0 0-1.41 0l-2.3 2.3a1 1 0 0 0 0 1.41l4.24 4.24a1 1 0 0 0 1.41 0l4.24-4.24a1 1 0 0 0 0-1.41l-2.3-2.3a1 1 0 0 0-1.41 0z" />
                  <path d="M3 12h18" />
                </svg>
                Voucher & Mã giảm giá
              </h2>

              {appliedVoucher ? (
                <div className="sf-applied-voucher">
                  <div className="sf-voucher-badge sf-tone-{appliedVoucher.tone}">
                    {appliedVoucher.title}
                  </div>
                  <span className="sf-voucher-condition">{appliedVoucher.condition} · HSD: {appliedVoucher.expiry}</span>
                  <button className="sf-voucher-remove" onClick={handleRemoveVoucher} aria-label="Xóa voucher" disabled={submitting}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="sf-voucher-input-group">
                  <div className="sf-voucher-input-wrapper">
                    <input
                      type="text"
                      className="sf-voucher-input"
                      placeholder="Nhập mã voucher"
                      value={voucherInput}
                      onChange={e => setVoucherInput(e.target.value.toUpperCase())}
                      onFocus={() => setShowVoucherList(true)}
                      onBlur={() => setTimeout(() => setShowVoucherList(false), 200)}
                      aria-label="Mã voucher"
                      autoComplete="off"
                      disabled={submitting}
                    />
                    <button className="sf-btn-apply" onClick={handleVoucherApply} disabled={!voucherInput.trim() || submitting}>
                      Áp dụng
                    </button>
                  </div>

                  {showVoucherList && voucherInput && (
                    <ul className="sf-voucher-suggestions" role="listbox">
                      {MOCK_VOUCHERS
                        .filter(v => v.id.includes(voucherInput.toUpperCase()))
                        .map(voucher => (
                          <li
                            key={voucher.id}
                            className={`sf-voucher-suggestion sf-tone-${voucher.tone}`}
                            role="option"
                            onClick={() => {
                              setVoucherInput(voucher.id);
                              handleVoucherApply();
                            }}
                          >
                            <span className="sf-suggest-title">{voucher.title}</span>
                            <span className="sf-suggest-condition">{voucher.condition} · HSD: {voucher.expiry}</span>
                          </li>
                        ))}
                    </ul>
                  )}

                  <p className="sf-voucher-hint">Hoặc chọn từ voucher có sẵn:</p>
                  <div className="sf-voucher-chips">
                    {MOCK_VOUCHERS.map(voucher => (
                      <button
                        key={voucher.id}
                        className={`sf-voucher-chip sf-tone-${voucher.tone}`}
                        onClick={() => {
                          setVoucherInput(voucher.id);
                          handleVoucherApply();
                        }}
                        type="button"
                        disabled={submitting}
                      >
                        {voucher.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Submit Button */}
            <div className="sf-submit-actions">
              <button type="button" className="sf-btn-secondary sf-btn-block" onClick={() => navigate('/cart')}>
                Quay lại giỏ hàng
              </button>
              <button type="submit" className="sf-btn-primary sf-btn-block" form="checkout-form" disabled={submitting}>
                {submitting ? (
                  <>
                    <svg className="sf-spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                      <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                    </svg>
                    Đang xử lý...
                  </>
                ) : (
                  `Đặt hàng - ${formatPrice(total)}`
                )}
              </button>
            </div>
          </div>

          {/* Right: Order Summary */}
          <aside className="sf-checkout-summary" aria-labelledby="summary-heading">
            <h2 id="summary-heading" className="sf-summary-title">Tóm tắt đơn hàng</h2>

            <div className="sf-summary-items">
              {cartItems.map(item => (
                <div key={item.product.id} className="sf-summary-item">
                  <div className="sf-summary-item-info">
                    <span className="sf-summary-item-name">{item.product.name}</span>
                    <span className="sf-summary-item-qty">× {item.quantity}</span>
                  </div>
                  <span className="sf-summary-item-price">{formatPrice(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="sf-summary-divider"></div>

            <div className="sf-summary-rows">
              <div className="sf-summary-row">
                <span>Tạm tính ({totalItems} sản phẩm)</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              {appliedVoucher && discount > 0 && (
                <div className="sf-summary-row sf-discount-row">
                  <span>
                    <span className="sf-voucher-label">Giảm giá</span>
                    <span className="sf-applied-code">({appliedVoucher.title})</span>
                  </span>
                  <span className="sf-discount-amount">-{formatPrice(discount)}</span>
                </div>
              )}

              {appliedVoucher && appliedVoucher.id === 'FREESHIP-25K' && (
                <div className="sf-summary-row sf-discount-row">
                  <span>
                    <span className="sf-voucher-label">Phí vận chuyển</span>
                    <span className="sf-applied-code">({appliedVoucher.title})</span>
                  </span>
                  <span className="sf-discount-amount">Miễn phí</span>
                </div>
              )}

              {!appliedVoucher || appliedVoucher.id !== 'FREESHIP-25K' ? (
                <div className="sf-summary-row">
                  <span>Phí vận chuyển</span>
                  <span>{shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}</span>
                </div>
              ) : null}

              <div className="sf-summary-row sf-total-row">
                <span>Tổng thanh toán</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <p className="sf-secure-note">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              Thanh toán an toàn, bảo mật thông tin
            </p>
          </aside>
        </div>

        <form id="checkout-form" onSubmit={handleSubmit} style={{ display: 'none' }} />
      </div>
    </section>
  );
}