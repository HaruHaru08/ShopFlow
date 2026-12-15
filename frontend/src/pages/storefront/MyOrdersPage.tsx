import { useState, useEffect } from 'react';
import './MyOrdersPage.css';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Array<{
    id: number;
    code: string;
    customer: string;
    total: number;
    status: string;
    createdAt: string;
    items: Array<{
      productName: string;
      quantity: number;
      price: number;
    }>;
  }>>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        // TODO F27: Replace with actual API call: GET /orders/my
        // const res = await apiGet('/orders/my');
        // Mock data:
        const mockOrders = [
          {
            id: 1,
            code: 'SHF-202401001',
            customer: 'Nguyễn Văn A',
            total: 250000,
            status: 'delivered',
            createdAt: '2024-01-15',
            items: [
              { productName: 'Áo thun cotton', quantity: 1, price: 150000 },
              { productName: 'Quần jeans slim', quantity: 1, price: 250000 },
            ],
          },
          {
            id: 2,
            code: 'SHF-202401015',
            customer: 'Trần Thị B',
            total: 180000,
            status: 'shipped',
            createdAt: '2024-01-18',
            items: [
              { productName: 'Giày sneaker', quantity: 1, price: 350000 },
            ],
          },
          {
            id: 3,
            code: 'SHF-202401022',
            customer: 'Lê Văn C',
            total: 320000,
            status: 'pending',
            createdAt: '2024-01-20',
            items: [
              { productName: 'Áo thun cotton', quantity: 2, price: 150000 },
            ],
          },
        ];
        setOrders(mockOrders);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy đơn hàng của tôi thất bại'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return <div><p>Đang tải đơn hàng...</p></div>;
  }

  if (error) {
    return <div><p style={{ color: 'red' }}>{error}</p></div>;
  }

  return (
    <section className="my-orders-page">
      <div className="my-orders-container">
        <h1>Đơn hàng của tôi</h1>

        {orders.length === 0 && (
          <p>Bạn chưa có đơn hàng nào</p>
        )}

        {orders.length > 0 && (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <span className="order-code">Mã đơn: {order.code}</span>
                  <span className="order-status">
                    {order.status}
                  </span>
                </div>

                <div className="order-customer">
                  Khách: {order.customer}
                </div>

                <div className="order-items">
                  <h4>Sản phẩm ({order.items.length} sản phẩm)</h4>
                  {order.items.map((item) => (
                    <div key={item.productName} className="order-item">
                      <span className="order-product">
                        {item.productName}
                      </span>
                      <span className="order-quantity">
                        × {item.quantity}
                      </span>
                      <span className="order-price">
                        {item.price.toLocaleString('vi-VN')} ₫
                      </span>
                    </div>
                  ))}
                </div>

                <div className="order-total">
                  <span>Tổng cộng</span>
                  <strong>
                    {order.total.toLocaleString('vi-VN')} ₫
                  </strong>
                </div>

                <div className="order-meta">
                  <span>
                    {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}