import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import './AdminAuditPage.css';

interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: string;
  target: string;
  details: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
  status: 'view' | 'edit' | 'delete' | 'login' | 'logout' | 'register' | 'other';
}

const mockAuditLogs: AuditLog[] = [
  {
    id: '1',
    userId: 'user-1',
    userName: 'Nguyễn Minh Anh',
    userAvatar: 'MA',
    action: 'view',
    target: 'AdminProductsPage',
    details: 'Xem chi tiết sản phẩm',
    timestamp: '2024-01-20 14:30',
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    status: 'view',
  },
  {
    id: '2',
    userId: 'user-2',
    userName: 'Trần Văn Bình',
    userAvatar: 'TB',
    action: 'edit',
    target: 'AdminUsersPage',
    details: 'Chỉnh sửa quyền người dùng',
    timestamp: '2024-01-19 10:15',
    ipAddress: '192.168.1.101',
    userAgent: 'Chrome/120.0.0.0',
    status: 'edit',
  },
  {
    id: '3',
    userId: 'user-3',
    userName: 'Lê Thị Cúc',
    userAvatar: 'LC',
    action: 'login',
    target: 'System',
    details: 'Đăng nhập thành công',
    timestamp: '2024-01-20 09:45',
    ipAddress: '192.168.1.102',
    userAgent: 'Chrome/119.0.0.0',
    status: 'login',
  },
  {
    id: '4',
    userId: 'user-4',
    userName: 'Phạm Quốc Dũng',
    userAvatar: 'PD',
    action: 'view',
    target: 'AdminOrdersPage',
    details: 'Theo dõi đơn hàng',
    timestamp: '2024-01-18 16:45',
    ipAddress: '192.168.1.103',
    userAgent: 'Safari/16.5',
    status: 'view',
  },
  {
    id: '5',
    userId: 'user-5',
    userName: 'Hoàng Mai',
    userAvatar: 'HM',
    action: 'register',
    target: 'System',
    details: 'Đăng ký tài khoản',
    timestamp: '2024-01-17 16:00',
    ipAddress: '192.168.1.104',
    userAgent: 'Chrome/120.0.0.0',
    status: 'register',
  },
  {
    id: '6',
    userId: 'user-6',
    userName: 'Vũ Thị Lan',
    userAvatar: 'VL',
    action: 'view',
    target: 'AdminCategoriesPage',
    details: 'Xem danh mục',
    timestamp: '2024-01-16 08:30',
    ipAddress: '192.168.1.105',
    userAgent: 'Firefox/115.0',
    status: 'view',
  },
  {
    id: '7',
    userId: 'user-7',
    userName: 'Đặng Văn Nam',
    userAvatar: 'DN',
    action: 'edit',
    target: 'AdminShopsPage',
    details: 'Chỉnh sửa thông tin shop',
    timestamp: '2024-01-15 14:00',
    ipAddress: '192.168.1.106',
    userAgent: 'Chrome/120.0.0.0',
    status: 'edit',
  },
  {
    id: '8',
    userId: 'user-8',
    userName: 'Bùi Thị Hương',
    userAvatar: 'BH',
    action: 'view',
    target: 'AdminDashboardPage',
    details: 'Xem tổng quan',
    timestamp: '2024-01-14 12:00',
    ipAddress: '192.168.1.107',
    userAgent: 'Chrome/119.0.0.0',
    status: 'view',
  },
  {
    id: '9',
    userId: 'user-9',
    userName: 'Bùi Thị Hương',
    userAvatar: 'BH',
    action: 'view',
    target: 'AdminProductsPage',
    details: 'Xem sản phẩm',
    timestamp: '2024-01-13 11:00',
    ipAddress: '192.168.1.108',
    userAgent: 'Chrome/118.0.0.0',
    status: 'view',
  },
  {
    id: '10',
    userId: 'user-10',
    userName: 'Ngô Văn Phong',
    userAvatar: 'NP',
    action: 'view',
    target: 'AdminReviewsPage',
    details: 'Theo dõi đánh giá',
    timestamp: '2024-01-12 09:00',
    ipAddress: '192.168.1.109',
    userAgent: 'Edge/119.0.0.0',
    status: 'view',
  },
];

const statusLabels: Record<AuditLog['status'], string> = {
  view: 'Xem',
  edit: 'Chỉnh sửa',
  delete: 'Xóa',
  login: 'Đăng nhập',
  logout: 'Đăng xuất',
  register: 'Đăng ký',
  other: 'Hành động khác',
};

const statusClasses: Record<AuditLog['status'], string> = {
  view: 'status-view',
  edit: 'status-edit',
  delete: 'status-delete',
  login: 'status-login',
  logout: 'status-logout',
  register: 'status-register',
  other: 'status-other',
};

export default function AdminAuditPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockAuditLogs);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AuditLog['status']>('all');
  const [userFilter, setUserFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');

  const filteredLogs = useMemo(() => {
    return auditLogs.filter(log => {
      const matchSearch = log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.details.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || log.status === statusFilter;
      const matchUser = userFilter === 'all' || log.userId === userFilter;
      return matchSearch && matchStatus && matchUser;
    });
  }, [auditLogs, searchQuery, statusFilter, userFilter]);

  const totalPages = Math.ceil(filteredLogs.length / 10);
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * 10;
    return filteredLogs.slice(start, start + 10);
  }, [filteredLogs, currentPage]);

  const isAllSelected = paginatedLogs.length > 0 && paginatedLogs.every(log => selectedIds.has(log.id));

  const toggleSelectAll = useCallback(() => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedLogs.map(log => log.id)));
    }
  }, [isAllSelected, paginatedLogs]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleDelete = useCallback((id: string) => {
    if (window.confirm('Xóa bản ghi audit này?')) {
      setAuditLogs(prev => prev.filter(log => log.id !== id));
    }
  }, []);

  const handleBulkDelete = useCallback(() => {
    if (window.confirm(`Xóa ${selectedIds.size} bản ghi audit đã chọn?`)) {
      setAuditLogs(prev => prev.filter(log => !selectedIds.has(log.id)));
      setSelectedIds(new Set());
    }
  }, [selectedIds]);

  return (
    <section className="admin-audit-page">
      <header className="page-header">
        <div className="header-left">
          <h1>Nhật ký hoạt động</h1>
          <p className="page-desc">Xem audit log (chi tiết, không sửa/xóa), phân trang + lọc</p>
        </div>
        <div className="header-right">
          <button type="button" className="btn btn-primary">
            <span className="material-symbols-outlined">history</span>
            Xuất báo cáo
          </button>
        </div>
      </header>

      {selectedIds.size > 0 && (
        <div className="bulk-actions-bar">
          <span className="selected-count">Đã chọn {selectedIds.size} bản ghi</span>
          <div className="bulk-buttons">
            <button type="button" className="btn btn-success" onClick={handleBulkDelete}>
              <span className="material-symbols-outlined">delete</span>
              Xóa
            </button>
            <button type="button" className="btn btn-warning" onClick={() => setSelectedIds(new Set())}>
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
              placeholder="Tìm kiếm người dùng, hành động, thời gian..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | AuditLog['status'])} className="filter-select">
            <option value="all">Tất cả trạng thái</option>
            <option value="view">Xem</option>
            <option value="edit">Chỉnh sửa</option>
            <option value="delete">Xóa</option>
            <option value="login">Đăng nhập</option>
            <option value="logout">Đăng xuất</option>
            <option value="register">Đăng ký</option>
          </select>
          <select value={userFilter} onChange={(e) => setUserFilter(e.target.value)} className="filter-select">
            <option value="all">Tất cả người dùng</option>
            <option value="user-1">Nguyễn Minh Anh</option>
            <option value="user-2">Trần Văn Bình</option>
            <option value="user-3">Lê Thị Cúc</option>
            <option value="user-4">Phạm Quốc Dũng</option>
            <option value="user-10">Ngô Văn Phong</option>
          </select>
        </div>
        <div className="toolbar-right">
          <span className="results-count">Hiển thị {paginatedLogs.length} / {filteredLogs.length} bản ghi</span>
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
          <div className="summary-icon summary-total"><span className="material-symbols-outlined">history</span></div>
          <div className="summary-info">
            <div className="summary-value">{auditLogs.length}</div>
            <div className="summary-label">Tổng bản ghi</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-view"><span className="material-symbols-outlined">visibility</span></div>
          <div className="summary-info">
            <div className="summary-value">{auditLogs.filter(l => l.status === 'view').length}</div>
            <div className="summary-label">Xem</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-edit"><span className="material-symbols-outlined">edit</span></div>
          <div className="summary-info">
            <div className="summary-value">{auditLogs.filter(l => l.status === 'edit').length}</div>
            <div className="summary-label">Chỉnh sửa</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-login"><span className="material-symbols-outlined">login</span></div>
          <div className="summary-info">
            <div className="summary-value">{auditLogs.filter(l => l.status === 'login').length}</div>
            <div className="summary-label">Đăng nhập</div>
          </div>
        </div>
      </div>

      <div className="table-card">
        {viewMode === 'table' ? (
          <>
            {paginatedLogs.length > 0 ? (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '48px' }}>
                        <input type="checkbox" checked={isAllSelected} onChange={toggleSelectAll} aria-label="Chọn tất cả" />
                      </th>
                      <th className="user-col">Người dùng</th>
                      <th className="action-col">Hành động</th>
                      <th className="target-col">Mục tiêu</th>
                      <th className="details-col">Chi tiết</th>
                      <th className="timestamp-col">Thời gian</th>
                      <th className="ip-col">IP</th>
                      <th className="status-col">Trạng thái</th>
                      <th className="actions-col">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedLogs.map((log) => (
                      <tr key={log.id} className={selectedIds.has(log.id) ? 'selected' : ''}>
                        <td className="checkbox-col">
                          <input type="checkbox" checked={selectedIds.has(log.id)} onChange={() => toggleSelect(log.id)} />
                        </td>
                        <td className="user-col">
                          <div className="user-cell">
                            <div className="user-avatar">{log.userAvatar}</div>
                            <div className="user-info">
                              <Link to={`/admin/users/${log.userId}`} className="user-name">{log.userName}</Link>
                              <span className="user-id">ID: {log.userId}</span>
                            </div>
                          </div>
                        </td>
                        <td className="action-col">
                          <span className={`action-badge ${statusClasses[log.status]}`}>
                            {statusLabels[log.status]}
                          </span>
                        </td>
                        <td className="target-col">
                          <span className="target-name">{log.target}</span>
                        </td>
                        <td className="details-col" title={log.details}>
                          <div className="details-text">{log.details}</div>
                        </td>
                        <td className="timestamp-col">
                          <div className="timestamp-text">{log.timestamp}</div>
                        </td>
                        <td className="ip-col">
                          <span className="ip-text">{log.ipAddress}</span>
                        </td>
                        <td className="status-col">
                          <span className={`status-badge ${statusClasses[log.status]}`}>{statusLabels[log.status]}</span>
                        </td>
                        <td className="actions-col">
                          <div className="action-menu">
                            <button type="button" className="action-trigger" aria-label="More actions">
                              <span className="material-symbols-outlined">more_vert</span>
                            </button>
                            <div className="action-dropdown">
                              <button type="button" className="action-item" onClick={() => handleDelete(log.id)}>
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
                <span className="material-symbols-outlined">history</span>
                <p>Không có dữ liệu audit</p>
              </div>
            )}
          </>
        ) : (
          <>
            {paginatedLogs.length > 0 ? (
              <div className="audit-grid">
                {paginatedLogs.map((log) => (
                  <article key={log.id} className={`audit-card ${selectedIds.has(log.id) ? 'selected' : ''}`}>
                    <div className="audit-header">
                      <div className="user-info">
                        <div className="user-avatar">{log.userAvatar}</div>
                        <div className="user-details">
                          <Link to={`/admin/users/${log.userId}`} className="user-name">{log.userName}</Link>
                          <span className="user-id">ID: {log.userId}</span>
                        </div>
                      </div>
                      <span className={`action-badge ${statusClasses[log.status]}`}>{statusLabels[log.status]}</span>
                    </div>
                    <div className="audit-body">
                      <div className="audit-details">
                        <div className="audit-action">
                          <span className="action-label">{log.action}</span>
                        </div>
                        <div className="audit-target">
                          <span className="target-label">{log.target}</span>
                        </div>
                        {log.details && (
                          <div className="audit-details-text">
                            <span className="detail-label">Chi tiết:</span>
                            <span className="detail-text">{log.details}</span>
                          </div>
                        )}
                      </div>
                      <div className="audit-meta">
                        <div className="meta-row">
                          <span className="meta-label">Thời gian:</span>
                          <span className="meta-value">{log.timestamp}</span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">IP:</span>
                          <span className="meta-value">{log.ipAddress}</span>
                        </div>
                        <div className="meta-row">
                          <span className="meta-label">User Agent:</span>
                          <span className="meta-value">{log.userAgent}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="material-symbols-outlined">history</span>
                <p>Không có dữ liệu audit</p>
              </div>
            )}
          </>
        )}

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