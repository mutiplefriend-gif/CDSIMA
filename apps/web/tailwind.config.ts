import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#091324',
          900: '#0F1E36',
          800: '#162C4D',
          700: '#1E3A5F',
          600: '#2A4F80',
        },
        olive: {
          800: '#2F3C2B',
          700: '#3F4F3A',
          600: '#506449',
          100: '#EEF2EC',
        },
        saffron: {
          600: '#D96B27',
          500: '#E67E35',
          100: '#FDF1E8',
        },
        khaki: {
          200: '#E8DEC1',
          300: '#D8C89B',
          400: '#CCB780',
          500: '#B59D63',
          600: '#8A7033',
        },
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        'surface-elevated': 'var(--bg-surface-elevated)',
        'surface-muted': 'var(--bg-surface-muted)',
        line: 'var(--border-subtle)',
        'line-strong': 'var(--border-strong)',
        ink: 'var(--text-primary)',
        'ink-secondary': 'var(--text-secondary)',
        'ink-muted': 'var(--text-muted)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
