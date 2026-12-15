import { useState, useEffect } from 'react';
import './AdminDashboardPage.css';

interface StatCard {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: string;
  color: string;
}

interface RecentOrder {
  id: number;
  code: string;
  shop: string;
  customer: string;
  total: number;
  status: string;
  createdAt: string;
}

interface RecentUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<StatCard[]>([]);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // TODO: Replace with actual API calls
        // const statsRes = await apiGet('/admin/dashboard/stats');
        // const ordersRes = await apiGet('/admin/dashboard/recent-orders');
        // const usersRes = await apiGet('/admin/dashboard/recent-users');

        // Mock data matching Figma "02 · Tổng quan toàn sàn.png"
        setStats([
          {
            label: 'Tổng doanh thu',
            value: '1.25 Tỷ',
            change: '+12.5%',
            changeType: 'positive',
            icon: 'attach_money',
            color: '#4f46e5',
          },
          {
            label: 'Đơn hàng',
            value: '568',
            change: '+8.2%',
            changeType: 'positive',
            icon: 'shopping_cart',
            color: '#7c3aed',
          },
          {
            label: 'Cửa hàng hoạt động',
            value: '142',
            change: '+3',
            changeType: 'positive',
            icon: 'store',
            color: '#ec4899',
          },
          {
            label: 'Người dùng mới',
            value: '1,234',
            change: '+15.7%',
            changeType: 'positive',
            icon: 'person_add',
            color: '#f97316',
          },
          {
            label: 'Sản phẩm chờ duyệt',
            value: '23',
            change: '-5',
            changeType: 'negative',
            icon: 'pending_actions',
            color: '#f59e0b',
          },
          {
            label: 'Đánh giá chờ duyệt',
            value: '7',
            change: '+2',
            changeType: 'neutral',
            icon: 'rate_review',
            color: '#06b6d4',
          },
        ]);

        setRecentOrders([
          { id: 1, code: 'ORD-20240120-001', shop: 'Shop Thời Trang ABC', customer: 'Nguyễn Văn A', total: 2500000, status: 'delivered', createdAt: '2024-01-20 14:30' },
          { id: 2, code: 'ORD-20240120-002', shop: 'Công Nghệ XYZ', customer: 'Trần Thị B', total: 12500000, status: 'shipping', createdAt: '2024-01-20 13:15' },
          { id: 3, code: 'ORD-20240120-003', shop: 'Nhà Sách 123', customer: 'Lê Văn C', total: 320000, status: 'confirmed', createdAt: '2024-01-20 11:45' },
          { id: 4, code: 'ORD-20240119-001', shop: 'Điện Máy Việt', customer: 'Phạm Thị D', total: 8900000, status: 'pending', createdAt: '2024-01-19 16:20' },
          { id: 5, code: 'ORD-20240119-002', shop: 'Mỹ Phẩm Lan', customer: 'Hoàng Văn E', total: 1450000, status: 'cancelled', createdAt: '2024-01-19 10:05' },
        ]);

        setRecentUsers([
          { id: 1, name: 'Nguyễn Minh Anh', email: 'minhanh@email.com', role: 'CUSTOMER', status: 'active', createdAt: '2024-01-20 09:15' },
          { id: 2, name: 'Trần Văn Bình', email: 'binh.tran@shop.com', role: 'SELLER', status: 'pending_verification', createdAt: '2024-01-20 08:30' },
          { id: 3, name: 'Lê Thị Cúc', email: 'cuc.le@email.com', role: 'CUSTOMER', status: 'active', createdAt: '2024-01-19 17:45' },
          { id: 4, name: 'Phạm Quốc Dũng', email: 'dung.pham@store.vn', role: 'SELLER', status: 'active', createdAt: '2024-01-19 15:20' },
          { id: 5, name: 'Hoàng Mai', email: 'mai.hoang@email.com', role: 'CUSTOMER', status: 'banned', createdAt: '2024-01-18 11:10' },
        ]);

        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Lấy dữ liệu dashboard thất bại');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      delivered: 'Đã giao',
      shipping: 'Đang giao',
      confirmed: 'Đã xác nhận',
      pending: 'Chờ xử lý',
      cancelled: 'Đã hủy',
      active: 'Hoạt động',
      pending_verification: 'Chờ xác thực',
      banned: 'Đã khóa',
    };
    return labels[status] || status;
  };

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      delivered: 'status-success',
      shipping: 'status-info',
      confirmed: 'status-primary',
      pending: 'status-warning',
      cancelled: 'status-danger',
      active: 'status-success',
      pending_verification: 'status-warning',
      banned: 'status-danger',
    };
    return classes[status] || 'status-neutral';
  };

  if (loading) {
    return (
      <div className="admin-dashboard-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Đang tải dữ liệu dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard-page">
        <div className="error-state">
          <span className="material-symbols-outlined">error</span>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <section className="admin-dashboard-page">
      {/* Stats Grid */}
      <div className="stats-grid" role="region" aria-label="Chỉ số tổng quan">
        {stats.map((stat, index) => (
          <article key={index} className="stat-card">
            <div className="stat-header">
              <span className="stat-icon" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                <span className="material-symbols-outlined">{stat.icon}</span>
              </span>
              {stat.change && (
                <span className={`stat-change ${stat.changeType}`}>
                  <span className="material-symbols-outlined">
                    {stat.changeType === 'positive' ? 'trending_up' : stat.changeType === 'negative' ? 'trending_down' : 'remove'}
                  </span>
                  {stat.change}
                </span>
              )}
            </div>
            <div className="stat-body">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </article>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Recent Orders */}
        <section className="dashboard-card recent-orders-card" aria-labelledby="recent-orders-title">
          <header className="card-header">
            <h2 id="recent-orders-title" className="card-title">Đơn hàng gần đây</h2>
            <a href="/admin/orders" className="card-action">Xem tất cả</a>
          </header>
          <div className="card-body">
            {recentOrders.length > 0 ? (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Mã đơn</th>
                      <th>Shop</th>
                      <th>Khách hàng</th>
                      <th>Tổng tiền</th>
                      <th>Trạng thái</th>
                      <th>Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td className="order-code">{order.code}</td>
                        <td>{order.shop}</td>
                        <td>{order.customer}</td>
                        <td className="order-total">{order.total.toLocaleString('vi-VN')} ₫</td>
                        <td>
                          <span className={`status-badge ${getStatusClass(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                        </td>
                        <td className="order-time">{order.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-state">Chưa có đơn hàng nào</p>
            )}
          </div>
        </section>

        {/* Recent Users */}
        <section className="dashboard-card recent-users-card" aria-labelledby="recent-users-title">
          <header className="card-header">
            <h2 id="recent-users-title" className="card-title">Người dùng mới đăng ký</h2>
            <a href="/admin/users" className="card-action">Xem tất cả</a>
          </header>
          <div className="card-body">
            {recentUsers.length > 0 ? (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Tên</th>
                      <th>Email</th>
                      <th>Vai trò</th>
                      <th>Trạng thái</th>
                      <th>Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsers.map((user) => (
                      <tr key={user.id}>
                        <td className="user-name">{user.name}</td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`role-badge ${user.role.toLowerCase()}`}>
                            {user.role === 'CUSTOMER' ? 'Người mua' : 'Người bán'}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge ${getStatusClass(user.status)}`}>
                            {getStatusLabel(user.status)}
                          </span>
                        </td>
                        <td className="user-time">{user.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-state">Chưa có người dùng mới</p>
            )}
          </div>
        </section>
      </div>

      {/* Quick Actions */}
      <section className="dashboard-card quick-actions-card" aria-labelledby="quick-actions-title">
        <header className="card-header">
          <h2 id="quick-actions-title" className="card-title">Thao tác nhanh</h2>
        </header>
        <div className="card-body">
          <div className="quick-actions-grid">
            <a href="/admin/shops" className="quick-action">
              <span className="material-symbols-outlined">store</span>
              <span>Duyệt shop mới</span>
              <span className="badge">3</span>
            </a>
            <a href="/admin/products" className="quick-action">
              <span className="material-symbols-outlined">pending_actions</span>
              <span>Kiểm duyệt SP</span>
              <span className="badge">23</span>
            </a>
            <a href="/admin/reviews" className="quick-action">
              <span className="material-symbols-outlined">rate_review</span>
              <span>Kiểm duyệt ĐG</span>
              <span className="badge">7</span>
            </a>
            <a href="/admin/vouchers" className="quick-action">
              <span className="material-symbols-outlined">local_offer</span>
              <span>Tạo voucher sàn</span>
            </a>
            <a href="/admin/categories" className="quick-action">
              <span className="material-symbols-outlined">category</span>
              <span>Quản lý danh mục</span>
            </a>
            <a href="/admin/audit" className="quick-action">
              <span className="material-symbols-outlined">history</span>
              <span>Xem nhật ký</span>
            </a>
          </div>
        </div>
      </section>
    </section>
  );
}