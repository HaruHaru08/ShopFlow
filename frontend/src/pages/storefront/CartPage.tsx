import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './CartPage.css';

export default function CartPage() {
  const [items, setItems] = useState<Array<{
    id: number;
    productName: string;
    productImage: string;
    price: number;
    quantity: number;
  }>>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        // TODO: Replace with actual API call: GET /cart
        // const res = await apiGet('/cart');
        // Mock data:
        const mockItems = [
          {
            id: 1,
            productName: 'Áo thun cotton Organic',
            productImage: '/assets/figma/product-1.svg',
            price: 150000,
            quantity: 1,
          },
          {
            id: 2,
            productName: 'Quần jeans slim fit',
            productImage: '/assets/figma/product-2.svg',
            price: 250000,
            quantity: 2,
          },
        ];
        setItems(mockItems);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy giỏ hàng thất bại'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, []);

  if (loading) {
    return <div><p>Đang tải giỏ hàng...</p></div>;
  }

  if (error) {
    return <div><p style={{ color: 'red' }}>{error}</p></div>;
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <section className="cart-page">
      <div className="cart-container">
        <h1>Giỏ hàng của tôi</h1>

        {items.length === 0 && (
          <p>Giỏ hàng đang trống</p>
        )}

        {items.length > 0 && (
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <img
                  src={item.productImage}
                  alt={item.productName}
                  className="cart-item-image"
                />
                <div className="cart-item-details">
                  <h3 className="cart-item-name">{item.productName}</h3>
                  <p className="cart-item-price">
                    {item.price.toLocaleString('vi-VN')} ₫ × {item.quantity}
                  </p>
                </div>
                <div className="cart-item-actions">
                  <button className="cart-item-remove">Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="cart-summary">
          <div className="summary-row">
            <span>Tổng cộng</span>
            <span>{subtotal.toLocaleString('vi-VN')} ₫</span>
          </div>
          <div className="summary-row">
            <span>Phí ship</span>
            <span>0 ₫</span>
          </div>
          <div className="summary-row total-row">
            <span>Tổng</span>
            <span>
              {(subtotal + 0).toLocaleString('vi-VN')} ₫
            </span>
          </div>
        </div>

        <div className="cart-actions">
          <Link to="/checkout" className="checkout-btn">
            Thanh toán
          </Link>
          <button className="continue-shopping">
            Tiếp tục mua hàng
          </button>
        </div>
      </div>
    </section>
  );
}