import { useId } from 'react';
import './AuthSuccessModal.css';

interface AuthSuccessModalProps {
  open: boolean;
  title: string;
  message?: string;
}

/** Modal thông báo thành công (đăng ký / đăng nhập) — tự đóng cùng lúc trang tự chuyển hướng. */
export default function AuthSuccessModal({ open, title, message }: AuthSuccessModalProps) {
  const titleId = useId();
  const messageId = useId();

  if (!open) return null;

  return (
    <div className="auth-success-overlay">
      <div
        className="auth-success-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={message ? messageId : undefined}
      >
        <div className="auth-success-icon" aria-hidden="true">
          <svg viewBox="0 0 52 52" fill="none">
            <circle cx="26" cy="26" r="25" fill="#DCFCE7" />
            <path d="M16 27.5L23 34.5L36.5 19.5" stroke="#15803D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 id={titleId} className="auth-success-title">{title}</h2>
        {message && <p id={messageId} className="auth-success-message">{message}</p>}
        <div className="auth-success-progress" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}
