import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as apiRegister } from '../../api/client';
import { splitEmailOrPhone } from '../../auth/identifier';
import './RegisterPage.css';

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    emailOrPhone: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const navigate = useNavigate();

  const updatePasswordStrength = (value: string) => {
    let score = 0;
    if (value.length >= 6) score++;
    if (value.length >= 10) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value) || /[^A-Za-z0-9]/.test(value)) score++;
    setPasswordStrength(score);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setForm(prev => ({ ...prev, password: value }));
    updatePasswordStrength(value);
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, confirmPassword: e.target.value }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const identity = splitEmailOrPhone(form.emailOrPhone);
    if (!identity) {
      setError('Vui lòng nhập email hợp lệ hoặc số điện thoại 9-11 số');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu nhập lại không khớp');
      return;
    }
    if (!form.terms) {
      setError('Vui lòng đồng ý với Điều khoản sử dụng và Chính sách bảo mật');
      return;
    }

    setLoading(true);
    try {
      // Backend chỉ cấp token khi đăng nhập — sau đăng ký về trang login kèm banner.
      await apiRegister({
        fullName: form.fullName,
        email: identity.email ?? '',
        phone: identity.phone,
        password: form.password,
      });
      navigate('/login?registered=1');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Đăng ký thất bại';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const strengthLabels = ['Yếu', 'Yếu', 'Trung bình', 'Khá mạnh', 'Rất mạnh'];
  const strengthColors = ['error', 'error', 'brand-orange', 'primary', 'primary'];

  return (
    <div className="register-page" data-node-id="1:115" data-name="ShopFlow — Đăng ký">
      {/* Left Section - Introduction */}
      <div className="register-left" data-node-id="1:116" data-name="Section - Giới thiệu ShopFlow">
        {/* Abstract Floating Shapes */}
        <div className="floating-shapes" data-node-id="1:117" data-name="Abstract Floating Shapes">
          <div className="shape shape-1" data-node-id="1:118" />
          <div className="shape shape-2" data-node-id="1:119" />
          <div className="shape shape-3" data-node-id="1:120" />
          <div className="shape shape-4" data-node-id="1:121" />
          <div className="shape shape-5" data-node-id="1:122" />
        </div>

        {/* Bottom scrim */}
        <div className="bottom-scrim" data-node-id="1:123" data-name="Subtle bottom scrim" />

        {/* Header - Logo */}
        <header className="register-header" data-node-id="1:124" data-name="Header - Top-Left ShopFlow Logo">
          <div className="logo-wrapper" data-node-id="1:125" data-name="Overlay+Border+Shadow">
            <img src="/assets/figma/logo.svg" alt="ShopFlow" className="logo-svg" data-node-id="1:126" />
          </div>
          <div className="logo-text-container" data-node-id="1:130" data-name="Container">
            <div className="logo-text" data-node-id="1:131">
              <p>ShopFlow</p>
            </div>
          </div>
        </header>

        {/* Center Illustration */}
        <div className="illustration-wrapper" data-node-id="1:132" data-name="Center Shopping Bag & Package Illustration:margin">
          <div className="illustration-center" data-node-id="1:133" data-name="Center Shopping Bag & Package Illustration">
            <div className="illustration-image" data-node-id="1:134" data-name="Img - Minh họa">
              <img
                src="/assets/figma/illustration-clean.svg"
                alt="Minh họa mua sắm và ưu đãi ShopFlow"
                className="illustration-svg"
                data-node-id="1:135"
              />
            </div>
          </div>
        </div>

        {/* Bottom Headline & Three Benefit Bullets */}
        <div className="benefits-section" data-node-id="1:136" data-name="Bottom-Left Headline & Three Benefit Bullets">
          <h1 className="benefits-headline" data-node-id="1:137" data-name="Heading 1">
            Tạo tài khoản, mở ra ưu đãi
          </h1>
          <ul className="benefits-list" data-node-id="1:138" data-name="Benefit List">
            <li className="benefit-item" data-node-id="1:139" data-name="Benefit 1">
              <span className="benefit-icon" data-node-id="1:140" data-name="Icon Container">
                <span className="material-symbols-outlined" aria-hidden="true">local_shipping</span>
              </span>
              <span className="benefit-text" data-node-id="1:142">
                Theo dõi đơn hàng theo thời gian thực
              </span>
            </li>
            <li className="benefit-item" data-node-id="1:143" data-name="Benefit 2">
              <span className="benefit-icon" data-node-id="1:144" data-name="Icon Container">
                <span className="material-symbols-outlined" aria-hidden="true">location_on</span>
              </span>
              <span className="benefit-text" data-node-id="1:146">
                Lưu địa chỉ giao hàng
              </span>
            </li>
            <li className="benefit-item" data-node-id="1:147" data-name="Benefit 3">
              <span className="benefit-icon" data-node-id="1:148" data-name="Icon Container">
                <span className="material-symbols-outlined" aria-hidden="true">confirmation_number</span>
              </span>
              <span className="benefit-text" data-node-id="1:150">
                Nhận mã giảm giá độc quyền
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Right Section - Register Form */}
      <div className="register-right" data-node-id="1:151" data-name="Section - Biểu mẫu đăng ký">
        <div className="register-card" data-node-id="1:152" data-name="Background+Border">
          {/* Card Header */}
          <div className="card-header" data-node-id="1:153" data-name="Card Header">
            <h2 className="card-title" data-node-id="1:154">
              Tạo tài khoản mới
            </h2>
            <p className="card-subtitle" data-node-id="1:155">
              Chỉ mất chưa đến 1 phút
            </p>
          </div>

          {/* Register Form */}
          <form onSubmit={onSubmit} className="register-form" data-node-id="1:156" data-name="Register Form">
            {/* Full Name */}
            <div className="form-field" data-node-id="1:157" data-name="Full Name Input">
              <label htmlFor="fullName" className="field-label" data-node-id="1:158">
                Họ và tên
              </label>
              <div className="input-wrapper" data-node-id="1:159" data-name="Container">
                <div className="input-field" data-node-id="1:160" data-name="Input">
                  <input
                    id="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Nguyễn Minh Anh"
                    className="input"
                    data-node-id="1:161"
                    disabled={loading}
                    autoComplete="name"
                  />
                </div>
              </div>
            </div>

            {/* Email or Phone */}
            <div className="form-field" data-node-id="1:162" data-name="Email or Phone Input">
              <label htmlFor="emailOrPhone" className="field-label" data-node-id="1:163">
                Email hoặc số điện thoại
              </label>
              <div className="input-wrapper" data-node-id="1:164" data-name="Container">
                <div className="input-field" data-node-id="1:165" data-name="Input">
                  <input
                    id="emailOrPhone"
                    type="text"
                    value={form.emailOrPhone}
                    onChange={(e) => setForm({ ...form, emailOrPhone: e.target.value })}
                    placeholder="ban@example.com hoặc 0912 345 678"
                    className="input"
                    data-node-id="1:166"
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
                <div className="input-icon mail-icon" data-node-id="1:167" data-name="Container">
                  <img src="/assets/figma/icon-mail.svg" alt="" className="icon-svg" data-node-id="1:168" />
                </div>
              </div>
            </div>

            {/* Password + Strength Indicator */}
            <div className="form-field" data-node-id="1:169" data-name="Password Input with Strength Indicator">
              <label htmlFor="password" className="field-label" data-node-id="1:170">
                Mật khẩu
              </label>
              <div className="input-wrapper" data-node-id="1:171" data-name="Container">
                <div className="input-field" data-node-id="1:172" data-name="Input">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handlePasswordChange}
                    placeholder="Tối thiểu 8 ký tự"
                    className="input"
                    data-node-id="1:173"
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="toggle-password"
                  data-node-id="1:174"
                  data-name="Button - Hiện mật khẩu"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  aria-pressed={showPassword}
                  disabled={loading}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>

              {/* Password Strength Indicator Bar */}
              <div className="strength-indicator" data-node-id="1:175" data-name="Password Strength Indicator" aria-live="polite">
                <div className="strength-bars" data-node-id="1:176">
                  <div
                    className={`strength-bar ${passwordStrength >= 1 ? 'active' : ''}`}
                    data-node-id="1:177"
                  />
                  <div
                    className={`strength-bar ${passwordStrength >= 2 ? 'active' : ''}`}
                    data-node-id="1:178"
                  />
                  <div
                    className={`strength-bar ${passwordStrength >= 3 ? 'active' : ''}`}
                    data-node-id="1:179"
                  />
                  <div
                    className={`strength-bar ${passwordStrength >= 4 ? 'active' : ''}`}
                    data-node-id="1:180"
                  />
                </div>
                <div className="strength-labels" data-node-id="1:181">
                  <span className="strength-label-text" data-node-id="1:182">
                    Độ mạnh mật khẩu
                  </span>
                  <span
                    className={`strength-label-value ${strengthColors[passwordStrength]}`}
                    data-node-id="1:183"
                  >
                    {form.password.length === 0 ? 'Chưa nhập' : strengthLabels[passwordStrength]}
                  </span>
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-field" data-node-id="1:184" data-name="Confirm Password Input">
              <label htmlFor="confirmPassword" className="field-label" data-node-id="1:185">
                Nhập lại mật khẩu
              </label>
              <div className="input-wrapper" data-node-id="1:186" data-name="Container">
                <div className="input-field" data-node-id="1:187" data-name="Input">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={handleConfirmPasswordChange}
                    placeholder="Nhập lại mật khẩu của bạn"
                    className="input"
                    data-node-id="1:188"
                    disabled={loading}
                    autoComplete="new-password"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="toggle-password"
                  data-node-id="1:189"
                  data-name="Button - Hiện mật khẩu xác nhận"
                  aria-label={showConfirmPassword ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
                  aria-pressed={showConfirmPassword}
                  disabled={loading}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    {showConfirmPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Terms & Privacy Checkbox */}
            <div className="form-field terms-field" data-node-id="1:190" data-name="Terms & Privacy Checkbox">
              <label className="terms-checkbox" data-node-id="1:191" data-name="Checkbox Label">
                <input
                  type="checkbox"
                  checked={form.terms}
                  onChange={(e) => setForm({ ...form, terms: e.target.checked })}
                  className="checkbox"
                  data-node-id="1:192"
                  disabled={loading}
                />
                <span className="terms-text" data-node-id="1:193">
                  Tôi đồng ý với
                  <a href="#dieu-khoan" className="terms-link" data-node-id="1:194">
                    Điều khoản sử dụng
                  </a>
                  và
                  <a href="#bao-mat" className="terms-link" data-node-id="1:195">
                    Chính sách bảo mật
                  </a>
                </span>
              </label>
            </div>

            {/* Error message */}
            {error && (
              <div className="error-message" role="alert" data-node-id="1:196">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="submit-button"
              data-node-id="1:197"
              data-name="Primary Orange Gradient Submit Button"
              disabled={loading}
            >
              {loading ? 'Đang đăng ký...' : 'Đăng ký'}
            </button>
          </form>

          {/* Divider */}
          <div className="divider" data-node-id="1:198" data-name="Divider">
            <div className="divider-line" data-node-id="1:199" />
            <span className="divider-text" data-node-id="1:200">hoặc</span>
            <div className="divider-line" data-node-id="1:201" />
          </div>

          {/* Google Sign-Up Button */}
          <button
            type="button"
            className="google-button"
            data-node-id="1:202"
            data-name="Google Sign-Up Button"
            disabled={loading}
            onClick={() => {
              // TODO: Google sign-up (out of v1 scope)
            }}
          >
            <img src="/assets/figma/icon-google.svg" alt="" className="google-icon" data-node-id="1:203" />
            <span className="google-text" data-node-id="1:204">
              Đăng ký với Google
            </span>
          </button>

          {/* Footer Login Link */}
          <p className="login-link" data-node-id="1:205" data-name="Footer Login Link">
            <span className="login-text" data-node-id="1:206">Đã có tài khoản?&nbsp;</span>
            <Link to="/login" className="login-action" data-node-id="1:207">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}