import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, LogOut, Menu, Search, Shield, X } from 'lucide-react';
import { EXTRA_NAV_ITEMS, MAIN_NAV_ITEMS, NAV_GROUPS } from '../../config/navigation.js';
import { useAuth } from '../../features/auth/AuthContext.js';
import { Button, ThemeSwitcher } from '../ui/index.js';

function getBreadcrumbLabel(pathname: string): string | null {
  if (pathname === '/') return null;
  const main = MAIN_NAV_ITEMS.find((item) => item.path === pathname);
  if (main) return main.label;
  const extra = EXTRA_NAV_ITEMS.find((item) => item.path === pathname);
  if (extra) return extra.label;
  if (pathname === '/auth/login') return 'Sign In';
  if (pathname === '/auth/register') return 'Create Account';
  return pathname.replace(/^\//, '').replace(/\//g, ' / ');
}

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const breadcrumb = getBreadcrumbLabel(location.pathname);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    setMobileOpen(false);
  }

  function renderSidebar(isMobileDrawer: boolean) {
    return (
      <div className="flex h-full flex-col bg-[var(--bg-sidebar)] text-[var(--text-sidebar)]">
        <div className="army-camo-strip shrink-0" aria-hidden="true" />
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-sidebar)] px-4 py-4">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-2.5 text-[var(--sidebar-active-text)] transition-opacity hover:opacity-95"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)] shadow-sm transition-transform duration-150 group-hover:scale-105">
              <Shield className="h-4.5 w-4.5 text-[var(--accent-secondary)]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold uppercase leading-tight tracking-[0.06em]">
                CDS Warrior Academy
              </p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-secondary)]">
                CDS • SSB • IMA
              </p>
            </div>
          </Link>
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-transparent p-1.5 text-[var(--text-sidebar-muted)] transition-colors hover:border-[var(--border-sidebar)] hover:bg-[var(--bg-sidebar-hover)] hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>

        <nav
          aria-label={isMobileDrawer ? 'Mobile main navigation' : 'Main navigation'}
          className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
        >
          {NAV_GROUPS.map((group) => {
            const items = MAIN_NAV_ITEMS.filter((item) => item.group === group.id);
            return (
              <div key={group.id}>
                <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-sidebar-muted)]">
                  {group.label}
                </p>
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.id}>
                        <NavLink
                          to={item.path}
                          end={item.path === '/'}
                          onClick={() => setMobileOpen(false)}
                          className={({ isActive }) =>
                            [
                              'group flex items-center gap-2.5 rounded-lg border-l-2 px-2.5 py-2 text-[13px] transition-all duration-150',
                              isActive
                                ? 'border-[var(--sidebar-active-border)] bg-[var(--sidebar-active-bg)] font-semibold text-[var(--sidebar-active-text)] shadow-sm'
                                : 'border-transparent text-[var(--text-sidebar)] hover:bg-[var(--bg-sidebar-hover)] hover:text-white',
                            ].join(' ')
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                className={[
                                  'h-4 w-4 shrink-0 transition-colors',
                                  isActive
                                    ? 'text-[var(--accent-secondary)]'
                                    : 'text-[var(--text-sidebar-muted)] group-hover:text-[var(--text-sidebar)]',
                                ].join(' ')}
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.label}</span>
                            </>
                          )}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}

          <div className="border-t border-[var(--border-sidebar)] pt-4">
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--text-sidebar-muted)]">
              Tools &amp; CMS
            </p>
            <ul className="space-y-0.5">
              {EXTRA_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <NavLink
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        [
                          'group flex items-center gap-2.5 rounded-lg border-l-2 px-2.5 py-2 text-[13px] transition-all duration-150',
                          isActive
                            ? 'border-[var(--sidebar-active-border)] bg-[var(--sidebar-active-bg)] font-semibold text-[var(--sidebar-active-text)] shadow-sm'
                            : 'border-transparent text-[var(--text-sidebar)] hover:bg-[var(--bg-sidebar-hover)] hover:text-white',
                        ].join(' ')
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={[
                              'h-4 w-4 shrink-0 transition-colors',
                              isActive
                                ? 'text-[var(--accent-secondary)]'
                                : 'text-[var(--text-sidebar-muted)] group-hover:text-[var(--text-sidebar)]',
                            ].join(' ')}
                            aria-hidden="true"
                          />
                          <span className="truncate">{item.label}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="border-t border-[var(--border-sidebar)] px-3.5 py-3">
          {isMobileDrawer ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-sidebar-muted)]">
                Theme
              </span>
              <ThemeSwitcher variant="compact" />
            </div>
          ) : user ? (
            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-xl border border-[var(--border-sidebar)] bg-[var(--bg-sidebar-hover)]/70 px-3 py-2 text-left transition-colors hover:border-[var(--accent-secondary-border)]"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)] text-[11px] font-bold text-[var(--accent-secondary)]">
                {user.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--sidebar-active-text)]">
                  {user.fullName}
                </p>
                <p className="truncate text-[10px] uppercase tracking-wider text-[var(--text-sidebar-muted)]">
                  {user.targetAcademy ? `Target: ${user.targetAcademy}` : user.role}
                </p>
              </div>
            </Link>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="sr-skip-link">
        Skip to main content
      </a>

      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:shrink-0 border-r border-[var(--border-sidebar)] shadow-[2px_0_24px_-16px_rgba(0,0,0,0.45)]">
        {renderSidebar(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-sm animate-backdrop-in"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl animate-fade-up">
            {renderSidebar(true)}
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 sm:gap-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-elevated)] lg:hidden"
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
              >
                <Menu className="h-5 w-5" />
              </button>

              <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
                <Link
                  to="/"
                  className="shrink-0 font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-heading)]"
                >
                  Academy
                </Link>
                {breadcrumb ? (
                  <>
                    <ChevronRight
                      className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                    <span className="truncate font-semibold text-[var(--text-heading)]">
                      {breadcrumb}
                    </span>
                  </>
                ) : null}
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <form onSubmit={handleSearchSubmit} className="relative hidden items-center md:flex">
                <Search
                  className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search syllabus..."
                  aria-label="Search syllabus"
                  className="w-44 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] transition-all placeholder:text-[var(--text-muted)] focus:w-56 focus:border-[var(--accent-secondary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]/20 lg:w-56 lg:focus:w-64"
                />
              </form>

              <ThemeSwitcher variant="compact" />

              {user ? (
                <div className="flex items-center gap-2 pl-1">
                  <Link
                    to="/profile"
                    className="hidden items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-[var(--text-heading)] transition-colors hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--accent-secondary)] sm:inline-flex"
                  >
                    <span>{user.fullName}</span>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void logout()}
                    aria-label="Sign out"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Sign Out</span>
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/auth/login">
                    <Button variant="ghost" size="sm">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/auth/register">
                    <Button variant="primary" size="sm">
                      Register
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8"
        >
          {children}
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-footer)] px-4 py-4 text-xs text-[var(--text-muted)] sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span className="font-medium text-[var(--text-secondary)]">
              CDS Warrior Academy — CDS, SSB &amp; IMA Preparation Platform
            </span>
            <span>All metrics reflect real user &amp; verified data only.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
