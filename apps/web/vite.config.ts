import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/CDSIMA/',
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_TARGET ?? 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');

          // Stable shared vendor chunks for long-term browser caching
          if (normalized.includes('/node_modules/')) {
            if (
              normalized.includes('/react/') ||
              normalized.includes('/react-dom/') ||
              normalized.includes('/react-router') ||
              normalized.includes('/scheduler/') ||
              normalized.includes('/@remix-run/router/')
            ) {
              return 'vendor-react';
            }
            if (normalized.includes('/lucide-react/')) {
              return 'vendor-icons';
            }
            if (normalized.includes('/zod/')) {
              return 'vendor-zod';
            }
            return undefined;
          }

          // Isolate shared UI primitives so Rollup never folds them into an academy chunk
          if (normalized.includes('/src/components/ui/')) {
            return 'ui-primitives';
          }

          // Isolate shared workspace domain package so no academy chunk gets preloaded
          if (normalized.includes('/packages/shared/')) {
            return 'shared-domain';
          }

          // Isolate shared Current Affairs seed data so Defence does not pull CA Academy UI
          if (normalized.includes('/src/features/currentAffairs/richCaData.')) {
            return 'academy-ca-data';
          }

          // Dedicated academy content chunks (loaded strictly on route navigation)
          if (normalized.includes('/src/features/math/')) {
            return 'academy-math';
          }
          if (normalized.includes('/src/features/english/')) {
            return 'academy-english';
          }
          if (normalized.includes('/src/features/gk/')) {
            return 'academy-gk';
          }
          if (normalized.includes('/src/features/defence/')) {
            return 'academy-defence';
          }
          if (normalized.includes('/src/features/currentAffairs/')) {
            return 'academy-current-affairs';
          }
          if (normalized.includes('/src/features/cds/')) {
            return 'academy-cds';
          }

          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
  },
});
