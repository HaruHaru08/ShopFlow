import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './AdminUsersPage.css';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  role: 'CUSTOMER' | 'SELLER' | 'ADMIN';
  status: 'active' | 'inactive' | 'banned' | 'pending_verification';
  emailVerified: boolean;
  phoneVerified: boolean;
  lastLogin: string;
  createdAt: string;
  ordersCount?: number;
  shopsCount?: number;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages] = useState(5);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const itemsPerPage = 10;

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        // TODO: Replace with actual API call
        const mockUsers: User[] = [
          { id: 1, name: 'Nguyễn Minh Anh', email: 'minhanh@email.com', phone: '0912 345 678', avatar: 'MA', role: 'CUSTOMER', status: 'active', emailVerified: true, phoneVerified: true, lastLogin: '2024-01-20 14:30', createdAt: '2023-11-15', ordersCount: 12 },
          { id: 2, name: 'Trần Văn Bình', email: 'binh.tran@shop.com', phone: '0987 654 321', avatar: 'TB', role: 'SELLER', status: 'pending_verification', emailVerified: true, phoneVerified: false, lastLogin: '2024-01-19 10:15', createdAt: '2023-12-01', shopsCount: 1 },
          { id: 3, name: 'Lê Thị Cúc', email: 'cuc.le@email.com', phone: '0909 123 456', avatar: 'LC', role: 'CUSTOMER', status: 'active', emailVerified: true, phoneVerified: true, lastLogin: '2024-01-20 09:45', createdAt: '2023-10-20', ordersCount: 5 },
          { id: 4, name: 'Phạm Quốc Dũng', email: 'dung.pham@store.vn', phone: '0933 777 888', avatar: 'PD', role: 'SELLER', status: 'active', emailVerified: true, phoneVerified: true, lastLogin: '2024-01-20 11:20', createdAt: '2023-09-10', shopsCount: 2 },
          { id: 5, name: 'Hoàng Mai', email: 'mai.hoang@email.com', phone: '0977 111 222', avatar: 'HM', role: 'CUSTOMER', status: 'banned', emailVerified: false, phoneVerified: true, lastLogin: '2024-01-15 16:00', createdAt: '2023-11-25', ordersCount: 3 },
          { id: 6, name: 'Vũ Thị Lan', email: 'lan.vu@email.com', phone: '0966 555 444', avatar: 'VL', role: 'CUSTOMER', status: 'active', emailVerified: true, phoneVerified: false, lastLogin: '2024-01-20 13:10', createdAt: '2024-01-05', ordersCount: 8 },
          { id: 7, name: 'Đặng Văn Nam', email: 'nam.dang@shop.vn', phone: '0944 333 222', avatar: 'DN', role: 'SELLER', status: 'active', emailVerified: true, phoneVerified: true, lastLogin: '2024-01-20 08:30', createdAt: '2023-12-15', shopsCount: 1 },
          { id: 8, name: 'Bùi Thị Hương', email: 'huong.bui@email.com', phone: '0922 999 888', avatar: 'BH', role: 'CUSTOMER', status: 'inactive', emailVerified: true, phoneVerified: false, lastLogin: '2023-12-01 12:00', createdAt: '2023-10-10', ordersCount: 0 },
          { id: 9, name: 'Ngô Văn Phong', email: 'phong.ngo@store.vn', phone: '0911 777 666', avatar: 'NP', role: 'SELLER', status: 'pending_verification', emailVerified: false, phoneVerified: false, lastLogin: '2024-01-18 15:45', createdAt: '2024-01-10', shopsCount: 0 },
          { id: 10, name: 'Admin ShopFlow', email: 'admin@shopflow.vn', phone: '0900 000 000', avatar: 'AD', role: 'ADMIN', status: 'active', emailVerified: true, phoneVerified: true, lastLogin: '2024-01-20 15:00', createdAt: '2023-01-01', ordersCount: 0 },
        ];
        setUsers(mockUsers);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Lấy danh sách người dùng thất bại');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.phone.includes(search);
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const isAllSelected = paginatedUsers.length > 0 && paginatedUsers.every(u => selectedIds.has(u.id));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        paginatedUsers.forEach(u => next.delete(u.id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        paginatedUsers.forEach(u => next.add(u.id));
        return next;
      });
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

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      active: 'Hoạt động',
      inactive: 'Không hoạt động',
      banned: 'Đã khóa',
      pending_verification: 'Chờ xác thực',
    };
    return labels[status] || status;
  };

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      active: 'status-success',
      inactive: 'status-neutral',
      banned: 'status-danger',
      pending_verification: 'status-warning',
    };
    return classes[status] || 'status-neutral';
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      CUSTOMER: 'Người mua',
      SELLER: 'Người bán',
      ADMIN: 'Quản trị',
    };
    return labels[role] || role;
  };

  const getRoleClass = (role: string) => {
    const classes: Record<string, string> = {
      CUSTOMER: 'role-customer',
      SELLER: 'role-seller',
      ADMIN: 'role-admin',
    };
    return classes[role] || '';
  };

  const handleBulkAction = (action: string) => {
    const selected = Array.from(selectedIds);
    if (selected.length === 0) return;

    switch (action) {
      case 'activate':
        setUsers(prev => prev.map(u => selected.includes(u.id) ? { ...u, status: 'active' } : u));
        break;
      case 'ban':
        setUsers(prev => prev.map(u => selected.includes(u.id) ? { ...u, status: 'banned' } : u));
        break;
      case 'delete':
        if (window.confirm(`Xóa ${selected.length} người dùng đã chọn?`)) {
          setUsers(prev => prev.filter(u => !selected.includes(u.id)));
          setSelectedIds(new Set());
        }
        break;
    }
  };

  if (loading) {
    return (
      <div className="admin-users-page">
        <div className="loading-state"><div className="spinner"></div><p>Đang tải người dùng...</p></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-users-page">
        <div className="error-state"><span className="material-symbols-outlined">error</span><p>{error}</p></div>
      </div>
    );
  }

  return (
    <section className="admin-users-page">
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">Quản lý người dùng</h1>
          <p className="page-subtitle">Danh sách tài khoản người mua, người bán và quản trị</p>
        </div>
        <div className="header-right">
          <Link to="/admin/users/new" className="btn btn-primary">
            <span className="material-symbols-outlined">person_add</span>
            Thêm người dùng
          </Link>
        </div>
      </header>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="bulk-action-bar">
          <span className="bulk-count">Đã chọn <strong>{selectedIds.size}</strong> người dùng</span>
          <div className="bulk-actions">
            <button type="button" className="btn btn-secondary" onClick={() => handleBulkAction('activate')}>
              <span className="material-symbols-outlined">check_circle</span>
              Kích hoạt
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => handleBulkAction('ban')}>
              <span className="material-symbols-outlined">block</span>
              Khóa tài khoản
            </button>
            <button type="button" className="btn btn-danger" onClick={() => handleBulkAction('delete')}>
              <span className="material-symbols-outlined">delete</span>
              Xóa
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
            <input type="text" placeholder="Tìm kiếm theo tên, email, SĐT..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="filter-select">
            <option value="all">Tất cả vai trò</option>
            <option value="CUSTOMER">Người mua</option>
            <option value="SELLER">Người bán</option>
            <option value="ADMIN">Quản trị</option>
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Không hoạt động</option>
            <option value="banned">Đã khóa</option>
            <option value="pending_verification">Chờ xác thực</option>
          </select>
        </div>
        <div className="toolbar-right">
          <span className="results-count">Hiển thị {paginatedUsers.length} / {filteredUsers.length} người dùng</span>
        </div>
      </div>

      <div className="table-card">
        {paginatedUsers.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '48px' }}>
                    <input type="checkbox" checked={isAllSelected} onChange={toggleSelectAll} aria-label="Chọn tất cả" />
                  </th>
                  <th className="user-col" style={{ minWidth: '220px' }}>Người dùng</th>
                  <th>Vai trò</th>
                  <th>Trạng thái</th>
                  <th>Xác thực</th>
                  <th className="stats-col">Hoạt động</th>
                  <th className="date-col">Đăng ký</th>
                  <th className="actions-col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user) => (
                  <tr key={user.id} className={selectedIds.has(user.id) ? 'selected' : ''}>
                    <td className="checkbox-col">
                      <input type="checkbox" checked={selectedIds.has(user.id)} onChange={() => toggleSelect(user.id)} />
                    </td>
                    <td className="user-col">
                      <div className="user-cell">
                        <div className="user-avatar">{user.avatar}</div>
                        <div className="user-info">
                          <Link to={`/admin/users/${user.id}`} className="user-name">{user.name}</Link>
                          <div className="user-contact">
                            <span className="user-email">{user.email}</span>
                            <span className="user-phone">{user.phone}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`role-badge ${getRoleClass(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusClass(user.status)}`}>
                        {getStatusLabel(user.status)}
                      </span>
                    </td>
                    <td className="verify-col">
                      <div className="verify-icons">
                        <span className={`verify-icon ${user.emailVerified ? 'verified' : 'unverified'}`} title={user.emailVerified ? 'Email đã xác thực' : 'Email chưa xác thực'}>
                          <span className="material-symbols-outlined">mail</span>
                        </span>
                        <span className={`verify-icon ${user.phoneVerified ? 'verified' : 'unverified'}`} title={user.phoneVerified ? 'SĐT đã xác thực' : 'SĐT chưa xác thực'}>
                          <span className="material-symbols-outlined">phone</span>
                        </span>
                      </div>
                    </td>
                    <td className="stats-col">
                      {user.role === 'CUSTOMER' && user.ordersCount !== undefined && (
                        <span className="stat-item">{user.ordersCount} đơn hàng</span>
                      )}
                      {user.role === 'SELLER' && user.shopsCount !== undefined && (
                        <span className="stat-item">{user.shopsCount} shop</span>
                      )}
                      {user.role === 'ADMIN' && <span className="stat-item">—</span>}
                    </td>
                    <td className="date-col">{user.createdAt}</td>
                    <td className="actions-col">
                      <div className="action-menu">
                        <button type="button" className="action-trigger" aria-label="More actions">
                          <span className="material-symbols-outlined">more_vert</span>
                        </button>
                        <div className="action-dropdown">
                          <Link to={`/admin/users/${user.id}`} className="action-item">
                            <span className="material-symbols-outlined">visibility</span>
                            Xem chi tiết
                          </Link>
                          <Link to={`/admin/users/${user.id}/edit`} className="action-item">
                            <span className="material-symbols-outlined">edit</span>
                            Chỉnh sửa
                          </Link>
                          <hr className="action-divider" />
                          {user.status !== 'active' && (
                            <button type="button" className="action-item" onClick={() => {
                              setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'active' } : u));
                            }}>
                              <span className="material-symbols-outlined">check_circle</span>
                              Kích hoạt
                            </button>
                          )}
                          {user.status === 'active' && (
                            <button type="button" className="action-item" onClick={() => {
                              setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'inactive' } : u));
                            }}>
                              <span className="material-symbols-outlined">pause_circle</span>
                              Vô hiệu hóa
                            </button>
                          )}
                          {user.status !== 'banned' && (
                            <button type="button" className="action-item action-ban" onClick={() => {
                              setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'banned' } : u));
                            }}>
                              <span className="material-symbols-outlined">block</span>
                              Khóa tài khoản
                            </button>
                          )}
                          <hr className="action-divider" />
                          <button type="button" className="action-item action-delete" onClick={() => {
                            if (window.confirm(`Xóa người dùng "${user.name}"?`)) {
                              setUsers(prev => prev.filter(u => u.id !== user.id));
                            }
                          }}>
                            <span className="material-symbols-outlined">delete</span>
                            Xóa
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
            <span className="material-symbols-outlined">people</span>
            <p>Không tìm thấy người dùng nào</p>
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