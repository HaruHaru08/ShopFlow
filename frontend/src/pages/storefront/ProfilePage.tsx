import { useState } from 'react';
import './ProfilePage.css';

interface UserProfile {
  id: number;
  avatar?: string;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  createdAt: string;
}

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

const MOCK_USER: UserProfile = {
  id: 1,
  avatar: undefined,
  fullName: 'Nguyễn Văn A',
  email: 'nguyenvana@example.com',
  phone: '090 123 4567',
  dateOfBirth: '1995-06-15',
  gender: 'male',
  createdAt: '2023-03-10T08:30:00',
};

const MOCK_ADDRESSES: Address[] = [
  {
    id: 1,
    name: 'Nguyễn Văn A',
    phone: '090 123 4567',
    province: 'TP. Hồ Chí Minh',
    district: 'Quận 1',
    ward: 'Phường Bến Nghé',
    detail: '123 Đường ABC',
    isDefault: true,
    fullAddress: '123 Đường ABC, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
  },
  {
    id: 2,
    name: 'Nguyễn Văn A',
    phone: '090 123 4567',
    province: 'TP. Hồ Chí Minh',
    district: 'Quận 3',
    ward: 'Phường 12',
    detail: '456 Đường XYZ',
    isDefault: false,
    fullAddress: '456 Đường XYZ, Phường 12, Quận 3, TP. Hồ Chí Minh',
  },
];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'security'>('profile');
  const [user, setUser] = useState<UserProfile>(MOCK_USER);
  const [addresses, setAddresses] = useState<Address[]>(MOCK_ADDRESSES);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Password form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [changingPassword, setChangingPassword] = useState(false);

  // Address form (for add/edit)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addressForm, setAddressForm] = useState<Omit<Address, 'id' | 'fullAddress'>>({
    name: '',
    phone: '',
    province: '',
    district: '',
    ward: '',
    detail: '',
    isDefault: false,
  });
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});
  const [savingAddress, setSavingAddress] = useState(false);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
      // TODO F21: Upload avatar to API
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // TODO F21: Replace with actual API call: PUT /profile
      // await apiPut('/profile', user);
      await new Promise(r => setTimeout(r, 800));
      showMessage('success', 'Cập nhật hồ sơ thành công!');
    } catch (err: unknown) {
      showMessage('error', err instanceof Error ? err.message : 'Cập nhật hồ sơ thất bại');
    } finally {
      setSaving(false);
    }
  };

  const validateAddress = (): boolean => {
    const errors: Record<string, string> = {};
    if (!addressForm.name.trim()) errors.name = 'Vui lòng nhập tên người nhận';
    if (!addressForm.phone.trim()) errors.phone = 'Vui lòng nhập số điện thoại';
    else if (!/^(0[3|5|7|8|9])+([0-9]{8})$/.test(addressForm.phone.replace(/\s/g, ''))) errors.phone = 'Số điện thoại không hợp lệ';
    if (!addressForm.province) errors.province = 'Vui lòng chọn tỉnh/thành phố';
    if (!addressForm.district) errors.district = 'Vui lòng chọn quận/huyện';
    if (!addressForm.ward) errors.ward = 'Vui lòng chọn phường/xã';
    if (!addressForm.detail.trim()) errors.detail = 'Vui lòng nhập địa chỉ chi tiết';
    setAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveAddress = async () => {
    if (!validateAddress()) return;
    setSavingAddress(true);
    try {
      // TODO F48: Replace with actual API call: POST/PUT /addresses
      // await apiPost('/addresses', { ...addressForm, fullAddress: `${addressForm.detail}, ${addressForm.ward}, ${addressForm.district}, ${addressForm.province}` });
      await new Promise(r => setTimeout(r, 800));
      const fullAddress = `${addressForm.detail}, ${addressForm.ward}, ${addressForm.district}, ${addressForm.province}`;
      if (editingAddress) {
        setAddresses(prev => prev.map(a => a.id === editingAddress.id ? { ...a, ...addressForm, fullAddress, id: a.id } : a));
        showMessage('success', 'Cập nhật địa chỉ thành công!');
      } else {
        const newAddress: Address = { ...addressForm, id: Date.now(), fullAddress };
        setAddresses(prev => [...prev, newAddress]);
        showMessage('success', 'Thêm địa chỉ thành công!');
      }
      setEditingAddress(null);
      setAddressForm({ name: '', phone: '', province: '', district: '', ward: '', detail: '', isDefault: false });
    } catch (err: unknown) {
      showMessage('error', err instanceof Error ? err.message : 'Lưu địa chỉ thất bại');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleEditAddress = (address: Address) => {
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
    // Scroll to form
    setTimeout(() => document.getElementById('address-form')?.scrollIntoView({ behavior: 'smooth' }), 0);
  };

  const handleDeleteAddress = (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa địa chỉ này?')) return;
    // TODO F48: API DELETE /addresses/{id}
    setAddresses(prev => prev.filter(a => a.id !== id));
    showMessage('success', 'Đã xóa địa chỉ');
  };

  const handleSetDefault = (id: number) => {
    // TODO F48: API PUT /addresses/{id}/default
    setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));
    showMessage('success', 'Đã đặt làm địa chỉ mặc định');
  };

  const validatePassword = (): boolean => {
    const errors: Record<string, string> = {};
    if (!passwordForm.currentPassword) errors.currentPassword = 'Vui lòng nhập mật khẩu hiện tại';
    if (!passwordForm.newPassword) errors.newPassword = 'Vui lòng nhập mật khẩu mới';
    else if (passwordForm.newPassword.length < 8) errors.newPassword = 'Mật khẩu tối thiểu 8 ký tự';
    else if (!/[A-Z]/.test(passwordForm.newPassword)) errors.newPassword = 'Mật khẩu phải có chữ hoa';
    else if (!/[0-9]/.test(passwordForm.newPassword)) errors.newPassword = 'Mật khẩu phải có số';
    if (passwordForm.newPassword !== passwordForm.confirmPassword) errors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePassword()) return;
    setChangingPassword(true);
    try {
      // TODO F21: Replace with actual API call: PUT /profile/password
      // await apiPut('/profile/password', { current: passwordForm.currentPassword, new: passwordForm.newPassword });
      await new Promise(r => setTimeout(r, 1000));
      showMessage('success', 'Đổi mật khẩu thành công!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: unknown) {
      showMessage('error', err instanceof Error ? err.message : 'Đổi mật khẩu thất bại');
    } finally {
      setChangingPassword(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <section className="sf-profile-page">
      <div className="sf-container">
        <header className="sf-page-header">
          <h1 className="sf-page-title">Hồ sơ của tôi</h1>
          <p className="sf-page-subtitle">Quản lý thông tin cá nhân, địa chỉ và bảo mật</p>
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

        {/* Tab Navigation */}
        <nav className="sf-profile-tabs" role="tablist" aria-label="Các mục hồ sơ">
          <button
            role="tab"
            aria-selected={activeTab === 'profile'}
            className={`sf-profile-tab ${activeTab === 'profile' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            Thông tin cá nhân
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'addresses'}
            className={`sf-profile-tab ${activeTab === 'addresses' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('addresses')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Địa chỉ giao hàng
            <span className="sf-tab-badge">{addresses.length}</span>
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'security'}
            className={`sf-profile-tab ${activeTab === 'security' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Bảo mật
          </button>
        </nav>

        {/* Tab Panels */}
        {activeTab === 'profile' && (
          <div className="sf-profile-panel" role="tabpanel">
            {/* Avatar Section */}
            <div className="sf-profile-card">
              <div className="sf-avatar-section">
                <div className="sf-avatar-wrapper">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt={user.fullName} className="sf-avatar-image" />
                  ) : user.avatar ? (
                    <img src={user.avatar} alt={user.fullName} className="sf-avatar-image" />
                  ) : (
                    <span className="sf-avatar-placeholder">{getInitials(user.fullName)}</span>
                  )}
                  <label className="sf-avatar-upload" htmlFor="avatar-input">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </label>
                  <input
                    id="avatar-input"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="sf-file-input"
                    aria-label="Tải lên ảnh đại diện"
                  />
                </div>
                <div className="sf-avatar-info">
                  <h2 className="sf-user-name">{user.fullName}</h2>
                  <p className="sf-user-email">{user.email}</p>
                  <p className="sf-user-meta">Thành viên từ {formatDate(user.createdAt)}</p>
                </div>
              </div>
            </div>

            {/* Profile Form */}
            <form className="sf-profile-card" onSubmit={handleSaveProfile}>
              <h3 className="sf-section-title">Thông tin cá nhân</h3>

              <div className="sf-form-grid">
                <div className="sf-form-field">
                  <label htmlFor="fullName" className="sf-field-label">Họ và tên <span className="sf-required">*</span></label>
                  <input
                    type="text"
                    id="fullName"
                    className="sf-input"
                    placeholder="Họ và tên đầy đủ"
                    value={user.fullName}
                    onChange={e => setUser({ ...user, fullName: e.target.value })}
                    disabled={saving}
                    autoComplete="name"
                  />
                </div>

                <div className="sf-form-field">
                  <label htmlFor="email" className="sf-field-label">Email</label>
                  <input
                    type="email"
                    id="email"
                    className="sf-input"
                    placeholder="email@example.com"
                    value={user.email}
                    onChange={e => setUser({ ...user, email: e.target.value })}
                    disabled
                    autoComplete="email"
                  />
                  <p className="sf-field-hint">Email không thể thay đổi. Liên hệ hỗ trợ nếu cần đổi.</p>
                </div>

                <div className="sf-form-field">
                  <label htmlFor="phone" className="sf-field-label">Số điện thoại <span className="sf-required">*</span></label>
                  <input
                    type="tel"
                    id="phone"
                    className="sf-input"
                    placeholder="090 123 4567"
                    value={user.phone}
                    onChange={e => setUser({ ...user, phone: e.target.value })}
                    disabled={saving}
                    autoComplete="tel"
                  />
                </div>

                <div className="sf-form-field">
                  <label htmlFor="dob" className="sf-field-label">Ngày sinh</label>
                  <input
                    type="date"
                    id="dob"
                    className="sf-input"
                    value={user.dateOfBirth || ''}
                    onChange={e => setUser({ ...user, dateOfBirth: e.target.value })}
                    disabled={saving}
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="sf-form-field">
                  <label htmlFor="gender" className="sf-field-label">Giới tính</label>
                  <select
                    id="gender"
                    className="sf-select"
                    value={user.gender || ''}
                    onChange={e => setUser({ ...user, gender: e.target.value as UserProfile['gender'] })}
                    disabled={saving}
                  >
                    <option value="">Chọn giới tính</option>
                    <option value="male">Nam</option>
                    <option value="female">Nữ</option>
                    <option value="other">Khác</option>
                  </select>
                </div>
              </div>

              <div className="sf-form-actions">
                <button type="submit" className="sf-btn-primary" disabled={saving}>
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'addresses' && (
          <div className="sf-profile-panel" role="tabpanel">
            <div className="sf-profile-card">
              <div className="sf-card-header">
                <h3 className="sf-section-title">Địa chỉ giao hàng</h3>
                <button type="button" className="sf-btn-primary" onClick={() => { setEditingAddress(null); setAddressForm({ name: '', phone: '', province: '', district: '', ward: '', detail: '', isDefault: addresses.length === 0 }); }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Thêm địa chỉ
                </button>
              </div>

              {/* Address Form (Add/Edit) */}
              <form id="address-form" className="sf-address-form" onSubmit={e => { e.preventDefault(); handleSaveAddress(); }}>
                <input type="hidden" name="editingId" value={editingAddress?.id || ''} />
                <h4 className="sf-form-subtitle">{editingAddress ? 'Chỉnh sửa địa chỉ' : 'Thêm địa chỉ mới'}</h4>

                <div className="sf-form-grid">
                  <div className="sf-form-field">
                    <label htmlFor="addr-name" className="sf-field-label">Tên người nhận <span className="sf-required">*</span></label>
                    <input
                      type="text"
                      id="addr-name"
                      className={`sf-input ${addressErrors.name ? 'sf-error' : ''}`}
                      placeholder="Nguyễn Văn A"
                      value={addressForm.name}
                      onChange={e => setAddressForm({ ...addressForm, name: e.target.value })}
                      disabled={savingAddress}
                    />
                    {addressErrors.name && <p className="sf-field-error">{addressErrors.name}</p>}
                  </div>

                  <div className="sf-form-field">
                    <label htmlFor="addr-phone" className="sf-field-label">Số điện thoại <span className="sf-required">*</span></label>
                    <input
                      type="tel"
                      id="addr-phone"
                      className={`sf-input ${addressErrors.phone ? 'sf-error' : ''}`}
                      placeholder="090 123 4567"
                      value={addressForm.phone}
                      onChange={e => setAddressForm({ ...addressForm, phone: e.target.value })}
                      disabled={savingAddress}
                    />
                    {addressErrors.phone && <p className="sf-field-error">{addressErrors.phone}</p>}
                  </div>
                </div>

                <div className="sf-form-grid">
                  <div className="sf-form-field">
                    <label htmlFor="addr-province" className="sf-field-label">Tỉnh/Thành phố <span className="sf-required">*</span></label>
                    <select
                      id="addr-province"
                      className={`sf-select ${addressErrors.province ? 'sf-error' : ''}`}
                      value={addressForm.province}
                      onChange={e => setAddressForm({ ...addressForm, province: e.target.value, district: '', ward: '' })}
                      disabled={savingAddress}
                    >
                      <option value="">Chọn tỉnh/thành phố</option>
                      <option value="Hà Nội">Hà Nội</option>
                      <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                      <option value="Đà Nẵng">Đà Nẵng</option>
                      <option value="Hải Phòng">Hải Phòng</option>
                      <option value="Cần Thơ">Cần Thơ</option>
                    </select>
                    {addressErrors.province && <p className="sf-field-error">{addressErrors.province}</p>}
                  </div>

                  <div className="sf-form-field">
                    <label htmlFor="addr-district" className="sf-field-label">Quận/Huyện <span className="sf-required">*</span></label>
                    <select
                      id="addr-district"
                      className={`sf-select ${addressErrors.district ? 'sf-error' : ''}`}
                      value={addressForm.district}
                      onChange={e => setAddressForm({ ...addressForm, district: e.target.value, ward: '' })}
                      disabled={!addressForm.province || savingAddress}
                    >
                      <option value="">Chọn quận/huyện</option>
                      {addressForm.province === 'TP. Hồ Chí Minh' && [
                        'Quận 1', 'Quận 3', 'Quận 7', 'Bình Thạnh', 'Phú Nhuận', 'Gò Vấp'
                      ].map(d => <option key={d} value={d}>{d}</option>)}
                      {addressForm.province === 'Hà Nội' && [
                        'Hoàn Kiếm', 'Ba Đình', 'Đống Đa', 'Cầu Giấy', 'Tây Hồ', 'Long Biên'
                      ].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    {addressErrors.district && <p className="sf-field-error">{addressErrors.district}</p>}
                  </div>

                  <div className="sf-form-field">
                    <label htmlFor="addr-ward" className="sf-field-label">Phường/Xã <span className="sf-required">*</span></label>
                    <select
                      id="addr-ward"
                      className={`sf-select ${addressErrors.ward ? 'sf-error' : ''}`}
                      value={addressForm.ward}
                      onChange={e => setAddressForm({ ...addressForm, ward: e.target.value })}
                      disabled={!addressForm.district || savingAddress}
                    >
                      <option value="">Chọn phường/xã</option>
                      {addressForm.district === 'Quận 1' && ['Phường Bến Nghé', 'Phường Bến Thành', 'Phường Đa Kao'].map(w => <option key={w} value={w}>{w}</option>)}
                      {addressForm.district === 'Quận 3' && ['Phường 12', 'Phường 14', 'Phường Võ Thị Sáu'].map(w => <option key={w} value={w}>{w}</option>)}
                    </select>
                    {addressErrors.ward && <p className="sf-field-error">{addressErrors.ward}</p>}
                  </div>
                </div>

                <div className="sf-form-field">
                  <label htmlFor="addr-detail" className="sf-field-label">Địa chỉ chi tiết <span className="sf-required">*</span></label>
                  <input
                    type="text"
                    id="addr-detail"
                    className={`sf-input ${addressErrors.detail ? 'sf-error' : ''}`}
                    placeholder="Số nhà, tên đường, tòa nhà..."
                    value={addressForm.detail}
                    onChange={e => setAddressForm({ ...addressForm, detail: e.target.value })}
                    disabled={savingAddress}
                  />
                  {addressErrors.detail && <p className="sf-field-error">{addressErrors.detail}</p>}
                </div>

                <label className="sf-checkbox-group">
                  <input
                    type="checkbox"
                    className="sf-checkbox"
                    checked={addressForm.isDefault}
                    onChange={e => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                    disabled={savingAddress}
                  />
                  <span className="sf-checkbox-custom" aria-hidden="true"></span>
                  <span className="sf-checkbox-label">Đặt làm địa chỉ mặc định</span>
                </label>

                <div className="sf-form-actions">
                  <button type="button" className="sf-btn-secondary" onClick={() => { setEditingAddress(null); setAddressForm({ name: '', phone: '', province: '', district: '', ward: '', detail: '', isDefault: false }); }}>
                    Hủy
                  </button>
                  <button type="submit" className="sf-btn-primary" disabled={savingAddress}>
                    {savingAddress ? 'Đang lưu...' : (editingAddress ? 'Cập nhật' : 'Thêm địa chỉ')}
                  </button>
                </div>
              </form>

              {/* Address List */}
              <div className="sf-address-list" role="list">
                {addresses.length === 0 ? (
                  <div className="sf-empty-address">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <h4>Chưa có địa chỉ nào</h4>
                    <p>Thêm địa chỉ để mua hàng nhanh hơn</p>
                    <button type="button" className="sf-btn-primary" onClick={() => { setEditingAddress(null); setAddressForm({ name: '', phone: '', province: '', district: '', ward: '', detail: '', isDefault: true }); }}>
                      Thêm địa chỉ đầu tiên
                    </button>
                  </div>
                ) : (
                  addresses.map(addr => (
                    <article key={addr.id} className={`sf-address-card ${addr.isDefault ? 'is-default' : ''}`} role="listitem">
                      <div className="sf-address-main">
                        <div className="sf-address-header">
                          <div className="sf-address-name-group">
                            <span className="sf-address-recipient">{addr.name}</span>
                            <span className="sf-address-phone">{addr.phone}</span>
                            {addr.isDefault && <span className="sf-badge-default">Mặc định</span>}
                          </div>
                          <div className="sf-address-actions">
                            <button type="button" className="sf-btn-icon" onClick={() => handleEditAddress(addr)} aria-label="Chỉnh sửa">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                            {!addr.isDefault && (
                              <button type="button" className="sf-btn-icon" onClick={() => handleSetDefault(addr.id)} aria-label="Đặt mặc định">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                  <path d="M20 6L9 17l-5-5" />
                                </svg>
                              </button>
                            )}
                            <button type="button" className="sf-btn-icon sf-btn-danger" onClick={() => handleDeleteAddress(addr.id)} aria-label="Xóa">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              </svg>
                            </button>
                          </div>
                        </div>
                        <p className="sf-address-full">{addr.fullAddress}</p>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="sf-profile-panel" role="tabpanel">
            <div className="sf-profile-card">
              <h3 className="sf-section-title">Đổi mật khẩu</h3>
              <p className="sf-section-desc">Để bảo mật tài khoản, hãy đổi mật khẩu định kỳ và không chia sẻ cho người khác.</p>

              <form className="sf-security-form" onSubmit={handleChangePassword}>
                <div className="sf-form-field">
                  <label htmlFor="currentPassword" className="sf-field-label">Mật khẩu hiện tại <span className="sf-required">*</span></label>
                  <div className="sf-password-wrapper">
                    <input
                      type="password"
                      id="currentPassword"
                      className={`sf-input ${passwordErrors.currentPassword ? 'sf-error' : ''}`}
                      placeholder="Nhập mật khẩu hiện tại"
                      value={passwordForm.currentPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      disabled={changingPassword}
                      autoComplete="current-password"
                    />
                    <button type="button" className="sf-password-toggle" aria-label="Hiện/ẩn mật khẩu">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                  </div>
                  {passwordErrors.currentPassword && <p className="sf-field-error">{passwordErrors.currentPassword}</p>}
                </div>

                <div className="sf-form-field">
                  <label htmlFor="newPassword" className="sf-field-label">Mật khẩu mới <span className="sf-required">*</span></label>
                  <div className="sf-password-wrapper">
                    <input
                      type="password"
                      id="newPassword"
                      className={`sf-input ${passwordErrors.newPassword ? 'sf-error' : ''}`}
                      placeholder="Nhập mật khẩu mới (tối thiểu 8 ký tự, có chữ hoa và số)"
                      value={passwordForm.newPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      disabled={changingPassword}
                      autoComplete="new-password"
                    />
                    <button type="button" className="sf-password-toggle" aria-label="Hiện/ẩn mật khẩu">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                  </div>
                  {passwordErrors.newPassword && <p className="sf-field-error">{passwordErrors.newPassword}</p>}
                  <p className="sf-field-hint">Tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường và số</p>
                </div>

                <div className="sf-form-field">
                  <label htmlFor="confirmPassword" className="sf-field-label">Xác nhận mật khẩu mới <span className="sf-required">*</span></label>
                  <div className="sf-password-wrapper">
                    <input
                      type="password"
                      id="confirmPassword"
                      className={`sf-input ${passwordErrors.confirmPassword ? 'sf-error' : ''}`}
                      placeholder="Nhập lại mật khẩu mới"
                      value={passwordForm.confirmPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      disabled={changingPassword}
                      autoComplete="new-password"
                    />
                    <button type="button" className="sf-password-toggle" aria-label="Hiện/ẩn mật khẩu">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                  </div>
                  {passwordErrors.confirmPassword && <p className="sf-field-error">{passwordErrors.confirmPassword}</p>}
                </div>

                <div className="sf-form-actions">
                  <button type="submit" className="sf-btn-primary" disabled={changingPassword}>
                    {changingPassword ? 'Đang đổi...' : 'Đổi mật khẩu'}
                  </button>
                </div>
              </form>
            </div>

            {/* Security Info */}
            <div className="sf-profile-card">
              <h3 className="sf-section-title">Thiết bị đã đăng nhập</h3>
              <p className="sf-section-desc">Quản lý các phiên đăng nhập hiện tại</p>
              <div className="sf-device-list">
                <article className="sf-device-item is-current">
                  <div className="sf-device-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                      <line x1="1" y1="10" x2="23" y2="10" />
                    </svg>
                  </div>
                  <div className="sf-device-info">
                    <div className="sf-device-header">
                      <span className="sf-device-name">Chrome trên Windows</span>
                      <span className="sf-badge-current">Đang sử dụng</span>
                    </div>
                    <p className="sf-device-meta">IP: 113.161.xxx.xxx · TP. Hồ Chí Minh · Vừa xong</p>
                  </div>
                </article>
                <article className="sf-device-item">
                  <div className="sf-device-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M5.5 3.21V21.16a1.96 1.96 0 0 0 1.92 1.97H16.6a1.96 1.96 0 0 0 1.92-1.97V5.14a1.96 1.96 0 0 0-1.92-1.97H7.4a1.96 1.96 0 0 0-1.92 1.97z" />
                    </svg>
                  </div>
                  <div className="sf-device-info">
                    <div className="sf-device-header">
                      <span className="sf-device-name">Safari trên iPhone</span>
                    </div>
                    <p className="sf-device-meta">IP: 113.161.xxx.xxx · TP. Hồ Chí Minh · 2 ngày trước</p>
                  </div>
                  <button type="button" className="sf-btn-icon sf-btn-danger" aria-label="Đăng xuất thiết bị này">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                  </button>
                </article>
              </div>
              <button type="button" className="sf-btn-link sf-btn-block">
                Đăng xuất khỏi tất cả thiết bị khác
              </button>
            </div>

            <div className="sf-profile-card">
              <h3 className="sf-section-title">Xác thực hai yếu tố (2FA)</h3>
              <p className="sf-section-desc">Thêm lớp bảo mật thứ hai cho tài khoản của bạn</p>
              <div className="sf-2fa-status">
                <div className="sf-2fa-info">
                  <span className="sf-2fa-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <div>
                    <h4 className="sf-2fa-title">Chưa bật xác thực 2FA</h4>
                    <p className="sf-2fa-desc">Bật 2FA để bảo vệ tài khoản tốt hơn</p>
                  </div>
                </div>
                <button type="button" className="sf-btn-secondary">Bật ngay</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}