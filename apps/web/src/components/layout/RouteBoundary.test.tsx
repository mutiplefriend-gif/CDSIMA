import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { LazyRoute, RouteErrorBoundary, RouteLoadingFallback } from './RouteBoundary.js';

const ROUTER_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true } as const;

describe('Phase 10B — Route-Level Code Splitting & Error Boundary', () => {
  it('renders accessible loading fallback with status role and live region', () => {
    render(<RouteLoadingFallback label="Mathematics Academy" />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText(/Loading Mathematics Academy/i)).toBeInTheDocument();
  });

  it('catches chunk/render failures gracefully and recovers on retry', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    function FlakyChild() {
      if (shouldThrow) {
        throw new Error('ChunkLoadError: failed to fetch academy chunk');
      }
      return <div>Academy Loaded Cleanly</div>;
    }

    render(
      <MemoryRouter future={ROUTER_FUTURE}>
        <RouteErrorBoundary label="GK Academy">
          <FlakyChild />
        </RouteErrorBoundary>
      </MemoryRouter>,
    );

    expect(screen.getByText(/Could not load GK Academy/i)).toBeInTheDocument();
    expect(screen.getByText(/ChunkLoadError/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Return to Home/i })).toHaveAttribute('href', '/');

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: 'Retry Loading' }));
    expect(screen.getByText('Academy Loaded Cleanly')).toBeInTheDocument();
    errSpy.mockRestore();
  });

  it('wraps lazy content inside LazyRoute cleanly', () => {
    render(
      <MemoryRouter future={ROUTER_FUTURE}>
        <LazyRoute label="Defence Academy">
          <div>Ready Defence Content</div>
        </LazyRoute>
      </MemoryRouter>,
    );
    expect(screen.getByText('Ready Defence Content')).toBeInTheDocument();
  });

  it('verifies App.tsx lazy-loads all major academies and never eagerly imports chapter content', () => {
    const appSrc = readFileSync(resolve(__dirname, '../../App.tsx'), 'utf8');
    const lazyTargets = [
      './pages/DashboardPage.js',
      './pages/ProfilePage.js',
      './pages/CdsPage.js',
      './pages/MathPage.js',
      './pages/EnglishPage.js',
      './pages/GkPage.js',
      './pages/CurrentAffairsPage.js',
      './pages/DefencePage.js',
      './pages/LoginPage.js',
      './pages/RegisterPage.js',
      './pages/UtilityPages.js',
    ];
    for (const target of lazyTargets) {
      expect(appSrc).toContain(`import('${target}')`);
    }
    expect(appSrc).not.toMatch(/^import\s+\{.*(MathPage|EnglishPage|GkPage|DefencePage|CurrentAffairsPage).*\}\s+from/m);
  });
});
