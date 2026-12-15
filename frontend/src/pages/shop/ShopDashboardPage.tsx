import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function ShopDashboardPage() {
  const [orders, setOrders] = useState<Array<{
    id: number;
    code: string;
    customer: string;
    total: number;
    status: string;
    createdAt: string;
  }>>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        // TODO: Replace with actual API call: GET /orders/shop
        // const res = await apiGet('/orders/shop');
        // Mock data:
        const mockOrders = [
          {
            id: 1,
            code: 'SHF-202401001',
            customer: 'Nguyễn Văn A',
            total: 250000,
            status: 'confirmed',
            createdAt: '2024-01-15',
          },
          {
            id: 2,
            code: 'SHF-202401015',
            customer: 'Trần Thị B',
            total: 180000,
            status: 'shipped',
            createdAt: '2024-01-18',
          },
          {
            id: 3,
            code: 'SHF-202401022',
            customer: 'Lê Văn C',
            total: 320000,
            status: 'pending',
            createdAt: '2024-01-20',
          },
        ];
        setOrders(mockOrders);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy đơn hàng thất bại'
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
    <section className="shop-dashboard-page">
      <div className="shop-dashboard-container">
        <h1>Bảng điều khiển shop</h1>

        <div className="dashboard-summary">
          <div className="summary-card">
            <div className="summary-value">{orders.length}</div>
            <div className="summary-label">Đơn hàng</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">{orders
              .filter((o) => o.status === 'confirmed')
              .length}</div>
            <div className="summary-label">Đã xác nhận</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">
              {orders.reduce(
                (sum, o) => sum + o.total,
                0
              ).toLocaleString('vi-VN')}
            </div>
            <div className="summary-label">Tổng doanh thu</div>
          </div>
        </div>

        <div className="orders-list">
          <h2>Danh sách đơn hàng</h2>

          {orders.length === 0 && (
            <p>Chưa có đơn hàng</p>
          )}
          {orders.map((order) => (
            <div key={order.id} className="order-item">
              <div className="order-item-header">
                <span className="order-item-code">{order.code}</span>
                <span className="order-item-status">
                  {order.status}
                </span>
              </div>
              <div className="order-item-customer">
                Khách: {order.customer}
              </div>
              <div className="order-item-total">
                {order.total.toLocaleString('vi-VN')} ₫
              </div>
              <div className="order-item-date">
                {new Date(order.createdAt).toLocaleDateString('vi-VN')}
              </div>
              <Link
                to={`/shop/orders/${order.id}`}
                className="order-item-link"
              >
                Xem chi tiết
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}