import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { AdminCmsPage } from './AdminCmsPage.js';

const ADMIN_USER = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'admin@cdsima.local',
  fullName: 'Academy Admin',
  role: 'admin' as const,
  targetAcademy: 'IMA' as const,
  isActive: true,
  lastLoginAt: null,
  createdAt: '2026-12-01T00:00:00.000Z',
};

const ASPIRANT_USER = {
  id: '00000000-0000-4000-8000-000000000002',
  email: 'cadet@cdsima.local',
  fullName: 'Cadet Arjun',
  role: 'aspirant' as const,
  targetAcademy: 'IMA' as const,
  isActive: true,
  lastLoginAt: null,
  createdAt: '2026-12-05T00:00:00.000Z',
};

const EDITOR_USER = {
  id: '00000000-0000-4000-8000-000000000003',
  email: 'editor@cdsima.local',
  fullName: 'Content Editor',
  role: 'editor' as const,
  targetAcademy: 'OTA' as const,
  isActive: true,
  lastLoginAt: null,
  createdAt: '2026-12-02T00:00:00.000Z',
};

function setupFetch(currentUser: typeof ADMIN_USER | typeof EDITOR_USER) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = typeof input === 'string' ? input : input.toString();
    const method = init?.method ?? 'GET';

    if (url.includes('/api/auth/me')) {
      return new Response(JSON.stringify({ user: currentUser }), { status: 200 });
    }
    if (url.includes('/api/platform/admin/resources') && method === 'GET') {
      return new Response(JSON.stringify({ items: [] }), { status: 200 });
    }
    if (url.includes('/api/platform/admin/audit') && method === 'GET') {
      return new Response(JSON.stringify({ items: [] }), { status: 200 });
    }
    if (url.includes('/api/platform/admin/users') && method === 'GET') {
      if (currentUser.role !== 'admin') {
        return new Response(JSON.stringify({ error: { code: 'FORBIDDEN', message: 'Forbidden' } }), { status: 403 });
      }
      return new Response(
        JSON.stringify({ items: [ADMIN_USER, ASPIRANT_USER, EDITOR_USER] }),
        { status: 200 },
      );
    }
    if (url.includes('/api/platform/admin/users/') && url.endsWith('/role') && method === 'PATCH') {
      const body = JSON.parse(String(init?.body)) as { role: string };
      return new Response(
        JSON.stringify({
          user: {
            id: ASPIRANT_USER.id,
            email: ASPIRANT_USER.email,
            role: body.role,
            isActive: true,
            createdAt: ASPIRANT_USER.createdAt,
          },
        }),
        { status: 200 },
      );
    }
    return new Response('{}', { status: 404 });
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('AdminCmsPage — User & Role Management', () => {
  it('blocks editors from calling /api/platform/admin/users and shows admin-only notice', async () => {
    const fetchSpy = setupFetch(EDITOR_USER);
    render(
      <AuthProvider>
        <AdminCmsPage />
      </AuthProvider>,
    );

    expect(await screen.findByText('Administrator Privileges Required')).toBeInTheDocument();
    expect(
      fetchSpy.mock.calls.some(([url]) => String(url).includes('/api/platform/admin/users')),
    ).toBe(false);
  });

  it('allows admin to filter users, confirm role change, prevent self-demotion, and update table', async () => {
    const fetchSpy = setupFetch(ADMIN_USER);
    render(
      <AuthProvider>
        <AdminCmsPage />
      </AuthProvider>,
    );

    expect(await screen.findByText('cadet@cdsima.local')).toBeInTheDocument();
    expect(screen.getByText('admin@cdsima.local')).toBeInTheDocument();

    // Self-demotion options must be disabled
    const adminSelect = screen.getByLabelText('Role for admin@cdsima.local') as HTMLSelectElement;
    expect(adminSelect.querySelector('option[value="aspirant"]')).toBeDisabled();
    expect(adminSelect.querySelector('option[value="editor"]')).toBeDisabled();

    // Filter by email
    fireEvent.change(screen.getByLabelText('Search users'), { target: { value: 'cadet' } });
    expect(screen.getByText('cadet@cdsima.local')).toBeInTheDocument();
    expect(screen.queryByText('editor@cdsima.local')).not.toBeInTheDocument();

    // Change cadet role -> open dialog -> cancel
    const cadetSelect = screen.getByLabelText('Role for cadet@cdsima.local');
    fireEvent.change(cadetSelect, { target: { value: 'editor' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('cadet@cdsima.local')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fetchSpy.mock.calls.some(([, init]) => init?.method === 'PATCH')).toBe(false);

    // Re-open -> confirm role update
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirm Change' }));

    await waitFor(() => {
      expect(screen.getByText('Updated cadet@cdsima.local to Editor.')).toBeInTheDocument();
    });
    expect(
      fetchSpy.mock.calls.some(
        ([url, init]) =>
          String(url).includes(`/api/platform/admin/users/${ASPIRANT_USER.id}/role`) &&
          init?.method === 'PATCH',
      ),
    ).toBe(true);
  });
});
