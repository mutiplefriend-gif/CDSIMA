import { useState, type ReactNode } from 'react';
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
            className="flex items-center gap-2.5 text-[var(--sidebar-active-text)] hover:opacity-90"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)]">
              <Shield className="h-4.5 w-4.5 text-[var(--accent-secondary)]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-wide leading-tight truncate uppercase">
                CDS Warrior Academy
              </p>
              <p className="text-[10px] font-medium tracking-[0.16em] uppercase text-[var(--accent-secondary)] truncate">
                CDS • SSB • IMA
              </p>
            </div>
          </Link>
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-[var(--text-sidebar-muted)] hover:bg-[var(--bg-sidebar-hover)] hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>

        <nav aria-label={isMobileDrawer ? 'Mobile main navigation' : 'Main navigation'} className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => {
            const items = MAIN_NAV_ITEMS.filter((item) => item.group === group.id);
            return (
              <div key={group.id}>
                <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-sidebar-muted)]">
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
                              'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors border-l-2',
                              isActive
                                ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)] font-medium border-[var(--sidebar-active-border)]'
                                : 'border-transparent text-[var(--text-sidebar)] hover:bg-[var(--bg-sidebar-hover)] hover:text-white',
                            ].join(' ')
                          }
                        >
                          <Icon className="h-4 w-4 shrink-0 text-[var(--text-sidebar-muted)]" aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}

          <div className="border-t border-[var(--border-sidebar)] pt-4">
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text-sidebar-muted)]">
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
                          'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors border-l-2',
                          isActive
                            ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)] font-medium border-[var(--sidebar-active-border)]'
                            : 'border-transparent text-[var(--text-sidebar)] hover:bg-[var(--bg-sidebar-hover)] hover:text-white',
                        ].join(' ')
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[var(--text-sidebar-muted)]" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {isMobileDrawer ? (
          <div className="border-t border-[var(--border-sidebar)] px-4 py-3 flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-sidebar-muted)]">
              Theme
            </span>
            <ThemeSwitcher variant="compact" />
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex">
      <a href="#main-content" className="sr-skip-link">
        Skip to main content
      </a>

      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-[var(--border-sidebar)]">
        {renderSidebar(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div
            className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">{renderSidebar(true)}</div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 sm:gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-[var(--border-strong)] p-2 text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)] lg:hidden"
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
              >
                <Menu className="h-5 w-5" />
              </button>

              <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-sm min-w-0">
                <Link to="/" className="text-[var(--text-muted)] hover:text-[var(--text-heading)] shrink-0">
                  Academy
                </Link>
                {breadcrumb ? (
                  <>
                    <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                    <span className="font-medium text-[var(--text-heading)] truncate">{breadcrumb}</span>
                  </>
                ) : null}
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
                <Search
                  className="pointer-events-none absolute left-2.5 h-4 w-4 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search syllabus..."
                  aria-label="Search syllabus"
                  className="w-44 lg:w-60 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] py-1.5 pl-8 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-secondary)] focus:outline-none"
                />
              </form>

              <ThemeSwitcher variant="compact" />

              {user ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/profile"
                    className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-heading)] hover:text-[var(--accent-secondary)] transition-colors"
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

        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-footer)] px-4 py-4 sm:px-6 text-xs text-[var(--text-muted)]">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>CDS Warrior Academy — CDS, SSB &amp; IMA Preparation Platform</span>
            <span>All metrics reflect real user &amp; verified data only.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
