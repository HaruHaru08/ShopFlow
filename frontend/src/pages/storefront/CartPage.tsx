import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { renderProductGraphic, formatPrice, type StorefrontProduct } from '../../components/ProductGraphic';
import { MOCK_PRODUCTS, MOCK_VOUCHERS, type StorefrontVoucher } from '../../mocks/storefront';
import './CartPage.css';

interface CartItem {
  product: StorefrontProduct;
  quantity: number;
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appliedVoucher, setAppliedVoucher] = useState<StorefrontVoucher | null>(null);
  const [voucherInput, setVoucherInput] = useState('');
  const [selectedAddressId, setSelectedAddressId] = useState<number>(1);
  const [showVoucherList, setShowVoucherList] = useState(false);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        // TODO F22: Replace with actual API call: GET /cart
        // const res = await apiGet('/cart');
        // Mock data: map MOCK_PRODUCTS to cart items with quantities
        const mockItems: CartItem[] = [
          { product: MOCK_PRODUCTS[0], quantity: 2 }, // Kem chống nắng
          { product: MOCK_PRODUCTS[2], quantity: 1 }, // Son lì
          { product: MOCK_PRODUCTS[7], quantity: 3 }, // Serum Vitamin C
        ];
        setItems(mockItems);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Lấy giỏ hàng thất bại');
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, []);

  if (loading) {
    return (
      <div className="sf-cart-page">
        <div className="sf-cart-skeleton">
          <div className="sf-skeleton-title"></div>
          <div className="sf-skeleton-item"></div>
          <div className="sf-skeleton-item"></div>
          <div className="sf-skeleton-summary"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="sf-cart-page">
        <div className="sf-error-state">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  // Calculate discount from voucher
  let discount = 0;
  let shippingFee = 0;
  if (appliedVoucher) {
    if (appliedVoucher.id === 'VOUCHER-10') {
      discount = Math.min(Math.round(subtotal * 0.1), 50000);
    } else if (appliedVoucher.id === 'VOUCHER-30K') {
      discount = 30000;
    } else if (appliedVoucher.id === 'FREESHIP-25K') {
      shippingFee = 0; // Free shipping handled separately
    }
  } else {
    shippingFee = subtotal >= 300000 ? 0 : 25000;
  }

  const total = subtotal - discount + shippingFee;

  const handleQuantityChange = (productId: number, delta: number) => {
    setItems(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        // Check stock
        if (item.product.outOfStock && newQty > 0) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleRemoveItem = (productId: number) => {
    setItems(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleApplyVoucher = () => {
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

  if (items.length === 0) {
    return (
      <div className="sf-cart-page">
        <div className="sf-empty-cart">
          <div className="sf-empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </div>
          <h2 className="sf-empty-title">Giỏ hàng đang trống</h2>
          <p className="sf-empty-desc">Hãy thêm sản phẩm yêu thích vào giỏ hàng nhé!</p>
          <Link to="/" className="sf-btn-primary">
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="sf-cart-page">
      <div className="sf-container">
        <h1 className="sf-page-title">Giỏ hàng của tôi</h1>

        <div className="sf-cart-layout">
          {/* Left: Cart Items */}
          <div className="sf-cart-items-section">
            <ul className="sf-cart-items" role="list">
              {items.map(item => {
                const product = item.product;
                const lineTotal = product.price * item.quantity;
                const isOutOfStock = product.outOfStock;

                return (
                  <li key={product.id} className="sf-cart-item">
                    <div className="sf-cart-item-thumb {product.tone}">
                      {renderProductGraphic(product.icon)}
                    </div>

                    <div className="sf-cart-item-info">
                      <h3 className="sf-cart-item-name">{product.name}</h3>
                      <div className="sf-cart-item-meta">
                        <span className="sf-cart-item-price">{formatPrice(product.price)}</span>
                        {product.discountPercent && (
                          <span className="sf-badge-discount">-{product.discountPercent}%</span>
                        )}
                        {isOutOfStock && (
                          <span className="sf-badge-stock">Hết hàng</span>
                        )}
                      </div>

                      <div className="sf-cart-item-actions">
                        <div className="sf-qty-stepper" role="group" aria-label={`Số lượng ${product.name}`}>
                          <button
                            className="sf-qty-btn"
                            onClick={() => handleQuantityChange(product.id, -1)}
                            disabled={item.quantity <= 1 || isOutOfStock}
                            aria-label="Giảm số lượng"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                          </button>
                          <span className="sf-qty-value" aria-live="polite">{item.quantity}</span>
                          <button
                            className="sf-qty-btn"
                            onClick={() => handleQuantityChange(product.id, 1)}
                            disabled={isOutOfStock}
                            aria-label="Tăng số lượng"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <line x1="12" y1="5" x2="12" y2="19" />
                              <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                          </button>
                        </div>

                        <button
                          className="sf-btn-remove"
                          onClick={() => handleRemoveItem(product.id)}
                          disabled={isOutOfStock}
                          aria-label={`Xóa ${product.name} khỏi giỏ hàng`}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <div className="sf-cart-item-total">
                      <span className="sf-line-total">{formatPrice(lineTotal)}</span>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Voucher Section */}
            <div className="sf-voucher-section">
              {appliedVoucher ? (
                <div className="sf-applied-voucher">
                  <div className="sf-voucher-badge sf-tone-{appliedVoucher.tone}">
                    {appliedVoucher.title}
                  </div>
                  <span className="sf-voucher-condition">{appliedVoucher.condition} · HSD: {appliedVoucher.expiry}</span>
                  <button className="sf-voucher-remove" onClick={handleRemoveVoucher} aria-label="Xóa voucher">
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
                    />
                    <button className="sf-btn-apply" onClick={handleApplyVoucher} disabled={!voucherInput.trim()}>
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
                            className="sf-voucher-suggestion sf-tone-{voucher.tone}"
                            role="option"
                            onClick={() => {
                              setVoucherInput(voucher.id);
                              handleApplyVoucher();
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
                        className="sf-voucher-chip sf-tone-{voucher.tone}"
                        onClick={() => {
                          setVoucherInput(voucher.id);
                          handleApplyVoucher();
                        }}
                        type="button"
                      >
                        {voucher.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Address Selection */}
            <div className="sf-address-section">
              <h3 className="sf-section-title">Địa chỉ giao hàng</h3>
              <div className="sf-address-options" role="radiogroup" aria-label="Chọn địa chỉ giao hàng">
                <label className="sf-address-option {selectedAddressId === 1 ? 'is-selected' : ''}">
                  <input
                    type="radio"
                    name="shipping-address"
                    value="1"
                    checked={selectedAddressId === 1}
                    onChange={() => setSelectedAddressId(1)}
                    className="sf-radio-input"
                  />
                  <span className="sf-radio-custom" aria-hidden="true"></span>
                  <div className="sf-address-info">
                    <div className="sf-address-line">
                      <span className="sf-address-name">Nguyễn Văn A</span>
                      <span className="sf-address-phone">090 123 4567</span>
                      <span className="sf-badge-default">Mặc định</span>
                    </div>
                    <p className="sf-address-detail">123 Đường ABC, Phường 1, Quận 1, TP. Hồ Chí Minh</p>
                  </div>
                </label>
                <label className="sf-address-option {selectedAddressId === 2 ? 'is-selected' : ''}">
                  <input
                    type="radio"
                    name="shipping-address"
                    value="2"
                    checked={selectedAddressId === 2}
                    onChange={() => setSelectedAddressId(2)}
                    className="sf-radio-input"
                  />
                  <span className="sf-radio-custom" aria-hidden="true"></span>
                  <div className="sf-address-info">
                    <div className="sf-address-line">
                      <span className="sf-address-name">Nguyễn Văn A</span>
                      <span className="sf-address-phone">090 123 4567</span>
                    </div>
                    <p className="sf-address-detail">456 Đường XYZ, Phường 2, Quận 3, TP. Hồ Chí Minh</p>
                  </div>
                </label>
                <button className="sf-address-add" type="button">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Thêm địa chỉ mới
                </button>
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <aside className="sf-cart-summary" aria-labelledby="summary-title">
            <h2 id="summary-title" className="sf-summary-title">Tóm tắt đơn hàng</h2>

            <div className="sf-summary-rows">
              <div className="sf-summary-row">
                <span>Tạm tính ({items.reduce((sum, i) => sum + i.quantity, 0)} sản phẩm)</span>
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
                    <span className="sf-voucher-label">Phí ship</span>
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

            <div className="sf-summary-actions">
              <Link to="/checkout" className="sf-btn-primary sf-btn-block">
                Thanh toán
              </Link>
              <button className="sf-btn-secondary sf-btn-block" onClick={() => window.history.back()}>
                Tiếp tục mua sắm
              </button>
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
      </div>
    </section>
  );
}