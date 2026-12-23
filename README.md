# PenguinIQ AI — Website

The official website for **PenguinIQ AI**: *Your textbook. Your AI study companion.*

A mobile-first, single-page site for Maharashtra HSC Class 11 Science students,
built on a "marked textbook" system: warm paper, pine ink, one teal study
accent, a correction red used only for source marks, Instrument Serif display
type against Manrope body text, and a monospace face reserved for indexes,
counts and labels. Every section is a spread — a ruled heading with a chapter
index, then the content — not a stack of cards.

The centrepiece is a self-contained app tour: one plate holding a real app
screenshot at its exact 1280 × 2048 ratio with hand-drawn SVG annotations
("Guided Margin Notes") and its notes column beside it, with a single linear
path through all 19 steps.

Stack: **Vite + vanilla JavaScript + modern CSS**. No React, no UI library,
no tracking scripts. One Cloudflare Pages Function (`/download`) resolves the
latest stable APK from GitHub Releases on every click. The release shown on
the page is **v1.1.0** (22 December 2026); see `CURRENT_APP_*` in
`src/content/config.js` for the single source of truth.

## Quick start

```bash
npm install
npm run dev        # local dev server (http://127.0.0.1:5173)
npm run build      # production build into dist/
npm run preview    # serve the production build locally
```

Requires Node 18+. The site runs fully locally — no GitHub or Cloudflare
account is needed to develop or test it.

## Design system

| Area | Where | Notes |
| --- | --- | --- |
| Tokens | `src/styles/tokens.css` | Every colour, type step, spacing step, radius, shadow and motion value. Nothing outside this file hard-codes a colour. |
| Base | `src/styles/base.css` | Reset, type scale, focus rings, reveal primitives, reduced-motion handling. |
| Components | `src/styles/components.css` | Squared buttons, text links, chapter headers (`.section-head-top`), plates, margin notes, source chips. |
| Layout | `src/styles/layout.css` | Header, hero, tools, why, release, setup, FAQ, download, footer. |
| Tour | `src/styles/walkthrough.css` | Plate, tabs, annotation layer, notes column and controls. |

Design rules worth keeping: geometry is square (3–8px radii, no pills); the
only deep shadow belongs to the hero app plate; teal is the interactive and
annotation colour, correction red is reserved for source marks; depth comes
from hairlines and ruled rows, never cards inside cards; no gradient or glow
backgrounds; three type families with strict jobs (serif display, Manrope
body, monospace labels), never used decoratively.

## Navigation and interaction

- **Header**: sticky, transparent over paper, gains a hairline once scrolled.
  Desktop shows five inline links plus one Download button. On mobile only the
  brand and a round menu button remain.
- **Menu sheet** (`data-mobile-menu`): a full-screen sheet moved to the end of
  `<body>` (not inside the header, because the header's `backdrop-filter`
  would become the containing block for `position: fixed`). It always shows a
  visible **Close** button, closes on Escape, on any in-sheet navigation, and
  traps focus. There is no ambiguous "hamburger again" exit.
- **No bottom download dock.** It was removed: it covered content, sat above
  the fold without an obvious dismiss, and duplicated the header CTA.
- **Tour keyboard**: arrow keys work while the tour is on screen even if focus
  sits on `<body>`; Home/End jump to the first/last step.
- **Scroll stability**: the tour only scrolls its own tab rail. It never calls
  `scrollIntoView`, which previously scrolled the whole page and produced the
  "site jumps to the top" bug.

## Project structure

```text
PenguinIQAI-Website/
├── index.html                  # all sections and copy (source of truth)
├── public/
│   ├── _routes.json            # Cloudflare: only /download hits the Function
│   ├── favicon.svg / og-image.png / robots.txt / sitemap.xml
│   └── assets/
│       ├── brand/              # logo mark + mascot SVGs
│       ├── screenshots/        # 01–06 real app screenshots (.webp)
│       └── fonts/              # OFL licence texts
├── src/
│   ├── main.js                 # menu, header, reveal, download + version sync
│   ├── content/config.js       # tutorial URL, release flag, version constants
│   ├── walkthrough/            # tour data, annotation renderer, controller
│   └── styles/                 # tokens, base, components, layout, walkthrough
├── functions/download.js       # Cloudflare Pages Function (/download)
└── functions/download.test.mjs # mocked-response tests
```

## Configuration (edit these two values later)

All visitor-facing configuration lives in **`src/content/config.js`**:

| Setting | Where | Notes |
| --- | --- | --- |
| `TUTORIAL_URL` | `src/content/config.js` | YouTube “get a free Gemini key” tutorial (live now, mirrored in `index.html`). If the video changes, update both places. |
| `RELEASE_READY` | `src/content/config.js` | `true` since v1.0 was published. Download buttons point to `/download`, which always resolves the latest stable release's APK. |
| `CURRENT_APP_VERSION` / `CURRENT_APP_RELEASE_DATE` / `CURRENT_APP_RELEASE_URL` | `src/content/config.js` | Displayed current release (v1.1.0, 22 December 2026). The download itself resolves live, but the hero pill, version stat, "What's new" changelog, FAQ and download section copy are hand-written in `index.html`; `main.js` syncs them from these constants. Bump all three (plus the hardcoded `index.html` text and `KNOWN_APK_URL` in `functions/download.js`) for each new app release. |
| `EXPECTED_APK_ASSET_NAME` | `src/content/config.js` (empty by default) **and** optional Cloudflare env var `EXPECTED_APK_ASSET_NAME` in `functions/download.js` | Optional preferred signed-APK filename on GitHub Releases. Empty (normal) means the `/download` Function always resolves the **latest** stable release live and serves its single non-debug `.apk` — a new app release needs no website change. If the Cloudflare env var is still set to an old filename like `PenguinIQAI-v1.0.apk`, delete it; a stale name now degrades to the newest single APK instead of pinning the old file. |

Never put secrets, API keys, keystores or tokens in this repository. The
website never asks for a visitor’s Gemini key — keys belong only inside the
PenguinIQ AI app, on the student’s phone.

## The `/download` Cloudflare Pages Function

`functions/download.js` handles `GET /download`. It resolves the newest
stable release on every click, trying these routes in order:

1. **GitHub API:** fetches
   `https://api.github.com/repos/theSimpleCoder37/PenguinIQAI/releases/latest`
   (public, no token), up to 2 attempts with a 4-second timeout each,
   validates the release is published (not a draft, not a prerelease),
   and picks the release's single non-debug `.apk` asset — or the asset
   named by `EXPECTED_APK_ASSET_NAME` when that optional env var is set
   and present. Several candidate APKs with no preferred match are not
   guessed between.
2. **github.com HTML discovery:** if the API cannot answer, it reads the
   latest tag from the redirect of
   `https://github.com/theSimpleCoder37/PenguinIQAI/releases/latest`
   (to `/releases/tag/<tag>`), then lists that release's assets from
   `/releases/expanded_assets/<tag>` and applies the same selection.
   This matters because GitHub's unauthenticated API rate limit is
   routinely exhausted from Cloudflare's shared egress IPs — that was
   the bug that kept serving the old APK after v1.1.0 shipped. Plain
   github.com pages are not subject to that API limit.
3. **Last resort only:** if GitHub cannot be reached by either route, it
   redirects to `KNOWN_APK_URL` in `functions/download.js` (the last
   known good APK; bump it when a newer release becomes current).

Every chosen URL is validated (HTTPS on `github.com` under this repo's
`/releases/download/` path) and returned as `302`; the APK is never
proxied through the Function, and the visitor never lands on the
Releases page. All redirects are `Cache-Control: no-store`, so every
click resolves the newest release fresh.

Test the Function logic locally (mocked GitHub responses — success, missing
asset, API 404, network failure, evil-host URL, draft release):

```bash
npm run test:function
```

`public/_routes.json` restricts Function invocation to `/download` only;
all other paths stay static.

## Project structure

```text
PenguinIQAI-Website/
├── index.html                  # all sections + Hinglish-English copy (source of truth)
├── public/
│   ├── _routes.json            # Cloudflare: only /download hits the Function
│   ├── favicon.svg             # PenguinIQ AI logo mark
│   ├── og-image.png            # 1200×630 social preview
│   ├── robots.txt / sitemap.xml
│   └── assets/
│       ├── brand/              # logo + mascot SVGs (copied from staging)
│       ├── screenshots/        # 01–06 screenshots (.png + .webp)
│       └── fonts/              # OFL licence texts for self-hosted fonts
├── src/
│   ├── main.js                 # menu, scroll-reveal, download/tutorial state
│   ├── content/
│   │   └── config.js           # ← tutorial URL, release flag, APK filename
│   ├── walkthrough/
│   │   ├── walkthrough-data.js # screens + measured annotation coordinates
│   │   ├── annotation-renderer.js
│   │   └── walkthrough-controller.js
│   └── styles/                 # tokens, base, layout, components, walkthrough
├── functions/download.js       # Cloudflare Pages Function (/download)
├── functions/download.test.mjs # mocked-response tests
└── docs/skill-research.md      # skills researched in Phase 0 + how they were used
```

Source assets were copied from the staging folder
`PenguinIQAI-Website-Assets/` — the staging folder itself is untouched and the
site never depends on it at runtime. Screenshots ship as WebP (with PNG
fallback via `<picture>`); the originals are never modified and annotations
are separate SVG overlays (`viewBox="0 0 1280 2048"`), never baked in.

## Content & language

Copy is simple English as the primary language, with occasional natural
Hinglish where it reads better for students (e.g. describing the app's own
Hinglish mode). It lives directly in `index.html`, and tour annotation copy
lives beside its coordinates in `src/walkthrough/walkthrough-data.js`. No
em dashes in user-facing copy. There is deliberately no language toggle:
one voice, everywhere, kept short.

Page structure (short on purpose): hero → problem + solution (no comparison
table) → app tour → three-step setup (with subjects as pills) → FAQ → one
merged community + download finale. There is no separate “tools” section —
the tour shows all three tools in action.

To change an annotation’s target: measure the element centre in the
1280×2048 screenshot, then edit `target` / `pin` / `mark` for that
annotation. Re-check visually at mobile and desktop widths.

## Fonts

Manrope (body/UI) and Caveat (margin notes only) are self-hosted variable
WOFF2 via Fontsource packages (OFL-1.1; licence texts in
`public/assets/fonts/`). No third-party font CDN is contacted at runtime.

## QA performed for this build

- All eight required viewports (320×640 → 1440×900): no horizontal overflow
  (`scrollWidth == innerWidth` at each).
- All six walkthrough screens and every annotation inspected visually at
  desktop and mobile widths; arrows re-measured against grid overlays of the
  originals after fixes.
- Walkthrough: tab/annotation/screen controls by mouse, touch-sized targets
  and keyboard (`←`/`→` notes, `Alt+←/→` screens, `Home`/`End`); autoplay
  starts only from the explicit play button, advances every 8 s, and pauses
  on hover/focus/interaction/hidden tab; disabled entirely under
  `prefers-reduced-motion` (verified with reduced-motion emulation).
- Tour is one self-contained tablet frame: screenshot + caption docked
  inside it (below on mobile, beside on desktop). One linear path through
  all 19 steps with Back / Next step, a progress bar with a step counter,
  screen tabs for jumping, and a Play / Pause / Watch again toggle that
  auto-advances every 3 seconds and ends in a completion state. Verified
  with real mouse and keyboard input at 320px, 390px and 1440px, including
  pause/resume/restart and reduced-motion (autoplay disabled with a note).
- FAQ (`<details>`), mobile menu (Escape/outside-click/focus return),
  anchors, external links (`rel="noopener noreferrer"`).
- axe-core: **0 violations** (desktop; mobile fixes applied for the same
  two findings). No console errors, no failed resources in dev or preview.
- `/download` Function: 12/12 mocked-response tests pass (including
  regression tests for the API-rate-limit and stale-filename cases).
- Production build succeeds; `dist/` verified via `vite preview`.

## Deployment (live)

1. GitHub: `theSimpleCoder37/PenguinIQAI-Website`, branch `main`.
2. Cloudflare Pages project `penguiniq` (Git-connected): build command
   `npm run build`, output `dist`. Live at `https://penguiniq.pages.dev`;
   every push to `main` auto-deploys.
3. Signed APKs are published on the app repo and `RELEASE_READY = true`;
   the download section shows the live download buttons. The Function
   always resolves the latest stable release dynamically (GitHub API,
   then github.com HTML discovery, then the last-known-good fallback),
   so later APK releases need **no** website change: the download button
   keeps pointing at the newest APK file and the browser downloads it
   directly. One-time check in Cloudflare: if the env var
   `EXPECTED_APK_ASSET_NAME` is still set to an old filename (e.g.
   `PenguinIQAI-v1.0.apk`), delete it. If a custom domain is added later, update
   `public/sitemap.xml` and the canonical URL in `index.html`.
5. The YouTube tutorial is live: `TUTORIAL_URL` in `src/content/config.js`
   (mirrored in `index.html` setup step 2). If the video ever changes,
   update both and rebuild.

No APK, keystore or other signing material is present in this repository.
