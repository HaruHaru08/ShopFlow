import { useState, useMemo, useCallback } from 'react';
import './AdminVouchersPage.css';

interface Voucher {
  id: string;
  code: string;
  name: string;
  type: 'percent' | 'fixed' | 'shipping' | 'buy_x_get_y';
  discountValue: number;
  maxDiscount?: number;
  minOrderValue: number;
  usageLimit: number;
  usedCount: number;
  perUserLimit: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'inactive' | 'expired' | 'draft';
  applicableTo: 'all' | 'category' | 'shop' | 'product';
  applicableIds: string[];
  createdAt: string;
}

const mockVouchers: Voucher[] = [
  {
    id: '1',
    code: 'WELCOME10',
    name: 'Chào mừng thành viên mới',
    type: 'percent',
    discountValue: 10,
    maxDiscount: 50000,
    minOrderValue: 100000,
    usageLimit: 1000,
    usedCount: 847,
    perUserLimit: 1,
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    status: 'active',
    applicableTo: 'all',
    applicableIds: [],
    createdAt: '2023-12-20',
  },
  {
    id: '2',
    code: 'FREESHIP',
    name: 'Miễn phí vận chuyển',
    type: 'shipping',
    discountValue: 0,
    minOrderValue: 200000,
    usageLimit: 5000,
    usedCount: 3241,
    perUserLimit: 5,
    startDate: '2024-01-01',
    endDate: '2024-06-30',
    status: 'active',
    applicableTo: 'all',
    applicableIds: [],
    createdAt: '2023-12-25',
  },
  {
    id: '3',
    code: 'FLASH20',
    name: 'Flash sale 20%',
    type: 'percent',
    discountValue: 20,
    maxDiscount: 200000,
    minOrderValue: 500000,
    usageLimit: 500,
    usedCount: 482,
    perUserLimit: 1,
    startDate: '2024-01-15',
    endDate: '2024-01-20',
    status: 'expired',
    applicableTo: 'category',
    applicableIds: ['electronics', 'fashion'],
    createdAt: '2024-01-10',
  },
  {
    id: '4',
    code: 'NEWYEAR50K',
    name: 'Giảm 50K năm mới',
    type: 'fixed',
    discountValue: 50000,
    minOrderValue: 300000,
    usageLimit: 2000,
    usedCount: 156,
    perUserLimit: 2,
    startDate: '2024-01-25',
    endDate: '2024-02-10',
    status: 'draft',
    applicableTo: 'all',
    applicableIds: [],
    createdAt: '2024-01-15',
  },
  {
    id: '5',
    code: 'BUY2GET1',
    name: 'Mua 2 tặng 1',
    type: 'buy_x_get_y',
    discountValue: 1,
    minOrderValue: 0,
    usageLimit: 300,
    usedCount: 89,
    perUserLimit: 1,
    startDate: '2024-02-01',
    endDate: '2024-02-28',
    status: 'active',
    applicableTo: 'product',
    applicableIds: ['prod-1', 'prod-2', 'prod-3'],
    createdAt: '2024-01-20',
  },
  {
    id: '6',
    code: 'SHOP100K',
    name: 'Voucher shop 100K',
    type: 'fixed',
    discountValue: 100000,
    minOrderValue: 500000,
    usageLimit: 100,
    usedCount: 67,
    perUserLimit: 1,
    startDate: '2024-01-01',
    endDate: '2024-03-31',
    status: 'inactive',
    applicableTo: 'shop',
    applicableIds: ['shop-1', 'shop-2'],
    createdAt: '2023-12-28',
  },
];

const typeLabels: Record<Voucher['type'], string> = {
  percent: 'Giảm %',
  fixed: 'Giảm số tiền',
  shipping: 'Freeship',
  buy_x_get_y: 'Mua tặng',
};

const statusLabels: Record<Voucher['status'], string> = {
  active: 'Đang hoạt động',
  inactive: 'Tạm dừng',
  expired: 'Hết hạn',
  draft: 'Nháp',
};

const statusClasses: Record<Voucher['status'], string> = {
  active: 'status-active',
  inactive: 'status-inactive',
  expired: 'status-expired',
  draft: 'status-draft',
};

const applicableLabels: Record<Voucher['applicableTo'], string> = {
  all: 'Toàn sàn',
  category: 'Theo danh mục',
  shop: 'Theo shop',
  product: 'Theo sản phẩm',
};

export default function AdminVouchersPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>(mockVouchers);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Voucher['status']>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | Voucher['type']>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);

  const filteredVouchers = useMemo(() => {
    return vouchers.filter(v => {
      const matchSearch = v.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || v.status === statusFilter;
      const matchType = typeFilter === 'all' || v.type === typeFilter;
      return matchSearch && matchStatus && matchType;
    });
  }, [vouchers, searchQuery, statusFilter, typeFilter]);

  const totalPages = Math.ceil(filteredVouchers.length / 10);
  const paginatedVouchers = useMemo(() => {
    const start = (currentPage - 1) * 10;
    return filteredVouchers.slice(start, start + 10);
  }, [filteredVouchers, currentPage]);

  const isAllSelected = paginatedVouchers.length > 0 && paginatedVouchers.every(v => selectedIds.has(v.id));

  const toggleSelectAll = useCallback(() => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(paginatedVouchers.map(v => v.id)));
    }
  }, [isAllSelected, paginatedVouchers]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleOpenCreate = useCallback(() => {
    setEditingVoucher(null);
    setShowModal(true);
  }, []);

  const handleEdit = useCallback((voucher: Voucher) => {
    setEditingVoucher(voucher);
    setShowModal(true);
  }, []);

  const handleStatusChange = useCallback((id: string, status: Voucher['status']) => {
    setVouchers(prev => prev.map(v => v.id === id ? { ...v, status } : v));
  }, []);

  const handleDelete = useCallback((id: string) => {
    if (window.confirm('Xóa voucher này?')) {
      setVouchers(prev => prev.filter(v => v.id !== id));
    }
  }, []);

  const handleBulkActivate = useCallback(() => {
    setVouchers(prev => prev.map(v => selectedIds.has(v.id) ? { ...v, status: 'active' } : v));
    setSelectedIds(new Set());
  }, [selectedIds]);

  const handleBulkDeactivate = useCallback(() => {
    setVouchers(prev => prev.map(v => selectedIds.has(v.id) ? { ...v, status: 'inactive' } : v));
    setSelectedIds(new Set());
  }, [selectedIds]);

  return (
    <section className="admin-vouchers-page">
      <header className="page-header">
        <div className="header-left">
          <h1>Quản lý voucher sàn</h1>
          <p className="page-desc">Tạo và quản lý các mã giảm giá, freeship, chương trình khuyến mãi</p>
        </div>
        <div className="header-right">
          <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
            <span className="material-symbols-outlined">add</span>
            Tạo voucher mới
          </button>
        </div>
      </header>

      {selectedIds.size > 0 && (
        <div className="bulk-actions-bar">
          <span className="selected-count">Đã chọn {selectedIds.size} voucher</span>
          <div className="bulk-buttons">
            <button type="button" className="btn btn-success" onClick={handleBulkActivate}>
              <span className="material-symbols-outlined">check_circle</span>
              Kích hoạt
            </button>
            <button type="button" className="btn btn-warning" onClick={handleBulkDeactivate}>
              <span className="material-symbols-outlined">pause_circle</span>
              Tạm dừng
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
              placeholder="Tìm kiếm mã, tên voucher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | Voucher['status'])} className="filter-select">
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Tạm dừng</option>
            <option value="expired">Hết hạn</option>
            <option value="draft">Nháp</option>
          </select>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as 'all' | Voucher['type'])} className="filter-select">
            <option value="all">Tất cả loại</option>
            <option value="percent">Giảm %</option>
            <option value="fixed">Giảm số tiền</option>
            <option value="shipping">Freeship</option>
            <option value="buy_x_get_y">Mua tặng</option>
          </select>
        </div>
        <div className="toolbar-right">
          <span className="results-count">Hiển thị {paginatedVouchers.length} / {filteredVouchers.length} voucher</span>
        </div>
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-icon summary-total"><span className="material-symbols-outlined">local_offer</span></div>
          <div className="summary-info">
            <div className="summary-value">{vouchers.length}</div>
            <div className="summary-label">Tổng voucher</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-active"><span className="material-symbols-outlined">check_circle</span></div>
          <div className="summary-info">
            <div className="summary-value">{vouchers.filter(v => v.status === 'active').length}</div>
            <div className="summary-label">Đang hoạt động</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-usage"><span className="material-symbols-outlined">analytics</span></div>
          <div className="summary-info">
            <div className="summary-value">{vouchers.reduce((sum, v) => sum + v.usedCount, 0).toLocaleString('vi-VN')}</div>
            <div className="summary-label">Lượt sử dụng</div>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon summary-revenue"><span className="material-symbols-outlined">discount</span></div>
          <div className="summary-info">
            <div className="summary-value">{vouchers.reduce((sum, v) => sum + v.discountValue * v.usedCount, 0).toLocaleString('vi-VN')} ₫</div>
            <div className="summary-label">Giá trị giảm</div>
          </div>
        </div>
      </div>

      <div className="table-card">
        {paginatedVouchers.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '48px' }}>
                    <input type="checkbox" checked={isAllSelected} onChange={toggleSelectAll} aria-label="Chọn tất cả" />
                  </th>
                  <th className="code-col">Mã</th>
                  <th className="name-col">Tên voucher</th>
                  <th className="type-col">Loại</th>
                  <th className="discount-col">Giá trị giảm</th>
                  <th className="condition-col">Điều kiện</th>
                  <th className="usage-col">Sử dụng / Giới hạn</th>
                  <th className="applicable-col">Áp dụng cho</th>
                  <th className="date-col">Thời gian</th>
                  <th className="status-col">Trạng thái</th>
                  <th className="actions-col">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {paginatedVouchers.map((voucher) => (
                  <tr key={voucher.id} className={selectedIds.has(voucher.id) ? 'selected' : ''}>
                    <td className="checkbox-col">
                      <input type="checkbox" checked={selectedIds.has(voucher.id)} onChange={() => toggleSelect(voucher.id)} />
                    </td>
                    <td className="code-col">
                      <span className="voucher-code">{voucher.code}</span>
                    </td>
                    <td className="name-col">
                      <span className="voucher-name">{voucher.name}</span>
                    </td>
                    <td className="type-col">
                      <span className="type-badge">{typeLabels[voucher.type]}</span>
                    </td>
                    <td className="discount-col">
                      {voucher.type === 'percent' && `${voucher.discountValue}%`}{' '}
                      {voucher.type === 'percent' && voucher.maxDiscount && `(max ${voucher.maxDiscount.toLocaleString('vi-VN')} ₫)`}
                      {voucher.type === 'fixed' && `${voucher.discountValue.toLocaleString('vi-VN')} ₫`}
                      {voucher.type === 'shipping' && 'Miễn phí VC'}
                      {voucher.type === 'buy_x_get_y' && `Mua ${voucher.discountValue} tặng 1`}
                    </td>
                    <td className="condition-col">
                      <span className="condition-text">
                        Đơn tối thiểu: {voucher.minOrderValue.toLocaleString('vi-VN')} ₫
                      </span>
                    </td>
                    <td className="usage-col">
                      <span className="usage-text">{voucher.usedCount.toLocaleString('vi-VN')} / {voucher.usageLimit.toLocaleString('vi-VN')}</span>
                      <div className="usage-bar">
                        <div className="usage-fill" style={{ width: `${Math.min(100, (voucher.usedCount / voucher.usageLimit) * 100)}%` }}></div>
                      </div>
                    </td>
                    <td className="applicable-col">
                      <span className="applicable-badge">{applicableLabels[voucher.applicableTo]}</span>
                      {voucher.applicableIds.length > 0 && (
                        <span className="applicable-detail">({voucher.applicableIds.length})</span>
                      )}
                    </td>
                    <td className="date-col">
                      <div className="date-range">
                        <span>{voucher.startDate}</span>
                        <span className="date-separator">→</span>
                        <span>{voucher.endDate}</span>
                      </div>
                    </td>
                    <td className="status-col">
                      <span className={`status-badge ${statusClasses[voucher.status]}`}>
                        {statusLabels[voucher.status]}
                      </span>
                    </td>
                    <td className="actions-col">
                      <div className="action-menu">
                        <button type="button" className="action-trigger" aria-label="More actions">
                          <span className="material-symbols-outlined">more_vert</span>
                        </button>
                        <div className="action-dropdown">
                          <button type="button" className="action-item" onClick={() => handleEdit(voucher)}>
                            <span className="material-symbols-outlined">edit</span>
                            Chỉnh sửa
                          </button>
                          <hr className="action-divider" />
                          {voucher.status === 'draft' && (
                            <button type="button" className="action-item action-activate" onClick={() => handleStatusChange(voucher.id, 'active')}>
                              <span className="material-symbols-outlined">check_circle</span>
                              Kích hoạt
                            </button>
                          )}
                          {voucher.status === 'active' && (
                            <button type="button" className="action-item action-pause" onClick={() => handleStatusChange(voucher.id, 'inactive')}>
                              <span className="material-symbols-outlined">pause_circle</span>
                              Tạm dừng
                            </button>
                          )}
                          {voucher.status === 'inactive' && (
                            <button type="button" className="action-item action-activate" onClick={() => handleStatusChange(voucher.id, 'active')}>
                              <span className="material-symbols-outlined">check_circle</span>
                              Kích hoạt lại
                            </button>
                          )}
                          <hr className="action-divider" />
                          <button type="button" className="action-item action-duplicate" onClick={() => {
                            const newVoucher: Voucher = {
                              ...voucher,
                              id: Date.now().toString(),
                              code: voucher.code + '_COPY',
                              name: voucher.name + ' (Copy)',
                              usedCount: 0,
                              status: 'draft',
                              createdAt: new Date().toISOString().split('T')[0],
                            };
                            setVouchers(prev => [newVoucher, ...prev]);
                          }}>
                            <span className="material-symbols-outlined">content_copy</span>
                            Nhân bản
                          </button>
                          <button type="button" className="action-item action-delete" onClick={() => handleDelete(voucher.id)}>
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
            <span className="material-symbols-outlined">local_offer</span>
            <p>Không tìm thấy voucher nào</p>
          </div>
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

      {/* Modal Placeholder */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingVoucher ? 'Chỉnh sửa voucher' : 'Tạo voucher mới'}</h3>
              <button type="button" className="modal-close" onClick={() => setShowModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="modal-body">
              <p style={{ padding: '24px', textAlign: 'center', color: 'var(--sf-text-secondary)' }}>
                Form chi tiết voucher sẽ được triển khai ở bước tiếp theo (F58)
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Hủy</button>
              <button type="button" className="btn btn-primary" onClick={() => setShowModal(false)}>Lưu</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}