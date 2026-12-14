import { readFileSync } from 'node:fs';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { AstroPWAIntegration } from '@vite-pwa/astro';
import { defineConfig } from 'astro/config';

// Speed budget: swap the shell's eager command palette module for a tiny lazy wrapper. The wrapper
// keeps the module id (so Astro's island entry still points at it) and imports the real file with
// a ?real query on first use. See src/lib/lazy-palette.template.txt.
const paletteTemplate = readFileSync(new URL('./src/lib/lazy-palette.template.txt', import.meta.url), 'utf8');
const lazyCommandPalette = {
  name: 'oriz-lazy-command-palette',
  enforce: 'pre',
  transform(code, id) {
    if (id.includes('?real') || !/oriz-shell[\\/]dist[\\/]ui[\\/]command-palette\.js$/.test(id)) return null;
    return { code: paletteTemplate.replace('__REAL__', `${id}?real`), map: null };
  },
};

export default defineConfig({
  site: 'https://oriz.in',
  base: '/tools/files',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
    AstroPWAIntegration({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Oriz Files Tools',
        short_name: 'Oriz Files',
        id: '/tools/files/',
        start_url: '/tools/files/',
        scope: '/tools/files/',
        display: 'standalone',
        lang: 'en',
        categories: ['productivity', 'utilities'],
        description:
          'Free browser-only PDF tools: merge, split, compress, protect, unlock, sign, edit metadata, and convert PDFs. Files never leave your device.',
        background_color: '#ffffff',
        theme_color: '#171717',
        icons: [
          { src: '/tools/files/icons/pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/tools/files/icons/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/tools/files/icons/pwa-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      generateSW: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        globIgnores: ['**/pdf.worker*.mjs'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'oriz-pdf-pages',
              networkTimeoutSeconds: 3,
              expiration: { maxEntries: 50 },
            },
          },
          {
            urlPattern: ({ url }) => url.pathname.endsWith('.mjs'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'oriz-pdf-engines',
              expiration: { maxEntries: 10, maxAgeSeconds: 30 * 24 * 60 * 60 },
            },
          },
        ],
      },
      experimental: {
        directoryAndTrailingSlashHandler: true,
      },
    }),
  ],
  vite: {
    plugins: [lazyCommandPalette, tailwindcss()],
    build: {
      sourcemap: false,
    },
  },
});
