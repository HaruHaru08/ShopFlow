import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ApiError, login as apiLogin, register as apiRegister } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { splitEmailOrPhone } from '../../auth/identifier';
import {
  validateRegister,
  validateRegisterField,
  type RegisterErrors,
  type RegisterField,
  type RegisterForm,
} from '../../auth/validation';
import AuthSuccessModal from '../../components/AuthSuccessModal';
import './RegisterPage.css';

const MODAL_REDIRECT_MS = 2000;

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterForm>({
    fullName: '',
    emailOrPhone: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [successOpen, setSuccessOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const { loginWithResponse } = useAuth();
  const navigate = useNavigate();

  // Modal đăng ký thành công tự đóng và chuyển về trang chủ sau 2 giây.
  useEffect(() => {
    if (!successOpen) return;
    const timer = window.setTimeout(() => {
      setSuccessOpen(false);
      navigate('/', { replace: true });
    }, MODAL_REDIRECT_MS);
    return () => window.clearTimeout(timer);
  }, [successOpen, navigate]);

  const updatePasswordStrength = (value: string) => {
    let score = 0;
    if (value.length >= 6) score++;
    if (value.length >= 10) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value) || /[^A-Za-z0-9]/.test(value)) score++;
    setPasswordStrength(score);
  };

  const setFieldError = (field: RegisterField, message: string | undefined) => {
    setFieldErrors((prev) => {
      if (prev[field] === message) return prev;
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const updateField = <K extends RegisterField>(field: K, value: RegisterForm[K]) => {
    const next = { ...form, [field]: value };
    setForm(next);
    setServerError(null);
    setFieldError(field, validateRegisterField(field, next));
    if (field === 'password' && next.confirmPassword !== '') {
      setFieldError('confirmPassword', validateRegisterField('confirmPassword', next));
    }
  };

  const handlePasswordChange = (value: string) => {
    updatePasswordStrength(value);
    updateField('password', value);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const errors = validateRegister(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const identity = splitEmailOrPhone(form.emailOrPhone);
    if (!identity) return;

    setLoading(true);
    let registered = false;
    try {
      // Đăng ký tài khoản (email hoặc số điện thoại).
      await apiRegister({
        fullName: form.fullName.trim(),
        email: identity.email ?? '',
        phone: identity.phone,
        password: form.password,
      });
      registered = true;
      // Đăng ký thành công thì tự đăng nhập luôn, không bắt người dùng đăng nhập lại.
      const loginRes = await apiLogin({
        email: form.emailOrPhone.trim(),
        password: form.password,
        rememberMe: false,
      });
      loginWithResponse(loginRes);
      setSuccessOpen(true);
    } catch (err: unknown) {
      if (registered) {
        // Đã tạo tài khoản nhưng tự đăng nhập lỗi -> về trang đăng nhập kèm banner.
        navigate('/login?registered=1');
        return;
      }
      if (err instanceof ApiError && err.code === 'EMAIL_OR_PHONE_ALREADY_REGISTERED') {
        setFieldError('emailOrPhone', err.message);
        return;
      }
      const message = err instanceof Error ? err.message : 'Đăng ký thất bại';
      setServerError(message);
    } finally {
      setLoading(false);
    }
  };

  const strengthLabels = ['Yếu', 'Yếu', 'Trung bình', 'Khá mạnh', 'Rất mạnh'];
  const strengthColors = ['error', 'error', 'brand-orange', 'primary', 'primary'];

  return (
    <div className="register-page" data-node-id="1:115" data-name="ShopFlow — Đăng ký">
        {/* Left Half: Brand Gradient Panel with Benefits */}
        <section
          aria-label="Quyền lợi thành viên ShopFlow"
          className="register-left-panel"
          data-node-id="1:120"
          data-name="Left Panel"
        >
          {/* Abstract Floating Shapes */}
          <div aria-hidden="true" className="floating-shapes" data-node-id="1:121">
            <div className="shape shape-1" />
            <div className="shape shape-2" />
            <div className="shape shape-3" />
            <div className="shape shape-4" />
            <div className="shape shape-5" />
          </div>

          {/* Subtle bottom scrim */}
          <div aria-hidden="true" className="bottom-scrim" />

          {/* Top-Left ShopFlow Logo */}
          <header className="panel-header" data-node-id="1:122">
            <div className="logo-badge" aria-hidden="true">
              <svg className="logo-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 7H18L19 19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19L6 7Z" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 7V6C9 4.34 10.34 3 12 3C13.66 3 15 4.34 15 6V7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9.5 13.5L11.5 15.5L15 11.5" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="logo-text">ShopFlow</span>
          </header>

          {/* Center Illustration: Gift Voucher + Shopping Bag + Package */}
          <div className="illustration-wrapper" data-node-id="1:123">
            <svg
              className="illustration-svg"
              viewBox="0 0 400 300"
              fill="none"
              role="img"
              aria-label="Minh họa mua sắm và ưu đãi ShopFlow"
            >
              <circle cx="200" cy="155" r="115" fill="#FFFFFF" fillOpacity="0.12" />
              <circle cx="200" cy="155" r="86" fill="#FFFFFF" fillOpacity="0.10" stroke="#FFFFFF" strokeOpacity="0.22" strokeDasharray="6 6" />

              {/* Floating sparkles */}
              <circle cx="82" cy="86" r="9" fill="#FDBA74" fillOpacity="0.85" />
              <rect x="304" y="64" width="20" height="20" rx="6" transform="rotate(18 304 64)" fill="#FFFFFF" fillOpacity="0.28" />
              <path d="M320 206L325 218L337 223L325 228L320 240L315 228L303 223L315 218L320 206Z" fill="#FDE68A" />

              {/* Gift Voucher Card (Back-Left) */}
              <g transform="translate(76, 86) rotate(-8)">
                <rect x="0" y="0" width="136" height="84" rx="14" fill="#FFFFFF" />
                <rect x="14" y="16" width="44" height="16" rx="8" fill="#E2DFFF" />
                <rect x="14" y="42" width="88" height="10" rx="5" fill="#4F46E5" />
                <rect x="14" y="58" width="60" height="8" rx="4" fill="#C7C4D8" />
                <circle cx="110" cy="24" r="10" fill="#EC4899" />
              </g>

              {/* Shopping Bag (Center) */}
              <g transform="translate(152, 62)">
                <path d="M38 38V22C38 11.5 46.5 3 57 3C67.5 3 76 11.5 76 22V38" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
                <path d="M12 38H102L112 162C113 173 104.5 182 93.5 182H20.5C9.5 182 1 173 2 162L12 38Z" fill="#FFFFFF" />
                <path d="M88 38H102L112 162C113 173 104.5 182 93.5 182H80L88 38Z" fill="#E2DFFF" />
                <rect x="28" y="78" width="58" height="58" rx="14" fill="#F5F2FF" />
                <path d="M44 107L53 116L70 98" stroke="#4F46E5" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
              </g>

              {/* Delivery Package (Front-Right) */}
              <g transform="translate(216, 144)">
                <rect x="6" y="16" width="96" height="88" rx="14" fill="#F97316" />
                <path d="M74 16H88C95.7 16 102 22.3 102 30V90C102 97.7 95.7 104 88 104H74V16Z" fill="#EA580C" />
                <rect x="0" y="8" width="108" height="20" rx="7" fill="#FB923C" />
                <rect x="44" y="8" width="20" height="96" fill="#FFEDD5" />
              </g>
            </svg>
          </div>

          {/* Bottom-Left Headline & Three Benefit Bullets */}
          <div className="benefits-section" data-node-id="1:127">
            <h1 className="benefits-headline" data-node-id="1:128">
              Tạo tài khoản, mở ra ưu đãi
            </h1>

            <ul className="benefits-list" data-node-id="1:129">
              <li className="benefit-item" data-node-id="1:130">
                <span className="benefit-icon" data-node-id="1:131" aria-hidden="true">
                  <span className="material-symbols-outlined">local_shipping</span>
                </span>
                <span className="benefit-text" data-node-id="1:133">
                  Theo dõi đơn hàng theo thời gian thực
                </span>
              </li>
              <li className="benefit-item" data-node-id="1:134">
                <span className="benefit-icon" data-node-id="1:135" aria-hidden="true">
                  <span className="material-symbols-outlined">location_on</span>
                </span>
                <span className="benefit-text" data-node-id="1:137">
                  Lưu địa chỉ giao hàng
                </span>
              </li>
              <li className="benefit-item" data-node-id="1:138">
                <span className="benefit-icon" data-node-id="1:139" aria-hidden="true">
                  <span className="material-symbols-outlined">confirmation_number</span>
                </span>
                <span className="benefit-text" data-node-id="1:141">
                  Nhận mã giảm giá độc quyền
                </span>
              </li>
            </ul>
          </div>
        </section>

        {/* Right Half: Centered White Register Card */}
        <section
          aria-label="Biểu mẫu đăng ký"
          className="register-right-panel"
          data-node-id="1:142"
          data-name="Right Panel"
        >
          <div className="card-wrapper" data-node-id="1:144">
            {/* Card Header */}
            <div className="card-header" data-node-id="1:145">
              <h2 className="card-title" data-node-id="1:146">Tạo tài khoản mới</h2>
              <p className="card-subtitle" data-node-id="1:147">Chỉ mất chưa đến 1 phút</p>
            </div>

            {/* Register Form */}
            <form onSubmit={onSubmit} className="register-form" data-node-id="1:148">
              {/* Full Name */}
              <div className="form-field" data-node-id="1:149">
                <label htmlFor="register-full-name" className="field-label" data-node-id="1:150">Họ và tên</label>
                <div className="input-wrapper" data-node-id="1:151">
                  <input
                    id="register-full-name"
                    type="text"
                    name="full_name"
                    autoComplete="name"
                    placeholder="Nguyễn Minh Anh"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    onBlur={() => setFieldError('fullName', validateRegisterField('fullName', form))}
                    className={`input${fieldErrors.fullName ? ' input-error' : ''}`}
                    data-node-id="1:152"
                    disabled={loading}
                    aria-invalid={fieldErrors.fullName ? 'true' : undefined}
                    aria-describedby={fieldErrors.fullName ? 'register-full-name-error' : undefined}
                  />
                </div>
                {fieldErrors.fullName && (
                  <span id="register-full-name-error" className="field-error" role="alert">
                    {fieldErrors.fullName}
                  </span>
                )}
              </div>

              {/* Email or Phone */}
              <div className="form-field" data-node-id="1:153">
                <label htmlFor="register-identifier" className="field-label" data-node-id="1:154">Email hoặc số điện thoại</label>
                <div className="input-wrapper" data-node-id="1:155">
                  <span className="input-icon" aria-hidden="true">
                    <svg className="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 7.5C3 6.4 3.9 5.5 5 5.5H14C15.1 5.5 16 6.4 16 7.5V13.5C16 14.6 15.1 15.5 14 15.5H5C3.9 15.5 3 14.6 3 13.5V7.5Z" />
                      <path d="M3.5 6.5L9.5 10.5L15.5 6.5" />
                      <rect x="14" y="10" width="7" height="11" rx="1.5" fill="#FFFFFF" stroke="currentColor" />
                      <circle cx="17.5" cy="18.5" r="0.6" fill="currentColor" stroke="none" />
                    </svg>
                  </span>
                  <input
                    id="register-identifier"
                    type="text"
                    name="identifier"
                    autoComplete="username"
                    placeholder="ban@example.com hoặc 0912 345 678"
                    value={form.emailOrPhone}
                    onChange={(e) => updateField('emailOrPhone', e.target.value)}
                    onBlur={() => setFieldError('emailOrPhone', validateRegisterField('emailOrPhone', form))}
                    className={`input${fieldErrors.emailOrPhone ? ' input-error' : ''}`}
                    data-node-id="1:156"
                    disabled={loading}
                    aria-invalid={fieldErrors.emailOrPhone ? 'true' : undefined}
                    aria-describedby={fieldErrors.emailOrPhone ? 'register-identifier-error' : undefined}
                  />
                </div>
                {fieldErrors.emailOrPhone && (
                  <span id="register-identifier-error" className="field-error" role="alert">
                    {fieldErrors.emailOrPhone}
                  </span>
                )}
              </div>

              {/* Password + Strength Indicator */}
              <div className="form-field password-field" data-node-id="1:157">
                <label htmlFor="register-password" className="field-label" data-node-id="1:158">Mật khẩu</label>
                <div className="input-wrapper" data-node-id="1:159">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="new-password"
                    placeholder="Tối thiểu 8 ký tự"
                    value={form.password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    onBlur={() => setFieldError('password', validateRegisterField('password', form))}
                    className={`input${fieldErrors.password ? ' input-error' : ''}`}
                    data-node-id="1:160"
                    disabled={loading}
                    aria-invalid={fieldErrors.password ? 'true' : undefined}
                    aria-describedby={fieldErrors.password ? 'register-password-error' : undefined}
                  />
                  <button
                    id="toggle-register-password"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="toggle-password"
                    data-node-id="1:161"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    aria-pressed={showPassword}
                    disabled={loading}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {fieldErrors.password && (
                  <span id="register-password-error" className="field-error" role="alert">
                    {fieldErrors.password}
                  </span>
                )}

                {/* Password Strength Indicator Bar */}
                <div className="strength-indicator" data-node-id="1:162" aria-live="polite">
                  <div className="strength-bars" data-node-id="1:163">
                    <div className={`strength-bar ${passwordStrength >= 1 ? 'active' : ''}`} data-node-id="1:164" />
                    <div className={`strength-bar ${passwordStrength >= 2 ? 'active' : ''}`} data-node-id="1:165" />
                    <div className={`strength-bar ${passwordStrength >= 3 ? 'active' : ''}`} data-node-id="1:166" />
                    <div className={`strength-bar ${passwordStrength >= 4 ? 'active' : ''}`} data-node-id="1:167" />
                  </div>
                  <div className="strength-labels" data-node-id="1:168">
                    <span className="strength-label-text" data-node-id="1:169">Độ mạnh mật khẩu</span>
                    <span className={`strength-label-value ${strengthColors[passwordStrength]}`} data-node-id="1:170">
                      {form.password.length === 0 ? 'Chưa nhập' : strengthLabels[passwordStrength]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="form-field password-field" data-node-id="1:171">
                <label htmlFor="confirm-password" className="field-label" data-node-id="1:172">Nhập lại mật khẩu</label>
                <div className="input-wrapper" data-node-id="1:173">
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirm_password"
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu của bạn"
                    value={form.confirmPassword}
                    onChange={(e) => updateField('confirmPassword', e.target.value)}
                    onBlur={() => setFieldError('confirmPassword', validateRegisterField('confirmPassword', form))}
                    className={`input${fieldErrors.confirmPassword ? ' input-error' : ''}`}
                    data-node-id="1:174"
                    disabled={loading}
                    aria-invalid={fieldErrors.confirmPassword ? 'true' : undefined}
                    aria-describedby={fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined}
                  />
                  <button
                    id="toggle-confirm-password"
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="toggle-password"
                    data-node-id="1:175"
                    aria-label={showConfirmPassword ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
                    aria-pressed={showConfirmPassword}
                    disabled={loading}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">{showConfirmPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <span id="register-confirm-password-error" className="field-error" role="alert">
                    {fieldErrors.confirmPassword}
                  </span>
                )}
              </div>

              {/* Terms & Privacy Checkbox */}
              <div className="form-field terms-field" data-node-id="1:176">
                <label className="terms-checkbox" data-node-id="1:177">
                  <input
                    type="checkbox"
                    name="terms"
                    value="accepted"
                    checked={form.terms}
                    onChange={(e) => updateField('terms', e.target.checked)}
                    className="checkbox"
                    data-node-id="1:178"
                    disabled={loading}
                    aria-invalid={fieldErrors.terms ? 'true' : undefined}
                    aria-describedby={fieldErrors.terms ? 'register-terms-error' : undefined}
                  />
                  <span className="terms-text" data-node-id="1:179">
                    Tôi đồng ý với
                    <a href="#dieu-khoan" className="terms-link" data-node-id="1:180">Điều khoản sử dụng</a>
                    và
                    <a href="#bao-mat" className="terms-link" data-node-id="1:181">Chính sách bảo mật</a>
                  </span>
                </label>
                {fieldErrors.terms && (
                  <span id="register-terms-error" className="field-error" role="alert">
                    {fieldErrors.terms}
                  </span>
                )}
              </div>

              {/* Error message from server (lỗi validate hiện dưới từng ô) */}
              {serverError && (
                <div className="error-message" role="alert" data-node-id="1:182">{serverError}</div>
              )}

              {/* Submit Button - Orange Gradient */}
              <button
                type="submit"
                className="submit-button"
                data-node-id="1:183"
                disabled={loading}
              >
                <span>{loading ? 'Đang đăng ký...' : 'Đăng ký'}</span>
              </button>
            </form>

            {/* Divider */}
            <div className="divider" data-node-id="1:184">
              <div className="divider-line" data-node-id="1:185" />
              <span className="divider-text" data-node-id="1:186">hoặc</span>
              <div className="divider-line" data-node-id="1:187" />
            </div>

            {/* Google Sign-Up Button */}
            <button
              type="button"
              className="google-button"
              data-node-id="1:188"
              disabled={loading}
              onClick={() => {
                // TODO: Google sign-up (out of v1 scope)
              }}
            >
              <svg className="google-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.44c-.28 1.48-1.12 2.74-2.38 3.58v2.98h3.85c2.25-2.07 3.58-5.13 3.58-8.8z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.85-2.98c-1.07.72-2.44 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.28v3.08C3.25 21.28 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.25 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.63H1.28C.47 8.24 0 10.07 0 12s.47 3.76 1.28 5.37l3.97-3.08z" />
                <path fill="#EA4335" d="M12 4.74c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0 7.31 0 3.25 2.72 1.28 6.63l3.97 3.08c.95-2.85 3.61-4.97 6.75-4.97z" />
              </svg>
              <span className="google-text" data-node-id="1:189">Đăng ký với Google</span>
            </button>

            {/* Footer Login Link */}
            <p className="login-link" data-node-id="1:190">
              <span className="login-text" data-node-id="1:191">Đã có tài khoản?&nbsp;</span>
              <Link to="/login" className="login-action" data-node-id="1:192">Đăng nhập</Link>
            </p>
          </div>
        </section>

        <AuthSuccessModal
          open={successOpen}
          title="Đăng ký thành công"
          message="Tài khoản đã được tạo và tự động đăng nhập. Đang chuyển về trang chủ..."
        />
    </div>
  );
}