import { useState, useEffect } from 'react';
import './ProfilePage.css';

export default function ProfilePage() {
  const [user, setUser] = useState<{
    fullName: string;
    email: string;
    phone: string;
    address: string;
  }>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
  });

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load user profile on mount
  useEffect(() => {
    // TODO F21: Load profile from API /api/v1/me or localStorage
    // const saved = localStorage.getItem('userProfile');
    // if (saved) setUser(JSON.parse(saved));
    // For now, set default values
    setUser({
      fullName: 'Nguyễn Văn A',
      email: 'ban@example.com',
      phone: '0912 345 678',
      address: '123 Đường ABC, Quận 1, TP.HCM',
    });
  }, []);

  // Save profile
  const handleSaveProfile = () => {
    setError(null);
    try {
      // TODO F21: Call API PUT /api/v1/profile
      // await apiPut('/profile', user);
      setSuccess('Cập nhật hồ sơ thành công!');
      // Save to localStorage
      // localStorage.setItem('userProfile', JSON.stringify(user));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Cập nhật hồ sơ thất bại'
      );
    }
  };

  return (
    <section className="profile-page">
      <div className="profile-container">
        <h1>Hồ sơ của tôi</h1>

        {/* Profile Edit Form */}
        <div className="profile-edit">
          <h2>Thông tin cá nhân</h2>

          {error && (
            <div className="error-message" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="success-message" role="alert">
              {success}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="profile-form">
            <div className="form-field">
              <label htmlFor="fullName" className="field-label">
                Họ tên
              </label>
              <div className="input-wrapper">
                <div className="input-field">
                  <input
                    id="fullName"
                    type="text"
                    value={user.fullName}
                    onChange={(e) =>
                      setUser({ ...user, fullName: e.target.value })}
                    placeholder="Họ và tên đầy đủ"
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <div className="input-wrapper">
                <div className="input-field">
                  <input
                    id="email"
                    type="email"
                    value={user.email}
                    onChange={(e) =>
                      setUser({ ...user, email: e.target.value })}
                    placeholder="ban@example.com"
                    className="input"
                    disabled
                    autoComplete="email"
                  />
                </div>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="phone" className="field-label">
                Số điện thoại
              </label>
              <div className="input-wrapper">
                <div className="input-field">
                  <input
                    id="phone"
                    type="phone"
                    value={user.phone}
                    onChange={(e) =>
                      setUser({ ...user, phone: e.target.value })}
                    placeholder="0912 345 678"
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="address" className="field-label">
                Địa chỉ
              </label>
              <div className="input-wrapper">
                <div className="input-field">
                  <input
                    id="address"
                    type="text"
                    value={user.address}
                    onChange={(e) =>
                      setUser({ ...user, address: e.target.value })}
                    placeholder="123 Đường ABC, Quận 1, TP.HCM"
                    className="input"
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="submit-button">
              Lưu thay đổi
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}