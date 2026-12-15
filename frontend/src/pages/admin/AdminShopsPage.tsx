import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './AdminShopsPage.css';

interface Shop {
  id: number;
  name: string;
  owner: string;
  ownerEmail: string;
  category: string;
  status: 'active' | 'pending' | 'rejected' | 'suspended';
  products: number;
  orders: number;
  revenue: number;
  createdAt: string;
  avatar?: string;
}

export default function AdminShopsPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages] = useState(3);

  const itemsPerPage = 10;

  useEffect(() => {
    const fetchShops = async () => {
      try {
        setLoading(true);
        // TODO: Replace with actual API call
        // const res = await apiGet('/admin/shops');
        const mockShops: Shop[] = [
          { id: 1, name: 'Shop Thời Trang ABC', owner: 'Nguyễn Văn An', ownerEmail: 'an.nguyen@email.com', category: 'Thời trang', status: 'active', products: 45, orders: 234, revenue: 125000000, createdAt: '2023-11-15', avatar: 'ST' },
          { id: 2, name: 'Công Nghệ XYZ', owner: 'Trần Thị Bình', ownerEmail: 'binh.tran@tech.vn', category: 'Điện tử', status: 'active', products: 78, orders: 567, revenue: 890000000, createdAt: '2023-10-20', avatar: 'CN' },
          { id: 3, name: 'Nhà Sách 123', owner: 'Lê Văn Cường', ownerEmail: 'cuong.le@books.com', category: 'Sách', status: 'pending', products: 120, orders: 89, revenue: 45000000, createdAt: '2024-01-10', avatar: 'NS' },
          { id: 4, name: 'Điện Máy Việt', owner: 'Phạm Thị Dung', ownerEmail: 'dung.pham@dienmay.vn', category: 'Điện máy', status: 'active', products: 200, orders: 1234, revenue: 2500000000, createdAt: '2023-09-05', avatar: 'DM' },
          { id: 5, name: 'Mỹ Phẩm Lan', owner: 'Hoàng Văn Em', ownerEmail: 'em.hoang@beauty.vn', category: 'Mỹ phẩm', status: 'rejected', products: 35, orders: 12, revenue: 12000000, createdAt: '2024-01-18', avatar: 'MP' },
          { id: 6, name: 'Thể Thao Pro', owner: 'Vũ Thị Phương', ownerEmail: 'phuong.vu@sports.vn', category: 'Thể thao', status: 'active', products: 67, orders: 345, revenue: 180000000, createdAt: '2023-12-01', avatar: 'TT' },
          { id: 7, name: 'Đồ Ăn Nhanh 88', owner: 'Đặng Văn Giang', ownerEmail: 'giang.dang@food.vn', category: 'Đồ ăn', status: 'suspended', products: 25, orders: 567, revenue: 340000000, createdAt: '2023-11-20', avatar: 'DA' },
          { id: 8, name: 'Nội Thất HOME', owner: 'Bùi Thị Hạnh', ownerEmail: 'hanh.bui@home.vn', category: 'Nội thất', status: 'pending', products: 42, orders: 78, revenue: 56000000, createdAt: '2024-01-05', avatar: 'NT' },
          { id: 9, name: 'Shop Đồ Handmade', owner: 'Ngô Văn Ích', ownerEmail: 'ich.ngo@craft.vn', category: 'Handmade', status: 'active', products: 150, orders: 234, revenue: 89000000, createdAt: '2023-10-15', avatar: 'DH' },
          { id: 10, name: 'Thú Cưng Yêu', owner: 'Đinh Thị Kim', ownerEmail: 'kim.dinh@pet.vn', category: 'Thú cưng', status: 'active', products: 30, orders: 145, revenue: 67000000, createdAt: '2023-12-20', avatar: 'TC' },
        ];
        setShops(mockShops);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Lấy danh sách shop thất bại');
      } finally {
        setLoading(false);
      }
    };
    fetchShops();
  }, []);

  const filteredShops = shops.filter((shop) => {
    const matchesSearch = shop.name.toLowerCase().includes(search.toLowerCase()) ||
      shop.owner.toLowerCase().includes(search.toLowerCase()) ||
      shop.ownerEmail.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || shop.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paginatedShops = filteredShops.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      active: 'Hoạt động',
      pending: 'Chờ duyệt',
      rejected: 'Từ chối',
      suspended: 'Tạm khóa',
    };
    return labels[status] || status;
  };

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      active: 'status-success',
      pending: 'status-warning',
      rejected: 'status-danger',
      suspended: 'status-neutral',
    };
    return classes[status] || 'status-neutral';
  };

  const handleStatusChange = (shopId: number, newStatus: Shop['status']) => {
    setShops(prev => prev.map(shop =>
      shop.id === shopId ? { ...shop, status: newStatus } : shop
    ));
    // TODO: Call API to update shop status
  };

  if (loading) {
    return (
      <div className="admin-shops-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Đang tải danh sách shop...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-shops-page">
        <div className="error-state">
          <span className="material-symbols-outlined">error</span>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <section className="admin-shops-page">
      {/* Page Header */}
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">Quản lý shop</h1>
          <p className="page-subtitle">Danh sách và trạng thái các cửa hàng trên sàn</p>
        </div>
        <div className="header-right">
          <Link to="/admin/shops/new" className="btn btn-primary">
            <span className="material-symbols-outlined">add</span>
            Thêm shop mới
          </Link>
        </div>
      </header>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="material-symbols-outlined">search</span>
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, chủ shop, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="pending">Chờ duyệt</option>
            <option value="rejected">Từ chối</option>
            <option value="suspended">Tạm khóa</option>
          </select>
        </div>
        <div className="toolbar-right">
          <span className="results-count">
            Hiển thị {paginatedShops.length} / {filteredShops.length} shop
          </span>
        </div>
      </div>

      {/* Shops Table */}
      <div className="table-card">
        {paginatedShops.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Shop</th>
                  <th>Chủ shop</th>
                  <th>Danh mục</th>
                  <th>Sản phẩm</th>
                  <th>Đơn hàng</th>
                  <th>Doanh thu</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                  <th className="actions-col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {paginatedShops.map((shop) => (
                  <tr key={shop.id}>
                    <td>
                      <div className="shop-cell">
                        <div className="shop-avatar">{shop.avatar}</div>
                        <div className="shop-info">
                          <span className="shop-name">{shop.name}</span>
                          <span className="shop-id">ID: {shop.id}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="owner-info">
                        <span className="owner-name">{shop.owner}</span>
                        <span className="owner-email">{shop.ownerEmail}</span>
                      </div>
                    </td>
                    <td>
                      <span className="category-badge">{shop.category}</span>
                    </td>
                    <td className="text-center">{shop.products}</td>
                    <td className="text-center">{shop.orders.toLocaleString('vi-VN')}</td>
                    <td className="revenue-col">{shop.revenue.toLocaleString('vi-VN')} ₫</td>
                    <td>
                      <span className={`status-badge ${getStatusClass(shop.status)}`}>
                        {getStatusLabel(shop.status)}
                      </span>
                    </td>
                    <td className="date-col">{shop.createdAt}</td>
                    <td>
                      <div className="action-menu">
                        <button
                          type="button"
                          className="action-trigger"
                          aria-label="More actions"
                        >
                          <span className="material-symbols-outlined">more_vert</span>
                        </button>
                        <div className="action-dropdown">
                          <Link to={`/admin/shops/${shop.id}`} className="action-item">
                            <span className="material-symbols-outlined">visibility</span>
                            Xem chi tiết
                          </Link>
                          <Link to={`/admin/shops/${shop.id}/edit`} className="action-item">
                            <span className="material-symbols-outlined">edit</span>
                            Chỉnh sửa
                          </Link>
                          <hr className="action-divider" />
                          {shop.status !== 'active' && (
                            <button
                              type="button"
                              className="action-item action-approve"
                              onClick={() => handleStatusChange(shop.id, 'active')}
                            >
                              <span className="material-symbols-outlined">check_circle</span>
                              Kích hoạt
                            </button>
                          )}
                          {shop.status === 'active' && (
                            <button
                              type="button"
                              className="action-item action-suspend"
                              onClick={() => handleStatusChange(shop.id, 'suspended')}
                            >
                              <span className="material-symbols-outlined">pause_circle</span>
                              Tạm khóa
                            </button>
                          )}
                          <button
                            type="button"
                            className="action-item action-reject"
                            onClick={() => handleStatusChange(shop.id, 'rejected')}
                          >
                            <span className="material-symbols-outlined">cancel</span>
                            Từ chối
                          </button>
                          <hr className="action-divider" />
                          <button
                            type="button"
                            className="action-item action-delete"
                          >
                            <span className="material-symbols-outlined">delete</span>
                            Xóa shop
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
            <span className="material-symbols-outlined">store</span>
            <p>Không tìm thấy shop nào</p>
            <Link to="/admin/shops/new" className="btn btn-primary">
              <span className="material-symbols-outlined">add</span>
              Tạo shop đầu tiên
            </Link>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="pagination" aria-label="Phân trang">
            <button
              type="button"
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                className={`page-btn page-number ${currentPage === page ? 'active' : ''}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}