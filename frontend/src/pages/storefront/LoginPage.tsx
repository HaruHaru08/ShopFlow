import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { apiPost, login as apiLogin, type LoginResponse } from '../../api/client';
import { useAuth, type Role } from '../../auth/AuthContext';
import { initGoogleButton, isGoogleConfigured } from '../../auth/google';
import './LoginPage.css';

export default function LoginPage() {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [params] = useSearchParams();
  const registered = params.get('registered') === '1';

  const { loginWithResponse } = useAuth();
  const navigate = useNavigate();
  const googleContainerRef = useRef<HTMLDivElement>(null);

  const handleAuthSuccess = (res: LoginResponse) => {
    loginWithResponse(res);
    const role: Role | null = res.user.roles.includes('ADMIN') ? 'ADMIN' : res.user.roles.includes('SELLER') ? 'SELLER' : 'CUSTOMER';
    navigate(role === 'ADMIN' ? '/admin' : role === 'SELLER' ? '/shop' : '/');
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiLogin({ identifier: emailOrPhone, password, rememberMe });
      handleAuthSuccess(res);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Đăng nhập thất bại';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // Nút Google thật (F49): GSI cấp ID token → backend xác minh. Không cấu hình client id → ẩn nút.
  useEffect(() => {
    if (!isGoogleConfigured() || !googleContainerRef.current) return;
    const cleanup = initGoogleButton(googleContainerRef.current, async (idToken) => {
      setError(null);
      setLoading(true);
      try {
        const res = await apiPost<LoginResponse>('/auth/oauth2/google', { provider: 'GOOGLE', idToken });
        handleAuthSuccess(res);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Đăng nhập Google thất bại');
      } finally {
        setLoading(false);
      }
    });
    return cleanup ?? undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="login-page" data-node-id="1:2">
      {/* Left Section - Introduction */}
      <div className="login-left" data-node-id="1:4" data-name="Section - Giới thiệu ShopFlow">
        {/* Abstract Floating Shapes */}
        <div className="floating-shapes" data-node-id="1:5" data-name="Abstract Floating Shapes">
          <div className="shape shape-1" data-node-id="1:6" />
          <div className="shape shape-2" data-node-id="1:7" />
          <div className="shape shape-3" data-node-id="1:8" />
          <div className="shape shape-4" data-node-id="1:9" />
          <div className="shape shape-5" data-node-id="1:10" />
        </div>

        {/* Bottom scrim */}
        <div className="bottom-scrim" data-node-id="1:11" data-name="Subtle bottom scrim" />

        {/* Header - Logo */}
        <header className="login-header" data-node-id="1:12" data-name="Header - Top-Left ShopFlow Logo">
          <div className="logo-wrapper" data-node-id="1:13" data-name="Overlay+Border+Shadow">
            <img src="/assets/figma/logo.svg" alt="ShopFlow" className="logo-svg" data-node-id="1:14" />
          </div>
          <div className="logo-text-container" data-node-id="1:18" data-name="Container">
            <div className="logo-text" data-node-id="1:19">
              <p>ShopFlow</p>
            </div>
          </div>
        </header>

        {/* Center Illustration */}
        <div className="illustration-wrapper" data-node-id="1:20" data-name="Center Shopping Bag & Package Illustration:margin">
          <div className="illustration-center" data-node-id="1:21" data-name="Center Shopping Bag & Package Illustration">
            <div className="illustration-image" data-node-id="1:22" data-name="Img - Minh họa">
              <img
                src="/assets/figma/illustration-clean.svg"
                alt="Minh họa túi mua sắm và gói hàng giao tận nơi"
                className="illustration-svg"
                data-node-id="1:23"
              />
            </div>
          </div>
        </div>

        {/* Bottom Headline & Subtitle */}
        <div className="headline-section" data-node-id="1:51" data-name="Bottom-Left Headline & Subtitle">
          <div className="heading-1" data-node-id="1:52" data-name="Heading 1">
            <div className="headline-text" data-node-id="1:53">
              <p className="headline-line">Mua sắm dễ dàng,</p>
              <p className="headline-line">giao hàng tận nơi</p>
            </div>
          </div>
          <div className="subtitle-container" data-node-id="1:54" data-name="Container">
            <div className="subtitle-text" data-node-id="1:55">
              <p className="subtitle-line">Đăng nhập để theo dõi đơn hàng và nhận ưu đãi riêng</p>
              <p className="subtitle-line">cho bạn</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section - Login Form */}
      <div className="login-right" data-node-id="1:56" data-name="Section - Biểu mẫu đăng nhập">
        <div className="login-card" data-node-id="1:57" data-name="Background+Border">
          {/* Banner sau khi đăng ký thành công */}
          {registered && (
            <div className="success-banner" role="status">
              Đăng ký thành công. Vui lòng đăng nhập.
            </div>
          )}

          {/* Card Header */}
          <div className="card-header" data-node-id="1:59" data-name="Card Header">
            <h2 className="card-title" data-node-id="1:61">
              Chào mừng trở lại
            </h2>
            <p className="card-subtitle" data-node-id="1:63">
              Đăng nhập vào tài khoản ShopFlow của bạn
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={onSubmit} className="login-form" data-node-id="1:64" data-name="Login Form">
            {/* Email/Phone Input */}
            <div className="form-field" data-node-id="1:65" data-name="Label - Email or Phone Input">
              <label htmlFor="emailOrPhone" className="field-label" data-node-id="1:67">
                Email hoặc số điện thoại
              </label>
              <div className="input-wrapper" data-node-id="1:68" data-name="Container">
                <div className="input-field" data-node-id="1:69" data-name="Input">
                  <input
                    id="emailOrPhone"
                    type="text"
                    value={emailOrPhone}
                    onChange={(e) => setEmailOrPhone(e.target.value)}
                    placeholder="ban@example.com hoặc 0912 345 678"
                    className="input"
                    data-node-id="1:71"
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
                <div className="input-icon mail-icon" data-node-id="1:72" data-name="Container">
                  <img src="/assets/figma/icon-mail.svg" alt="" className="icon-svg" data-node-id="1:73" />
                </div>
              </div>
            </div>

            {/* Password Input */}
            <div className="form-field" data-node-id="1:78" data-name="Password Input with Show/Hide Toggle">
              <label htmlFor="password" className="field-label" data-node-id="1:80">
                Mật khẩu
              </label>
              <div className="input-wrapper" data-node-id="1:81" data-name="Container">
                <div className="input-field" data-node-id="1:82" data-name="Input">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input"
                    data-node-id="1:84"
                    disabled={loading}
                    autoComplete="current-password"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="toggle-password"
                  data-node-id="1:85"
                  data-name="Button - Hiện mật khẩu"
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  disabled={loading}
                >
                  <img src="/assets/figma/icon-eye.svg" alt="" className="icon-svg" data-node-id="1:86" />
                </button>
              </div>
            </div>

            {/* Remember Me + Forgot Password */}
            <div className="form-options" data-node-id="1:88" data-name="Remember Me + Forgot Password Row">
              <label className="remember-me" data-node-id="1:89" data-name="Label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="checkbox"
                  data-node-id="1:90"
                  disabled={loading}
                />
                <span className="remember-text" data-node-id="1:92">
                  Ghi nhớ đăng nhập
                </span>
              </label>
              <a href="/forgot-password" className="forgot-password" data-node-id="1:94">
                Quên mật khẩu?
              </a>
            </div>

            {/* Error message */}
            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="submit-button"
              data-node-id="1:95"
              data-name="Primary Orange Gradient Submit Button"
              disabled={loading}
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          {/* Google Login Button — render bởi Google Identity Services khi đã cấu hình client id */}
          {isGoogleConfigured() && (
            <>
              <div className="divider" data-node-id="1:99" data-name="Divider">
                <div className="divider-line" data-node-id="1:100" />
                <span className="divider-text" data-node-id="1:102">hoặc</span>
                <div className="divider-line" data-node-id="1:103" />
              </div>
              <div ref={googleContainerRef} className="google-button-container" data-node-id="1:104" data-name="Google Login Button" />
            </>
          )}

          {/* Sign Up Link */}
          <p className="signup-link" data-node-id="1:112" data-name="Footer Sign Up Link">
            <span className="signup-text" data-node-id="1:113">Chưa có tài khoản?&nbsp;</span>
            <Link to="/register" className="signup-action" data-node-id="1:114">
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
