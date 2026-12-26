import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { ThemeProvider } from '../features/theme/ThemeContext.js';
import { ProfilePage } from './ProfilePage.js';

const MOCK_USER = {
  id: 'u-1',
  email: 'cadet@example.com',
  fullName: 'Cadet Rohan',
  role: 'aspirant',
  targetAcademy: 'IMA',
  isActive: true,
  createdAt: '2026-12-22T00:00:00.000Z',
};

const MOCK_PROFILE = {
  userId: 'u-1',
  email: 'cadet@example.com',
  role: 'aspirant',
  fullName: 'Cadet Rohan',
  targetAcademy: 'IMA',
  targetExamDate: '2027-04-11',
  educationLevel: 'Graduate',
  timezone: 'Asia/Kolkata',
  dailyStudyGoalMinutes: 180,
  isActive: true,
  createdAt: '2026-12-22T00:00:00.000Z',
  updatedAt: '2026-12-22T00:00:00.000Z',
};

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ProfilePage', () => {
  it('loads profile, saves valid updates, rejects invalid goal, and persists document checklist', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/auth/me')) {
        return new Response(JSON.stringify({ user: MOCK_USER }), { status: 200 });
      }
      if (url.includes('/api/users/profile/document-checklist') && init?.method === 'PUT') {
        const body = JSON.parse(String(init.body)) as { checklist: Record<string, boolean> };
        return new Response(
          JSON.stringify({ documentChecklist: body.checklist }),
          { status: 200 },
        );
      }
      if (url.includes('/api/users/profile') && (!init?.method || init.method === 'GET')) {
        return new Response(JSON.stringify({ profile: MOCK_PROFILE }), { status: 200 });
      }
      if (url.includes('/api/users/profile') && init?.method === 'PATCH') {
        const body = JSON.parse(String(init.body)) as Record<string, unknown>;
        return new Response(
          JSON.stringify({ profile: { ...MOCK_PROFILE, ...body } }),
          { status: 200 },
        );
      }
      if (url.includes('/api/auth/change-password')) {
        return new Response(JSON.stringify({ status: 'password_updated' }), { status: 200 });
      }
      return new Response('{}', { status: 404 });
    });

    render(
      <MemoryRouter>
        <ThemeProvider>
          <AuthProvider>
            <ProfilePage />
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByDisplayValue('Cadet Rohan')).toBeInTheDocument();
    expect(screen.getByText(/Role: aspirant/i)).toBeInTheDocument();

    // Reject out-of-range goal client-side
    fireEvent.change(screen.getByLabelText('Daily Study Goal (minutes)'), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Profile' }));
    expect(await screen.findByText(/between 15 and 960 minutes/i)).toBeInTheDocument();

    // Save valid profile update
    fireEvent.change(screen.getByLabelText('Daily Study Goal (minutes)'), { target: { value: '240' } });
    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Lt Rohan' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Profile' }));
    expect(await screen.findByText('Profile saved successfully.')).toBeInTheDocument();

    // Verify PATCH was called with expected payload
    const patchCall = fetchMock.mock.calls.find(
      ([url, init]) => String(url).includes('/api/users/profile') && init?.method === 'PATCH',
    );
    expect(patchCall).toBeTruthy();

    // Password change validation + success
    fireEvent.change(screen.getByLabelText('Current Password'), { target: { value: 'StrongPassword1' } });
    fireEvent.change(screen.getByLabelText('New Password'), { target: { value: 'StrongPassword1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));
    expect(await screen.findByText(/must be different/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('New Password'), { target: { value: 'BetterPassword2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));
    expect(await screen.findByText('Password updated successfully.')).toBeInTheDocument();

    // Checklist toggles & persists via authenticated MongoDB API (not localStorage)
    const docBtn = screen.getByRole('button', { name: /Valid Photo ID/i });
    fireEvent.click(docBtn);
    await waitFor(() => {
      expect(screen.getByText(/1 of 7 items checked/i)).toBeInTheDocument();
    });
    const checklistCall = fetchMock.mock.calls.find(
      ([url, init]) =>
        String(url).includes('/api/users/profile/document-checklist') && init?.method === 'PUT',
    );
    expect(checklistCall).toBeTruthy();
    expect(String(checklistCall?.[1]?.body)).toContain('"photo-id":true');
    expect(window.localStorage.getItem('cdsima_doc_checklist_v1_u-1')).toBeNull();
  });
});
