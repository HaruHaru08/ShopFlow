import { useState, useEffect, useRef } from 'react';
import './AdminOrdersPage.css';

type OrderStatus = 'all' | 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled' | 'returned';

interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shopId: number;
  shopName: string;
  shopAvatar: string;
  items: Array<{ name: string; thumbnail: string; quantity: number; price: number }>;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'COD' | 'BANK' | 'EWALLET';
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'failed';
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
  trackingNumber?: string;
  shippingProvider?: string;
}

const MOCK_ORDERS: Order[] = [
  {
    id: 'DH240812001',
    customerName: 'Nguyễn Minh Anh',
    customerEmail: 'minhanh@email.com',
    customerPhone: '0912 345 678',
    shopId: 2,
    shopName: 'Lumina Beauty',
    shopAvatar: 'LB',
    items: [
      { name: 'Serum Vitamin C 30ml', thumbnail: '💧', quantity: 2, price: 450000 },
      { name: 'Kem dưỡng da ban ngày SPF50+', thumbnail: '☀️', quantity: 1, price: 320000 },
    ],
    subtotal: 1220000,
    shippingFee: 25000,
    discount: 120000,
    total: 1125000,
    status: 'delivered',
    paymentMethod: 'COD',
    paymentStatus: 'paid',
    shippingAddress: '123 Nguyễn Văn Linh, Quận 7, TP.HCM',
    createdAt: '2024-01-15 14:30',
    updatedAt: '2024-01-18 10:00',
    trackingNumber: 'VNM123456789',
    shippingProvider: 'GHTK',
  },
  {
    id: 'DH240812002',
    customerName: 'Trần Văn Bình',
    customerEmail: 'binh.tran@email.com',
    customerPhone: '0987 654 321',
    shopId: 1,
    shopName: 'TechZone VN',
    shopAvatar: 'TZ',
    items: [
      { name: 'Tai nghe Bluetooth Sony WH-1000XM5', thumbnail: '🎧', quantity: 1, price: 7990000 },
    ],
    subtotal: 7990000,
    shippingFee: 0,
    discount: 0,
    total: 7990000,
    status: 'shipping',
    paymentMethod: 'BANK',
    paymentStatus: 'paid',
    shippingAddress: '456 Lê Văn Việt, Quận 9, TP.HCM',
    createdAt: '2024-01-16 09:15',
    updatedAt: '2024-01-17 14:20',
    trackingNumber: 'GHN987654321',
    shippingProvider: 'GHN',
  },
  {
    id: 'DH240812003',
    customerName: 'Lê Thị Cúc',
    customerEmail: 'cuc.le@email.com',
    customerPhone: '0909 123 456',
    shopId: 3,
    shopName: 'Gia Dụng Xanh Official',
    shopAvatar: 'GD',
    items: [
      { name: 'Bộ nồi đáy đúc 3 món Sunhouse', thumbnail: '🍲', quantity: 1, price: 1290000 },
      { name: 'Bình giữ nhiệt Inox 500ml', thumbnail: '🍶', quantity: 2, price: 280000 },
    ],
    subtotal: 1850000,
    shippingFee: 35000,
    discount: 50000,
    total: 1835000,
    status: 'confirmed',
    paymentMethod: 'EWALLET',
    paymentStatus: 'paid',
    shippingAddress: '789 Trần Hưng Đạo, Quận 1, TP.HCM',
    createdAt: '2024-01-17 11:00',
    updatedAt: '2024-01-17 11:30',
  },
  {
    id: 'DH240812004',
    customerName: 'Phạm Quốc Dũng',
    customerEmail: 'dung.pham@email.com',
    customerPhone: '0933 777 888',
    shopId: 4,
    shopName: 'Fashion Hub',
    shopAvatar: 'FH',
    items: [
      { name: 'Áo thun nam Basic cotton 100%', thumbnail: '👕', quantity: 3, price: 199000 },
    ],
    subtotal: 597000,
    shippingFee: 25000,
    discount: 0,
    total: 622000,
    status: 'pending',
    paymentMethod: 'COD',
    paymentStatus: 'pending',
    shippingAddress: '321 Võ Văn Tần, Quận 3, TP.HCM',
    createdAt: '2024-01-18 16:45',
    updatedAt: '2024-01-18 16:45',
  },
  {
    id: 'DH240812005',
    customerName: 'Hoàng Mai',
    customerEmail: 'mai.hoang@email.com',
    customerPhone: '0977 111 222',
    shopId: 2,
    shopName: 'Lumina Beauty',
    shopAvatar: 'LB',
    items: [
      { name: 'Son môi matte lâu trôi 12h', thumbnail: '💄', quantity: 2, price: 180000 },
    ],
    subtotal: 360000,
    shippingFee: 25000,
    discount: 30000,
    total: 355000,
    status: 'cancelled',
    paymentMethod: 'COD',
    paymentStatus: 'refunded',
    shippingAddress: '654 Pasteur, Quận 1, TP.HCM',
    createdAt: '2024-01-19 10:20',
    updatedAt: '2024-01-19 15:00',
  },
  {
    id: 'DH240812006',
    customerName: 'Vũ Thị Lan',
    customerEmail: 'lan.vu@email.com',
    customerPhone: '0966 555 444',
    shopId: 1,
    shopName: 'TechZone VN',
    shopAvatar: 'TZ',
    items: [
      { name: 'Máy xay sinh tố Philips HR2041', thumbnail: '🥤', quantity: 1, price: 890000 },
    ],
    subtotal: 890000,
    shippingFee: 25000,
    discount: 0,
    total: 915000,
    status: 'returned',
    paymentMethod: 'BANK',
    paymentStatus: 'refunded',
    shippingAddress: '987 Nguyễn Trãi, Quận 5, TP.HCM',
    createdAt: '2024-01-14 13:30',
    updatedAt: '2024-01-20 09:00',
    trackingNumber: 'JTE456789123',
    shippingProvider: 'J&T Express',
  },
  {
    id: 'DH240812007',
    customerName: 'Đặng Văn Nam',
    customerEmail: 'nam.dang@email.com',
    customerPhone: '0944 333 222',
    shopId: 3,
    shopName: 'Gia Dụng Xanh Official',
    shopAvatar: 'GD',
    items: [
      { name: 'Đồng hồ thông minh Apple Watch SE', thumbnail: '⌚', quantity: 1, price: 5990000 },
    ],
    subtotal: 5990000,
    shippingFee: 0,
    discount: 500000,
    total: 5490000,
    status: 'delivered',
    paymentMethod: 'EWALLET',
    paymentStatus: 'paid',
    shippingAddress: '147 Điện Biên Phủ, Bình Thạnh, TP.HCM',
    createdAt: '2024-01-13 08:00',
    updatedAt: '2024-01-16 16:00',
    trackingNumber: 'VNM999888777',
    shippingProvider: 'GHTK',
  },
  {
    id: 'DH240812008',
    customerName: 'Bùi Thị Hương',
    customerEmail: 'huong.bui@email.com',
    customerPhone: '0922 999 888',
    shopId: 4,
    shopName: 'Fashion Hub',
    shopAvatar: 'FH',
    items: [
      { name: 'Váy đầm chữ A họa tiết hoa', thumbnail: '👗', quantity: 1, price: 350000 },
    ],
    subtotal: 350000,
    shippingFee: 25000,
    discount: 0,
    total: 375000,
    status: 'pending',
    paymentMethod: 'COD',
    paymentStatus: 'pending',
    shippingAddress: '258 Hai Bà Trưng, Quận 1, TP.HCM',
    createdAt: '2024-01-20 12:00',
    updatedAt: '2024-01-20 12:00',
  },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  all: 'Tất cả',
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
  returned: 'Đổi/Trả',
};

const STATUS_CLASSES: Record<OrderStatus, string> = {
  all: 'status-neutral',
  pending: 'status-warning',
  confirmed: 'status-info',
  shipping: 'status-primary',
  delivered: 'status-success',
  cancelled: 'status-danger',
  returned: 'status-neutral',
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: 'Thanh toán khi nhận hàng',
  BANK: 'Chuyển khoản ngân hàng',
  EWALLET: 'Ví điện tử',
};

const PAYMENT_STATUS_CLASSES: Record<string, string> = {
  pending: 'status-warning',
  paid: 'status-success',
  refunded: 'status-info',
  failed: 'status-danger',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<OrderStatus>('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [drawerOrder, setDrawerOrder] = useState<Order | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOrders(MOCK_ORDERS);
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customerName.toLowerCase().includes(search.toLowerCase()) ||
      order.customerPhone.includes(search) ||
      order.shopName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesPayment = paymentFilter === 'all' || order.paymentMethod === paymentFilter;
    const matchesDateFrom = !dateFrom || order.createdAt.split(' ')[0] >= dateFrom;
    const matchesDateTo = !dateTo || order.createdAt.split(' ')[0] <= dateTo;
    return matchesSearch && matchesStatus && matchesPayment && matchesDateFrom && matchesDateTo;
  });

  const tabCounts: Record<OrderStatus, number> = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    shipping: orders.filter(o => o.status === 'shipping').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
    returned: orders.filter(o => o.status === 'returned').length,
  };

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const openDrawer = (order: Order) => {
    setDrawerOrder(order);
    setOpenDropdownId(null);
  };

  const closeDrawer = () => setDrawerOrder(null);

  const renderSkeleton = () => (
    <div className="admin-orders-page" aria-busy="true">
      <header className="page-header">
        <div className="header-left">
          <div className="skeleton page-title"></div>
          <div className="skeleton page-subtitle"></div>
        </div>
      </header>
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box skeleton" style={{ width: '320px' }}></div>
          <div className="filter-select skeleton" style={{ width: '160px' }}></div>
          <div className="filter-select skeleton" style={{ width: '160px' }}></div>
          <div className="date-input skeleton" style={{ width: '160px' }}></div>
          <div className="date-input skeleton" style={{ width: '160px' }}></div>
        </div>
      </div>
      <div className="table-card">
        <div className="tabs skeleton"></div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                {['Mã đơn', 'Khách hàng', 'Shop', 'Sản phẩm', 'Tổng tiền', 'Thanh toán', 'Trạng thái', 'Ngày tạo', 'Thao tác'].map((_, i) => (
                  <th key={i} className="skeleton"></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 9 }).map((_, j) => (
                    <td key={j}><div className="skeleton" style={{ height: '16px', width: j === 1 ? '150px' : j === 3 ? '120px' : '80px' }} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  if (loading) return renderSkeleton();

  return (
    <section className="admin-orders-page">
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">Quản lý đơn hàng</h1>
          <p className="page-subtitle">Theo dõi và xử lý đơn hàng trên toàn sàn</p>
        </div>
      </header>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="search"
              placeholder="Tìm mã đơn, tên khách, SĐT, shop…"
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              className="search-input"
              aria-label="Tìm kiếm đơn hàng"
            />
          </div>

          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value as OrderStatus); setCurrentPage(1); }}
            className="filter-select"
            aria-label="Lọc theo trạng thái"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="pending">Chờ xác nhận</option>
            <option value="confirmed">Đã xác nhận</option>
            <option value="shipping">Đang giao</option>
            <option value="delivered">Đã giao</option>
            <option value="cancelled">Đã hủy</option>
            <option value="returned">Đổi/Trả</option>
          </select>

          <select
            value={paymentFilter}
            onChange={e => { setPaymentFilter(e.target.value); setCurrentPage(1); }}
            className="filter-select"
            aria-label="Lọc theo thanh toán"
          >
            <option value="all">Thanh toán: Tất cả</option>
            <option value="COD">COD</option>
            <option value="BANK">Chuyển khoản</option>
            <option value="EWALLET">Ví điện tử</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={e => { setDateFrom(e.target.value); setCurrentPage(1); }}
            className="date-input"
            aria-label="Từ ngày"
            placeholder="Từ ngày"
          />
          <input
            type="date"
            value={dateTo}
            onChange={e => { setDateTo(e.target.value); setCurrentPage(1); }}
            className="date-input"
            aria-label="Đến ngày"
            placeholder="Đến ngày"
          />
        </div>
        <div className="toolbar-right">
          <span className="results-count">Hiển thị {paginatedOrders.length} / {filteredOrders.length} đơn hàng</span>
        </div>
      </div>

      <div className="table-card">
        <div role="tablist" aria-label="Trạng thái đơn hàng" className="tabs">
          {[
            { key: 'all', label: 'Tất cả', count: tabCounts.all },
            { key: 'pending', label: 'Chờ xác nhận', count: tabCounts.pending },
            { key: 'confirmed', label: 'Đã xác nhận', count: tabCounts.confirmed },
            { key: 'shipping', label: 'Đang giao', count: tabCounts.shipping },
            { key: 'delivered', label: 'Đã giao', count: tabCounts.delivered },
            { key: 'cancelled', label: 'Đã hủy', count: tabCounts.cancelled },
            { key: 'returned', label: 'Đổi/Trả', count: tabCounts.returned },
          ].map(({ key, label, count }) => (
            <button
              key={key}
              role="tab"
              aria-selected={activeTab === key}
              type="button"
              className={`tab-btn ${activeTab === key ? 'active' : ''}`}
              onClick={() => { setActiveTab(key as OrderStatus); setCurrentPage(1); }}
            >
              <span>{label}</span>
              <span className="tab-count">{count.toLocaleString('vi-VN')}</span>
            </button>
          ))}
        </div>

        {paginatedOrders.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Shop</th>
                  <th>Sản phẩm</th>
                  <th className="text-right">Tổng tiền</th>
                  <th>Thanh toán</th>
                  <th>Trạng thái</th>
                  <th className="date-col">Ngày tạo</th>
                  <th className="actions-col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="order-id">{order.id}</td>
                    <td className="customer-col">
                      <div className="customer-name">{order.customerName}</div>
                      <div className="customer-contact">
                        <span>{order.customerPhone}</span>
                        <span>{order.customerEmail}</span>
                      </div>
                    </td>
                    <td>
                      <div className="shop-cell">
                        <span className="shop-avatar" aria-hidden="true">{order.shopAvatar}</span>
                        <span className="shop-name">{order.shopName}</span>
                      </div>
                    </td>
                    <td className="items-col">
                      <div className="items-preview">
                        {order.items.slice(0, 2).map((item, idx) => (
                          <span key={idx} className="item-chip" title={`${item.name} x${item.quantity}`}>
                            {item.thumbnail} {item.name} x{item.quantity}
                          </span>
                        ))}
                        {order.items.length > 2 && (
                          <span className="item-more">+{order.items.length - 2} món khác</span>
                        )}
                      </div>
                    </td>
                    <td className="text-right">
                      <span className="order-total">{formatPrice(order.total)}</span>
                    </td>
                    <td className="payment-col">
                      <span className={`payment-method ${order.paymentMethod.toLowerCase()}`}>
                        {order.paymentMethod}
                      </span>
                      <span className={`payment-status ${PAYMENT_STATUS_CLASSES[order.paymentStatus]}`}>
                        {order.paymentStatus === 'pending' ? 'Chờ thanh toán' :
                         order.paymentStatus === 'paid' ? 'Đã thanh toán' :
                         order.paymentStatus === 'refunded' ? 'Đã hoàn tiền' : 'Thất bại'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${STATUS_CLASSES[order.status]}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td className="date-col">{order.createdAt}</td>
                    <td className="actions-col">
                      <div className="action-menu" ref={dropdownRef}>
                        <button
                          type="button"
                          className="action-trigger"
                          aria-label="Thao tác khác"
                          aria-expanded={openDropdownId === order.id}
                          aria-haspopup="true"
                          onClick={() => setOpenDropdownId(openDropdownId === order.id ? null : order.id)}
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <circle cx="12" cy="12" r="1.5"></circle><circle cx="12" cy="5" r="1.5"></circle><circle cx="12" cy="19" r="1.5"></circle>
                          </svg>
                        </button>
                        <div className={`action-dropdown ${openDropdownId === order.id ? 'open' : ''}`} role="menu">
                          <button
                            type="button"
                            className="action-item"
                            role="menuitem"
                            onClick={() => openDrawer(order)}
                          >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                              <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                            Xem chi tiết
                          </button>
                          <hr className="action-divider" />
                          {order.status === 'pending' && (
                            <>
                              <button type="button" className="action-item" role="menuitem" onClick={() => { /* TODO: confirm order */ }}>
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                Xác nhận đơn
                              </button>
                              <button type="button" className="action-item action-cancel" role="menuitem" onClick={() => { /* TODO: cancel order */ }}>
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
                                Hủy đơn
                              </button>
                            </>
                          )}
                          {order.status === 'confirmed' && (
                            <button type="button" className="action-item" role="menuitem" onClick={() => { /* TODO: start shipping */ }}>
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"></path></svg>
                              Bắt đầu giao
                            </button>
                          )}
                          {order.status === 'shipping' && (
                            <button type="button" className="action-item" role="menuitem" onClick={() => { /* TODO: mark delivered */ }}>
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                              Xác nhận giao
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {totalPages > 1 && (
              <nav className="pagination" aria-label="Phân trang">
                <button type="button" className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} aria-label="Trang trước">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button key={page} type="button" className={`page-btn page-number ${currentPage === page ? 'active' : ''}`} onClick={() => setCurrentPage(page)} aria-label={`Trang ${page}`} aria-current={currentPage === page ? 'page' : undefined}>{page}</button>
                ))}
                <button type="button" className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} aria-label="Trang sau">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </button>
              </nav>
            )}
          </div>
        ) : (
          <div className="empty-state">
            <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <p>Không tìm thấy đơn hàng nào</p>
          </div>
        )}
      </div>

      {/* Order Detail Drawer */}
      {drawerOrder && (
        <div className="drawer-overlay" onClick={closeDrawer} role="dialog" aria-modal="true" aria-labelledby="drawer-title">
          <div className="drawer" onClick={e => e.stopPropagation()}>
            <header className="drawer-header">
              <h2 id="drawer-title" className="drawer-title">Chi tiết đơn hàng {drawerOrder.id}</h2>
              <button type="button" className="drawer-close" onClick={closeDrawer} aria-label="Đóng">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </header>
            <div className="drawer-body">
              {/* Status Header */}
              <div className="drawer-status-header">
                <span className={`status-badge ${STATUS_CLASSES[drawerOrder.status]}`}>{STATUS_LABELS[drawerOrder.status]}</span>
                <div className="drawer-timestamps">
                  <span>Tạo: {drawerOrder.createdAt}</span>
                  <span>Cập nhật: {drawerOrder.updatedAt}</span>
                </div>
              </div>

              {/* Order Info Grid */}
              <div className="drawer-grid">
                <div className="drawer-field-full">
                  <span className="field-label">Mã đơn hàng</span>
                  <span className="field-value order-id-large">{drawerOrder.id}</span>
                </div>
                <div className="drawer-field-full">
                  <span className="field-label">Shop</span>
                  <div className="shop-cell">
                    <span className="shop-avatar" aria-hidden="true">{drawerOrder.shopAvatar}</span>
                    <span className="shop-name">{drawerOrder.shopName}</span>
                  </div>
                </div>
                <div className="drawer-field-full">
                  <span className="field-label">Khách hàng</span>
                  <div className="customer-info-full">
                    <div className="customer-name-large">{drawerOrder.customerName}</div>
                    <div className="customer-contact">
                      <span>{drawerOrder.customerPhone}</span>
                      <span>{drawerOrder.customerEmail}</span>
                    </div>
                  </div>
                </div>
                <div className="drawer-field-full">
                  <span className="field-label">Địa chỉ giao hàng</span>
                  <span className="field-value address-full">{drawerOrder.shippingAddress}</span>
                </div>
              </div>

              {/* Items */}
              <div className="drawer-section">
                <h4 className="section-title">Sản phẩm ({drawerOrder.items.length})</h4>
                <div className="drawer-items">
                  {drawerOrder.items.map((item, idx) => (
                    <div key={idx} className="drawer-item">
                      <span className="item-thumb" aria-hidden="true">{item.thumbnail}</span>
                      <div className="item-info">
                        <span className="item-name">{item.name}</span>
                        <span className="item-qty-price">Số lượng: {item.quantity} × {formatPrice(item.price)}</span>
                      </div>
                      <span className="item-total">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment & Shipping */}
              <div className="drawer-grid">
                <div className="drawer-field">
                  <span className="field-label">Phương thức thanh toán</span>
                  <span className="field-value">{PAYMENT_METHOD_LABELS[drawerOrder.paymentMethod]}</span>
                </div>
                <div className="drawer-field">
                  <span className="field-label">Trạng thái thanh toán</span>
                  <span className={`payment-status ${PAYMENT_STATUS_CLASSES[drawerOrder.paymentStatus]}`}>
                    {drawerOrder.paymentStatus === 'pending' ? 'Chờ thanh toán' :
                     drawerOrder.paymentStatus === 'paid' ? 'Đã thanh toán' :
                     drawerOrder.paymentStatus === 'refunded' ? 'Đã hoàn tiền' : 'Thất bại'}
                  </span>
                </div>
                {drawerOrder.trackingNumber && (
                  <div className="drawer-field-full">
                    <span className="field-label">Vận đơn</span>
                    <div className="tracking-info">
                      <span className="tracking-provider">{drawerOrder.shippingProvider}</span>
                      <div className="tracking-code">
                        <span className="tracking-number">{drawerOrder.trackingNumber}</span>
                        <button type="button" className="copy-btn" title="Sao chép mã vận đơn">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="drawer-section">
                <h4 className="section-title">Chi tiết thanh toán</h4>
                <div className="price-breakdown">
                  <div className="price-row"><span>Tạm tính ({drawerOrder.items.reduce((s, i) => s + i.quantity, 0)} món)</span><span>{formatPrice(drawerOrder.subtotal)}</span></div>
                  {drawerOrder.discount > 0 && (
                    <div className="price-row discount"><span>Giảm giá</span><span>-{formatPrice(drawerOrder.discount)}</span></div>
                  )}
                  <div className="price-row"><span>Phí vận chuyển</span><span>{formatPrice(drawerOrder.shippingFee)}</span></div>
                  <div className="price-row total"><span>Tổng thanh toán</span><span>{formatPrice(drawerOrder.total)}</span></div>
                </div>
              </div>

              {/* Actions */}
              <div className="drawer-actions">
                <button type="button" className="btn btn-secondary" onClick={closeDrawer}>
                  Đóng
                </button>
                {drawerOrder.status === 'pending' && (
                  <>
                    <button type="button" className="btn btn-primary" onClick={() => { /* TODO: confirm */ }}>
                      Xác nhận đơn
                    </button>
                    <button type="button" className="btn btn-danger" onClick={() => { /* TODO: cancel */ }}>
                      Hủy đơn
                    </button>
                  </>
                )}
                {drawerOrder.status === 'confirmed' && (
                  <button type="button" className="btn btn-primary" onClick={() => { /* TODO: ship */ }}>
                    Bắt đầu giao
                  </button>
                )}
                {drawerOrder.status === 'shipping' && (
                  <button type="button" className="btn btn-success" onClick={() => { /* TODO: delivered */ }}>
                    Xác nhận giao
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}