/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Pebble — Stat 110',
        short_name: 'Pebble',
        description: 'Evidence-based study app for Harvard Stat 110 (Introduction to Probability)',
        theme_color: '#1f2933',
        background_color: '#ffffff',
        display: 'standalone',
      },
      workbox: {
        // Precache everything so the app — including math.js grading and the
        // MathLive input — works fully offline. The math chunks are large but
        // under the 3 MiB cap; without them, offline grading would break.
        globPatterns: ['**/*.{js,css,html,woff,woff2,ttf}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
  worker: { format: 'es' },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: { provider: 'v8', include: ['src/core/**'] },
  },
})
