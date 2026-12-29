import { defineConfig } from 'vite';

// Relative base so the build works on GitHub Pages under /<repo>/ as well as locally.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1400,
  },
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
});