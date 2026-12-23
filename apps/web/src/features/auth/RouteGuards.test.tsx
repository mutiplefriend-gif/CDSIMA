import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from './AuthContext.js';
import { ProtectedRoute, RoleGuard, safeInternalRedirect } from './RouteGuards.js';

afterEach(() => {
  vi.restoreAllMocks();
});

function mockMeResponse(user: object | null) {
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
    if (!user) {
      return new Response(JSON.stringify({ error: { code: 'UNAUTHENTICATED' } }), { status: 401 });
    }
    return new Response(JSON.stringify({ user }), { status: 200 });
  });
}

describe('RouteGuards & Open-Redirect Protection', () => {
  it('blocks external/protocol-relative redirect targets', () => {
    expect(safeInternalRedirect('/profile')).toBe('/profile');
    expect(safeInternalRedirect('/dashboard?tab=plan')).toBe('/dashboard?tab=plan');
    expect(safeInternalRedirect('//evil.example.com')).toBe('/dashboard');
    expect(safeInternalRedirect('https://evil.example.com')).toBe('/dashboard');
    expect(safeInternalRedirect(null)).toBe('/dashboard');
  });

  it('redirects unauthenticated users from ProtectedRoute to login with next param', async () => {
    mockMeResponse(null);
    render(
      <MemoryRouter
        initialEntries={['/profile']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AuthProvider>
          <Routes>
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <div>Secret Profile</div>
                </ProtectedRoute>
              }
            />
            <Route path="/auth/login" element={<div>Login Screen</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Login Screen')).toBeInTheDocument();
  });

  it('restricts RoleGuard for aspirant and allows admin/editor', async () => {
    mockMeResponse({
      id: 'u1',
      email: 'a@example.com',
      fullName: 'Aspirant',
      role: 'aspirant',
      targetAcademy: 'IMA',
      isActive: true,
      createdAt: new Date().toISOString(),
    });

    const { unmount } = render(
      <MemoryRouter
        initialEntries={['/admin']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AuthProvider>
          <RoleGuard allowedRoles={['editor', 'admin']}>
            <div>Admin Panel</div>
          </RoleGuard>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Access Restricted')).toBeInTheDocument();
    expect(screen.queryByText('Admin Panel')).not.toBeInTheDocument();
    unmount();

    mockMeResponse({
      id: 'u2',
      email: 'ed@example.com',
      fullName: 'Editor',
      role: 'editor',
      targetAcademy: 'IMA',
      isActive: true,
      createdAt: new Date().toISOString(),
    });

    render(
      <MemoryRouter
        initialEntries={['/admin']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AuthProvider>
          <RoleGuard allowedRoles={['editor', 'admin']}>
            <div>Admin Panel</div>
          </RoleGuard>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('Admin Panel')).toBeInTheDocument();
  });
});
