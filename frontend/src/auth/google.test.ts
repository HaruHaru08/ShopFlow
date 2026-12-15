import { afterEach, describe, expect, it, vi } from 'vitest';
import { initGoogleButton, isGoogleConfigured } from './google';

describe('google.ts', () => {
  const originalEnv = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  afterEach(() => {
    (import.meta.env as Record<string, string | undefined>).VITE_GOOGLE_CLIENT_ID = originalEnv;
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('chưa cấu hình client id → isGoogleConfigured false, initGoogleButton trả null', () => {
    (import.meta.env as Record<string, string | undefined>).VITE_GOOGLE_CLIENT_ID = '';
    expect(isGoogleConfigured()).toBe(false);
    const container = document.createElement('div');
    expect(initGoogleButton(container, vi.fn())).toBeNull();
    expect(container.children.length).toBe(0);
  });

  it('có client id + script GSI → render nút và gọi callback với credential', async () => {
    (import.meta.env as Record<string, string | undefined>).VITE_GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com';

    let storedCallback: ((res: { credential: string }) => void) | undefined;
    const mockGoogle = {
      accounts: {
        id: {
          initialize: vi.fn((cfg: { callback: (res: { credential: string }) => void }) => {
            storedCallback = cfg.callback;
          }),
          renderButton: vi.fn((el: HTMLElement) => {
            el.appendChild(document.createElement('span'));
          }),
          prompt: vi.fn(),
        },
      },
    };
    (window as unknown as { google?: unknown }).google = mockGoogle;

    const onIdToken = vi.fn();
    const container = document.createElement('div');
    const cleanup = initGoogleButton(container, onIdToken);

    expect(cleanup).toBeTypeOf('function');
    expect(mockGoogle.accounts.id.initialize).toHaveBeenCalledTimes(1);
    expect(mockGoogle.accounts.id.renderButton).toHaveBeenCalledTimes(1);
    expect(container.children.length).toBe(1);

    storedCallback!({ credential: 'id-token-abc' });
    expect(onIdToken).toHaveBeenCalledWith('id-token-abc');

    cleanup!();
    expect(container.children.length).toBe(0);
    delete (window as unknown as { google?: unknown }).google;
  });

  it('có client id nhưng script GSI chưa load → không render, không lỗi', () => {
    (import.meta.env as Record<string, string | undefined>).VITE_GOOGLE_CLIENT_ID = 'test-client-id';
    delete (window as unknown as { google?: unknown }).google;

    const container = document.createElement('div');
    expect(() => initGoogleButton(container, vi.fn())).not.toThrow();
    expect(container.children.length).toBe(0);
  });
});
