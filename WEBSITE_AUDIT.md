# WEBSITE_AUDIT.md
**PenguinIQ AI website — Phase 1 audit & redesign baseline**
Branch: `redesign/premium-website-transformation` · Date: 2026-12-16

---

## 1. Existing website architecture

| Layer | Technology |
|---|---|
| Build | Vite 6 (ESM, `type: module`) |
| Framework | None (vanilla JS modules) |
| Language | HTML + CSS + ES modules |
| Fonts | Self-hosted variable WOFF2 via Fontsource: **Manrope** (body/UI), **Caveat** (handwritten margin notes) |
| Deploy | Static `dist/` to Cloudflare Pages + one Pages Function |
| Test tooling | `node --test` for the download Function; `axe-core` present as devDependency |

Routing is single-page, anchor-based. There are **no separate routes**; the entire site is one `index.html` with named sections. The `/download` path is served by a Cloudflare Pages Function (not a page).

### Pages / routes
| Route | Type | Purpose |
|---|---|---|
| `/` | static page | Full landing page (hero, problem/solution, app tour, setup, FAQ, download CTA) |
| `/download` | Pages Function | 302-redirect to the latest stable APK asset on GitHub Releases; safe fallback to a known APK URL |

### Page anatomy (top to bottom)
1. **Header**: sticky, blur-backed; brand mark + name, primary nav (desktop), download CTA, hamburger menu (mobile) with focus-trapping and Escape handling.
2. **Hero** (`#top`): eyebrow, headline with hand-drawn underline SVG, body copy, two CTAs, quick-fact chips, mascot image with a rotated Caveat margin note.
3. **Why** (`#why`): three numbered study problems + a check-list of solutions.
4. **App tour** (`#tour`): self-contained interactive tablet frame built by `src/walkthrough/*` — 6 real screenshots, 19 annotated steps, screen tabs, Back/Next, Play/Pause, progress bar, keyboard shortcuts, reduced-motion support.
5. **How to start** (`#start`): 3 numbered steps, privacy line, supported-subject pills.
6. **FAQ** (`#faq`): native `<details>`/`<summary>` list.
7. **Final / download** (`#download`): mascot, main CTA row, WhatsApp link, social/footer links, download error state.
8. **Footer**: brand, tagline, credit, footer nav, copyright year (JS-filled).

### JavaScript modules
- `src/main.js` — bootstraps menu, scroll reveal, download state, tutorial link, year.
- `src/walkthrough/` — `walkthrough-data.js` (screen/annotation data), `annotation-renderer.js` (SVG hand-drawn overlay), `walkthrough-controller.js` (state + autoplay + a11y).
- `src/content/config.js` — release flags and canonical links (single source of truth).
- `functions/download.js` — GitHub Releases resolver; `functions/download.test.mjs` = 3 mock-tested cases.

### Public assets
- Brand: `logo-mark.svg`, `logo.svg`, `mascot.svg`
- Screenshots: 6 screens each as `.png` fallback + `.webp`; screenshots are 1280×2048 (portrait phone).
- `og-image.png`, `favicon.svg`, `sitemap.xml`, `robots.txt`, `_headers`, `_routes.json`.

---

## 2. Design strengths (keep these)
1. **Strong brand concept** — "Annotated Study Notebook": warm paper `#f7f4ec`, deep ink text, ice-blue accents, restrained handwritten margin notes. Cohesive and distinctive; not generic.
2. **Excellent typography** — Manrope variable weights with tight tracking and balanced line heights; Caveat used only as a decoration font (correct restraint).
3. **Already accessible** — skip link, `:focus-visible` rings, semantic `<details>` FAQ, labelled icon buttons, keyboard-trapped mobile menu, live region for the tour, explicit image dimensions, `prefers-reduced-motion` support throughout.
4. **High-functioning interactive tour** — one self-contained tablet frame, real screenshots, thoughtful annotation coordinates, autoplay only on explicit start.
5. **Clean technical layout** — zero extra dependencies beyond fonts and axe; raw JS, CSS in logical files (tokens/base/layout/components/walkthrough); single-purpose download Function with graceful fallback.
6. **Responsive foundation** — tested grid breakpoints, no horizontal page overflow, image scaling handled, mobile-first CSS structure (base rules before `@media`).

---

## 3. UX problems
| # | Problem | Where | Impact | Priority |
|---|---|---|---|---|
| 1 | **No hero value proposition on first screen for returning visitors** — hero explains *what* but relies on the long body paragraph; the "check the book yourself" differentiator is buried | Hero | Medium | High |
| 2 | **Primary nav is sparse & below branding** — only 3 anchors; no "Why" link though it is the site's strongest argument | Header | Medium | High |
| 3 | **CTA ambiguity** — `Download PenguinIQ AI` appears 4 times (header, hero, setup step 1, footer, final section) with identical labels; users cannot tell "download the app" vs "get the APK now" apart | Across page | Low | Medium |
| 4 | **Sticky header + backdrop blur** can render blurry on low-end Android browsers (common for this audience) | Header | Low | Medium |
| 5 | **Tour autoplay interval** fixed at 3s for all 19 steps; long captions get skim-read | Tour | Low | Low |
| 6 | **No "skip" affordance on mobile menu** beyond the outside-click; keyboard users must tab through the whole menu list | Mobile menu | Low | Low |

## 4. Visual inconsistencies
| # | Issue | Location | Priority |
|---|---|---|---|
| 1 | Hard-coded colors drift from tokens: `#1c2129` (`btn-primary:hover`, play/next hover), `#eef3f6` (wt-stage bg), `#8098a8` (deco line), `#7d94a6` (pin badge), `rgb(247 244 236 / 0.92)` header bg vs `--paper`, `rgb(255 255 255 / 0.6)` tab bg | components.css, walkthrough.css | High |
| 2 | Radius values not tokenized consistently: `26px`, `32px`, `20px`, `18px` (wt), `10px/18px/28px` (tokens) — tablet frame, stage, caption each use an ad-hoc value | walkthrough.css | Medium |
| 3 | `border-radius: 999px` used 8× where `--radius-full` token would read clearly | components.css, layout.css, walkthrough.css | Low |
| 4 | Two `hero-margin-note` sizes (1.125rem mobile / 1.375rem desktop) and two `--radius` scales (tokens `s/m/l` vs wt inline) | layout.css | Low |
| 5 | Mixed fill colors on check-list/pills: `--paper-blue` bg + `#fff` card bg vs `--paper` page bg — three near-white tones used without a documented token | layout.css, components.css | Medium |

## 5. Technical problems
| # | Issue | Detail | Priority |
|---|---|---|---|
| 1 | **Screenshot PNG fallbacks shipped and referenced** — ~2.7MB of PNGs alongside webp; `<picture>` only guards Safari/older browsers, but the PNGs still land in the bundle folder and inflate deploy | public/assets/screenshots/*.png | High |
| 2 | **All eight WOFF2 font subsets ship** (latin, latin-ext, greek, cyrillic, vietnamese) — only latin/latin-ext are used; CS/JS crypto subsetting unavailable, so ~46% of font payload is dead weight | Build output | Medium |
| 3 | **No font `display` swap strategy** — Fontsource injects `font-display: swap` by default but there is no preload of the critical latin woff2, so first paint can flash | Build | Medium |
| 4 | `scroll-behavior: smooth` on `html` plus `scroll-margin-top` is fine, but anchor jumps have no JS scroll-offset for the sticky header on very narrow screens | layout.css | Low |
| 5 | `overflow-x: hidden` on `body` masks any accidental horizontal overflow (tour tab row is intentional and correctly scrollable) | base.css | Low |
| 6 | Download hidden-iframe trick leaves a 30s DOM remnant in the page (harmless but measurable) | main.js | Low |

## 6. Mobile responsiveness issues
| # | Issue | Detail | Priority |
|---|---|---|---|
| 1 | **Inline text links are 23–25px tall** (aistudio link, social/footer links) — below the 44px touch-target guideline for a phone-only audience | components/layout/footer | High |
| 2 | Desktop primary nav links are 28–43px wide × 43px tall — under 44px height; borderline | Header | Medium |
| 3 | Hero headline `8.6vw` → at 320px ≈ 27.5px; strong but the two-line "Study from your textbook." + "Be ready for the exam." can feel cramped with the underline stroke | Hero | Low |
| 4 | Hero visual (mascot) on mobile is `min(58vw, 230px)` centered — good, but the rotated margin note can overlap the body text edge at 320px | Hero | Medium |
| 5 | `.wt-stage` height `min(44dvh, 430px)` + caption inside one frame: on very short phones the screenshot + caption + controls can exceed one screen height, requiring page scroll mid-tour | Tour | Medium |

## 7. Recommended improvements (action plan)
### Critical
- **C1.** Remove PNG screenshot fallbacks from the shipped build; keep webp only (universal since Chrome/Edge/Firefox 2018+, Safari 14+). Saves ~2.7MB deploy payload.
- **C2.** Raise touch targets to ≥44px for every inline link (setup-step external links, footer link column, hero chips).
- **C3.** Tokenize all ad-hoc colors into `tokens.css` (`--white`, `--paper-solid`, `--void-hover`, `--slate-soft`, pin/deco greys) and use variables everywhere; single source of truth.

### High
- **H1.** Add a "Why" primary nav item so the site's strongest argument is one click away; keep only one clearly-labelled download CTA per visible region.
- **H2.** Harden hero for mobile: give the headline a proper `min()` cap so it never wraps awkwardly at 320px; anchor the margin note to the mascot to prevent overlap.
- **H3.** Reduce font payload: prune non-latin Fontsource subsets (build a CSS layer import per subset) or add unicode-range scoping; preload the latin woff2.
- **H4.** Tokenize radius + shadow system; introduce `--radius-full` and align tour frame/stage/caption to the same scale.
- **H5.** Add subtle, purposeful scroll-reveal + stagger to section headings; keep reduced-motion support (already present).

### Medium
- **M1.** Add `prefers-reduced-motion` handling already present: extend to disable the tour's CSS figure-swap animation (already covered via global rule).
- **M2.** Improve tour caption pacing: bump autoplay hold to ~4s, and auto-pause on the FAQ-adjacent screens isn't needed; small copy pass.
- **M3.** Standardize section vertical rhythm: `--space` tokens exist; audit per-section `padding-block` to match a 4/6/8-step scale.
- **M4.** Header blur fallback: `@supports` gate the `backdrop-filter` so low-end devices get a solid `--paper` header.

### Low
- **L1.** `overflow-x: hidden` → move to `html` with a comment, or keep but verify with the QA harness at every redesign step (we do).
- **L2.** Drop the 30s iframe remnant to 10s; keep the hidden-frame download behaviour (verified working).
- **L3.** Add a source-map toggle off in production (already default), and add `loading="lazy"` to the mascot in hero (it is above the fold; keep `fetchpriority="high"`, no lazy).

---

## 8. Baseline QA (measured, not assumed)
Executed with a dependency-free CDP harness against real headless Chromium (cached `chromium-1255`) at **9 viewports** (320→1920 px), with `axe-core` injected:

| Check | Result |
|---|---|
| Horizontal overflow (full-page) | ✅ none at any viewport |
| Console errors / failed requests | ✅ none |
| `h1` count | ✅ exactly 1 |
| Heading order | ✅ no skips |
| axe wcag2a/aa + best-practice | ✅ 0 violations |
| Tap targets < 44px | ⚠️ inline text links (23–25px), desktop nav (43px) |
| Build | ✅ `vite build` passes (CSS 7.9KB gz, JS 6.1KB gz) |

**Known intentional overflow**: `.wt-tabs` scrolls horizontally on mobile by design (6 screen tabs in one row); confirmed not a defect.

---

## 9. Recommended visual direction (summary for Phase 2)
Keep the Annotated Study Notebook identity and enhance it:
- **No rewrite of the concept.** Refine: richer paper texture via subtle custom-property backgrounds, deeper ink contrast, consistent ice/navy/orange accent hierarchy.
- **Tighten spacing** to a documented 4/6/8 step rhythm; increase generous section padding on desktop only.
- **Elevate the hero** into a two-column layout on desktop (copy left, mascot with a soft "page" card right), and a compact, fully readable single column at 320–430px.
- **Unify all interactive surfaces** around the tokenized system (radius-full pills, 3-step shadow scale, 160–250ms ease-out motion).
- **Polish typography scale** on one axis: 0.875 / 1 / 1.125 / 1.375 / 1.75 / 2.25 / 3rem.
- **Keep the tour** as the centerpiece; refine its frame to the new radius/shadow tokens and slightly slower autoplay.

Priorities: **C1–C3 first**, then **H1–H5**, then **M1–M4**, then **L1–L3**.
