import { defineConfig } from 'vite';

// Static Vite build. Output goes to dist/ for Cloudflare Pages.
// The single Cloudflare Pages Function lives in /functions/download.js.
export default defineConfig({
  plugins: [latinFontsOnly()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
  },
});

/**
 * The site is English (+ a little Hinglish in roman script), so only the
 * `latin` subset of each variable font is ever used. Fontsource's
 * index.css ships every subset (cyrillic, greek, vietnamese, latin-ext),
 * which pulls those woff2 files into the build as dead weight.
 * This tiny plugin drops every @font-face whose file is not a latin
 * subset, so unused files are never emitted (see WEBSITE_AUDIT.md T2/H3).
 */
function latinFontsOnly() {
  return {
    name: 'latin-fonts-only',
    enforce: 'pre',
    transform(code, id) {
      if (!/\.css$/.test(id) || !id.includes('@fontsource')) return null;
      const blocks = code.match(/@font-face\s*\{[^}]*\}/g);
      if (!blocks) return null;
      let out = code;
      for (const block of blocks) {
        const file = block.match(/url\(\.\/files\/([^)]+)\)/)?.[1] ?? '';
        // Keep only latin woff2: drop other subsets and the legacy woff fallback.
        const keep = /-latin-(wght|400)-(normal|italic)\.woff2$/.test(file);
        if (!file) continue;
        if (!keep) {
          out = out.replace(block, '');
        } else {
          // Same face also lists a legacy .woff: drop that one url only.
          const trimmed = block.replace(/,\s*url\([^)]*\.woff\)\s*format\('woff'\)/, '');
          out = out.replace(block.trim(), trimmed.trim());
        }
      }
      return out;
    },
  };
}
