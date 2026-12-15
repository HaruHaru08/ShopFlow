// Google Identity Services: render nút Google thật khi có VITE_GOOGLE_CLIENT_ID, nhận ID token rồi gửi lên backend.
// Script GSI được index.html load (async defer); nếu chưa load xong thì không render, không lỗi.
export function isGoogleConfigured(): boolean {
  return Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);
}

interface GsiCredentialResponse {
  credential: string;
}

interface GoogleAccountsId {
  initialize: (config: { client_id: string; callback: (res: GsiCredentialResponse) => void; auto_select?: boolean }) => void;
  renderButton: (parent: HTMLElement, options?: Record<string, unknown>) => void;
  prompt?: () => void;
}

export function initGoogleButton(
  container: HTMLElement,
  onIdToken: (idToken: string) => void
): (() => void) | null {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (!clientId) return null;

  const gsi = (window as unknown as { google?: { accounts?: { id?: GoogleAccountsId } } }).google?.accounts?.id;
  if (!gsi) return null;

  const wrapper = document.createElement('div');
  container.appendChild(wrapper);

  gsi.initialize({
    client_id: clientId,
    callback: (res) => onIdToken(res.credential),
  });
  gsi.renderButton(wrapper, {
    theme: 'outline',
    size: 'large',
    width: wrapper.clientWidth || 320,
    text: 'continue_with',
    locale: 'vi',
  });

  return () => {
    wrapper.remove();
  };
}
