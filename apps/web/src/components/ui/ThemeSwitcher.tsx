import { Moon, Shield, Sun } from 'lucide-react';
import { THEME_OPTIONS, useTheme, type ThemeMode } from '../../features/theme/ThemeContext.js';

const THEME_ICONS: Record<ThemeMode, typeof Shield> = {
  dark: Moon,
  light: Sun,
  army: Shield,
};

export interface ThemeSwitcherProps {
  /** compact: header segmented control; detailed: Settings card grid */
  variant?: 'compact' | 'detailed';
  className?: string;
}

export function ThemeSwitcher({ variant = 'compact', className = '' }: ThemeSwitcherProps) {
  const { theme, setTheme } = useTheme();

  if (variant === 'detailed') {
    return (
      <div
        role="radiogroup"
        aria-label="Appearance theme"
        className={['grid grid-cols-1 sm:grid-cols-3 gap-3', className].join(' ')}
      >
        {THEME_OPTIONS.map((option) => {
          const Icon = THEME_ICONS[option.id];
          const active = theme === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(option.id)}
              className={[
                'group flex flex-col items-start gap-2.5 rounded-2xl border p-4 text-left transition-all duration-150',
                active
                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] shadow-[var(--shadow-card)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)]',
              ].join(' ')}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-heading)]">
                  <span
                    className={[
                      'flex h-7 w-7 items-center justify-center rounded-lg border transition-colors',
                      active
                        ? 'border-[var(--accent-secondary-border)] bg-[var(--bg-surface)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]',
                    ].join(' ')}
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0"
                      style={{
                        color: active ? 'var(--accent-secondary)' : 'var(--accent-primary)',
                      }}
                      aria-hidden="true"
                    />
                  </span>
                  {option.label}
                </span>
                {active ? (
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                    style={{
                      backgroundColor: 'var(--accent-primary-bg)',
                      color: 'var(--accent-primary-fg)',
                    }}
                  >
                    Active
                  </span>
                ) : null}
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {option.description}
              </p>
              <div className="mt-auto flex items-center gap-1.5 pt-1" aria-hidden="true">
                {option.id === 'dark' ? (
                  <>
                    <span className="h-3.5 w-6 rounded-full border border-white/15 bg-[#09090B]" />
                    <span className="h-3.5 w-3.5 rounded-full border border-white/20 bg-[#181A1F]" />
                    <span className="h-3.5 w-3.5 rounded-full border border-white/20 bg-[#7FC4A4]" />
                  </>
                ) : option.id === 'light' ? (
                  <>
                    <span className="h-3.5 w-6 rounded-full border border-black/15 bg-[#F5F4EF]" />
                    <span className="h-3.5 w-3.5 rounded-full border border-black/15 bg-[#FFFFFF]" />
                    <span className="h-3.5 w-3.5 rounded-full border border-black/15 bg-[#344A24]" />
                  </>
                ) : (
                  <>
                    <span className="h-3.5 w-6 rounded-full border border-white/20 bg-[#0D120C]" />
                    <span className="h-3.5 w-3.5 rounded-full border border-white/20 bg-[#45592A]" />
                    <span className="h-3.5 w-3.5 rounded-full border border-white/20 bg-[#D1BC82]" />
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Select theme"
      className={[
        'inline-flex items-center rounded-xl border p-0.5 gap-0.5 shadow-sm',
        'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]',
        className,
      ].join(' ')}
    >
      {THEME_OPTIONS.map((option) => {
        const Icon = THEME_ICONS[option.id];
        const active = theme === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${option.label} theme`}
            title={`${option.label} mode`}
            onClick={() => setTheme(option.id)}
            className={[
              'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 whitespace-nowrap',
              active
                ? 'bg-[var(--accent-primary-bg)] text-[var(--accent-primary-fg)] shadow-sm ring-1 ring-[var(--accent-primary)]/30'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-heading)]',
            ].join(' ')}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
