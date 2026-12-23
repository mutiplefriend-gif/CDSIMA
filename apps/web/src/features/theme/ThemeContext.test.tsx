import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher.js';
import { THEME_STORAGE_KEY, ThemeProvider } from './ThemeContext.js';

describe('Three-Theme Design System (Army, Dark, Light)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to Army Mode for new users and sets data-theme="army"', () => {
    render(
      <ThemeProvider>
        <ThemeSwitcher variant="compact" />
      </ThemeProvider>,
    );
    expect(document.documentElement.getAttribute('data-theme')).toBe('army');
    expect(screen.getByRole('radio', { name: 'Army theme' })).toHaveAttribute('aria-checked', 'true');
  });

  it('switches instantly between Dark, Light, and Army and persists to localStorage', () => {
    render(
      <ThemeProvider>
        <ThemeSwitcher variant="compact" />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole('radio', { name: 'Dark theme' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.getByRole('radio', { name: 'Dark theme' })).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByRole('radio', { name: 'Light theme' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(screen.getByRole('radio', { name: 'Light theme' })).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(screen.getByRole('radio', { name: 'Army theme' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('army');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('army');
  });

  it('restores a previously saved user theme preference on mount', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    render(
      <ThemeProvider>
        <ThemeSwitcher variant="detailed" />
      </ThemeProvider>,
    );
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(screen.getByRole('radio', { name: /Light/i })).toHaveAttribute('aria-checked', 'true');
  });

  it('falls back safely to Army Mode when localStorage contains an invalid value', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'invalid-theme');
    render(
      <ThemeProvider>
        <ThemeSwitcher variant="compact" />
      </ThemeProvider>,
    );
    expect(document.documentElement.getAttribute('data-theme')).toBe('army');
  });
});
