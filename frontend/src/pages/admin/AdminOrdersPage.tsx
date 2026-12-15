import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import './AdminOrdersPage.css';

interface Order {
  id: number;
  code: string;
  shop: string;
  shopId: string;
  customer: string;
  customerId: string;
  items: number;
  total: number;
  commission: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' | 'failed' | 'returned';
  paymentStatus: 'paid' | 'pending' | 'refunded' | 'partial_refund';
  paymentMethod: 'cod' | 'bank_transfer' | 'wallet' | 'card';
  createdAt: string;
  updatedAt: string;
}

const mockOrders: Order[] = [
  {
    id: 1,
    code: 'SHF-202401001',
    shop: 'Cửa hàng ABC',
    shopId: 'shop-1',
    customer: 'Nguyễn Văn A',
    customerId: 'user-1',
    items: 3,
    total: 250000,
    commission: 25000,
    status: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'cod',
    createdAt: '2024-01-15 14:30',
    updatedAt: '2024-01-18 10:00',
  },
  {
    id: 2,
    code: 'SHF-202401002',
    shop: 'Cửa hàng XYZ',
    shopId: 'shop-2',
    customer: 'Trần Thị B',
    customerId: 'user-2',
    items: 2,
    total: 180000,
    commission: 18000,
    status: 'shipped',
    paymentStatus: 'paid',
    paymentMethod: 'bank_transfer',
    createdAt: '2024-01-16 09:15',
    updatedAt: '2024-01-17 14:20',
  },
  {
    id: 3,
    code: 'SHF-202401003',
    shop: 'Cửa hàng ABC',
    shopId: 'shop-1',
    customer: 'Lê Văn C',
    customerId: 'user-3',
    items: 1,
    total: 320000,
    commission: 32000,
    status: 'pending',
    paymentStatus: 'pending',
    paymentMethod: 'cod',
    createdAt: '2024-01-17 11:00',
    updatedAt: '2024-01-17 11:00',
  },
  {
    id: 4,
    code: 'SHF-202401004',
    shop: 'Cửa hàng 123',
    shopId: 'shop-3',
    customer: 'Phạm Thị D',
    customerId: 'user-4',
    items: 4,
    total: 450000,
    commission: 45000,
    status: 'confirmed',
    paymentStatus: 'paid',
    paymentMethod: 'wallet',
    createdAt: '2024-01-18 16:45',
    updatedAt: '2024-01-18 17:00',
  },
  {
    id: 5,
    code: 'SHF-202401005',
    shop: 'Cửa hàng XYZ',
    shopId: 'shop-2',
    customer: 'Hoàng Văn E',
    customerId: 'user-5',
    items: 2,
    total: 120000,
    commission: 12000,
    status: 'cancelled',
    paymentStatus: 'refunded',
    paymentMethod: 'card',
    createdAt: '2024-01-19 08:30',
    updatedAt: '2024-01-19 15:00',
  },
  {
    id: 6,
    code: 'SHF-202401006',
    shop: 'Cửa hàng 123',
    shopId: 'shop-3',
    customer: 'Vũ Thị F',
    customerId: 'user-6',
    items: 5,
    total: 275000,
    commission: 27500,
    status: 'delivered',
    paymentStatus: 'paid',
    paymentMethod: 'cod',
    createdAt: '2024-01-20 12:00',
    updatedAt: '2024-01-22 09:30',
  },
  {
    id: 7,
    code: 'SHF-202401007',
    shop: 'Cửa hàng ABC',
    shopId: 'shop-1',
    customer: 'Nguyễn Minh Anh',
    customerId: 'user-7',
    items: 1,
    total: 890000,
    commission: 89000,
    status: 'returned',
    paymentStatus: 'partial_refund',
    paymentMethod: 'bank_transfer',
    createdAt: '2024-01-21 10:00',
    updatedAt: '2024-01-23 14:00',
  },
  {
    id: 8,
    code: 'SHF-202401008',
    shop: 'Cửa hàng XYZ',
    shopId: 'shop-2',
    customer: 'Trần Văn Bình',
    customerId: 'user-8',
    items: 3,
    total: 560000,
    commission: 56000,
    status: 'confirmed',
    paymentStatus: 'paid',
    paymentMethod: 'wallet',
    createdAt: '2024-01-22 15:30',
    updatedAt: '2024-01-22 15:45',
  },
  {
    id: 9,
    code: 'SHF-202401009',
    shop: 'Cửa hàng 123',
    shopId: 'shop-3',
    customer: 'Lê Thị Cúc',
    customerId: 'user-9',
    items: 2,
    total: 340000,
    commission: 34000,
    status: 'shipped',
    paymentStatus: 'paid',
    paymentMethod: 'cod',
    createdAt: '2024-01-23 09:00',
    updatedAt: '2024-01-24 08:00',
  },
  {
    id: 10,
    code: 'SHF-202401010',
    shop: 'Cửa hàng ABC',
    shopId: 'shop-1',
    customer: 'Phạm Quốc Dũng',
    customerId: 'user-10',
    items: 1,
    total: 1500000,
    commission: 150000,
    status: 'pending',
    paymentStatus: 'pending',
    paymentMethod: 'cod',
    createdAt: '2024-01-24 11:20',
    updatedAt: '2024-01-24 11:20',
  },
];

const statusLabels: Record<Order['status'], string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipped: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
  failed: 'Giao thất bại',
  returned: 'Đã trả',
};

const statusClasses: Record<Order['status'], string> = {
  pending: 'status-pending',
  confirmed: 'status-confirmed',
  shipped: 'status-shipped',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
  failed: 'status-failed',
  returned: 'status-returned',
};

const paymentStatusLabels: Record<Order['paymentStatus'], string> = {
  paid: 'Đã thanh toán',
  pending: 'Chờ thanh toán',
  refunded: 'Đã hoàn tiền',
  partial_refund: 'Hoàn một phần',
};

const paymentMethodLabels: Record<Order['paymentMethod'], string> = {
  cod: 'COD',
  bank_transfer: 'Chuyển khoản',
  wallet: 'Ví điện tử',
  card: 'Thẻ',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | Order['status']>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | Order['paymentStatus']>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setOrders(mockOrders);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Lấy danh sách đơn hàng toàn sàn thất bại');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchPayment = paymentFilter === 'all' || o.paymentStatus === paymentFilter;
      const matchSearch =
        o.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.shop.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.customer.toLowerCase().includes(searchQuery.toLowerCase());
      return matchStatus && matchPayment && matchSearch;
    });
  }, [orders, statusFilter, paymentFilter, searchQuery]);

  const totalPages = Math.ceil(filteredOrders.length / 10);
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * 10;
    return filteredOrders.slice(start, start + 10);
  }, [filteredOrders, currentPage]);

  const isAllSelected = paginatedOrders.length > 0 && paginatedOrders.every(o => selectedIds.has(o.id));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedOrders.map(o => o.id)));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (loading) {
    return <div className="admin-orders-loading">Đang tải đơn hàng...</div>;
  }

  if (error) {
    return <div className="admin-orders-error">{error}</div>;
  }

  return (
    <section className="admin-orders-page">
      <header className="page-header">
        <div className="header-left">
          <h1>Quản lý đơn hàng</h1>
          <p className="page-desc">Quản lý và theo dõi tất cả đơn hàng trên sàn ShopFlow</p>
        </div>
        <div className="header-right">
          <button type="button" className="btn btn-primary">
            <span className="material-symbols-outlined">download</span>
            Xuất báo cáo
          </button>
        </div>
      </header>

      {selectedIds.size > 0 && (
        <div className="bulk-actions-bar">
          <span className="selected-count">Đã chọn {selectedIds.size} đơn hàng</span>
          <div className="bulk-buttons">
            <button type="button" className="btn btn-success">
              <span className="material-symbols-outlined">local_shipping</span>
              Xác nhận giao
            </button>
            <button type="button" className="btn btn-warning">
              <span className="material-symbols-outlined">cancel</span>
              Hủy đơn
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setSelectedIds(new Set())}>
              Hủy chọn
            </button>
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="material-symbols-outlined">search</span>
            <input
              type="text"
              placeholder="Tìm kiếm mã đơn, shop, khách hàng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | Order['status'])} className="filter-select">
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ xác nhận</option>
            <option value="confirmed">Đã xác nhận</option>
            <option value="shipped">Đang giao</option>
            <option value="delivered">Đã giao</option>
            <option value="cancelled">Đã hủy</option>
            <option value="failed">Giao thất bại</option>
            <option value="returned">Đã trả</option>
          </select>
          <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value as 'all' | Order['paymentStatus'])} className="filter-select">
            <option value="all">Trạng thái thanh toán</option>
            <option value="paid">Đã thanh toán</option>
            <option value="pending">Chờ thanh toán</option>
            <option value="refunded">Đã hoàn tiền</option>
            <option value="partial_refund">Hoàn một phần</option>
          </select>
          <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value as 'all' | 'today' | 'week' | 'month')} className="filter-select">
            <option value="all">Tất cả thời gian</option>
            <option value="today">Hôm nay</option>
            <option value="week">7 ngày qua</option>
            <option value="month">30 ngày qua</option>
          </select>
        </div>
        <div className="toolbar-right">
          <span className="results-count">Hiển thị {paginatedOrders.length} / {filteredOrders.length} đơn hàng</span>
          <div className="view-toggle" role="group" aria-label="Chế độ xem">
            <button type="button" className={`view-btn ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')} aria-label="Xem dạng bảng">
              <span className="material-symbols-outlined">table_rows</span>
            </button>
            <button type="button" className={`view-btn ${viewMode === 'card' ? 'active' : ''}`} onClick={() => setViewMode('card')} aria-label="Xem dạng thẻ">
              <span className="material-symbols-outlined">view_module</span>
            </button>
          </div>
        </div>
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-icon summary-total"><span className="material-symbols-outlined">shopping_cart</span></div>
          <div className="summary-info">
            <div className="summary-value">{filteredOrders.length.toLocaleString('vi-VN')}</div>
            <div className="summary-label">Tổng đơn hàng</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-revenue"><span className="material-symbols-outlined">attach_money</span></div>
          <div className="summary-info">
            <div className="summary-value">{filteredOrders.reduce((sum, o) => sum + o.total, 0).toLocaleString('vi-VN')} ₫</div>
            <div className="summary-label">Tổng doanh thu</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-commission"><span className="material-symbols-outlined">percent</span></div>
          <div className="summary-info">
            <div className="summary-value">{filteredOrders.reduce((sum, o) => sum + o.commission, 0).toLocaleString('vi-VN')} ₫</div>
            <div className="summary-label">Tổng hoa hồng</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-pending"><span className="material-symbols-outlined">pending</span></div>
          <div className="summary-info">
            <div className="summary-value">{filteredOrders.filter(o => o.status === 'pending').length}</div>
            <div className="summary-label">Chờ xử lý</div>
          </div>
        </div>
      </div>

      <div className="table-card">
        {viewMode === 'table' ? (
          <>
            {paginatedOrders.length > 0 ? (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '48px' }}>
                        <input type="checkbox" checked={isAllSelected} onChange={toggleSelectAll} aria-label="Chọn tất cả" />
                      </th>
                      <th className="code-col">Mã đơn</th>
                      <th className="shop-col">Shop</th>
                      <th className="customer-col">Khách hàng</th>
                      <th className="items-col">Sản phẩm</th>
                      <th className="total-col">Tổng tiền</th>
                      <th className="commission-col">Hoa hồng</th>
                      <th className="status-col">Trạng thái đơn</th>
                      <th className="payment-col">Thanh toán</th>
                      <th className="method-col">PTTT</th>
                      <th className="date-col">Ngày tạo</th>
                      <th className="actions-col">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedOrders.map((order) => (
                      <tr key={order.id} className={selectedIds.has(order.id) ? 'selected' : ''}>
                        <td className="checkbox-col">
                          <input type="checkbox" checked={selectedIds.has(order.id)} onChange={() => toggleSelect(order.id)} />
                        </td>
                        <td className="code-col">
                          <Link to={`/admin/orders/${order.id}`} className="order-code">{order.code}</Link>
                        </td>
                        <td className="shop-col">
                          <Link to={`/admin/shops/${order.shopId}`} className="shop-link">{order.shop}</Link>
                        </td>
                        <td className="customer-col">
                          <Link to={`/admin/users/${order.customerId}`} className="customer-link">{order.customer}</Link>
                        </td>
                        <td className="items-col text-center">{order.items} SP</td>
                        <td className="total-col">{order.total.toLocaleString('vi-VN')} ₫</td>
                        <td className="commission-col">{order.commission.toLocaleString('vi-VN')} ₫</td>
                        <td className="status-col">
                          <span className={`status-badge ${statusClasses[order.status]}`}>
                            {statusLabels[order.status]}
                          </span>
                        </td>
                        <td className="payment-col">
                          <span className={`payment-badge payment-${order.paymentStatus}`}>
                            {paymentStatusLabels[order.paymentStatus]}
                          </span>
                        </td>
                        <td className="method-col">
                          <span className="method-badge">{paymentMethodLabels[order.paymentMethod]}</span>
                        </td>
                        <td className="date-col">{order.createdAt}</td>
                        <td className="actions-col">
                          <div className="action-menu">
                            <button type="button" className="action-trigger" aria-label="More actions">
                              <span className="material-symbols-outlined">more_vert</span>
                            </button>
                            <div className="action-dropdown">
                              <Link to={`/admin/orders/${order.id}`} className="action-item">
                                <span className="material-symbols-outlined">visibility</span>
                                Xem chi tiết
                              </Link>
                              {order.status === 'pending' && (
                                <>
                                  <button type="button" className="action-item action-confirm" onClick={() => setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'confirmed' } : o))}>
                                    <span className="material-symbols-outlined">check_circle</span>
                                    Xác nhận
                                  </button>
                                  <button type="button" className="action-item action-cancel" onClick={() => setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'cancelled' } : o))}>
                                    <span className="material-symbols-outlined">cancel</span>
                                    Hủy đơn
                                  </button>
                                </>
                              )}
                              {order.status === 'confirmed' && (
                                <button type="button" className="action-item action-ship" onClick={() => setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'shipped' } : o))}>
                                  <span className="material-symbols-outlined">local_shipping</span>
                                  Đang giao
                                </button>
                              )}
                              {order.status === 'shipped' && (
                                <button type="button" className="action-item action-deliver" onClick={() => setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: 'delivered' } : o))}>
                                  <span className="material-symbols-outlined">task_alt</span>
                                  Đã giao
                                </button>
                              )}
                              <hr className="action-divider" />
                              <button type="button" className="action-item action-refund" onClick={() => setOrders(prev => prev.map(o => o.id === order.id ? { ...o, paymentStatus: 'refunded' } : o))}>
                                <span className="material-symbols-outlined">money_off</span>
                                Hoàn tiền
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <span className="material-symbols-outlined">shopping_cart</span>
                <p>Không tìm thấy đơn hàng nào</p>
              </div>
            )}
          </>
        ) : (
          <div className="grid-wrapper">
            {paginatedOrders.length > 0 ? (
              <div className="order-grid">
                {paginatedOrders.map((order) => (
                  <article key={order.id} className={`order-card ${selectedIds.has(order.id) ? 'selected' : ''}`}>
                    <div className="order-card-header">
                      <div className="order-code-row">
                        <Link to={`/admin/orders/${order.id}`} className="order-code">{order.code}</Link>
                        <span className={`status-badge ${statusClasses[order.status]}`}>
                          {statusLabels[order.status]}
                        </span>
                      </div>
                      <div className="order-meta">
                        <span className="order-date">{order.createdAt}</span>
                        <span className="order-payment payment-{order.paymentStatus}">{paymentStatusLabels[order.paymentStatus]}</span>
                      </div>
                    </div>
                    <div className="order-card-body">
                      <div className="order-party">
                        <Link to={`/admin/shops/${order.shopId}`} className="shop-link">{order.shop}</Link>
                        <span className="divider">→</span>
                        <Link to={`/admin/users/${order.customerId}`} className="customer-link">{order.customer}</Link>
                      </div>
                      <div className="order-stats">
                        <div className="stat">
                          <span className="stat-value">{order.items} SP</span>
                          <span className="stat-label">Sản phẩm</span>
                        </div>
                        <div className="stat">
                          <span className="stat-value">{order.total.toLocaleString('vi-VN')} ₫</span>
                          <span className="stat-label">Tổng tiền</span>
                        </div>
                        <div className="stat">
                          <span className="stat-value">{order.commission.toLocaleString('vi-VN')} ₫</span>
                          <span className="stat-label">Hoa hồng</span>
                        </div>
                      </div>
                      <div className="order-method">
                        <span className="method-badge">{paymentMethodLabels[order.paymentMethod]}</span>
                      </div>
                    </div>
                    <div className="order-card-footer">
                      <Link to={`/admin/orders/${order.id}`} className="btn btn-outline">Xem chi tiết</Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="material-symbols-outlined">shopping_cart</span>
                <p>Không tìm thấy đơn hàng nào</p>
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="pagination" aria-label="Phân trang">
            <button type="button" className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} type="button" className={`page-btn page-number ${currentPage === page ? 'active' : ''}`} onClick={() => setCurrentPage(page)}>
                {page}
              </button>
            ))}
            <button type="button" className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}