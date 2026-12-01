import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import AdminLogin from '../pages/AdminLogin';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('AdminLogin', () => {
  it('submits admin credentials to /auth/admin/login and navigates to /admin', async () => {
    const fetchMock = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({
          token: 'admin-jwt-token',
          role: 'admin',
          user: { id: 'a1', name: 'Site Admin', role: 'admin' },
        }),
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<div>Admin Console</div>} />
        </Routes>
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText(/phone or email/i), '9000000000');
    await userEvent.type(screen.getByLabelText(/password/i), 'Admin@123');
    await userEvent.click(screen.getByRole('button', { name: /sign in to admin/i }));

    await waitFor(() => {
      expect(screen.getByText('Admin Console')).toBeInTheDocument();
    });

    expect(localStorage.getItem('agriaid_token')).toBe('admin-jwt-token');
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/auth\/admin\/login$/);
    expect(JSON.parse(options.body)).toEqual({
      identifier: '9000000000',
      password: 'Admin@123',
    });
  });

  it('displays server error when non-admin or invalid credentials are rejected', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve({
          ok: false,
          json: async () => ({ error: { message: 'This login is restricted to administrator accounts.' } }),
        })
      )
    );

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
        </Routes>
      </MemoryRouter>
    );

    await userEvent.type(screen.getByLabelText(/phone or email/i), '9111111111');
    await userEvent.type(screen.getByLabelText(/password/i), 'pass123');
    await userEvent.click(screen.getByRole('button', { name: /sign in to admin/i }));

    expect(await screen.findByText(/restricted to administrator accounts/i)).toBeInTheDocument();
    expect(localStorage.getItem('agriaid_token')).toBeNull();
  });
});
