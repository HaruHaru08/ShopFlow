import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import RequireRole from './RequireRole';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function renderAdminRoute() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/login" element={<div>LOGIN_PAGE</div>} />
          <Route
            path="/admin"
            element={
              <RequireRole roles={['ADMIN']}>
                <div>ADMIN_PAGE</div>
              </RequireRole>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('RequireRole', () => {
  it('chờ bootstrap refresh xong mới quyết định: KHÔNG đẩy về /login khi phiên còn đang khôi phục', async () => {
    // Bootstrap (POST /auth/refresh) treo chưa trả kết quả.
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));

    renderAdminRoute();

    expect(screen.queryByText('LOGIN_PAGE')).toBeNull();
    expect(screen.queryByText('ADMIN_PAGE')).toBeNull();
  });
});
