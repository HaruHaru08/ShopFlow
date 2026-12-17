import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './AddressBookPage.css';

interface Address {
  id: number;
  name: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  detail: string;
  isDefault: boolean;
  fullAddress: string;
}

type AddressForm = Omit<Address, 'id' | 'fullAddress'>;

const MOCK_PROVINCES = [
  { code: 'HCM', name: 'TP. Hồ Chí Minh' },
  { code: 'HN', name: 'Hà Nội' },
  { code: 'DN', name: 'Đà Nẵng' },
  { code: 'HP', name: 'Hải Phòng' },
  { code: 'CT', name: 'Cần Thơ' },
];

const MOCK_DISTRICTS: Record<string, { code: string; name: string }[]> = {
  HCM: [
    { code: 'Q1', name: 'Quận 1' },
    { code: 'Q3', name: 'Quận 3' },
    { code: 'Q7', name: 'Quận 7' },
    { code: 'BTH', name: 'Bình Thạnh' },
    { code: 'TD', name: 'Thủ Đức' },
  ],
  HN: [
    { code: 'HK', name: 'Hoàn Kiếm' },
    { code: 'BT', name: 'Ba Đình' },
    { code: 'CG', name: 'Cầu Giấy' },
    { code: 'HD', name: 'Hai Bà Trưng' },
    { code: 'DT', name: 'Đống Đa' },
  ],
  DN: [
    { code: 'HCL', name: 'Hải Châu' },
    { code: 'THK', name: 'Thanh Khê' },
    { code: 'SCH', name: 'Sơn Trà' },
    { code: 'NHS', name: 'Ngũ Hành Sơn' },
    { code: 'LCH', name: 'Liên Chiểu' },
  ],
  HP: [
    { code: 'HN', name: 'Hồng Bàng' },
    { code: 'LB', name: 'Lê Chân' },
    { code: 'NK', name: 'Ngô Quyền' },
    { code: 'KS', name: 'Kiến An' },
    { code: 'DT', name: 'Đồ Sơn' },
  ],
  CT: [
    { code: 'NCH', name: 'Ninh Kiều' },
    { code: 'BS', name: 'Bình Thủy' },
    { code: 'CM', name: 'Cái Răng' },
    { code: 'OT', name: 'Ô Môn' },
    { code: 'TT', name: 'Thốt Nốt' },
  ],
};

const MOCK_WARDS: Record<string, { code: string; name: string }[]> = {
  Q1: [
    { code: 'P1', name: 'Phường Bến Nghé' },
    { code: 'P2', name: 'Phường Bến Thành' },
    { code: 'P3', name: 'Phường Cầu Kho' },
    { code: 'P4', name: 'Phường Cầu Ông Lãnh' },
    { code: 'P5', name: 'Phường Đa Kao' },
  ],
  Q3: [
    { code: 'P1', name: 'Phường 1' },
    { code: 'P2', name: 'Phường 2' },
    { code: 'P3', name: 'Phường 3' },
    { code: 'P4', name: 'Phường 4' },
    { code: 'P5', name: 'Phường 5' },
  ],
  Q7: [
    { code: 'P1', name: 'Phường Tân Phú' },
    { code: 'P2', name: 'Phường Tân Phong' },
    { code: 'P3', name: 'Phường Tân Hưng' },
    { code: 'P4', name: 'Phường Tân Quy' },
    { code: 'P5', name: 'Phường Tân Thuận Đông' },
  ],
  HK: [
    { code: 'P1', name: 'Phường Hàng Bạc' },
    { code: 'P2', name: 'Phường Hàng Gai' },
    { code: 'P3', name: 'Phường Hàng Trống' },
    { code: 'P4', name: 'Phường Lý Thái Tổ' },
    { code: 'P5', name: 'Phường Tràng Tiền' },
  ],
};

const MOCK_ADDRESSES: Address[] = [
  {
    id: 1,
    name: 'Nguyễn Văn A',
    phone: '090 123 4567',
    province: 'HCM',
    district: 'Q1',
    ward: 'P1',
    detail: '123 Đường ABC',
    isDefault: true,
    fullAddress: '123 Đường ABC, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
  },
  {
    id: 2,
    name: 'Nguyễn Văn A',
    phone: '090 123 4567',
    province: 'HCM',
    district: 'Q3',
    ward: 'P2',
    detail: '456 Đường XYZ',
    isDefault: false,
    fullAddress: '456 Đường XYZ, Phường 2, Quận 3, TP. Hồ Chí Minh',
  },
];

const MOCK_PROVINCE_NAMES: Record<string, string> = {
  HCM: 'TP. Hồ Chí Minh',
  HN: 'Hà Nội',
  DN: 'Đà Nẵng',
  HP: 'Hải Phòng',
  CT: 'Cần Thơ',
};

export default function AddressBookPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const fromCheckout = location.state?.fromCheckout === true;

  const [addresses, setAddresses] = useState<Address[]>(MOCK_ADDRESSES);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addressForm, setAddressForm] = useState<AddressForm>({
    name: '',
    phone: '',
    province: '',
    district: '',
    ward: '',
    detail: '',
    isDefault: false,
  });
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [districts, setDistricts] = useState<{ code: string; name: string }[]>([]);
  const [wards, setWards] = useState<{ code: string; name: string }[]>([]);

  useEffect(() => {
    if (addressForm.province) {
      setDistricts(MOCK_DISTRICTS[addressForm.province] || []);
      setAddressForm(prev => ({ ...prev, district: '', ward: '' }));
      setWards([]);
    } else {
      setDistricts([]);
      setWards([]);
    }
  }, [addressForm.province]);

  useEffect(() => {
    if (addressForm.district) {
      setWards(MOCK_WARDS[addressForm.district] || []);
      setAddressForm(prev => ({ ...prev, ward: '' }));
    } else {
      setWards([]);
    }
  }, [addressForm.district]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!addressForm.name.trim()) errors.name = 'Vui lòng nhập họ tên';
    if (!addressForm.phone.trim()) errors.phone = 'Vui lòng nhập số điện thoại';
    else if (!/^(0|\+84)[3|5|7|8|9][0-9]{8}$/.test(addressForm.phone.replace(/\s/g, ''))) {
      errors.phone = 'Số điện thoại không hợp lệ';
    }
    if (!addressForm.province) errors.province = 'Vui lòng chọn Tỉnh/Thành phố';
    if (!addressForm.district) errors.district = 'Vui lòng chọn Quận/Huyện';
    if (!addressForm.ward) errors.ward = 'Vui lòng chọn Phường/Xã';
    if (!addressForm.detail.trim()) errors.detail = 'Vui lòng nhập địa chỉ chi tiết';
    setAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const buildFullAddress = (form: AddressForm): string => {
    const provinceName = MOCK_PROVINCE_NAMES[form.province] || '';
    const districtName = districts.find(d => d.code === form.district)?.name || '';
    const wardName = wards.find(w => w.code === form.ward)?.name || '';
    return `${form.detail}, ${wardName}, ${districtName}, ${provinceName}`;
  };

  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setAddressForm({
      name: address.name,
      phone: address.phone,
      province: address.province,
      district: address.district,
      ward: address.ward,
      detail: address.detail,
      isDefault: address.isDefault,
    });
    setAddressErrors({});
  };

  const handleNewAddress = () => {
    setEditingAddress(null);
    setAddressForm({
      name: '',
      phone: '',
      province: '',
      district: '',
      ward: '',
      detail: '',
      isDefault: addresses.length === 0,
    });
    setAddressErrors({});
  };

  const handleCancelEdit = () => {
    setEditingAddress(null);
    setAddressForm({
      name: '',
      phone: '',
      province: '',
      district: '',
      ward: '',
      detail: '',
      isDefault: false,
    });
    setAddressErrors({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    try {
      // TODO F22: Replace with actual API call: POST/PUT /addresses
      await new Promise(r => setTimeout(r, 800));

      const fullAddress = buildFullAddress(addressForm);
      const newAddress: Address = {
        id: editingAddress ? editingAddress.id : Date.now(),
        ...addressForm,
        fullAddress,
      };

      if (editingAddress) {
        setAddresses(prev => prev.map(a => {
          if (a.id === editingAddress.id) {
            const updated = { ...newAddress, isDefault: addressForm.isDefault };
            if (updated.isDefault) {
              return { ...updated, isDefault: true };
            }
            return updated;
          }
          if (addressForm.isDefault && a.isDefault) {
            return { ...a, isDefault: false };
          }
          return a;
        }));
      } else {
        if (addressForm.isDefault) {
          setAddresses(prev => prev.map(a => ({ ...a, isDefault: false })));
        }
        setAddresses(prev => [...prev, newAddress]);
      }

      handleCancelEdit();
      showToast('success', editingAddress ? 'Cập nhật địa chỉ thành công!' : 'Thêm địa chỉ thành công!');
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Lưu địa chỉ thất bại');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = (id: number) => {
    setAddresses(prev => prev.map(a => ({
      ...a,
      isDefault: a.id === id,
    })));
    showToast('success', 'Đã đặt làm địa chỉ mặc định');
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      // TODO F22: Replace with actual API call: DELETE /addresses/:id
      await new Promise(r => setTimeout(r, 500));
      const wasDefault = addresses.find(a => a.id === deletingId)?.isDefault;
      setAddresses(prev => {
        const filtered = prev.filter(a => a.id !== deletingId);
        if (wasDefault && filtered.length > 0) {
          return filtered.map((a, idx) => idx === 0 ? { ...a, isDefault: true } : a);
        }
        return filtered;
      });
      showToast('success', 'Xoa địa chỉ thành công');
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Xoa địa chỉ thất bại');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSelectForCheckout = (address: Address) => {
    if (fromCheckout) {
      navigate('/checkout', { state: { selectedAddress: address }, replace: true });
    }
  };

  if (fromCheckout) {
    return (
      <section className="sf-address-page sf-address-page--checkout">
        <div className="sf-container">
          <header className="sf-page-header">
            <button className="sf-btn-back" onClick={() => navigate(-1)} aria-label="Quay lại">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>
            <div className="sf-header-main">
              <h1 className="sf-page-title">Chọn địa chỉ giao hàng</h1>
              <p className="sf-page-subtitle">Chọn một địa chỉ hoặc thêm mới</p>
            </div>
          </header>

          {message && (
            <div className={`sf-toast sf-toast-${message.type}`} role="alert">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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

          <div className="sf-address-list">
            {addresses.length === 0 ? (
              <div className="sf-empty-state">
                <div className="sf-empty-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <h2 className="sf-empty-title">Chưa có địa chỉ</h2>
                <p className="sf-empty-desc">Thêm địa chỉ để nhanh chóng thanh toán</p>
                <button className="sf-btn-primary" onClick={handleNewAddress}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Thêm địa chỉ
                </button>
              </div>
            ) : (
              <>
                {addresses.map(address => (
                  <article key={address.id} className={`sf-address-card ${address.isDefault ? 'default' : ''}`} onClick={() => handleSelectForCheckout(address)}>
                    <div className="sf-address-card-main">
                      <div className="sf-address-header">
                        <span className="sf-address-name">{address.name}</span>
                        <span className="sf-address-phone">{address.phone}</span>
                      </div>
                      <p className="sf-address-detail">{address.fullAddress}</p>
                    </div>
                    <div className="sf-address-card-actions">
                      {address.isDefault && <span className="sf-default-badge">Mặc định</span>}
                      <span className="sf-select-hint">Chọn</span>
                    </div>
                  </article>
                ))}
                <button className="sf-btn-add-address" onClick={handleNewAddress}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Thêm địa chỉ mới
                </button>
              </>
            )}
          </div>

          {editingAddress !== null && (
            <div className="sf-modal-overlay" onClick={handleCancelEdit} role="dialog" aria-modal="true" aria-labelledby="address-form-title">
              <div className="sf-modal" onClick={e => e.stopPropagation()}>
                <header className="sf-modal-header">
                  <h3 id="address-form-title" className="sf-modal-title">{editingAddress ? 'Sửa địa chỉ' : 'Thêm địa chỉ mới'}</h3>
                  <button type="button" className="sf-modal-close" onClick={handleCancelEdit} aria-label="Đóng">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </header>
                <form className="sf-modal-body" onSubmit={handleSave}>
                  <div className="sf-form-row">
                    <div className="sf-form-field">
                      <label htmlFor="address-name" className="sf-field-label">Họ tên <span className="sf-required">*</span></label>
                      <input type="text" id="address-name" className={`sf-input ${addressErrors.name ? 'error' : ''}`} value={addressForm.name} onChange={e => setAddressForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Người nhận" autoComplete="name" />
                      {addressErrors.name && <span className="sf-field-error">{addressErrors.name}</span>}
                    </div>
                    <div className="sf-form-field">
                      <label htmlFor="address-phone" className="sf-field-label">Số điện thoại <span className="sf-required">*</span></label>
                      <input type="tel" id="address-phone" className={`sf-input ${addressErrors.phone ? 'error' : ''}`} value={addressForm.phone} onChange={e => setAddressForm(prev => ({ ...prev, phone: e.target.value }))} placeholder="090 123 4567" autoComplete="tel" />
                      {addressErrors.phone && <span className="sf-field-error">{addressErrors.phone}</span>}
                    </div>
                  </div>
                  <div className="sf-form-row">
                    <div className="sf-form-field">
                      <label htmlFor="address-province" className="sf-field-label">Tỉnh/Thành phố <span className="sf-required">*</span></label>
                      <select id="address-province" className={`sf-select ${addressErrors.province ? 'error' : ''}`} value={addressForm.province} onChange={e => setAddressForm(prev => ({ ...prev, province: e.target.value }))}>
                        <option value="">Chọn Tỉnh/Thành phố</option>
                        {MOCK_PROVINCES.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                      </select>
                      {addressErrors.province && <span className="sf-field-error">{addressErrors.province}</span>}
                    </div>
                    <div className="sf-form-field">
                      <label htmlFor="address-district" className="sf-field-label">Quận/Huyện <span className="sf-required">*</span></label>
                      <select id="address-district" className={`sf-select ${addressErrors.district ? 'error' : ''}`} value={addressForm.district} onChange={e => setAddressForm(prev => ({ ...prev, district: e.target.value }))} disabled={districts.length === 0}>
                        <option value="">Chọn Quận/Huyện</option>
                        {districts.map(d => <option key={d.code} value={d.code}>{d.name}</option>)}
                      </select>
                      {addressErrors.district && <span className="sf-field-error">{addressErrors.district}</span>}
                    </div>
                  </div>
                  <div className="sf-form-field">
                    <label htmlFor="address-ward" className="sf-field-label">Phường/Xã <span className="sf-required">*</span></label>
                    <select id="address-ward" className={`sf-select ${addressErrors.ward ? 'error' : ''}`} value={addressForm.ward} onChange={e => setAddressForm(prev => ({ ...prev, ward: e.target.value }))} disabled={wards.length === 0}>
                      <option value="">Chọn Phường/Xã</option>
                      {wards.map(w => <option key={w.code} value={w.code}>{w.name}</option>)}
                    </select>
                    {addressErrors.ward && <span className="sf-field-error">{addressErrors.ward}</span>}
                  </div>
                  <div className="sf-form-field">
                    <label htmlFor="address-detail" className="sf-field-label">Địa chỉ chi tiết <span className="sf-required">*</span></label>
                    <textarea id="address-detail" className={`sf-textarea ${addressErrors.detail ? 'error' : ''}`} value={addressForm.detail} onChange={e => setAddressForm(prev => ({ ...prev, detail: e.target.value }))} placeholder="Số nhà, tên đường, tòa nhà, 층..." rows={2} autoComplete="street-address" />
                    {addressErrors.detail && <span className="sf-field-error">{addressErrors.detail}</span>}
                  </div>
                  <div className="sf-form-field sf-checkbox-field">
                    <label className="sf-checkbox-label">
                      <input type="checkbox" className="sf-checkbox" checked={addressForm.isDefault} onChange={e => setAddressForm(prev => ({ ...prev, isDefault: e.target.checked }))} />
                      <span className="sf-checkbox-custom"></span>
                      <span>Đặt làm địa chỉ mặc định</span>
                    </label>
                  </div>
                  <div className="sf-modal-actions">
                    <button type="button" className="sf-btn-secondary" onClick={handleCancelEdit}>Hủy</button>
                    <button type="submit" className="sf-btn-primary" disabled={saving}>
                      {saving ? (
                        <>
                          <svg className="sf-spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                            <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" strokeLinecap="round" />
                          </svg>
                          Đang lưu...
                        </>
                      ) : (
                        editingAddress ? 'Cập nhật' : 'Thêm địa chỉ'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {deletingId && (
            <div className="sf-modal-overlay" onClick={() => setDeletingId(null)} role="dialog" aria-modal="true" aria-labelledby="delete-confirm-title">
              <div className="sf-modal sf-modal-confirm" onClick={e => e.stopPropagation()}>
                <header className="sf-modal-header">
                  <h3 id="delete-confirm-title" className="sf-modal-title">Xác nhận xóa</h3>
                </header>
                <div className="sf-modal-body">
                  <p className="sf-modal-confirm-text">Bạn có chắc muốn xóa địa chỉ này? Hành động này không thể hoàn tác.</p>
                  <div className="sf-modal-actions">
                    <button className="sf-btn-secondary" onClick={() => setDeletingId(null)}>Hủy</button>
                    <button className="sf-btn-danger" onClick={confirmDelete} disabled={saving}>
                      {saving ? (
                        <span>
                          <svg className="sf-spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                            <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" strokeLinecap="round" />
                          </svg>
                          Dang xoa...
                        </span>
                      ) : 'Xoa'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="sf-address-page">
      <div className="sf-container">
        <header className="sf-page-header">
          <div className="sf-header-main">
            <h1 className="sf-page-title">Sổ địa chỉ</h1>
            <p className="sf-page-subtitle">Quản lý địa chỉ giao hàng</p>
          </div>
          <button className="sf-btn-primary" onClick={handleNewAddress}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Thêm địa chỉ
          </button>
        </header>

        {message && (
          <div className={`sf-toast sf-toast-${message.type}`} role="alert">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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

        <div className="sf-address-list">
          {addresses.length === 0 ? (
            <div className="sf-empty-state">
              <div className="sf-empty-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <h2 className="sf-empty-title">Chưa có địa chỉ</h2>
              <p className="sf-empty-desc">Thêm địa chỉ để nhanh chóng thanh toán</p>
              <button className="sf-btn-primary" onClick={handleNewAddress}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Thêm địa chỉ đầu tiên
              </button>
            </div>
          ) : (
            addresses.map(address => (
              <article key={address.id} className={`sf-address-card ${address.isDefault ? 'default' : ''}`}>
                <div className="sf-address-card-main">
                  <div className="sf-address-header">
                    <span className="sf-address-name">{address.name}</span>
                    <span className="sf-address-phone">{address.phone}</span>
                  </div>
                  <p className="sf-address-detail">{address.fullAddress}</p>
                </div>
                <div className="sf-address-card-actions">
                  {address.isDefault && <span className="sf-default-badge">Mặc định</span>}
                  {!address.isDefault && (
                    <button className="sf-btn-text" onClick={e => { e.stopPropagation(); handleSetDefault(address.id); }}>
                      Đặt mặc định
                    </button>
                  )}
                  <button className="sf-btn-text" onClick={e => { e.stopPropagation(); handleEdit(address); }}>Sửa</button>
                  <button className="sf-btn-text sf-btn-danger-text" onClick={e => { e.stopPropagation(); handleDelete(address.id); }}>Xoa</button>
                </div>
              </article>
            ))
          )}
        </div>

        {editingAddress !== null && (
          <div className="sf-modal-overlay" onClick={handleCancelEdit} role="dialog" aria-modal="true" aria-labelledby="address-form-title">
            <div className="sf-modal" onClick={e => e.stopPropagation()}>
              <header className="sf-modal-header">
                <h3 id="address-form-title" className="sf-modal-title">{editingAddress ? 'Sửa địa chỉ' : 'Thêm địa chỉ mới'}</h3>
                <button type="button" className="sf-modal-close" onClick={handleCancelEdit} aria-label="Đóng">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </header>
              <form className="sf-modal-body" onSubmit={handleSave}>
                <div className="sf-form-row">
                  <div className="sf-form-field">
                    <label htmlFor="address-name" className="sf-field-label">Họ tên <span className="sf-required">*</span></label>
                    <input type="text" id="address-name" className={`sf-input ${addressErrors.name ? 'error' : ''}`} value={addressForm.name} onChange={e => setAddressForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Người nhận" autoComplete="name" />
                    {addressErrors.name && <span className="sf-field-error">{addressErrors.name}</span>}
                  </div>
                  <div className="sf-form-field">
                    <label htmlFor="address-phone" className="sf-field-label">Số điện thoại <span className="sf-required">*</span></label>
                    <input type="tel" id="address-phone" className={`sf-input ${addressErrors.phone ? 'error' : ''}`} value={addressForm.phone} onChange={e => setAddressForm(prev => ({ ...prev, phone: e.target.value }))} placeholder="090 123 4567" autoComplete="tel" />
                    {addressErrors.phone && <span className="sf-field-error">{addressErrors.phone}</span>}
                  </div>
                </div>
                <div className="sf-form-row">
                  <div className="sf-form-field">
                    <label htmlFor="address-province" className="sf-field-label">Tỉnh/Thành phố <span className="sf-required">*</span></label>
                    <select id="address-province" className={`sf-select ${addressErrors.province ? 'error' : ''}`} value={addressForm.province} onChange={e => setAddressForm(prev => ({ ...prev, province: e.target.value }))}>
                      <option value="">Chọn Tỉnh/Thành phố</option>
                      {MOCK_PROVINCES.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                    </select>
                    {addressErrors.province && <span className="sf-field-error">{addressErrors.province}</span>}
                  </div>
                  <div className="sf-form-field">
                    <label htmlFor="address-district" className="sf-field-label">Quận/Huyện <span className="sf-required">*</span></label>
                    <select id="address-district" className={`sf-select ${addressErrors.district ? 'error' : ''}`} value={addressForm.district} onChange={e => setAddressForm(prev => ({ ...prev, district: e.target.value }))} disabled={districts.length === 0}>
                      <option value="">Chọn Quận/Huyện</option>
                      {districts.map(d => <option key={d.code} value={d.code}>{d.name}</option>)}
                    </select>
                    {addressErrors.district && <span className="sf-field-error">{addressErrors.district}</span>}
                  </div>
                </div>
                <div className="sf-form-field">
                  <label htmlFor="address-ward" className="sf-field-label">Phường/Xã <span className="sf-required">*</span></label>
                  <select id="address-ward" className={`sf-select ${addressErrors.ward ? 'error' : ''}`} value={addressForm.ward} onChange={e => setAddressForm(prev => ({ ...prev, ward: e.target.value }))} disabled={wards.length === 0}>
                    <option value="">Chọn Phường/Xã</option>
                    {wards.map(w => <option key={w.code} value={w.code}>{w.name}</option>)}
                  </select>
                  {addressErrors.ward && <span className="sf-field-error">{addressErrors.ward}</span>}
                </div>
                <div className="sf-form-field">
                  <label htmlFor="address-detail" className="sf-field-label">Địa chỉ chi tiết <span className="sf-required">*</span></label>
                  <textarea id="address-detail" className={`sf-textarea ${addressErrors.detail ? 'error' : ''}`} value={addressForm.detail} onChange={e => setAddressForm(prev => ({ ...prev, detail: e.target.value }))} placeholder="Số nhà, tên đường, tòa nhà, 층..." rows={2} autoComplete="street-address" />
                  {addressErrors.detail && <span className="sf-field-error">{addressErrors.detail}</span>}
                </div>
                <div className="sf-form-field sf-checkbox-field">
                  <label className="sf-checkbox-label">
                    <input type="checkbox" className="sf-checkbox" checked={addressForm.isDefault} onChange={e => setAddressForm(prev => ({ ...prev, isDefault: e.target.checked }))} />
                    <span className="sf-checkbox-custom"></span>
                    <span>Đặt làm địa chỉ mặc định</span>
                  </label>
                </div>
                <div className="sf-modal-actions">
                  <button type="button" className="sf-btn-secondary" onClick={handleCancelEdit}>Hủy</button>
                  <button type="submit" className="sf-btn-primary" disabled={saving}>
                    {saving ? (
                      <>
                        <svg className="sf-spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                          <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" strokeLinecap="round" />
                        </svg>
                        Đang lưu...
                      </>
                    ) : (
                      editingAddress ? 'Cập nhật' : 'Thêm địa chỉ'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {deletingId && (
          <div className="sf-modal-overlay" onClick={() => setDeletingId(null)} role="dialog" aria-modal="true" aria-labelledby="delete-confirm-title">
            <div className="sf-modal sf-modal-confirm" onClick={e => e.stopPropagation()}>
              <header className="sf-modal-header">
                <h3 id="delete-confirm-title" className="sf-modal-title">Xác nhận xóa</h3>
              </header>
              <div className="sf-modal-body">
                <p className="sf-modal-confirm-text">Bạn có chắc muốn xóa địa chỉ này? Hành động này không thể hoàn tác.</p>
                <div className="sf-modal-actions">
                  <button className="sf-btn-secondary" onClick={() => setDeletingId(null)}>Hủy</button>
                  <button className="sf-btn-danger" onClick={confirmDelete} disabled={saving}>
                    {saving ? (
                      <span>
                        <svg className="sf-spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                          <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" strokeLinecap="round" />
                        </svg>
                        Dang xoa...
                      </span>
                    ) : 'Xoa'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}