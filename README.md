# PenguinIQ AI — Website

The official website for **PenguinIQ AI**: *Your textbook. Your AI study companion.*

A mobile-first, single-page site for Maharashtra HSC Class 11 Science students,
built around “The Annotated Study Notebook” — warm paper, deep ink, ice-blue
highlights, restrained handwritten margin notes and the original PenguinIQ AI
penguin artwork. Its centrepiece is a self-contained app tour: one tablet
frame holding a real app screenshot with hand-drawn SVG annotations
(“Guided Margin Notes”) and its explanation docked inside the same frame —
no separate card, no scrolling between preview and explanation.

All copy is simple English first, with light Hinglish only where it sounds
natural for students (feature names stay English). Short sentences, no em
dashes in user-facing text, no language toggle.

Stack: **Vite + vanilla JavaScript + modern CSS**. No React, no UI library, no
tracking scripts. One Cloudflare Pages Function (`/download`) is included but
stays in its honest release-pending fallback until the first signed APK is
published by the separate release workflow.

## Quick start

```bash
npm install
npm run dev        # local dev server (http://127.0.0.1:5173)
npm run build      # production build into dist/
npm run preview    # serve the production build locally
```

Requires Node 18+ (developed on Node 24). The site runs fully locally — no
GitHub or Cloudflare account is needed to develop or test it.

## Configuration (edit these two values later)

All visitor-facing configuration lives in **`src/content/config.js`**:

| Setting | Where | Notes |
| --- | --- | --- |
| `TUTORIAL_URL` | `src/content/config.js` | YouTube “get a free Gemini key” tutorial (live now, mirrored in `index.html`). If the video changes, update both places. |
| `RELEASE_READY` | `src/content/config.js` | `true` since v1.0 was published. Download buttons point to `/download`, which always resolves the latest stable release's APK. |
| `EXPECTED_APK_ASSET_NAME` | `src/content/config.js` **and** Cloudflare env var `EXPECTED_APK_ASSET_NAME` in `functions/download.js` | Preferred signed-APK filename on GitHub Releases (default `PenguinIQAI-v1.0.apk`). The `/download` Function always resolves the **latest** stable release: it uses this exact asset when present, otherwise the release's single non-debug `.apk`, and redirects straight to the file so the download starts immediately. |

Never put secrets, API keys, keystores or tokens in this repository. The
website never asks for a visitor’s Gemini key — keys belong only inside the
PenguinIQ AI app, on the student’s phone.

## The `/download` Cloudflare Pages Function

`functions/download.js` handles `GET /download`:

1. Fetches `https://api.github.com/repos/theSimpleCoder37/PenguinIQAI/releases/latest`
   (public, no token), up to 2 attempts with a 4-second timeout each.
2. Validates the release is published, not a draft, not a prerelease.
3. Picks the asset named `EXPECTED_APK_ASSET_NAME` (env var overrides the
   default) when present; otherwise the release's single non-debug `.apk`
   asset. Several candidate APKs with no preferred match fall back safely
   instead of guessing.
4. Validates the asset URL is HTTPS on `github.com` under this repo’s
   `/releases/download/` path, then `302`-redirects to it. The APK is never
   proxied through the Function.
5. On **any** API failure (rate limit, down, timeout, non-2xx, invalid
   JSON, no release, missing/mismatched asset, unexpected host) it
   redirects to `KNOWN_APK_URL` in `functions/download.js`: the direct
   file URL of the current release. The visitor always lands on a direct
   APK download and never on the Releases page. All redirects are
   `Cache-Control: no-store`, so every click resolves the newest release
   fresh. (GitHub's unauthenticated API rate limit can be flaky from
   shared egress IPs, which is why this fallback exists: bump
   `KNOWN_APK_URL` when a newer release becomes the default.)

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
- `/download` Function: 6/6 mocked-response tests pass.
- Production build succeeds; `dist/` verified via `vite preview`.

## Deployment (live)

1. GitHub: `theSimpleCoder37/PenguinIQAI-Website`, branch `main`.
2. Cloudflare Pages project `penguiniq` (Git-connected): build command
   `npm run build`, output `dist`. Live at `https://penguiniq.pages.dev`;
   every push to `main` auto-deploys.
3. First signed APK (v1.0, `PenguinIQAI-v1.0.apk`) is published on the app
   repo and `RELEASE_READY = true`; the download section shows the live
   download buttons. The Function always resolves the latest stable
   release, so later APK releases need **no** website change: the download
   button keeps pointing at the newest APK file and the browser downloads
   it directly. If a custom domain is added later, update
   `public/sitemap.xml` and the canonical URL in `index.html`.
5. The YouTube tutorial is live: `TUTORIAL_URL` in `src/content/config.js`
   (mirrored in `index.html` setup step 2). If the video ever changes,
   update both and rebuild.

No APK, keystore or other signing material is present in this repository.
