import { useState, useEffect } from 'react';
import './AdminVouchersPage.css';

type VoucherTab = 'active' | 'upcoming' | 'expired' | 'paused';

interface Voucher {
  id: number;
  code: string;
  name: string;
  discountType: 'percentage' | 'fixed' | 'freeship';
  discountValue: string;
  minOrder: string;
  maxDiscount: string;
  usage: { used: number; limit: number };
  validFrom: string;
  validTo: string;
  scope: 'all' | 'category' | 'shop';
  scopeTarget?: string;
  status: 'active' | 'upcoming' | 'expired' | 'paused';
}

const VOUCHERS: Voucher[] = [
  {
    id: 1,
    code: 'WELCOME10',
    name: 'Chào mừng thành viên mới',
    discountType: 'percentage',
    discountValue: '10%',
    minOrder: '200.000đ',
    maxDiscount: '50.000đ',
    usage: { used: 1240, limit: 5000 },
    validFrom: '01/11/2026',
    validTo: '31/12/2026',
    scope: 'all',
    status: 'active',
  },
  {
    id: 2,
    code: 'FREESHIP25',
    name: 'Miễn phí vận chuyển',
    discountType: 'freeship',
    discountValue: '25.000đ',
    minOrder: '300.000đ',
    maxDiscount: '25.000đ',
    usage: { used: 890, limit: 10000 },
    validFrom: '15/10/2026',
    validTo: '15/01/2027',
    scope: 'all',
    status: 'active',
  },
  {
    id: 3,
    code: 'TECH20',
    name: 'Giảm giá danh mục Điện tử',
    discountType: 'percentage',
    discountValue: '20%',
    minOrder: '500.000đ',
    maxDiscount: '200.000đ',
    usage: { used: 340, limit: 1000 },
    validFrom: '01/12/2026',
    validTo: '31/12/2026',
    scope: 'category',
    scopeTarget: 'Điện tử',
    status: 'upcoming',
  },
  {
    id: 4,
    code: 'FASHION15',
    name: 'Giảm giá Thời trang',
    discountType: 'percentage',
    discountValue: '15%',
    minOrder: '300.000đ',
    maxDiscount: '100.000đ',
    usage: { used: 560, limit: 2000 },
    validFrom: '01/11/2026',
    validTo: '30/11/2026',
    scope: 'category',
    scopeTarget: 'Thời trang',
    status: 'expired',
  },
  {
    id: 5,
    code: 'SHOP100',
    name: 'Voucher shop TechZone VN',
    discountType: 'fixed',
    discountValue: '100.000đ',
    minOrder: '1.000.000đ',
    maxDiscount: '100.000đ',
    usage: { used: 45, limit: 100 },
    validFrom: '01/12/2026',
    validTo: '31/12/2026',
    scope: 'shop',
    scopeTarget: 'TechZone VN',
    status: 'paused',
  },
  {
    id: 6,
    code: 'NEWYEAR30',
    name: 'Năm mới giảm 30%',
    discountType: 'percentage',
    discountValue: '30%',
    minOrder: '1.000.000đ',
    maxDiscount: '300.000đ',
    usage: { used: 0, limit: 500 },
    validFrom: '01/01/2027',
    validTo: '07/01/2027',
    scope: 'all',
    status: 'upcoming',
  },
  {
    id: 7,
    code: 'BEAUTY50',
    name: 'Làm đẹp giảm 50k',
    discountType: 'fixed',
    discountValue: '50.000đ',
    minOrder: '200.000đ',
    maxDiscount: '50.000đ',
    usage: { used: 1200, limit: 1200 },
    validFrom: '01/10/2026',
    validTo: '31/10/2026',
    scope: 'category',
    scopeTarget: 'Làm đẹp',
    status: 'expired',
  },
];

const TAB_CONFIG = {
  active: { label: 'Đang chạy', count: VOUCHERS.filter(v => v.status === 'active').length },
  upcoming: { label: 'Sắp diễn ra', count: VOUCHERS.filter(v => v.status === 'upcoming').length },
  expired: { label: 'Đã hết hạn', count: VOUCHERS.filter(v => v.status === 'expired').length },
  paused: { label: 'Tạm dừng', count: VOUCHERS.filter(v => v.status === 'paused').length },
} as const;

const SCOPE_LABELS: Record<string, string> = {
  all: 'Toàn sàn',
  category: 'Danh mục',
  shop: 'Shop',
};

const DISCOUNT_TYPE_LABELS: Record<string, string> = {
  percentage: 'Giảm %',
  fixed: 'Giảm số tiền',
  freeship: 'Freeship',
};

const CATEGORIES = ['Điện tử', 'Thời trang', 'Làm đẹp', 'Nhà cửa & Đời sống', 'Thể thao', 'Mẹ & Bé'];
const SHOPS = ['TechZone VN', 'Lumina Beauty', 'Gia Dụng Xanh', 'UrbanWear', 'Kicks Hub', 'Minimal Sound'];

export default function AdminVouchersPage() {
  const [activeTab, setActiveTab] = useState<VoucherTab>('active');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: 'create' | 'edit'; voucher?: Voucher } | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    discountType: 'percentage',
    discountValue: '',
    minOrder: '',
    maxDiscount: '',
    usageLimit: '',
    validFrom: '',
    validTo: '',
    scope: 'all',
    scopeTarget: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [activeModalStep, setActiveModalStep] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  const filteredVouchers = VOUCHERS.filter(v => {
    if (v.status !== activeTab) return false;
    if (!search) return true;
    const s = search.toLowerCase();
    return v.code.toLowerCase().includes(s) || v.name.toLowerCase().includes(s);
  });

  const getUsagePercent = (used: number, limit: number) => {
    if (limit === 0) return 0;
    return Math.min(100, Math.round((used / limit) * 100));
  };

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      active: 'status-success',
      upcoming: 'status-warning',
      expired: 'status-neutral',
      paused: 'status-info',
    };
    return classes[status] || 'status-neutral';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      active: 'Đang chạy',
      upcoming: 'Sắp diễn ra',
      expired: 'Hết hạn',
      paused: 'Tạm dừng',
    };
    return labels[status] || status;
  };

  const getDiscountIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return (
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="16"></line>
            <line x1="8" y1="12" x2="16" y2="12"></line>
          </svg>
        );
      case 'fixed':
        return (
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="12" y1="1" x2="12" y2="23"></line>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
        );
      case 'freeship':
        return (
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
            <line x1="12" y1="22.08" x2="12" y2="12"></line>
          </svg>
        );
      default:
        return null;
    }
  };

  const openModal = (type: 'create' | 'edit', voucher?: Voucher) => {
    if (type === 'edit' && voucher) {
      setFormData({
        code: voucher.code,
        name: voucher.name,
        discountType: voucher.discountType,
        discountValue: voucher.discountValue.replace('%', '').replace('đ', '').replace(/,/g, ''),
        minOrder: voucher.minOrder.replace('đ', '').replace(/,/g, ''),
        maxDiscount: voucher.maxDiscount.replace('đ', '').replace(/,/g, ''),
        usageLimit: voucher.usage.limit.toString(),
        validFrom: voucher.validFrom.split('/').reverse().join('-'),
        validTo: voucher.validTo.split('/').reverse().join('-'),
        scope: voucher.scope,
        scopeTarget: voucher.scopeTarget || '',
      });
    } else {
      setFormData({
        code: '',
        name: '',
        discountType: 'percentage',
        discountValue: '',
        minOrder: '',
        maxDiscount: '',
        usageLimit: '',
        validFrom: '',
        validTo: '',
        scope: 'all',
        scopeTarget: '',
      });
    }
    setFormErrors({});
    setActiveModalStep(0);
    setModal({ type, voucher });
  };

  const closeModal = () => setModal(null);

  const validateStep = (step: number) => {
    const errors: Record<string, string> = {};
    if (step === 0) {
      if (!formData.code.trim()) errors.code = 'Mã voucher là bắt buộc';
      if (!formData.name.trim()) errors.name = 'Tên voucher là bắt buộc';
    } else if (step === 1) {
      if (!formData.discountValue.trim()) errors.discountValue = 'Giá trị giảm giá là bắt buộc';
      if (formData.discountType === 'percentage' && Number(formData.discountValue) > 100) {
        errors.discountValue = 'Tỷ lệ phần trăm tối đa 100%';
      }
      if (!formData.minOrder.trim()) errors.minOrder = 'Đơn hàng tối thiểu là bắt buộc';
      if (!formData.maxDiscount.trim()) errors.maxDiscount = 'Giảm tối đa là bắt buộc';
    } else if (step === 2) {
      if (!formData.usageLimit.trim()) errors.usageLimit = 'Giới hạn sử dụng là bắt buộc';
      if (!formData.validFrom) errors.validFrom = 'Ngày bắt đầu là bắt buộc';
      if (!formData.validTo) errors.validTo = 'Ngày kết thúc là bắt buộc';
      if (formData.validFrom && formData.validTo && new Date(formData.validFrom) > new Date(formData.validTo)) {
        errors.validTo = 'Ngày kết thúc phải sau ngày bắt đầu';
      }
    } else if (step === 3) {
      if (formData.scope === 'category' && !formData.scopeTarget) errors.scopeTarget = 'Vui lòng chọn danh mục';
      if (formData.scope === 'shop' && !formData.scopeTarget) errors.scopeTarget = 'Vui lòng chọn shop';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeModalStep)) {
      setActiveModalStep(s => s + 1);
    }
  };

  const handleBack = () => setActiveModalStep(s => s - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep(activeModalStep) && activeModalStep === 3) {
      // TODO: Call API to create/update voucher
      closeModal();
    }
  };

  const handleToggleStatus = (_voucher: Voucher) => {
    // TODO: Call API to toggle status
  };

  const handleDelete = (_id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa voucher này?')) {
      // TODO: Call API to delete
    }
  };

  const renderSkeleton = () => (
    <div className="admin-vouchers-page" aria-busy="true">
      <header className="page-header">
        <div className="skeleton page-title"></div>
        <div className="skeleton page-subtitle"></div>
      </header>
      <div className="skeleton toolbar"></div>
      <div className="skeleton tabs"></div>
      <div className="skeleton card-table"></div>
    </div>
  );

  if (loading) return renderSkeleton();

  return (
    <div className="admin-vouchers-page">
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">Quản lý voucher sàn</h1>
          <p className="page-subtitle">Tạo và quản lý các mã giảm giá áp dụng cho toàn bộ sàn.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openModal('create')}>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Tạo voucher mới
        </button>
      </header>

      <div className="toolbar">
        <div className="search-box">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Tìm kiếm mã, tên voucher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="search-input"
            aria-label="Tìm kiếm voucher"
          />
        </div>
        <div className="filter-group">
          <button type="button" className="btn btn-secondary" aria-label="Bộ lọc nâng cao">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
            </svg>
            Bộ lọc
          </button>
          <button type="button" className="btn btn-secondary" aria-label="Xuất dữ liệu">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Xuất
          </button>
        </div>
      </div>

      <div role="tablist" aria-label="Trạng thái voucher" className="tabs">
        {Object.entries(TAB_CONFIG).map(([key, config]) => (
          <button
            key={key}
            role="tab"
            aria-selected={activeTab === key}
            type="button"
            className={`tab-btn ${activeTab === key ? 'active' : ''}`}
            onClick={() => setActiveTab(key as VoucherTab)}
          >
            {config.label}
            <span className="tab-count">{config.count}</span>
          </button>
        ))}
      </div>

      <section className="card card-table" aria-label={`Danh sách voucher ${TAB_CONFIG[activeTab].label.toLowerCase()}`}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Mã / Tên</th>
                <th scope="col">Loại giảm</th>
                <th scope="col">Đơn tối thiểu</th>
                <th scope="col">Giảm tối đa</th>
                <th scope="col">Sử dụng</th>
                <th scope="col">Thời gian</th>
                <th scope="col">Phạm vi</th>
                <th scope="col">Trạng thái</th>
                <th scope="col" className="actions-col">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredVouchers.map((voucher) => (
                <tr key={voucher.id}>
                  <td>
                    <div className="voucher-info">
                      <span className="voucher-code">{voucher.code}</span>
                      <span className="voucher-name">{voucher.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`discount-badge discount-${voucher.discountType}`}>
                      {getDiscountIcon(voucher.discountType)}
                      <span>{DISCOUNT_TYPE_LABELS[voucher.discountType]}</span>
                      <span className="discount-value">{voucher.discountValue}</span>
                    </span>
                  </td>
                  <td className="text-right">{voucher.minOrder}</td>
                  <td className="text-right">{voucher.maxDiscount}</td>
                  <td>
                    <div className="usage-cell">
                      <div className="usage-bar">
                        <div
                          className="usage-fill"
                          style={{ width: `${getUsagePercent(voucher.usage.used, voucher.usage.limit)}%` }}
                        ></div>
                      </div>
                      <span className="usage-text">{voucher.usage.used.toLocaleString('vi-VN')} / {voucher.usage.limit.toLocaleString('vi-VN')}</span>
                    </div>
                  </td>
                  <td className="date-range">
                    <span>{voucher.validFrom}</span>
                    <span className="date-separator">–</span>
                    <span>{voucher.validTo}</span>
                  </td>
                  <td>
                    <span className="scope-badge">
                      {SCOPE_LABELS[voucher.scope]}
                      {voucher.scopeTarget && <span className="scope-target">{voucher.scopeTarget}</span>}
                    </span>
                  </td>
                  <td>
                    <label className={`toggle-switch ${voucher.status === 'active' ? 'on' : ''} ${voucher.status === 'paused' ? 'paused' : ''}`}>
                      <input
                        type="checkbox"
                        checked={voucher.status === 'active'}
                        onChange={() => handleToggleStatus(voucher)}
                        disabled={voucher.status === 'expired' || voucher.status === 'upcoming'}
                        aria-label={`Bật/tắt voucher ${voucher.code}`}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <span className={`status-label ${getStatusClass(voucher.status)}`}>{getStatusLabel(voucher.status)}</span>
                  </td>
                  <td className="actions-col">
                    <div className="action-buttons">
                      <button
                        type="button"
                        className="action-btn"
                        aria-label={`Sửa voucher ${voucher.code}`}
                        onClick={() => openModal('edit', voucher)}
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="action-btn action-delete"
                        aria-label={`Xóa voucher ${voucher.code}`}
                        onClick={() => handleDelete(voucher.id)}
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredVouchers.length === 0 && (
                <tr>
                  <td colSpan={9} className="empty-state">
                    <svg className="w-10 h-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                      <line x1="12" y1="22.08" x2="12" y2="12"></line>
                    </svg>
                    <p>Không có voucher nào</p>
                    <button type="button" className="btn btn-primary" onClick={() => openModal('create')}>
                      Tạo voucher đầu tiên
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Create/Edit Modal - 4 Steps */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <header className="modal-header">
              <h2 id="modal-title" className="modal-title">{modal.type === 'create' ? 'Tạo voucher mới' : 'Sửa voucher'}</h2>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Đóng">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </header>

            {/* Progress Steps */}
            <div className="modal-steps">
              <div className="step" data-step={0}>
                <span className="step-number">{activeModalStep >= 0 ? (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
                ) : '1'}</span>
                <span className="step-label">Thông tin</span>
              </div>
              <div className="step-connector" style={{ opacity: activeModalStep >= 1 ? 1 : 0.3 }}></div>
              <div className="step" data-step={1}>
                <span className="step-number">{activeModalStep >= 1 ? (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
                ) : '2'}</span>
                <span className="step-label">Giảm giá</span>
              </div>
              <div className="step-connector" style={{ opacity: activeModalStep >= 2 ? 1 : 0.3 }}></div>
              <div className="step" data-step={2}>
                <span className="step-number">{activeModalStep >= 2 ? (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
                ) : '3'}</span>
                <span className="step-label">Giới hạn</span>
              </div>
              <div className="step-connector" style={{ opacity: activeModalStep >= 3 ? 1 : 0.3 }}></div>
              <div className="step" data-step={3}>
                <span className="step-number">{activeModalStep >= 3 ? (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
                ) : '4'}</span>
                <span className="step-label">Phạm vi</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              {/* Step 1: Thông tin */}
              {activeModalStep === 0 && (
                <div className="modal-step">
                  <div className="form-group">
                    <label htmlFor="voucher-code" className="form-label">Mã voucher <span className="required">*</span></label>
                    <input
                      type="text"
                      id="voucher-code"
                      value={formData.code}
                      onChange={e => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))}
                      className={`form-input ${formErrors.code ? 'error' : ''}`}
                      placeholder="VD: WELCOME10"
                      maxLength={20}
                      required
                    />
                    {formErrors.code && <span className="form-error">{formErrors.code}</span>}
                    <p className="form-hint">Chỉ chữ cái và số, tự động viết hoa, tối đa 20 ký tự</p>
                  </div>
                  <div className="form-group">
                    <label htmlFor="voucher-name" className="form-label">Tên voucher <span className="required">*</span></label>
                    <input
                      type="text"
                      id="voucher-name"
                      value={formData.name}
                      onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className={`form-input ${formErrors.name ? 'error' : ''}`}
                      placeholder="VD: Chào mừng thành viên mới"
                      required
                    />
                    {formErrors.name && <span className="form-error">{formErrors.name}</span>}
                  </div>
                </div>
              )}

              {/* Step 2: Giảm giá */}
              {activeModalStep === 1 && (
                <div className="modal-step">
                  <div className="form-group">
                    <label className="form-label">Loại giảm giá <span className="required">*</span></label>
                    <div className="discount-type-options">
                      {(['percentage', 'fixed', 'freeship'] as const).map(type => (
                        <label key={type} className={`discount-type-option ${formData.discountType === type ? 'selected' : ''}`}>
                          <input
                            type="radio"
                            name="discount-type"
                            value={type}
                            checked={formData.discountType === type}
                            onChange={e => setFormData(prev => ({ ...prev, discountType: e.target.value }))}
                          />
                          <span className="option-content">
                            {getDiscountIcon(type)}
                            <span>
                              <strong>{DISCOUNT_TYPE_LABELS[type]}</strong>
                              <br />
                              <small>{type === 'percentage' ? 'Giảm theo % đơn hàng' : type === 'fixed' ? 'Giảm số tiền cố định' : 'Miễn phí vận chuyển'}</small>
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="discount-value" className="form-label">
                        Giá trị giảm <span className="required">*</span>
                      </label>
                      <div className="input-with-suffix">
                        <input
                          type="number"
                          id="discount-value"
                          value={formData.discountValue}
                          onChange={e => setFormData(prev => ({ ...prev, discountValue: e.target.value }))}
                          className={`form-input ${formErrors.discountValue ? 'error' : ''}`}
                          placeholder={formData.discountType === 'percentage' ? '10' : '50000'}
                          min={formData.discountType === 'percentage' ? '0' : '0'}
                          max={formData.discountType === 'percentage' ? '100' : undefined}
                          step="0.1"
                          required
                        />
                        <span className="input-suffix">
                          {formData.discountType === 'percentage' ? '%' : 'đ'}
                        </span>
                      </div>
                      {formErrors.discountValue && <span className="form-error">{formErrors.discountValue}</span>}
                    </div>
                    <div className="form-group">
                      <label htmlFor="min-order" className="form-label">Đơn hàng tối thiểu <span className="required">*</span></label>
                      <div className="input-with-suffix">
                        <input
                          type="number"
                          id="min-order"
                          value={formData.minOrder}
                          onChange={e => setFormData(prev => ({ ...prev, minOrder: e.target.value }))}
                          className={`form-input ${formErrors.minOrder ? 'error' : ''}`}
                          placeholder="200000"
                          min="0"
                          required
                        />
                        <span className="input-suffix">đ</span>
                      </div>
                      {formErrors.minOrder && <span className="form-error">{formErrors.minOrder}</span>}
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="max-discount" className="form-label">Giảm tối đa <span className="required">*</span></label>
                    <div className="input-with-suffix">
                      <input
                        type="number"
                        id="max-discount"
                        value={formData.maxDiscount}
                        onChange={e => setFormData(prev => ({ ...prev, maxDiscount: e.target.value }))}
                        className={`form-input ${formErrors.maxDiscount ? 'error' : ''}`}
                        placeholder="50000"
                        min="0"
                        required
                      />
                      <span className="input-suffix">đ</span>
                    </div>
                    {formErrors.maxDiscount && <span className="form-error">{formErrors.maxDiscount}</span>}
                    <p className="form-hint">Áp dụng cho loại giảm % và freeship. Giảm cố định không cần giới hạn tối đa.</p>
                  </div>
                </div>
              )}

              {/* Step 3: Giới hạn */}
              {activeModalStep === 2 && (
                <div className="modal-step">
                  <div className="form-group">
                    <label htmlFor="usage-limit" className="form-label">Giới hạn sử dụng <span className="required">*</span></label>
                    <input
                      type="number"
                      id="usage-limit"
                      value={formData.usageLimit}
                      onChange={e => setFormData(prev => ({ ...prev, usageLimit: e.target.value }))}
                      className={`form-input ${formErrors.usageLimit ? 'error' : ''}`}
                      placeholder="1000"
                      min="1"
                      required
                    />
                    {formErrors.usageLimit && <span className="form-error">{formErrors.usageLimit}</span>}
                    <p className="form-hint">Số lần voucher có thể được sử dụng tổng cộng</p>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="valid-from" className="form-label">Ngày bắt đầu <span className="required">*</span></label>
                      <input
                        type="date"
                        id="valid-from"
                        value={formData.validFrom}
                        onChange={e => setFormData(prev => ({ ...prev, validFrom: e.target.value }))}
                        className={`form-input ${formErrors.validFrom ? 'error' : ''}`}
                        required
                      />
                      {formErrors.validFrom && <span className="form-error">{formErrors.validFrom}</span>}
                    </div>
                    <div className="form-group">
                      <label htmlFor="valid-to" className="form-label">Ngày kết thúc <span className="required">*</span></label>
                      <input
                        type="date"
                        id="valid-to"
                        value={formData.validTo}
                        onChange={e => setFormData(prev => ({ ...prev, validTo: e.target.value }))}
                        className={`form-input ${formErrors.validTo ? 'error' : ''}`}
                        required
                      />
                      {formErrors.validTo && <span className="form-error">{formErrors.validTo}</span>}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Phạm vi */}
              {activeModalStep === 3 && (
                <div className="modal-step">
                  <div className="form-group">
                    <label className="form-label">Áp dụng cho <span className="required">*</span></label>
                    <div className="scope-options">
                      {(['all', 'category', 'shop'] as const).map(type => (
                        <label key={type} className={`scope-option ${formData.scope === type ? 'selected' : ''}`}>
                          <input
                            type="radio"
                            name="scope"
                            value={type}
                            checked={formData.scope === type}
                            onChange={e => setFormData(prev => ({ ...prev, scope: e.target.value, scopeTarget: '' }))}
                          />
                          <span className="option-content">
                            <strong>{SCOPE_LABELS[type]}</strong>
                            <br />
                            <small>
                              {type === 'all' ? 'Tất cả sản phẩm trên sàn' : type === 'category' ? 'Chỉ sản phẩm trong danh mục được chọn' : 'Chỉ sản phẩm của shop được chọn'}
                            </small>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {(formData.scope === 'category' || formData.scope === 'shop') && (
                    <div className="form-group">
                      <label htmlFor="scope-target" className="form-label">
                        {formData.scope === 'category' ? 'Chọn danh mục' : 'Chọn shop'} <span className="required">*</span>
                      </label>
                      <select
                        id="scope-target"
                        value={formData.scopeTarget}
                        onChange={e => setFormData(prev => ({ ...prev, scopeTarget: e.target.value }))}
                        className={`form-select ${formErrors.scopeTarget ? 'error' : ''}`}
                        required
                      >
                        <option value="">-- Chọn {formData.scope === 'category' ? 'danh mục' : 'shop'} --</option>
                        {(formData.scope === 'category' ? CATEGORIES : SHOPS).map(item => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </select>
                      {formErrors.scopeTarget && <span className="form-error">{formErrors.scopeTarget}</span>}
                    </div>
                  )}
                  {formData.scope === 'all' && (
                    <p className="form-success">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>
                      Voucher sẽ áp dụng cho toàn bộ sản phẩm trên sàn
                    </p>
                  )}
                </div>
              )}
            </form>

            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>
                Hủy
              </button>
              {activeModalStep > 0 && (
                <button type="button" className="btn btn-secondary" onClick={handleBack}>
                  Quay lại
                </button>
              )}
              {activeModalStep < 3 ? (
                <button type="button" className="btn btn-primary" onClick={handleNext}>
                  Tiếp theo
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                </button>
              ) : (
                <button type="submit" className="btn btn-primary" form={modal.type === 'create' ? undefined : undefined} onClick={handleSubmit}>
                  {modal.type === 'create' ? 'Tạo voucher' : 'Cập nhật'}
                </button>
              )}
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}