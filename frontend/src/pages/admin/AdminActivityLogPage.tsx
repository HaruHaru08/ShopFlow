import { useState, useEffect, Fragment } from 'react';
import './AdminActivityLogPage.css';

interface LogEntry {
  id: number;
  timestamp: { date: string; time: string };
  actor: { name: string; avatar: string; avatarBg: string; role: string };
  action: { label: string; type: 'create' | 'update' | 'delete' | 'lock' | 'approve' | 'login' };
  target: { type: string; name: string };
  description: string;
  ip: string;
  expanded: boolean;
  details?: {
    before?: Record<string, string>;
    after?: Record<string, string>;
    metadata?: Record<string, string>;
  };
}

const LOG_ENTRIES: LogEntry[] = [
  {
    id: 1,
    timestamp: { date: '10/12/2026', time: '14:42:18' },
    actor: { name: 'Quản trị viên', avatar: 'QT', avatarBg: 'primary', role: 'Super Admin' },
    action: { label: 'Tạo', type: 'create' },
    target: { type: 'Voucher', name: 'SALE12' },
    description: 'Tạo mã giảm giá Siêu sale 12.12',
    ip: '118.70.124.19',
    expanded: false,
    details: {
      before: {},
      after: {
        'Mã voucher': 'SALE12',
        'Tên': 'Siêu sale 12.12',
        'Loại giảm giá': 'Giảm %',
        'Giá trị': '12%',
        'Đơn tối thiểu': '500.000đ',
        'Giảm tối đa': '200.000đ',
        'Giới hạn': '10.000',
        'Thời gian': '01/12/2026 - 31/12/2026',
        'Phạm vi': 'Toàn sàn',
      },
    },
  },
  {
    id: 2,
    timestamp: { date: '10/12/2026', time: '13:15:04' },
    actor: { name: 'Nguyễn Thu Hà', avatar: 'TH', avatarBg: 'status-info-text', role: 'Kiểm duyệt viên' },
    action: { label: 'Duyệt', type: 'approve' },
    target: { type: 'Shop', name: 'TechZone VN' },
    description: 'Phê duyệt hồ sơ mở shop và cấu hình ưu đãi',
    ip: '14.232.88.102',
    expanded: true,
    details: {
      before: {
        'Trạng thái': 'Chờ duyệt',
        'Hồ sơ': 'Chưa hoàn tất',
      },
      after: {
        'Trạng thái': 'Đã duyệt',
        'Hồ sơ': 'Hoàn tất',
        'Phí sàn': '3%',
        'Hoa hồng mặc định': '5%',
        'Ngày duyệt': '10/12/2026',
      },
      metadata: {
        'Người duyệt': 'Nguyễn Thu Hà',
        'Thời gian': '13:15:04',
      },
    },
  },
  {
    id: 3,
    timestamp: { date: '10/12/2026', time: '11:22:33' },
    actor: { name: 'Trần Minh Đức', avatar: 'MD', avatarBg: 'brand-violet', role: 'Quản trị viên' },
    action: { label: 'Sửa', type: 'update' },
    target: { type: 'Sản phẩm', name: 'iPhone 15 Pro Max 256GB' },
    description: 'Cập nhật giá bán từ 29.990.000đ thành 28.490.000đ',
    ip: '45.128.201.77',
    expanded: false,
    details: {
      before: { 'Giá bán': '29.990.000đ', 'Giá khuyến mãi': '28.990.000đ' },
      after: { 'Giá bán': '28.490.000đ', 'Giá khuyến mãi': '27.490.000đ' },
    },
  },
  {
    id: 4,
    timestamp: { date: '09/12/2026', time: '16:45:12' },
    actor: { name: 'Quản trị viên', avatar: 'QT', avatarBg: 'primary', role: 'Super Admin' },
    action: { label: 'Khóa', type: 'lock' },
    target: { type: 'Người dùng', name: 'spammer_2026' },
    description: 'Khóa tài khoản vi phạm chính sách spam đánh giá',
    ip: '118.70.124.19',
    expanded: false,
    details: {
      before: { 'Trạng thái': 'Hoạt động' },
      after: { 'Trạng thái': 'Đã khóa', 'Lý do': 'Spam đánh giá', 'Thời gian khóa': 'Vĩnh viễn' },
    },
  },
  {
    id: 5,
    timestamp: { date: '09/12/2026', time: '10:30:00' },
    actor: { name: 'Nguyễn Thu Hà', avatar: 'TH', avatarBg: 'status-info-text', role: 'Kiểm duyệt viên' },
    action: { label: 'Xóa', type: 'delete' },
    target: { type: 'Đánh giá', name: 'Đánh giá #REV-4521' },
    description: 'Xóa đánh giá vi phạm quy định cộng đồng (nội dung xúc phạm)',
    ip: '14.232.88.102',
    expanded: false,
    details: {
      before: { 'Nội dung': 'Shop làm ăn vô trách nhiệm...', 'Trạng thái': 'Hiển thị' },
      after: { 'Trạng thái': 'Đã xóa', 'Lý do': 'Nội dung xúc phạm, thô tục' },
    },
  },
  {
    id: 6,
    timestamp: { date: '08/12/2026', time: '09:15:45' },
    actor: { name: 'Trần Minh Đức', avatar: 'MD', avatarBg: 'brand-violet', role: 'Quản trị viên' },
    action: { label: 'Tạo', type: 'create' },
    target: { type: 'Hoa hồng', name: 'Tỷ lệ danh mục Điện tử' },
    description: 'Cập nhật tỷ lệ hoa hồng danh mục Điện tử từ 3% thành 3.5%',
    ip: '45.128.201.77',
    expanded: false,
    details: {
      before: { 'Tỷ lệ cũ': '3%' },
      after: { 'Tỷ lệ mới': '3,5%', 'Ngày hiệu lực': '01/01/2027' },
    },
  },
  {
    id: 7,
    timestamp: { date: '08/12/2026', time: '08:00:00' },
    actor: { name: 'Quản trị viên', avatar: 'QT', avatarBg: 'primary', role: 'Super Admin' },
    action: { label: 'Đăng nhập', type: 'login' },
    target: { type: 'Hệ thống', name: 'Admin Panel' },
    description: 'Đăng nhập vào hệ thống quản trị',
    ip: '118.70.124.19',
    expanded: false,
    details: {
      metadata: {
        'User Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Vị trí': 'Hồ Chí Minh, Việt Nam',
      },
    },
  },
  {
    id: 8,
    timestamp: { date: '07/12/2026', time: '17:20:30' },
    actor: { name: 'Trần Minh Đức', avatar: 'MD', avatarBg: 'brand-violet', role: 'Quản trị viên' },
    action: { label: 'Duyệt', type: 'approve' },
    target: { type: 'Sản phẩm', name: 'Laptop Gaming ASUS ROG' },
    description: 'Phê duyệt sản phẩm mới của shop TechZone VN',
    ip: '45.128.201.77',
    expanded: false,
    details: {
      before: { 'Trạng thái': 'Chờ duyệt' },
      after: { 'Trạng thái': 'Đã duyệt', 'Hiển thị': 'Có', 'Ngày đăng': '07/12/2026' },
    },
  },
];

const ACTORS = ['Tất cả', 'Quản trị viên', 'Nguyễn Thu Hà', 'Trần Minh Đức'];
const ACTIONS = ['Tất cả', 'Tạo', 'Sửa', 'Xóa', 'Khóa', 'Duyệt', 'Đăng nhập'];
const MODULES = ['Tất cả', 'Shop', 'Sản phẩm', 'Người dùng', 'Voucher', 'Hoa hồng', 'Đánh giá'];

export default function AdminActivityLogPage() {
  const [search, setSearch] = useState('');
  const [actorFilter, setActorFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [dateRange] = useState('01/12 00:00 – 10/12 23:59');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(2);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  const filteredLogs = LOG_ENTRIES.filter(log => {
    if (search && !log.description.toLowerCase().includes(search.toLowerCase()) &&
        !log.target.name.toLowerCase().includes(search.toLowerCase()) &&
        !log.actor.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (actorFilter && log.actor.name !== actorFilter) return false;
    if (actionFilter && log.action.label !== actionFilter) return false;
    if (moduleFilter && log.target.type !== moduleFilter) return false;
    return true;
  });

  const getActionBgClass = (type: string) => {
    const classes: Record<string, string> = {
      create: 'bg-status-success-bg text-status-success-text',
      update: 'bg-status-info-bg text-status-info-text',
      delete: 'bg-status-error-bg text-status-error-text',
      lock: 'bg-status-warning-bg text-status-warning-text',
      approve: 'bg-primary-50 text-primary',
      login: 'bg-gray-100 text-gray-600',
    };
    return classes[type] || 'bg-gray-100 text-gray-600';
  };

  const getAvatarBgClass = (bg: string) => {
    const classes: Record<string, string> = {
      primary: 'bg-primary text-on-primary',
      'status-info-text': 'bg-status-info-text text-white',
      'brand-violet': 'bg-brand-violet text-on-primary',
      'status-error-bg': 'bg-status-error-bg text-status-error-text',
      'status-success-text': 'bg-status-success-text text-white',
      'status-warning-bg': 'bg-status-warning-bg text-status-warning-text',
    };
    return classes[bg] || 'bg-primary text-on-primary';
  };

  const toggleExpand = (id: number) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const renderSkeleton = () => (
    <div className="admin-activity-log-page" aria-busy="true">
      <header className="page-header">
        <div className="skeleton page-title"></div>
        <div className="skeleton page-subtitle"></div>
      </header>
      <div className="skeleton toolbar"></div>
      <div className="skeleton card-table"></div>
    </div>
  );

  if (loading) return renderSkeleton();

  return (
    <div className="admin-activity-log-page">
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">Nhật ký hoạt động</h1>
          <p className="page-subtitle">Theo dõi mọi thao tác trên hệ thống (chỉ xem, không thể xóa).</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Xuất log
          </button>
        </div>
      </header>

      <section className="card card-table" aria-label="Bảng nhật ký hoạt động">
        <div className="toolbar">
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="search"
              aria-label="Tìm theo mô tả, đối tượng"
              placeholder="Tìm theo mô tả, đối tượng…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
          <select
            aria-label="Lọc người thực hiện"
            value={actorFilter}
            onChange={e => setActorFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Người thực hiện: Tất cả</option>
            {ACTORS.slice(1).map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select
            aria-label="Lọc hành động"
            value={actionFilter}
            onChange={e => setActionFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Hành động: Tất cả</option>
            {ACTIONS.slice(1).map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select
            aria-label="Lọc module"
            value={moduleFilter}
            onChange={e => setModuleFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Module: Tất cả</option>
            {MODULES.slice(1).map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <button type="button" aria-label="Chọn khoảng ngày giờ" className="date-range-btn">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>{dateRange}</span>
          </button>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Thời gian</th>
                <th scope="col">Người thực hiện</th>
                <th scope="col">Vai trò</th>
                <th scope="col">Hành động</th>
                <th scope="col">Đối tượng</th>
                <th scope="col">Mô tả</th>
                <th scope="col">Địa chỉ IP</th>
                <th scope="col" className="expand-col"></th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => [
                <tr
                  key={log.id}
                  className={expandedId === log.id ? 'expanded-row' : ''}
                  onClick={() => toggleExpand(log.id)}
                  style={{ cursor: log.details ? 'pointer' : 'default' }}
                >
                  <td className="timestamp-cell">
                    <div className="timestamp">
                      <span className="timestamp-date">{log.timestamp.date}</span>
                      <span className="timestamp-time">{log.timestamp.time}</span>
                    </div>
                  </td>
                  <td>
                    <div className="actor-cell">
                      <div className={`actor-avatar ${getAvatarBgClass(log.actor.avatarBg)}`}>
                        {log.actor.avatar}
                      </div>
                      <span className="actor-name">{log.actor.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="role-badge">{log.actor.role}</span>
                  </td>
                  <td>
                    <span className={`action-badge ${getActionBgClass(log.action.type)}`}>
                      {log.action.label}
                    </span>
                  </td>
                  <td>
                    <div className="target-cell">
                      <span className="target-type">{log.target.type}</span>
                      <span className="target-name">{log.target.name}</span>
                    </div>
                  </td>
                  <td className="description-cell" style={{ maxWidth: '320px' }}>
                    <span className="description-text">{log.description}</span>
                  </td>
                  <td className="ip-cell">
                    <code className="ip-address">{log.ip}</code>
                  </td>
                  <td className="expand-col">
                    {log.details && (
                      <button
                        type="button"
                        aria-label={expandedId === log.id ? 'Thu gọn chi tiết' : 'Mở rộng chi tiết'}
                        aria-expanded={expandedId === log.id}
                        className="expand-btn"
                        onClick={e => { e.stopPropagation(); toggleExpand(log.id); }}
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <polyline points={expandedId === log.id ? '18 15 12 9 6 15' : '6 9 12 15 18 9'}></polyline>
                        </svg>
                      </button>
                    )}
                  </td>
                </tr>,
                expandedId === log.id && log.details && (
                  <tr key={`${log.id}-detail`} className="detail-row">
                    <td colSpan={8} className="detail-cell">
                      <div className="detail-content">
                        {log.details.before && Object.keys(log.details.before).length > 0 && (
                          <div className="detail-section">
                            <h4 className="detail-section-title">Trước khi thay đổi</h4>
                            <dl className="detail-dl">
                              {Object.entries(log.details.before).map(([key, value]) => (
                                <Fragment key={key}>
                                  <dt className="detail-dt">{key}</dt>
                                  <dd className="detail-dd">{value}</dd>
                                </Fragment>
                              ))}
                            </dl>
                          </div>
                        )}
                        {log.details.after && Object.keys(log.details.after).length > 0 && (
                          <div className="detail-section">
                            <h4 className="detail-section-title">Sau khi thay đổi</h4>
                            <dl className="detail-dl">
                              {Object.entries(log.details.after).map(([key, value]) => (
                                <Fragment key={key}>
                                  <dt className="detail-dt">{key}</dt>
                                  <dd className="detail-dd">{value}</dd>
                                </Fragment>
                              ))}
                            </dl>
                          </div>
                        )}
                        {log.details.metadata && Object.keys(log.details.metadata).length > 0 && (
                          <div className="detail-section">
                            <h4 className="detail-section-title">Thông tin bổ sung</h4>
                            <dl className="detail-dl">
                              {Object.entries(log.details.metadata).map(([key, value]) => (
                                <Fragment key={key}>
                                  <dt className="detail-dt">{key}</dt>
                                  <dd className="detail-dd">{value}</dd>
                                </Fragment>
                              ))}
                            </dl>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              ])}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={8} className="empty-state">
                    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                    </svg>
                    <p>Không có nhật ký nào</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination-footer">
          <span className="pagination-info">Hiển thị 1–{filteredLogs.length} trên {LOG_ENTRIES.length} bản ghi</span>
          <nav className="pagination" aria-label="Phân trang">
            <button type="button" className="page-btn" disabled aria-label="Trang trước">Trước</button>
            <button type="button" className="page-btn page-number active" aria-current="page" aria-label="Trang 1">1</button>
            <button type="button" className="page-btn" aria-label="Trang sau">Sau</button>
          </nav>
        </div>
      </section>
    </div>
  );
}