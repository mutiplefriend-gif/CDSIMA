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
                'flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-all',
                active
                  ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)] shadow-sm'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)]',
              ].join(' ')}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-heading)]">
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={{
                      color: active ? 'var(--accent-secondary)' : 'var(--accent-primary)',
                    }}
                    aria-hidden="true"
                  />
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
                    <span className="h-3 w-3 rounded-full border border-white/20 bg-[#060706]" />
                    <span className="h-3 w-3 rounded-full border border-white/20 bg-[#1A1D1B]" />
                    <span className="h-3 w-3 rounded-full border border-white/20 bg-[#A3B977]" />
                  </>
                ) : option.id === 'light' ? (
                  <>
                    <span className="h-3 w-3 rounded-full border border-black/15 bg-[#F3F2EC]" />
                    <span className="h-3 w-3 rounded-full border border-black/15 bg-[#FFFFFF]" />
                    <span className="h-3 w-3 rounded-full border border-black/15 bg-[#3F522A]" />
                  </>
                ) : (
                  <>
                    <span className="h-3 w-3 rounded-full border border-white/20 bg-[#10150F]" />
                    <span className="h-3 w-3 rounded-full border border-white/20 bg-[#485C2C]" />
                    <span className="h-3 w-3 rounded-full border border-white/20 bg-[#CCB780]" />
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
        'inline-flex items-center rounded-lg border p-0.5 gap-0.5',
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
              'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap',
              active
                ? 'bg-[var(--accent-primary-bg)] text-[var(--accent-primary-fg)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]',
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
