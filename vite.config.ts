import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative base plus hash routing lets the build run from any static host or subfolder.
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // 'prompt' keeps an update from reloading the page while a journal is being written.
      registerType: 'prompt',
      manifest: {
        // No id: './' would mean the root of the host. Without it, start_url identifies the app.
        name: 'THE MAKOTO PROJECT',
        short_name: 'Makoto',
        description: 'Program pengembangan diri 12 minggu: emosi, kebiasaan, jurnal, dan refleksi.',
        lang: 'id',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#0B1020',
        theme_color: '#0B1020',
        categories: ['lifestyle', 'productivity'],
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        navigateFallback: 'index.html',
        importScripts: ['notification-click.js'],
        cleanupOutdatedCaches: true,
        // Otherwise the very first visit keeps loading from the network until it is reloaded.
        clientsClaim: true,
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    env: { TZ: 'Asia/Jakarta' },
  },
})
