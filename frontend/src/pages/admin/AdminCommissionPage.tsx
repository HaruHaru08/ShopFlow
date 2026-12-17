import { useState, useEffect } from 'react';
import './AdminCommissionPage.css';

type CommissionTab = 'config' | 'report';

interface CommissionRate {
  id: number;
  target: string;
  targetType: 'category' | 'shop';
  rate: string;
  effectiveDate: string;
  status: 'active' | 'upcoming' | 'expired';
  avatar?: string;
  avatarBg?: string;
}

interface CommissionReport {
  month: string;
  amount: number; // in millions VND
}

interface ShopCommission {
  id: number;
  name: string;
  avatar: string;
  avatarBg: string;
  revenue: number; // in VND
  rate: string;
  commission: number; // in VND
}

const COMMISSION_RATES: CommissionRate[] = [
  {
    id: 1,
    target: 'Điện tử',
    targetType: 'category',
    rate: '3%',
    effectiveDate: '01/10/2026',
    status: 'active',
  },
  {
    id: 2,
    target: 'Thời trang',
    targetType: 'category',
    rate: '6%',
    effectiveDate: '15/10/2026',
    status: 'active',
  },
  {
    id: 3,
    target: 'TechZone VN',
    targetType: 'shop',
    rate: '2,5%',
    effectiveDate: '01/11/2026',
    status: 'active',
    avatar: 'TZ',
    avatarBg: 'primary',
  },
  {
    id: 4,
    target: 'Lumina Beauty',
    targetType: 'shop',
    rate: '4%',
    effectiveDate: '01/01/2027',
    status: 'upcoming',
    avatar: 'LB',
    avatarBg: 'status-error-bg',
  },
  {
    id: 5,
    target: 'Nhà cửa & Đời sống',
    targetType: 'category',
    rate: '4,5%',
    effectiveDate: '01/07/2026',
    status: 'expired',
  },
];

const MONTHLY_REPORT: CommissionReport[] = [
  { month: 'T1', amount: 14.2 },
  { month: 'T2', amount: 16.8 },
  { month: 'T3', amount: 19.5 },
  { month: 'T4', amount: 18.1 },
  { month: 'T5', amount: 21.4 },
  { month: 'T6', amount: 24.0 },
  { month: 'T7', amount: 22.8 },
  { month: 'T8', amount: 25.6 },
  { month: 'T9', amount: 27.2 },
  { month: 'T10', amount: 29.5 },
  { month: 'T11', amount: 38.3 },
  { month: 'T12', amount: 41.6 },
];

const SHOP_COMMISSIONS: ShopCommission[] = [
  { id: 1, name: 'TechZone VN', avatar: 'TZ', avatarBg: 'primary', revenue: 1840000000, rate: '2,5%', commission: 46000000 },
  { id: 2, name: 'Lumina Beauty', avatar: 'LB', avatarBg: 'status-error-bg', revenue: 780000000, rate: '5%', commission: 39000000 },
  { id: 3, name: 'Gia Dụng Xanh Official', avatar: 'GX', avatarBg: 'status-success-text', revenue: 640000000, rate: '5%', commission: 32000000 },
  { id: 4, name: 'UrbanWear Studio', avatar: 'UW', avatarBg: 'brand-violet', revenue: 490000000, rate: '6%', commission: 29400000 },
  { id: 5, name: 'Kicks Hub VN', avatar: 'KH', avatarBg: 'status-warning-bg', revenue: 420000000, rate: '6%', commission: 25200000 },
  { id: 6, name: 'Minimal Sound Store', avatar: 'MS', avatarBg: 'status-info-text', revenue: 510000000, rate: '3%', commission: 15300000 },
];

export default function AdminCommissionPage() {
  const [activeTab, setActiveTab] = useState<CommissionTab>('config');
  const [defaultRate, setDefaultRate] = useState(5);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: 'add' | 'edit'; rate?: CommissionRate } | null>(null);
  const [formData, setFormData] = useState({
    targetType: 'category',
    target: '',
    rate: '',
    effectiveDate: '',
  });

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      active: 'Đang áp dụng',
      upcoming: 'Sắp hiệu lực',
      expired: 'Hết hạn',
    };
    return labels[status] || status;
  };

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      active: 'status-success',
      upcoming: 'status-warning',
      expired: 'status-neutral',
    };
    return classes[status] || 'status-neutral';
  };

  const getAvatarBgClass = (bg?: string) => {
    if (!bg) return '';
    const classes: Record<string, string> = {
      primary: 'bg-primary text-on-primary',
      'status-error-bg': 'bg-status-error-bg text-status-error-text',
      'status-success-text': 'bg-status-success-text text-on-primary',
      'brand-violet': 'bg-brand-violet text-on-primary',
      'status-warning-bg': 'bg-status-warning-bg text-status-warning-text',
      'status-info-text': 'bg-status-info-text text-on-primary',
    };
    return classes[bg] || 'bg-primary text-on-primary';
  };

  const formatCurrency = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

  const openModal = (type: 'add' | 'edit', rate?: CommissionRate) => {
    if (type === 'edit' && rate) {
      setFormData({
        targetType: rate.targetType,
        target: rate.target,
        rate: rate.rate.replace('%', ''),
        effectiveDate: rate.effectiveDate,
      });
    } else {
      setFormData({ targetType: 'category', target: '', rate: '', effectiveDate: '' });
    }
    setModal({ type, rate });
  };

  const closeModal = () => setModal(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Call API to save commission rate
    closeModal();
  };

  const handleDelete = (_id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tỷ lệ này?')) {
      // TODO: Call API to delete
    }
  };

  const renderSkeleton = () => (
    <div className="admin-commission-page" aria-busy="true">
      <header className="page-header">
        <div className="header-left">
          <div className="skeleton page-title"></div>
          <div className="skeleton page-subtitle"></div>
        </div>
      </header>
      <div className="tabs skeleton"></div>
      <div className="skeleton card-highlight"></div>
      <div className="skeleton card-table"></div>
      <div className="skeleton card-chart"></div>
      <div className="skeleton card-table"></div>
    </div>
  );

  if (loading) return renderSkeleton();

  return (
    <div className="admin-commission-page">
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">Quản lý hoa hồng</h1>
          <p className="page-subtitle">Cấu hình tỷ lệ hoa hồng và xem báo cáo thu nhập của sàn.</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" aria-label="Xuất báo cáo">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Xuất báo cáo
          </button>
          <button type="button" className="btn btn-secondary" aria-label="Chọn khoảng thời gian">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            01/01/2026 – 10/12/2026
          </button>
        </div>
      </header>

      <div role="tablist" aria-label="Chế độ quản lý hoa hồng" className="tabs">
        <button
          role="tab"
          aria-selected={activeTab === 'config'}
          type="button"
          className={`tab-btn ${activeTab === 'config' ? 'active' : ''}`}
          onClick={() => setActiveTab('config')}
        >
          Cấu hình tỷ lệ
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'report'}
          type="button"
          className={`tab-btn ${activeTab === 'report' ? 'active' : ''}`}
          onClick={() => setActiveTab('report')}
        >
          Báo cáo hoa hồng
        </button>
      </div>

      {activeTab === 'config' && (
        <>
          {/* Default Rate Card */}
          <section className="card card-highlight" aria-label="Tỷ lệ hoa hồng mặc định">
            <div className="highlight-main">
              <div className="rate-display">
                <span className="rate-value">{defaultRate}%</span>
              </div>
              <div className="rate-info">
                <h2 className="rate-title">Tỷ lệ hoa hồng mặc định</h2>
                <p className="rate-desc">Áp dụng cho mọi shop chưa có tỷ lệ riêng</p>
                <span className="rate-meta">Cập nhật lần cuối: 01/11/2026 bởi Quản trị viên</span>
              </div>
            </div>
            <div className="highlight-actions">
              <div className="rate-input-wrapper">
                <button type="button" className="rate-btn" aria-label="Giảm tỷ lệ" onClick={() => setDefaultRate(d => Math.max(0, d - 0.5))}>
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </button>
                <input
                  type="number"
                  value={defaultRate}
                  onChange={e => setDefaultRate(Number(e.target.value) || 0)}
                  className="rate-input"
                  aria-label="Tỷ lệ phần trăm mặc định"
                  min="0"
                  max="100"
                  step="0.5"
                />
                <span className="rate-unit">%</span>
                <button type="button" className="rate-btn" aria-label="Tăng tỷ lệ" onClick={() => setDefaultRate(d => d + 0.5)}>
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </button>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => { /* TODO: save default rate */ }}>
                Lưu thay đổi
              </button>
            </div>
          </section>

          {/* Custom Rates Table */}
          <section className="card card-table" aria-label="Bảng tỷ lệ hoa hồng riêng">
            <div className="card-header">
              <div className="card-header-left">
                <h2 className="card-title">Tỷ lệ riêng</h2>
                <p className="card-desc">Ưu tiên áp dụng theo danh mục hoặc từng shop cụ thể.</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => openModal('add')}>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                Thêm tỷ lệ riêng
              </button>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Đối tượng</th>
                    <th scope="col">Loại</th>
                    <th scope="col">Tỷ lệ</th>
                    <th scope="col">Ngày hiệu lực</th>
                    <th scope="col">Trạng thái</th>
                    <th scope="col" className="actions-col">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {COMMISSION_RATES.map((rate, index) => (
                    <tr key={index}>
                      <td>
                        <div className="target-cell">
                          <div className={`target-avatar ${getAvatarBgClass(rate.avatarBg)}`}>
                            {rate.avatar ? (
                              <span>{rate.avatar}</span>
                            ) : rate.targetType === 'category' ? (
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                            ) : (
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 9l1.5-5h15L21 9"></path><path d="M3 9v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9"></path><path d="M9 21v-6a3 3 0 0 1 6 0v6"></path></svg>
                            )}
                          </div>
                          <span className="target-name">{rate.target}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`type-badge ${rate.targetType === 'category' ? 'type-category' : 'type-shop'}`}>
                          {rate.targetType === 'category' ? 'Danh mục' : 'Shop'}
                        </span>
                      </td>
                      <td className="rate-value-cell">{rate.rate}</td>
                      <td className="date-cell">{rate.effectiveDate}</td>
                      <td>
                        <span className={`status-badge ${getStatusClass(rate.status)}`}>
                          <span className="status-dot"></span>
                          {getStatusLabel(rate.status)}
                        </span>
                      </td>
                      <td className="actions-col">
                        <div className="action-buttons">
                          <button type="button" className="action-btn" aria-label={`Sửa tỷ lệ ${rate.target}`} onClick={() => openModal('edit', rate)}>
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                          </button>
                          <button type="button" className="action-btn action-delete" aria-label={`Xóa tỷ lệ ${rate.target}`} onClick={() => handleDelete(rate.id)}>
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {activeTab === 'report' && (
        <>
          {/* KPI Cards */}
          <section className="kpi-grid" aria-label="Chỉ số hoa hồng">
            <article className="kpi-card">
              <div className="kpi-header">
                <span className="kpi-label">Tổng hoa hồng</span>
                <div className="kpi-icon kpi-icon-primary">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"></path><path d="M12 18V6"></path></svg>
                </div>
              </div>
              <div className="kpi-value">289 triệuđ</div>
              <span className="kpi-trend trend-up">+14,2% so với cùng kỳ năm trước</span>
            </article>
            <article className="kpi-card">
              <div className="kpi-header">
                <span className="kpi-label">Hoa hồng tháng này</span>
                <div className="kpi-icon kpi-icon-success">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
                </div>
              </div>
              <div className="kpi-value">41,6 triệuđ</div>
              <span className="kpi-trend trend-up">+8,5% so với tháng 11/2026</span>
            </article>
            <article className="kpi-card">
              <div className="kpi-header">
                <span className="kpi-label">Số đơn tính hoa hồng</span>
                <div className="kpi-icon kpi-icon-info">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line></svg>
                </div>
              </div>
              <div className="kpi-value">12.840</div>
              <span className="kpi-trend">Đơn hoàn thành trong năm 2026</span>
            </article>
          </section>

          {/* Bar Chart */}
          <section className="card card-chart" aria-label="Biểu đồ hoa hồng theo tháng">
            <div className="card-header">
              <div className="card-header-left">
                <h2 className="card-title">Hoa hồng theo tháng</h2>
                <p className="card-desc">Đơn vị: triệu đồng (năm 2026)</p>
              </div>
              <span className="chart-peak">Cao nhất: T12 (41,6 tr)</span>
            </div>
            <div className="chart-wrapper">
              <div className="chart-bars" role="img" aria-label="Biểu đồ cột hoa hồng 12 tháng năm 2026">
                {MONTHLY_REPORT.map((item, _index) => {
                  const maxAmount = Math.max(...MONTHLY_REPORT.map(m => m.amount));
                  const heightPercent = (item.amount / maxAmount) * 100;
                  return (
                    <div key={item.month} className="chart-bar" style={{ height: `${heightPercent}%` }} title={`${item.month}: ${item.amount} triệuđ`}>
                      <span className="bar-value">{item.amount}</span>
                      <div className="bar"></div>
                    </div>
                  );
                })}
              </div>
              <div className="chart-labels">
                {MONTHLY_REPORT.map((item, index) => (
                  <span key={item.month} className={`chart-label ${index === MONTHLY_REPORT.length - 1 ? 'peak' : ''}`}>
                    {item.month}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Shop Commission Table */}
          <section className="card card-table" aria-label="Bảng hoa hồng theo shop">
            <div className="card-header">
              <h2 className="card-title">Hoa hồng theo shop</h2>
              <p className="card-desc">Sắp xếp theo hoa hồng cao nhất</p>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Shop</th>
                    <th scope="col" className="text-right">Doanh thu</th>
                    <th scope="col" className="text-right">Tỷ lệ</th>
                    <th scope="col" className="text-right">Hoa hồng</th>
                  </tr>
                </thead>
                <tbody>
                  {SHOP_COMMISSIONS.map((shop) => (
                    <tr key={shop.id}>
                      <td>
                        <div className="shop-cell">
                          <div className={`shop-avatar ${getAvatarBgClass(shop.avatarBg)}`}>{shop.avatar}</div>
                          <span className="shop-name">{shop.name}</span>
                        </div>
                      </td>
                      <td className="text-right">{formatCurrency(shop.revenue)}</td>
                      <td className="text-right">{shop.rate}</td>
                      <td className="text-right commission-cell">{formatCurrency(shop.commission)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination-footer">
              <span className="pagination-info">Hiển thị 1–6 trên 428 shop</span>
              <nav className="pagination" aria-label="Phân trang">
                <button type="button" className="page-btn" disabled aria-label="Trang trước">Trước</button>
                <button type="button" className="page-btn page-number active" aria-current="page" aria-label="Trang 1">1</button>
                <button type="button" className="page-btn page-number" aria-label="Trang 2">2</button>
                <button type="button" className="page-btn page-number" aria-label="Trang 3">3</button>
                <button type="button" className="page-btn" aria-label="Trang sau">Sau</button>
              </nav>
            </div>
          </section>
        </>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <header className="modal-header">
              <h2 id="modal-title" className="modal-title">{modal.type === 'add' ? 'Thêm tỷ lệ riêng' : 'Sửa tỷ lệ riêng'}</h2>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Đóng">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </header>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label htmlFor="target-type" className="form-label">Loại đối tượng <span className="required">*</span></label>
                <select id="target-type" value={formData.targetType} onChange={e => setFormData(prev => ({ ...prev, targetType: e.target.value }))} className="form-select" required>
                  <option value="category">Danh mục</option>
                  <option value="shop">Shop</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="target" className="form-label">{formData.targetType === 'category' ? 'Danh mục' : 'Shop'} <span className="required">*</span></label>
                <input
                  type="text"
                  id="target"
                  value={formData.target}
                  onChange={e => setFormData(prev => ({ ...prev, target: e.target.value }))}
                  className="form-input"
                  placeholder={formData.targetType === 'category' ? 'VD: Điện tử' : 'VD: TechZone VN'}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="rate" className="form-label">Tỷ lệ (%) <span className="required">*</span></label>
                  <input
                    type="number"
                    id="rate"
                    value={formData.rate}
                    onChange={e => setFormData(prev => ({ ...prev, rate: e.target.value }))}
                    className="form-input"
                    placeholder="VD: 5"
                    min="0"
                    max="100"
                    step="0.1"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="effective-date" className="form-label">Ngày hiệu lực <span className="required">*</span></label>
                  <input
                    type="date"
                    id="effective-date"
                    value={formData.effectiveDate}
                    onChange={e => setFormData(prev => ({ ...prev, effectiveDate: e.target.value }))}
                    className="form-input"
                    required
                  />
                </div>
              </div>
              <div className="form-error" style={{ display: 'none' }}>Vui lòng điền đầy đủ thông tin bắt buộc</div>
            </form>
            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Hủy</button>
              <button type="button" className="btn btn-primary" onClick={handleSubmit}>{modal.type === 'add' ? 'Thêm tỷ lệ' : 'Cập nhật'}</button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}