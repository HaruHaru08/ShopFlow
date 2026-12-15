import { useState, useEffect, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import './ShopOrdersPage.css';

type Order = {
  id: number;
  code: string;
  customer: string;
  customerPhone: string;
  items: number;
  total: number;
  status:
    | 'pending'
    | 'confirmed'
    | 'packing'
    | 'shipping'
    | 'delivered'
    | 'cancelled'
    | 'failed';
  trackingCode: string | null;
  createdAt: string;
};

export default function ShopOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        // TODO F25/F26: Replace with actual API call: GET /shop/orders
        // TODO F36: Replace with actual API call: POST /shop/orders/:id/return (hoàn kho khi giao thất bại)
        // const res = await apiGet('/shop/orders');
        // Mock data:
        const mockOrders: Order[] = [
          {
            id: 1,
            code: 'SHF-202401001',
            customer: 'Nguyễn Văn A',
            customerPhone: '0912 345 678',
            items: 3,
            total: 250000,
            status: 'delivered',
            trackingCode: 'VNPT123456789',
            createdAt: '2024-01-15',
          },
          {
            id: 2,
            code: 'SHF-202401002',
            customer: 'Trần Thị B',
            customerPhone: '0987 654 321',
            items: 1,
            total: 180000,
            status: 'shipping',
            trackingCode: 'GHTK987654321',
            createdAt: '2024-01-16',
          },
          {
            id: 3,
            code: 'SHF-202401003',
            customer: 'Lê Văn C',
            customerPhone: '0934 567 890',
            items: 2,
            total: 320000,
            status: 'packing',
            trackingCode: null,
            createdAt: '2024-01-17',
          },
          {
            id: 4,
            code: 'SHF-202401004',
            customer: 'Phạm Thị D',
            customerPhone: '0901 234 567',
            items: 4,
            total: 450000,
            status: 'confirmed',
            trackingCode: null,
            createdAt: '2024-01-18',
          },
          {
            id: 5,
            code: 'SHF-202401005',
            customer: 'Hoàng Văn E',
            customerPhone: '0977 123 456',
            items: 1,
            total: 120000,
            status: 'cancelled',
            trackingCode: null,
            createdAt: '2024-01-19',
          },
          {
            id: 6,
            code: 'SHF-202401006',
            customer: 'Vũ Thị F',
            customerPhone: '0918 888 999',
            items: 2,
            total: 275000,
            status: 'failed',
            trackingCode: null,
            createdAt: '2024-01-20',
          },
        ];
        setOrders(mockOrders);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy danh sách đơn hàng của shop thất bại'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter((o) => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchSearch =
      o.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const statusLabels: Record<string, string> = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    packing: 'Đang đóng gói',
    shipping: 'Đang giao hàng',
    delivered: 'Đã giao hàng',
    cancelled: 'Đã hủy',
    failed: 'Giao thất bại',
  };

  const statusColors: Record<string, string> = {
    pending: '#f59e0b',
    confirmed: '#3b82f6',
    packing: '#8b5cf6',
    shipping: '#06b6d4',
    delivered: '#10b981',
    cancelled: '#ef4444',
    failed: '#dc2626',
  };

  if (loading) {
    return <div className="shop-orders-loading">Đang tải đơn hàng...</div>;
  }

  if (error) {
    return <div className="shop-orders-error">{error}</div>;
  }

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
  };

  return (
    <section className="shop-orders-page">
      <div className="shop-orders-container">
        <div className="shop-orders-header">
          <h1>Đơn hàng của shop (F25/F26/F36)</h1>
          <p className="shop-orders-subtitle">
            Quản lý hàng đợi đơn hàng: xác nhận, đóng gói, giao hàng, hoàn thành, thất bại
          </p>
        </div>

        <div className="shop-orders-toolbar">
          <form onSubmit={onSearch} className="shop-orders-search">
            <input
              type="text"
              placeholder="Tìm kiếm mã đơn hoặc khách hàng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="shop-orders-search-input"
            />
            <button type="submit" className="shop-orders-search-btn">
              Tìm
            </button>
          </form>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="shop-orders-status-filter"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ xác nhận</option>
            <option value="confirmed">Đã xác nhận</option>
            <option value="packing">Đang đóng gói</option>
            <option value="shipping">Đang giao hàng</option>
            <option value="delivered">Đã giao hàng</option>
            <option value="cancelled">Đã hủy</option>
            <option value="failed">Giao thất bại</option>
          </select>
        </div>

        <div className="shop-orders-summary">
          <div className="summary-card">
            <div className="summary-value">{filteredOrders.length}</div>
            <div className="summary-label">Tổng đơn</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">
              {filteredOrders.reduce((sum, o) => sum + o.total, 0).toLocaleString(
                'vi-VN'
              )}
            </div>
            <div className="summary-label">Tổng doanh thu</div>
          </div>
          <div className="summary-card">
            <div className="summary-value">
              {filteredOrders.filter(
                (o) => o.status === 'pending' || o.status === 'confirmed'
              ).length}
            </div>
            <div className="summary-label">Chờ xử lý</div>
          </div>
        </div>

        <div className="shop-orders-table-wrapper">
          <table className="shop-orders-table">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Số sản phẩm</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Mã vận đơn</th>
                <th>Ngày tạo</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="shop-orders-empty">
                    Không tìm thấy đơn hàng nào
                  </td>
                </tr>
              )}
              {filteredOrders.map((order) => (
                <tr key={order.id} className="shop-orders-row">
                  <td className="shop-orders-code">{order.code}</td>
                  <td className="shop-orders-customer">
                    <div>{order.customer}</div>
                    <div className="shop-orders-phone">{order.customerPhone}</div>
                  </td>
                  <td className="shop-orders-items">{order.items}</td>
                  <td className="shop-orders-total">
                    {order.total.toLocaleString('vi-VN')} ₫
                  </td>
                  <td className="shop-orders-status">
                    <span
                      className="shop-orders-status-badge"
                      style={{ color: statusColors[order.status] }}
                    >
                      {statusLabels[order.status]}
                    </span>
                  </td>
                  <td className="shop-orders-tracking">
                    {order.trackingCode ? (
                      <span className="shop-orders-tracking-code">
                        {order.trackingCode}
                      </span>
                    ) : (
                      <span className="shop-orders-tracking-none">Chưa có</span>
                    )}
                  </td>
                  <td className="shop-orders-date">
                    {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="shop-orders-actions">
                    <Link
                      to={`/shop/orders/${order.id}`}
                      className="shop-orders-action-btn"
                    >
                      Xem chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
