import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { apiPost, login as apiLogin, type LoginResponse } from '../../api/client';
import { useAuth, type Role } from '../../auth/AuthContext';
import { initGoogleButton, isGoogleConfigured } from '../../auth/google';
import { validateLogin, validateLoginField, type LoginErrors, type LoginField } from '../../auth/validation';
import AuthSuccessModal from '../../components/AuthSuccessModal';
import './LoginPage.css';

const MODAL_REDIRECT_MS = 2000;

export default function LoginPage() {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<LoginErrors>({});
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const redirectTargetRef = useRef('/');
  const [params] = useSearchParams();
  const registered = params.get('registered') === '1';

  const { loginWithResponse } = useAuth();
  const navigate = useNavigate();
  const googleContainerRef = useRef<HTMLDivElement>(null);

  const handleAuthSuccess = (res: LoginResponse) => {
    loginWithResponse(res);
    const role: Role | null = res.user.roles.includes('ADMIN') ? 'ADMIN' : res.user.roles.includes('SELLER') ? 'SELLER' : 'CUSTOMER';
    redirectTargetRef.current = role === 'ADMIN' ? '/admin' : role === 'SELLER' ? '/shop' : '/';
    const displayName = res.user.fullName || res.user.email || res.user.phone || emailOrPhone.trim();
    setSuccessMessage(`Chào mừng trở lại, ${displayName}! Đang chuyển trang...`);
    setSuccessOpen(true);
  };

  // Modal thành công tự đóng và chuyển trang sau 2 giây.
  useEffect(() => {
    if (!successOpen) return;
    const timer = window.setTimeout(() => {
      setSuccessOpen(false);
      navigate(redirectTargetRef.current, { replace: true });
    }, MODAL_REDIRECT_MS);
    return () => window.clearTimeout(timer);
  }, [successOpen, navigate]);

  const setFieldError = (field: LoginField, message: string | undefined) => {
    setFieldErrors((prev) => {
      if (prev[field] === message) return prev;
      const next = { ...prev };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const onIdentifierChange = (value: string) => {
    setEmailOrPhone(value);
    setServerError(null);
    setFieldError('identifier', validateLoginField('identifier', { identifier: value, password }));
  };

  const onPasswordChange = (value: string) => {
    setPassword(value);
    setServerError(null);
    setFieldError('password', validateLoginField('password', { identifier: emailOrPhone, password: value }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const form = { identifier: emailOrPhone, password };
    const errors = validateLogin(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const res = await apiLogin({ email: emailOrPhone.trim(), password, rememberMe });
      handleAuthSuccess(res);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Đăng nhập thất bại';
      setServerError(message);
    } finally {
      setLoading(false);
    }
  };

  // Nút Google thật (F49): GSI cấp ID token → backend xác minh. Không cấu hình client id → ẩn nút.
  useEffect(() => {
    if (!isGoogleConfigured() || !googleContainerRef.current) return;
    const cleanup = initGoogleButton(googleContainerRef.current, async (idToken) => {
      setServerError(null);
      setLoading(true);
      try {
        const res = await apiPost<LoginResponse>('/auth/oauth2/google', { provider: 'GOOGLE', idToken });
        handleAuthSuccess(res);
      } catch (err: unknown) {
        setServerError(err instanceof Error ? err.message : 'Đăng nhập Google thất bại');
      } finally {
        setLoading(false);
      }
    });
    return cleanup ?? undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="login-page" data-node-id="1:2">
      {/* Left Half: Brand Gradient Panel */}
      <section
        aria-label="Giới thiệu ShopFlow"
        className="login-left-panel"
        data-node-id="1:7"
        data-name="Left Panel"
      >
          {/* Abstract Floating Shapes */}
          <div aria-hidden="true" className="floating-shapes" data-node-id="1:8">
            <div className="shape shape-1" />
            <div className="shape shape-2" />
            <div className="shape shape-3" />
            <div className="shape shape-4" />
            <div className="shape shape-5" />
          </div>

          {/* Top-Left ShopFlow Logo */}
          <header className="panel-header" data-node-id="1:9">
            <div className="logo-badge" aria-hidden="true">
              <svg className="logo-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 7H18L19 19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19L6 7Z" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 7V6C9 4.34 10.34 3 12 3C13.66 3 15 4.34 15 6V7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9.5 13.5L11.5 15.5L15 11.5" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="logo-text">ShopFlow</span>
          </header>

          {/* Center Shopping Bag & Package Illustration */}
          <div className="illustration-wrapper" data-node-id="1:10">
            <svg
              className="illustration-svg"
              viewBox="0 0 400 320"
              fill="none"
              role="img"
              aria-label="Minh họa túi mua sắm và gói hàng giao tận nơi"
            >
              <circle cx="200" cy="165" r="122" fill="#FFFFFF" fillOpacity="0.12" />
              <circle cx="200" cy="165" r="92" fill="#FFFFFF" fillOpacity="0.10" stroke="#FFFFFF" strokeOpacity="0.22" strokeDasharray="6 6" />

              {/* Floating decorative sparkles & shapes */}
              <circle cx="76" cy="96" r="10" fill="#FDBA74" fillOpacity="0.85" />
              <rect x="308" y="68" width="22" height="22" rx="6" transform="rotate(18 308 68)" fill="#FFFFFF" fillOpacity="0.28" />
              <path d="M326 218L331 230L343 235L331 240L326 252L321 240L309 235L321 230L326 218Z" fill="#FDE68A" />
              <path d="M68 212L71.5 220.5L80 224L71.5 227.5L68 236L64.5 227.5L56 224L64.5 220.5L68 212Z" fill="#FFFFFF" fillOpacity="0.8" />

              {/* Shopping Bag (Back-Left) */}
              <g transform="translate(88, 72)">
                <path d="M46 44V26C46 13.85 55.85 4 68 4C80.15 4 90 13.85 90 26V44" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
                <path d="M16 44H120L132 186C133.1 198.2 123.5 208 111.2 208H24.8C12.5 208 2.9 198.2 4 186L16 44Z" fill="#FFFFFF" />
                <path d="M104 44H120L132 186C133.1 198.2 123.5 208 111.2 208H96L104 44Z" fill="#E2DFFF" />
                <rect x="34" y="88" width="68" height="68" rx="16" fill="#F5F2FF" />
                <path d="M54 122L64 132L84 112" stroke="#4F46E5" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="46" cy="58" r="5" fill="#7C3AED" />
                <circle cx="90" cy="58" r="5" fill="#7C3AED" />
              </g>

              {/* Delivery Package Box (Front-Right) */}
              <g transform="translate(194, 134)">
                <ellipse cx="64" cy="138" rx="62" ry="12" fill="#1B1B24" fillOpacity="0.18" />
                <rect x="8" y="24" width="112" height="106" rx="16" fill="#F97316" />
                <path d="M88 24H104C112.8 24 120 31.2 120 40V114C120 122.8 112.8 130 104 130H88V24Z" fill="#EA580C" />
                <rect x="2" y="14" width="124" height="24" rx="8" fill="#FB923C" />
                <rect x="52" y="14" width="24" height="116" fill="#FFEDD5" />
                <rect x="20" y="68" width="44" height="30" rx="6" fill="#FFFFFF" fillOpacity="0.92" />
                <rect x="26" y="75" width="26" height="4" rx="2" fill="#4F46E5" />
                <rect x="26" y="83" width="18" height="4" rx="2" fill="#C7C4D8" />
              </g>

              {/* Floating Express Tag */}
              <g transform="translate(226, 76)">
                <rect x="0" y="0" width="96" height="34" rx="17" fill="#FFFFFF" />
                <circle cx="18" cy="17" r="7" fill="#EC4899" />
                <rect x="32" y="13" width="48" height="8" rx="4" fill="#4F46E5" />
              </g>
            </svg>
          </div>

          {/* Subtle bottom scrim */}
          <div aria-hidden="true" className="bottom-scrim" />

          {/* Bottom-Left Headline & Subtitle */}
          <div className="headline-section" data-node-id="1:14">
            <h1 className="headline-text" data-node-id="1:15">
              Mua sắm dễ dàng, giao hàng tận nơi
            </h1>
            <p className="subtitle-text" data-node-id="1:18">
              Đăng nhập để theo dõi đơn hàng và nhận ưu đãi riêng cho bạn
            </p>
          </div>
        </section>

        {/* Right Half: Centered White Login Card */}
        <section
          aria-label="Biểu mẫu đăng nhập"
          className="login-right-panel"
          data-node-id="1:19"
          data-name="Right Panel"
        >
          <div className="card-wrapper" data-node-id="1:21">
            {/* Banner sau khi đăng ký thành công */}
            {registered && (
              <div className="success-banner" role="status" data-node-id="1:22">
                Đăng ký thành công. Vui lòng đăng nhập.
              </div>
            )}

            {/* Card Header */}
            <div className="card-header" data-node-id="1:23">
              <h2 className="card-title" data-node-id="1:24">Chào mừng trở lại</h2>
              <p className="card-subtitle" data-node-id="1:25">Đăng nhập vào tài khoản ShopFlow của bạn</p>
            </div>

            {/* Login Form */}
            <form onSubmit={onSubmit} className="login-form" data-node-id="1:26">
              {/* Email or Phone Input */}
              <div className="form-field" data-node-id="1:27">
                <label htmlFor="login-identifier" className="field-label" data-node-id="1:28">Email hoặc số điện thoại</label>
                <div className="input-wrapper" data-node-id="1:29">
                  <span className="input-icon" aria-hidden="true">
                    <svg className="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 7.5C3 6.4 3.9 5.5 5 5.5H14C15.1 5.5 16 6.4 16 7.5V13.5C16 14.6 15.1 15.5 14 15.5H5C3.9 15.5 3 14.6 3 13.5V7.5Z" />
                      <path d="M3.5 6.5L9.5 10.5L15.5 6.5" />
                      <rect x="14" y="10" width="7" height="11" rx="1.5" fill="#FFFFFF" stroke="currentColor" />
                      <circle cx="17.5" cy="18.5" r="0.6" fill="currentColor" stroke="none" />
                    </svg>
                  </span>
                  <input
                    id="login-identifier"
                    type="text"
                    name="identifier"
                    autoComplete="username"
                    placeholder="ban@example.com hoặc 0912 345 678"
                    value={emailOrPhone}
                    onChange={(e) => onIdentifierChange(e.target.value)}
                    onBlur={() => setFieldError('identifier', validateLoginField('identifier', { identifier: emailOrPhone, password }))}
                    className={`input${fieldErrors.identifier ? ' input-error' : ''}`}
                    data-node-id="1:30"
                    disabled={loading}
                    aria-invalid={fieldErrors.identifier ? 'true' : undefined}
                    aria-describedby={fieldErrors.identifier ? 'login-identifier-error' : undefined}
                  />
                </div>
                {fieldErrors.identifier && (
                  <span id="login-identifier-error" className="field-error" role="alert">
                    {fieldErrors.identifier}
                  </span>
                )}
              </div>

              {/* Password Input with Show/Hide Toggle */}
              <div className="form-field password-field" data-node-id="1:31">
                <label htmlFor="password-input" className="field-label" data-node-id="1:32">Mật khẩu</label>
                <div className="input-wrapper" data-node-id="1:33">
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    onBlur={() => setFieldError('password', validateLoginField('password', { identifier: emailOrPhone, password }))}
                    className={`input${fieldErrors.password ? ' input-error' : ''}`}
                    data-node-id="1:34"
                    disabled={loading}
                    aria-invalid={fieldErrors.password ? 'true' : undefined}
                    aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                  />
                  <button
                    id="toggle-password"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="toggle-password"
                    data-node-id="1:35"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    aria-pressed={showPassword}
                    disabled={loading}
                  >
                    <span className="material-symbols-outlined" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {fieldErrors.password && (
                  <span id="login-password-error" className="field-error" role="alert">
                    {fieldErrors.password}
                  </span>
                )}
              </div>

              {/* Remember Me + Forgot Password Row */}
              <div className="form-options" data-node-id="1:36">
                <label className="remember-me" data-node-id="1:37">
                  <input
                    type="checkbox"
                    name="remember"
                    value="yes"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="checkbox"
                    data-node-id="1:38"
                    disabled={loading}
                  />
                  <span className="remember-text" data-node-id="1:39">Ghi nhớ đăng nhập</span>
                </label>

                <a href="#quen-mat-khau" className="forgot-password" data-node-id="1:40">Quên mật khẩu?</a>
              </div>

              {/* Error message from server (lỗi validate hiện dưới từng ô) */}
              {serverError && (
                <div className="error-message" role="alert" data-node-id="1:41">{serverError}</div>
              )}

              {/* Primary Orange Gradient Submit Button */}
              <button
                type="submit"
                className="submit-button"
                data-node-id="1:42"
                disabled={loading}
              >
                <span>{loading ? 'Đang đăng nhập...' : 'Đăng nhập'}</span>
              </button>
            </form>

            {/* Divider */}
            <div className="divider" data-node-id="1:43">
              <div className="divider-line" data-node-id="1:44" />
              <span className="divider-text" data-node-id="1:45">hoặc</span>
              <div className="divider-line" data-node-id="1:46" />
            </div>

            {/* Google Login Button */}
            {isGoogleConfigured() ? (
              <div ref={googleContainerRef} className="google-button-container" data-node-id="1:47" />
            ) : (
              <button
                type="button"
                className="google-button"
                data-node-id="1:47"
                disabled={loading}
                onClick={() => {
                  // TODO F49: Google login khi chưa cấu hình VITE_GOOGLE_CLIENT_ID
                }}
              >
                <svg className="google-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.44c-.28 1.48-1.12 2.74-2.38 3.58v2.98h3.85c2.25-2.07 3.58-5.13 3.58-8.8z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.85-2.98c-1.07.72-2.44 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.28v3.08C3.25 21.28 7.31 24 12 24z" />
                  <path fill="#FBBC05" d="M5.25 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.63H1.28C.47 8.24 0 10.07 0 12s.47 3.76 1.28 5.37l3.97-3.08z" />
                  <path fill="#EA4335" d="M12 4.74c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0 7.31 0 3.25 2.72 1.28 6.63l3.97 3.08c.95-2.85 3.61-4.97 6.75-4.97z" />
                </svg>
                <span className="google-text">Tiếp tục với Google</span>
              </button>
            )}

            {/* Footer Sign Up Link */}
            <p className="signup-link" data-node-id="1:48">
              <span className="signup-text" data-node-id="1:49">Chưa có tài khoản?&nbsp;</span>
              <Link to="/register" className="signup-action" data-node-id="1:50">Đăng ký ngay</Link>
            </p>
          </div>
        </section>

        <AuthSuccessModal
          open={successOpen}
          title="Đăng nhập thành công"
          message={successMessage}
        />
    </div>
  );
}