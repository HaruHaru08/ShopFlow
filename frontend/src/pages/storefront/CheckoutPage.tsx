import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CheckoutPage.css';

export default function CheckoutPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      // await apiPost('/cart/checkout', form);
      alert('Đặt hàng thành công!');
      navigate('/');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Đặt hàng thất bại';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="checkout-page">
      <div className="checkout-container">
        <h1>Thanh toán</h1>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="checkout-form">
          <div className="form-field">
            <label htmlFor="fullName" className="field-label">
              Họ tên
            </label>
            <div className="input-wrapper">
              <div className="input-field">
                <input
                  id="fullName"
                  type="text"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })}
                  placeholder="Họ và tên đầy đủ"
                  className="input"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="email" className="field-label">
              Email
            </label>
            <div className="input-wrapper">
              <div className="input-field">
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="example@example.com"
                  className="input"
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="phone" className="field-label">
              Số điện thoại
            </label>
            <div className="input-wrapper">
              <div className="input-field">
                <input
                  id="phone"
                  type="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="0912 345 678"
                  className="input"
                  disabled={loading}
                  autoComplete="phone"
                />
              </div>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="address" className="field-label">
              Địa chỉ giao hàng
            </label>
            <div className="input-wrapper">
              <div className="input-field">
                <input
                  id="address"
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Địa chỉ chi tiết"
                  className="input"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          <div className="form-options">
            <label className="remember-me">
              <input type="checkbox" disabled={loading} className="checkbox" />
              <span className="remember-text">
                Lưu thông tin này cho lần mua tiếp theo
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? 'Đang xử lý...' : 'Đặt hàng'}
          </button>
        </form>

        <div className="checkout-summary">
          <h3>Tổng kết đơn</h3>
          <div className="summary-info">
            <span>Số lượng sản phẩm</span>
            <span>3 món hàng</span>
          </div>
          <div className="summary-info">
            <span>Tổng cộng</span>
            <span>750.000 ₫</span>
          </div>
          <div className="summary-info">
            <span>Phí ship</span>
            <span>0 ₫</span>
          </div>
        </div>
      </div>
    </section>
  );
}