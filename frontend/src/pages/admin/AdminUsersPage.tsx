import { useState, useEffect, useRef } from 'react';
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

const MOCK_USERS: User[] = [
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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | User['role']>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | User['status']>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [modal, setModal] = useState<{ type: 'delete' | 'ban' | 'activate' | 'deactivate' | 'bulk-delete' | 'bulk-ban' | 'bulk-activate'; user: User | null; count?: number } | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setUsers(MOCK_USERS);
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

  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.phone.includes(search);
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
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

  const openModal = (type: 'delete' | 'ban' | 'activate' | 'deactivate' | 'bulk-delete' | 'bulk-ban' | 'bulk-activate', user?: User, count?: number) => {
    setModal({ type, user: user || null, count: count ?? 0 });
    setOpenDropdownId(null);
  };

  const closeModal = () => setModal(null);

  const confirmAction = () => {
    if (!modal) return;
    const { type, user, count: _count } = modal;
    const selected = Array.from(selectedIds);

    if (type === 'delete' && user) {
      setUsers(prev => prev.filter(u => u.id !== user.id));
    } else if (type === 'ban' && user) {
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'banned' } : u));
    } else if (type === 'activate' && user) {
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'active' } : u));
    } else if (type === 'deactivate' && user) {
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: 'inactive' } : u));
    } else if (type === 'bulk-delete') {
      setUsers(prev => prev.filter(u => !selected.includes(u.id)));
      setSelectedIds(new Set());
    } else if (type === 'bulk-ban') {
      setUsers(prev => prev.map(u => selected.includes(u.id) ? { ...u, status: 'banned' } : u));
    } else if (type === 'bulk-activate') {
      setUsers(prev => prev.map(u => selected.includes(u.id) ? { ...u, status: 'active' } : u));
    }
    closeModal();
    // TODO: Call API to update user status
  };

  const renderSkeletonRows = () => (
    <tbody>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: 9 }).map((_, j) => (
            <td key={j}><div className="skeleton" style={{ height: '16px', width: j === 1 ? '150px' : j === 2 ? '80px' : j === 3 ? '80px' : j === 5 ? '80px' : '60px' }} /></td>
          ))}
        </tr>
      ))}
    </tbody>
  );

  if (loading) {
    return (
      <section className="admin-users-page" aria-busy="true">
        <header className="page-header">
          <div className="header-left">
            <h1 className="page-title skeleton"></h1>
            <p className="page-subtitle skeleton"></p>
          </div>
        </header>
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-box skeleton" style={{ width: '320px' }}></div>
            <div className="filter-select skeleton" style={{ width: '160px' }}></div>
            <div className="filter-select skeleton" style={{ width: '160px' }}></div>
          </div>
        </div>
        <div className="table-card">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {['', 'Người dùng', 'Vai trò', 'Trạng thái', 'Xác thực', 'Hoạt động', 'Đăng ký', 'Thao tác'].map((_, i) => (
                    <th key={i} className="skeleton"></th>
                  ))}
                </tr>
              </thead>
              {renderSkeletonRows()}
            </table>
          </div>
        </div>
      </section>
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
            <button type="button" className="btn btn-secondary" onClick={() => openModal('bulk-activate')}>
              <span className="material-symbols-outlined">check_circle</span>
              Kích hoạt
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => openModal('bulk-ban')}>
              <span className="material-symbols-outlined">block</span>
              Khóa tài khoản
            </button>
            <button type="button" className="btn btn-danger" onClick={() => openModal('bulk-delete')}>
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
            <span className="material-symbols-outlined" aria-hidden="true">search</span>
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, email, SĐT..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
              aria-label="Tìm kiếm người dùng"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
            className="filter-select"
            aria-label="Lọc theo vai trò"
          >
            <option value="all">Tất cả vai trò</option>
            <option value="CUSTOMER">Người mua</option>
            <option value="SELLER">Người bán</option>
            <option value="ADMIN">Quản trị</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="filter-select"
            aria-label="Lọc theo trạng thái"
          >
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
          <>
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
                          <div className="user-avatar" aria-hidden="true">{user.avatar}</div>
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
                        <div className="action-menu" ref={dropdownRef}>
                          <button
                            type="button"
                            className="action-trigger"
                            aria-label="Thao tác khác"
                            aria-expanded={openDropdownId === user.id}
                            aria-haspopup="true"
                            onClick={() => setOpenDropdownId(openDropdownId === user.id ? null : user.id)}
                          >
                            <span className="material-symbols-outlined">more_vert</span>
                          </button>
                          <div className={`action-dropdown ${openDropdownId === user.id ? 'open' : ''}`} role="menu">
                            <Link to={`/admin/users/${user.id}`} className="action-item" role="menuitem">
                              <span className="material-symbols-outlined" aria-hidden="true">visibility</span>
                              Xem chi tiết
                            </Link>
                            <Link to={`/admin/users/${user.id}/edit`} className="action-item" role="menuitem">
                              <span className="material-symbols-outlined" aria-hidden="true">edit</span>
                              Chỉnh sửa
                            </Link>
                            <hr className="action-divider" />
                            {user.status !== 'active' && (
                              <button
                                type="button"
                                className="action-item"
                                role="menuitem"
                                onClick={() => openModal('activate', user)}
                              >
                                <span className="material-symbols-outlined" aria-hidden="true">check_circle</span>
                                Kích hoạt
                              </button>
                            )}
                            {user.status === 'active' && (
                              <button
                                type="button"
                                className="action-item"
                                role="menuitem"
                                onClick={() => openModal('deactivate', user)}
                              >
                                <span className="material-symbols-outlined" aria-hidden="true">pause_circle</span>
                                Vô hiệu hóa
                              </button>
                            )}
                            {user.status !== 'banned' && (
                              <button
                                type="button"
                                className="action-item action-ban"
                                role="menuitem"
                                onClick={() => openModal('ban', user)}
                              >
                                <span className="material-symbols-outlined" aria-hidden="true">block</span>
                                Khóa tài khoản
                              </button>
                            )}
                            <hr className="action-divider" />
                            <button
                              type="button"
                              className="action-item action-delete"
                              role="menuitem"
                              onClick={() => openModal('delete', user)}
                            >
                              <span className="material-symbols-outlined" aria-hidden="true">delete</span>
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

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="pagination" aria-label="Phân trang">
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  aria-label="Trang trước"
                >
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={`page-btn page-number ${currentPage === page ? 'active' : ''}`}
                    onClick={() => setCurrentPage(page)}
                    aria-label={`Trang ${page}`}
                    aria-current={currentPage === page ? 'page' : undefined}
                  >
                    {page}
                  </button>
                ))}
                <button
                  type="button"
                  className="page-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                  aria-label="Trang sau"
                >
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </nav>
            )}
          </>
        ) : (
          <div className="empty-state">
            <span className="material-symbols-outlined" aria-hidden="true">people</span>
            <p>Không tìm thấy người dùng nào</p>
          </div>
        )}
      </div>

      {/* Modals */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <header className="modal-header">
              <h2 id="modal-title" className="modal-title">
                {modal.type === 'delete' && 'Xác nhận xóa người dùng'}
                {modal.type === 'ban' && 'Xác nhận khóa tài khoản'}
                {modal.type === 'activate' && 'Xác nhận kích hoạt tài khoản'}
                {modal.type === 'deactivate' && 'Xác nhận vô hiệu hóa tài khoản'}
                {modal.type === 'bulk-delete' && `Xác nhận xóa ${modal.count} người dùng`}
                {modal.type === 'bulk-ban' && `Xác nhận khóa ${modal.count} tài khoản`}
                {modal.type === 'bulk-activate' && `Xác nhận kích hoạt ${modal.count} tài khoản`}
              </h2>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Đóng">
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>
            <div className="modal-body">
              <p className="modal-message">
                {modal.type === 'delete' && modal.user && `Bạn có chắc chắn muốn xóa người dùng <strong>${modal.user.name}</strong>? Hành động này không thể hoàn tác.`}
                {modal.type === 'ban' && modal.user && `Bạn có chắc chắn muốn khóa tài khoản <strong>${modal.user.name}</strong>? Tài khoản sẽ chuyển sang trạng thái "Đã khóa" và không thể đăng nhập.`}
                {modal.type === 'activate' && modal.user && `Bạn có chắc chắn muốn kích hoạt tài khoản <strong>${modal.user.name}</strong>? Tài khoản sẽ chuyển sang trạng thái "Hoạt động".`}
                {modal.type === 'deactivate' && modal.user && `Bạn có chắc chắn muốn vô hiệu hóa tài khoản <strong>${modal.user.name}</strong>? Tài khoản sẽ chuyển sang trạng thái "Không hoạt động".`}
                {modal.type === 'bulk-delete' && `Bạn có chắc chắn muốn xóa <strong>${modal.count}</strong> người dùng đã chọn? Hành động này không thể hoàn tác.`}
                {modal.type === 'bulk-ban' && `Bạn có chắc chắn muốn khóa <strong>${modal.count}</strong> tài khoản đã chọn? Các tài khoản sẽ chuyển sang trạng thái "Đã khóa".`}
                {modal.type === 'bulk-activate' && `Bạn có chắc chắn muốn kích hoạt <strong>${modal.count}</strong> tài khoản đã chọn? Các tài khoản sẽ chuyển sang trạng thái "Hoạt động".`}
              </p>
            </div>
            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>
                Hủy
              </button>
              <button
                type="button"
                className={`btn ${modal.type === 'delete' || modal.type === 'bulk-delete' || modal.type === 'ban' || modal.type === 'bulk-ban' ? 'btn-danger' : 'btn-primary'}`}
                onClick={confirmAction}
              >
                {modal.type === 'delete' || modal.type === 'bulk-delete' ? 'Xóa vĩnh viễn' :
                 modal.type === 'ban' || modal.type === 'bulk-ban' ? 'Khóa tài khoản' :
                 modal.type === 'activate' || modal.type === 'bulk-activate' ? 'Kích hoạt' : 'Vô hiệu hóa'}
              </button>
            </footer>
          </div>
        </div>
      )}
    </section>
  );
}