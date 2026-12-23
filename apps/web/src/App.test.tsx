import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App.js';
import { MAIN_NAV_ITEMS } from './config/navigation.js';

const ROUTER_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true } as const;

function mockFetchDefaults(overrides?: { healthOk?: boolean; aiConfigured?: boolean }) {
  const healthOk = overrides?.healthOk ?? true;
  const aiConfigured = overrides?.aiConfigured ?? false;

  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.includes('/api/auth/me')) {
      return new Response(JSON.stringify({ error: { code: 'UNAUTHENTICATED' } }), { status: 401 });
    }
    if (url.includes('/api/health')) {
      return new Response(
        JSON.stringify(
          healthOk ? { status: 'ok', db: 'connected' } : { status: 'degraded', db: 'disconnected' },
        ),
        { status: healthOk ? 200 : 503 },
      );
    }
    if (url.includes('/api/ai/status')) {
      return new Response(
        JSON.stringify({
          configured: aiConfigured,
          message: aiConfigured ? 'Configured' : 'AI Mentor is unavailable because no key is set.',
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

async function waitForHeaderAuthReady() {
  await waitFor(() => {
    expect(globalThis.fetch).toHaveBeenCalled();
  });
  await screen.findAllByRole('button', { name: 'Sign In' });
}

describe('Phase 3 & 4 App Shell, Navigation & Guards', () => {
  it('contains all 29 core navigation items with unique IDs and paths', () => {
    expect(MAIN_NAV_ITEMS).toHaveLength(29);
    const ids = new Set(MAIN_NAV_ITEMS.map((item) => item.id));
    const paths = new Set(MAIN_NAV_ITEMS.map((item) => item.path));
    expect(ids.size).toBe(29);
    expect(paths.size).toBe(29);
  });

  it('renders Home with connected backend status and all 29 nav links', async () => {
    mockFetchDefaults({ healthOk: true });
    render(
      <MemoryRouter initialEntries={['/']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /Structured CDS, SSB & IMA Preparation Ecosystem/i }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/API server and MongoDB database are reachable/i)).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    for (const item of MAIN_NAV_ITEMS) {
      expect(within(nav).getByRole('link', { name: item.label })).toHaveAttribute('href', item.path);
    }
  });

  it('renders honest unavailable warning when backend/DB is degraded', async () => {
    mockFetchDefaults({ healthOk: false });
    render(
      <MemoryRouter initialEntries={['/']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByText(/Live Database Unavailable/i),
    ).toBeInTheDocument();
  });

  it('renders lazy-loaded Phase 17 Fitness and Phase 13 OLQ routes cleanly', async () => {
    mockFetchDefaults();
    const { unmount } = render(
      <MemoryRouter initialEntries={['/fitness']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Physical Fitness Preparation')).toBeInTheDocument();
    expect(screen.getByText(/Safety Advisory \(Non-Medical\)/i)).toBeInTheDocument();
    await waitForHeaderAuthReady();
    unmount();

    // /ssb/olq is implemented as part of the lazy-loaded Phase 13 SsbPage.
    render(
      <MemoryRouter initialEntries={['/ssb/olq']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', { name: 'SSB Preparation Foundation' }),
    ).toBeInTheDocument();
    expect(screen.getByText('All 15 Officer Like Qualities (OLQs)')).toBeInTheDocument();
    expect(screen.getByText(/Honest Selection Disclaimer/i)).toBeInTheDocument();
    await waitForHeaderAuthReady();
  });

  it('supports mobile navigation drawer open and close controls without duplicate controls', async () => {
    mockFetchDefaults();
    render(
      <MemoryRouter initialEntries={['/']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );

    await screen.findByText(/API server and MongoDB database are reachable/i);
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    expect(screen.getByRole('dialog', { name: 'Mobile navigation' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Close navigation menu' }));
    expect(screen.queryByRole('dialog', { name: 'Mobile navigation' })).not.toBeInTheDocument();
  });

  it('filters modules on /search and handles empty search results', async () => {
    mockFetchDefaults();
    const { unmount } = render(
      <MemoryRouter initialEntries={['/search?q=PPDT']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'PPDT Practice' })).toBeInTheDocument();
    await waitForHeaderAuthReady();
    unmount();

    render(
      <MemoryRouter initialEntries={['/search?q=xyznonexistent']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/No matching modules/i)).toBeInTheDocument();
    await waitForHeaderAuthReady();
  });

  it('validates Login and Register forms cleanly client-side', async () => {
    mockFetchDefaults();
    const { unmount } = render(
      <MemoryRouter initialEntries={['/auth/login']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );

    const loginMain = await screen.findByRole('heading', { name: 'Sign In' });
    expect(loginMain).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole('main')).getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByText(/Enter both your email address and password/i)).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={['/auth/register']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );
    fireEvent.change(await screen.findByLabelText('Full Name'), { target: { value: 'A' } });
    fireEvent.click(within(screen.getByRole('main')).getByRole('button', { name: 'Create Account' }));
    expect(await screen.findByText(/Full name must be at least 2 characters/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected /dashboard to login', async () => {
    mockFetchDefaults();
    render(
      <MemoryRouter initialEntries={['/dashboard']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'Sign In' })).toBeInTheDocument();
  });

  it('renders honest unconfigured AI Mentor state and graceful 404 page', async () => {
    mockFetchDefaults({ aiConfigured: false });
    const { unmount } = render(
      <MemoryRouter initialEntries={['/mentor']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByText(/AI Mentor Unavailable \(Not Configured\)/i)).toBeInTheDocument();
    unmount();

    render(
      <MemoryRouter initialEntries={['/does-not-exist']} future={ROUTER_FUTURE}>
        <App />
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'Page Not Found' })).toBeInTheDocument();
    await waitForHeaderAuthReady();
  });
});
