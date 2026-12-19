# REDESIGN_SUMMARY.md
**PenguinIQ AI website - premium redesign summary**
Branch: `redesign/premium-website-transformation` · Date: 2026-12-16

## Design direction
Preserved the existing "Annotated Study Notebook" brand identity (warm
paper, deep ink, ice-blue highlights, restrained Caveat margin notes) and
refined it toward a premium, minimal, intentional feel. No rewrite of the
concept, no generic template aesthetics, no new dependencies.

## Design system (Phase 3)
- Colors: every colour is now a token in `src/styles/tokens.css`. Ad-hoc
  values removed from base/components/layout/walkthrough CSS. Ember accent
  darkened `#c8501b` to `#b04014` so ember-on-paper passes WCAG AA (5.32:1,
  was 4.14:1).
- Typography: unified fluid scale (`--text-xs` - `--text-h1`); Manrope for
  UI/body, Caveat only for short handwritten notes; `--text-h1` clamps to
  18ch balance so the hero never crowds small screens.
- Spacing: `--space-1`..`--space-6` rhythm applied to every section
  (4/6/8-step scale), stacked sections share one rhythm.
- Shape: `--radius-s/m/l/full` tokenized; all ad-hoc radii (26px, 32px,
  20px...) replaced.
- Elevation: `--shadow-s/m/frame/device` scale replaces inline shadows.
- Motion: `--dur-fast/base/slow` + `--ease-out` used consistently, all
  transforms still honour `prefers-reduced-motion`.

## Mobile-first redesign (Phase 4)
- All viewports 320 to 1920 tested in a real browser.
- Every interactive element is at least 44px tall (inline prose links,
  nav links, footer links were 23-43px before; now 0 undersized targets).
- Hero headline capped and balanced; margin note hidden only under 320-374px
  to prevent overlap; chips tightened.
- Header blur gated behind `@supports` so low-end devices get a solid
  header instead of an expensive blur.
- `overflow-x: clip` on body guards against accidental overflow while
  still allowing QA measurement (was `hidden`, masking issues).

## Page-by-page work (Phase 5)
- Hero: clearer hierarchy, balanced headline, preserved CTAs, chips,
  mascot and margin note.
- New "What you get" benefits section between hero and "Why" for an
  immediate three-part value summary on first screen (benefit marks
  numbered 1-3; 3-column on tablet/desktop).
- "Why": preserved problems + solutions; visual rhythm improved.
- Tour: webp-only screenshots (picture wrapper and 2.7MB of PNG fallbacks
  removed); frame/caption now share the token radius/shadow system;
  annotation overlay unchanged and fully working.
- Setup, FAQ, Final, Footer: tokenized colours/radii, 44px link targets,
  FAQ rows get more breathing room on desktop.
- Added "How it works" item to desktop and mobile nav (points at `#why`).

## Micro-interactions (Phase 6)
- Kept the existing scroll reveal, sticky header, FAQ disclosure, mobile
  menu, and the full interactive tour (19 steps) - all verified working.
- No new distracting motion; all animation durations tokenized and
  reduced-motion-safe.

## Performance, accessibility & SEO (Phase 8)
- Fonts: latin-fonts-only Vite plugin - only Manrope + Caveat latin
  subsets ship (8 woff2 files -> 2); CSS gzip 7.9KB -> 5.05KB.
- Images: PNG fallbacks removed, webp screenshots only.
- Accessibility: 0 axe violations at all 9 viewports; skip link, focus
  rings, semantic details, aria-live tour region, focus-trapped menu.
- SEO: all meta/OG/Twitter tags, sitemap, robots and _headers preserved
  and unchanged.

## Files modified
- index.html (benefits section, nav, hero/links polish)
- src/styles/tokens.css (expanded token system)
- src/styles/base.css (clip, token refs)
- src/styles/components.css (benefits, token refs, radius-full)
- src/styles/layout.css (header blur gate, hero clamp, 44px targets,
  section rhythm, benefit grid)
- src/styles/walkthrough.css (token refs, img-only selector)
- src/walkthrough/walkthrough-controller.js (webp-only, img not picture)
- src/main.js (iframe cleanup 30s -> 10s)
- vite.config.js (latin-fonts-only plugin)
- public/assets/screenshots/*.png removed (6 files)

## Deliverables
- WEBSITE_AUDIT.md, REDESIGN_SUMMARY.md, TEST_REPORT.md
  (also copied to /home/rehan/REDELIVERY/)
- Work is on branch `redesign/premium-website-transformation`, committed.
- No deployment, no merge to main (awaiting approval).

## Premium refinement — 2026-12-19

This pass builds directly on the approved Notebook direction rather than
replacing it. All existing content, download flow, tour behaviour, and
the Cloudflare Function were preserved.

### Mobile-first completion
- The hero mascot now appears on phones (smaller, below the copy)
  instead of being hidden below 480px, so the brand personality is
  present on the primary mobile canvas.
- A sticky mobile download bar appears after the hero, hides when the
  final download section is reached, respects safe-area insets, and
  stays hidden without JavaScript.
- The tour stage is slightly taller on mobile and now supports
  horizontal swipe navigation in addition to Back/Next, tabs, Play,
  and keyboard controls.

### Desktop / tablet enhancement
- The footer becomes a two-column composition on wider screens.
- The Why section has a subtle paper-to-belly wash for a calmer
  transition between editorial sections.
- Setup steps now sit on a quiet vertical thread behind their numbers.
- Tour tabs fade at the right edge to hint horizontal scrolling.
- A desktop-only keyboard hint documents arrow-key tour navigation.

### Motion and micro-interactions
- Header now shows a scroll-progress hairline and active-section
  underline through scrollspy.
- Buttons gain a tactile pressed scale and stronger focus motion.
- FAQ uses progressive `::details-content` height animation where the
  browser supports it; unsupported browsers keep the native toggle.
- Distracting mascot-ring rotation was removed.
- Remaining hard-coded tablet radii, shadows, and brand alpha colours
  were moved into design tokens.
- Paragraphs use `text-wrap: pretty` to reduce orphan lines.

### Verification
- Production build passes.
- Download Function tests: 9/9 pass.
- Browser QA at 320, 390, 768, and 1440 widths: no horizontal overflow,
  no console errors, one `h1`, and no visible tap targets under 44px.
- Mobile menu, tour Next step, FAQ open, scroll progress, and sticky
  CTA were exercised in a real Chromium session.
- axe-core reported no WCAG violations on mobile or desktop.

## Tablet tour alignment + site polish — 2026-12-19

### Tour positions (measured, not guessed)
- OCR (tesseract) bounding boxes plus pixel-band scans measured every
  annotated element on all six 1280x2048 screenshots: home card titles
  (y 390-449 / 537-596 / 685-744), the Answer Maker pill header, the
  projectile diagram ink (y 770-1249), the S1-S6 source row
  (y 1412-1433 / 1477-1492), the Learner Buddy question bubble
  (y 320-346), the chloroplast diagram labels (y 676-1154), the
  Hinglish chip (y 1954-1973), the Exercise header and Total-marks line
  (y 320-343 / 414-433), the Replace-paper band (y 1900-1999), the
  Settings Gemini key / Today's usage / Theme / Get-a-free-key rows,
  and the About headings and social-icon band (y 1050-1089).
- Compared with the old coordinates, arrows were landing 70-470px
  away from the element they describe (e.g. Home targets were 174-180px
  off, Exercise marks 430px off, Settings "Get a free key" 473px off,
  Buddy diagram 303px off). All 19 targets, pins, and marks were moved
  onto the measured elements, and the Home deco underline now sits on
  the footer-note band.
- Browser invariant verified: stage, screenshot, and SVG overlay boxes
  coincide exactly, and the screenshot uses `object-fit: fill` so the
  image can never drift from the overlay under a differently-proportioned
  stage box.

### Tablet preview polish
- Bezel changed from a flat fill to a subtle panel gradient with a
  hairline border; the screenshot stage gained a quiet inner ring.
- Caption gained a hairline border so it reads as a deliberate card
  inside the frame.
- Annotation pins enlarged (r 37 -> 48, number 44px -> 58px), arrowhead
  and target dot enlarged, so they stay legible on a phone-sized stage.
- The scrolled header now carries a soft shadow, and the hero mascot
  card uses the deeper frame shadow for a more composed finish.

### Impeccable setup
- Impeccable installed project-scoped for OpenCode (`.opencode/`),
  design checks (hooks) enabled (`.impeccable/config.json`, local
  consent in gitignored `config.local.json`), and `PRODUCT.md`
  captured from confirmed answers (Class 11 Science students,
  textbook-first positioning, free/BYOK/Android constraints).
- `impeccable doctor --json` reported no findings; the design
  detector reported no issues on the changed UI files.

## Logo, borders and animation polish — 2026-12-19

### Logo (the square-box problem)
- The logo-mark artwork has a full-bleed square background with sharp
  corners and was rendered at 36px with no rounding, so it read as a
  hard square sticker in the header. It is now presented as a rounded
  app tile: 24% corner radius, `object-fit: cover`, a 1px hairline
  border and a whisper shadow. Browser pixel checks confirm the
  corners now show the paper colour instead of the artwork square.
- All four brand SVGs carried a ~39.6 KB C2PA provenance metadata
  block. It was stripped (paths verified unchanged, XML validated):
  logo-mark 117 KB -> 78 KB, mascot 53 KB -> 14 KB. Visuals are
  pixel-identical; the metadata lives in version-history of the repo
  if it is ever needed again, and the app's own About screen keeps
  its open-source claims visible to students.

### Borders
- Removed the one-sided ember bar on the privacy note (a full-border +
  inset-shadow version was also rejected during review): it is now a
  calm full 1px border with even corners, no shadow.
- The hero mascot dashed outline ring became a soft solid halo with a
  faint ice wash, so it no longer reads as a cut-line.

### Animation polish
- Mascot float amplitude reduced (10px -> 6px) so it feels like a
  gentle breathe rather than a bobble; brand hover rotation softened
  (-8deg -> -4deg).
- Restored the subject-pill hover lift that had been accidentally
  dropped in an earlier edit.
- Fixed two accessibility details found by a mid-scroll axe pass:
  the sticky download bar is now a labelled region landmark, and the
  tour Play/Pause button's accessible name again matches its visible
  text.

### Verification
- Build passes; download-function tests 9/9.
- axe-core: 0 violations at top and mid-scroll on mobile and desktop
  (the sticky bar only becomes visible mid-scroll, so both states
  were checked explicitly).
- Impeccable detector on changed files: no findings.
- Logo corner pixels measured before/after in Chromium screenshots;
  tour Next-step, overflow, and tap-target checks re-run clean.
