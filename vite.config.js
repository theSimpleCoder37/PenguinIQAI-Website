import { defineConfig } from 'vite';

// Static Vite build. Output goes to dist/ for Cloudflare Pages.
// The single Cloudflare Pages Function lives in /functions/download.js.
export default defineConfig({
  build: {
    target: 'es2020',
    cssCodeSplit: true,
  },
});
