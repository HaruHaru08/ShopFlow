import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOCK_VOUCHERS, type StorefrontVoucher } from '../../mocks/storefront';
import './VoucherPage.css';

type VoucherTab = 'available' | 'used' | 'expired';

interface UserVoucher extends StorefrontVoucher {
  status: 'available' | 'used' | 'expired';
  usedAt?: string;
  usedOnOrder?: string;
  minOrderValue: number;
  discountType: 'percent' | 'fixed' | 'freeship';
  discountValue: number;
  maxDiscount?: number;
}

const MOCK_USER_VOUCHERS: UserVoucher[] = [
  // Available
  { ...MOCK_VOUCHERS[0], status: 'available', minOrderValue: 200000, discountType: 'percent', discountValue: 10, maxDiscount: 50000 },
  { ...MOCK_VOUCHERS[1], status: 'available', minOrderValue: 300000, discountType: 'fixed', discountValue: 30000 },
  { ...MOCK_VOUCHERS[2], status: 'available', minOrderValue: 150000, discountType: 'freeship', discountValue: 25000 },
  // Used
  { ...MOCK_VOUCHERS[0], id: 'VOUCHER-10-USED', status: 'used', usedAt: '2024-01-15T14:30:00', usedOnOrder: 'SHF-202401001', minOrderValue: 200000, discountType: 'percent', discountValue: 10, maxDiscount: 50000 },
  { ...MOCK_VOUCHERS[1], id: 'VOUCHER-30K-USED', status: 'used', usedAt: '2024-01-10T10:15:00', usedOnOrder: 'SHF-202401010', minOrderValue: 300000, discountType: 'fixed', discountValue: 30000 },
  // Expired
  { ...MOCK_VOUCHERS[0], id: 'VOUCHER-OLD', title: 'Giảm 15% tối đa 100.000đ', condition: 'Đơn từ 500.000đ', expiry: '01/01/2024', tone: 'indigo', status: 'expired', minOrderValue: 500000, discountType: 'percent', discountValue: 15, maxDiscount: 100000 },
  { ...MOCK_VOUCHERS[2], id: 'FREESHIP-OLD', title: 'Freeship toàn quốc', condition: 'Đơn từ 100.000đ', expiry: '15/12/2023', tone: 'emerald', status: 'expired', minOrderValue: 100000, discountType: 'freeship', discountValue: 0 },
];

const TONE_COLORS: Record<StorefrontVoucher['tone'], { bg: string; text: string; border: string }> = {
  indigo: { bg: '#eef2ff', text: '#4f46e5', border: '#c7d2fe' },
  coral: { bg: '#fff0ed', text: '#ea580c', border: '#fed7cc' },
  emerald: { bg: '#e8f8ef', text: '#059669', border: '#a7f3d0' },
};

export default function VoucherPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<VoucherTab>('available');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showAddVoucher, setShowAddVoucher] = useState(false);
  const [voucherCodeInput, setVoucherCodeInput] = useState('');

  useEffect(() => {
    const loadVouchers = async () => {
      setLoading(true);
      // TODO F36: Replace with actual API call: GET /vouchers/my
      await new Promise(r => setTimeout(r, 400));
      setLoading(false);
    };
    loadVouchers();
  }, []);

  const filteredVouchers = useMemo(() => {
    return MOCK_USER_VOUCHERS.filter(v => v.status === activeTab);
  }, [activeTab]);

  const tabCounts = useMemo(() => ({
    available: MOCK_USER_VOUCHERS.filter(v => v.status === 'available').length,
    used: MOCK_USER_VOUCHERS.filter(v => v.status === 'used').length,
    expired: MOCK_USER_VOUCHERS.filter(v => v.status === 'expired').length,
  }), []);

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const isExpired = (expiry: string) => {
    const [day, month, year] = expiry.split('/').map(Number);
    const expDate = new Date(year, month - 1, day);
    return expDate < new Date();
  };

  const getVoucherDisplay = (voucher: UserVoucher) => {
    switch (voucher.discountType) {
      case 'percent':
        return `${voucher.discountValue}%` + (voucher.maxDiscount ? ` (tối đa ${voucher.maxDiscount.toLocaleString('vi-VN')}đ)` : '');
      case 'fixed':
        return `${voucher.discountValue.toLocaleString('vi-VN')}đ`;
      case 'freeship':
        return `Freeship ${voucher.discountValue ? `tối đa ${voucher.discountValue.toLocaleString('vi-VN')}đ` : 'toàn quốc'}`;
    }
  };

  const handleAddVoucher = () => {
    const code = voucherCodeInput.trim().toUpperCase();
    if (!code) return;
    // TODO F36: API POST /vouchers/redeem { code }
    const exists = MOCK_USER_VOUCHERS.some(v => v.id === code);
    if (exists) {
      setMessage({ type: 'error', text: 'Voucher này đã có trong tài khoản' });
    } else {
      setMessage({ type: 'success', text: `Đã thêm voucher ${code} thành công!` });
      // In real app: add to list
    }
    setVoucherCodeInput('');
    setShowAddVoucher(false);
  };

  const handleUseVoucher = (voucher: UserVoucher) => {
    navigate('/cart', { state: { applyVoucher: voucher } });
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setMessage({ type: 'success', text: `Đã sao chép mã: ${code}` });
  };

  if (loading) {
    return (
      <div className="sf-voucher-page">
        <div className="sf-container">
          <div className="sf-voucher-skeleton">
            <div className="sf-skeleton-title"></div>
            <div className="sf-skeleton-tabs"></div>
            <div className="sf-skeleton-voucher"></div>
            <div className="sf-skeleton-voucher"></div>
            <div className="sf-skeleton-voucher"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section className="sf-voucher-page">
      <div className="sf-container">
        {/* Header */}
        <header className="sf-page-header">
          <div className="sf-header-main">
            <h1 className="sf-page-title">Voucher của tôi</h1>
            <p className="sf-page-subtitle">Quản lý và sử dụng mã giảm giá</p>
          </div>
          <button className="sf-btn-primary" onClick={() => setShowAddVoucher(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Thêm voucher
          </button>
        </header>

        {message && (
          <div className={`sf-toast sf-toast-${message.type}`} role="alert">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {message.type === 'success' ? (
                <>
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </>
              ) : (
                <>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </>
              )}
            </svg>
            <span>{message.text}</span>
          </div>
        )}

        {/* Tabs */}
        <nav className="sf-voucher-tabs" role="tablist" aria-label="Lọc voucher theo trạng thái">
          {([
            { key: 'available', label: 'Có sẵn', icon: '🎁' },
            { key: 'used', label: 'Đã dùng', icon: '✅' },
            { key: 'expired', label: 'Hết hạn', icon: '⏰' },
          ] as const).map(tab => (
            <button
              key={tab.key}
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`sf-voucher-tab ${activeTab === tab.key ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.key as VoucherTab)}
            >
              <span className="sf-tab-icon" aria-hidden="true">{tab.icon}</span>
              {tab.label}
              <span className="sf-tab-count">{tabCounts[tab.key as VoucherTab]}</span>
            </button>
          ))}
        </nav>

        {/* Add Voucher Modal */}
        {showAddVoucher && (
          <div className="sf-modal-overlay" onClick={() => setShowAddVoucher(false)} role="dialog" aria-modal="true" aria-labelledby="add-voucher-title">
            <div className="sf-modal" onClick={e => e.stopPropagation()}>
              <header className="sf-modal-header">
                <h3 id="add-voucher-title" className="sf-modal-title">Thêm voucher mới</h3>
                <button type="button" className="sf-modal-close" onClick={() => setShowAddVoucher(false)} aria-label="Đóng">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </header>
              <div className="sf-modal-body">
                <p className="sf-modal-desc">Nhập mã voucher để thêm vào tài khoản</p>
                <div className="sf-form-field">
                  <label htmlFor="voucher-code" className="sf-field-label">Mã voucher <span className="sf-required">*</span></label>
                  <div className="sf-input-group">
                    <input
                      type="text"
                      id="voucher-code"
                      className="sf-input"
                      placeholder="VD: VOUCHER-10"
                      value={voucherCodeInput}
                      onChange={e => setVoucherCodeInput(e.target.value.toUpperCase())}
                      autoComplete="off"
                      maxLength={20}
                    />
                    <button className="sf-btn-primary" onClick={handleAddVoucher} disabled={!voucherCodeInput.trim()}>
                      Thêm
                    </button>
                  </div>
                </div>
                <p className="sf-modal-hint">Hoặc quét mã QR từ ứng dụng ngân hàng / ví điện tử</p>
              </div>
            </div>
          </div>
        )}

        {/* Voucher List */}
        {filteredVouchers.length === 0 ? (
          <div className="sf-empty-state">
            <div className="sf-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M21.39 11.24a1 1 0 0 0-1.41 0l-2.3 2.3a1 1 0 0 0 0 1.41l4.24 4.24a1 1 0 0 0 1.41 0l4.24-4.24a1 1 0 0 0 0-1.41l-2.3-2.3a1 1 0 0 0-1.41 0z" />
                <path d="M3 12h18" />
              </svg>
            </div>
            <h2 className="sf-empty-title">
              {activeTab === 'available' ? 'Chưa có voucher nào' :
               activeTab === 'used' ? 'Chưa sử dụng voucher nào' : 'Không có voucher hết hạn'}
            </h2>
            <p className="sf-empty-desc">
              {activeTab === 'available'
                ? 'Thêm voucher mới hoặc nhận từ chương trình khuyến mãi'
                : activeTab === 'used'
                ? 'Voucher đã dùng sẽ hiển thị ở đây'
                : 'Voucher hết hạn sẽ hiển thị ở đây'}
            </p>
            {activeTab === 'available' && (
              <button className="sf-btn-primary" onClick={() => setShowAddVoucher(true)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Thêm voucher
              </button>
            )}
          </div>
        ) : (
          <div className="sf-voucher-list" role="list">
            {filteredVouchers.map((voucher, idx) => {
              const colors = TONE_COLORS[voucher.tone];
              const expired = isExpired(voucher.expiry);
              const canUse = voucher.status === 'available' && !expired;

              return (
                <article
                  key={voucher.id}
                  className={`sf-voucher-card ${voucher.status} ${!canUse ? 'disabled' : ''}`}
                  role="listitem"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="sf-voucher-main">
                    <div className="sf-voucher-badge" style={{ background: colors.bg, color: colors.text, borderColor: colors.border }}>
                      <span className="sf-voucher-type">{getVoucherDisplay(voucher)}</span>
                      <span className="sf-voucher-title">{voucher.title}</span>
                    </div>
                    <div className="sf-voucher-details">
                      <div className="sf-voucher-condition">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M9 11l3 3L22 4" />
                          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                        </svg>
                        <span>{voucher.condition}</span>
                      </div>
                      <div className="sf-voucher-expiry">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span>HSD: {voucher.expiry}</span>
                      </div>
                    </div>
                  </div>

                  <div className="sf-voucher-code-group">
                    <code className="sf-voucher-code">{voucher.id}</code>
                    <button
                      className="sf-btn-copy"
                      onClick={() => handleCopyCode(voucher.id)}
                      aria-label="Sao chép mã voucher"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </button>
                  </div>

                  <div className="sf-voucher-footer">
                    {voucher.status === 'available' && (
                      <>
                        {expired ? (
                          <span className="sf-voucher-status-expired">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="12" y1="8" x2="12" y2="12" />
                              <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            Đã hết hạn
                          </span>
                        ) : (
                          <button
                            className="sf-btn-use"
                            onClick={() => handleUseVoucher(voucher)}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 2 12v9a7 7 0 0 0 7 7c4 0 7.22-2.23 8.79-5.21" />
                            </svg>
                            Sử dụng ngay
                          </button>
                        )}
                      </>
                    )}

                    {voucher.status === 'used' && (
                      <div className="sf-voucher-used-info">
                        <span className="sf-used-badge">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                          </svg>
                          Đã sử dụng
                        </span>
                        <p className="sf-used-detail">
                          Đơn hàng: <strong>{voucher.usedOnOrder}</strong> · {formatDateTime(voucher.usedAt!)}
                        </p>
                      </div>
                    )}

                    {voucher.status === 'expired' && (
                      <span className="sf-voucher-status-expired">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="12" />
                          <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        Hết hạn từ {voucher.expiry}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Available Vouchers from Shop (Discover) */}
        {activeTab === 'available' && (
          <section className="sf-discover-section" aria-labelledby="discover-heading">
            <h2 id="discover-heading" className="sf-section-title">Voucher từ các shop</h2>
            <p className="sf-section-desc">Nhận thêm voucher từ các shop bạn theo dõi</p>
            <div className="sf-shop-vouchers">
              {MOCK_VOUCHERS.map(voucher => {
                const colors = TONE_COLORS[voucher.tone];
                const displayVoucher: UserVoucher = {
                  ...voucher,
                  status: 'available',
                  minOrderValue: 0,
                  discountType: voucher.title.includes('Freeship') ? 'freeship' : voucher.title.includes('%') ? 'percent' : 'fixed',
                  discountValue: voucher.title.includes('%') ? 10 : 30000,
                  maxDiscount: 50000,
                };
                return (
                  <article key={voucher.id} className="sf-shop-voucher-card">
                    <div className="sf-shop-voucher-badge" style={{ background: colors.bg, color: colors.text, borderColor: colors.border }}>
                      <span className="sf-voucher-type">{getVoucherDisplay(displayVoucher)}</span>
                      <span className="sf-voucher-title">{voucher.title}</span>
                    </div>
                    <p className="sf-shop-voucher-condition">{voucher.condition} · HSD: {voucher.expiry}</p>
                    <button className="sf-btn-claim" onClick={() => { setVoucherCodeInput(voucher.id); handleAddVoucher(); }}>
                      Nhận voucher
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </section>
  );
}