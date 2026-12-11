# Skill research — PenguinIQ AI website (Phase 0)

Researched and read in full before any website code was written, per the
master instructions. Locally pre-installed skills were also inspected:
`~/.agents/skills/` contained only `context7-mcp` and `session-handoff` —
neither is a frontend-design, responsive-design, accessibility or
browser-testing skill, so none of them were claimed or used for this build.
The three official skills below were downloaded and read instead.

## 1. Frontend Design — Anthropic

- Source: https://github.com/anthropics/skills/tree/main/skills/frontend-design
- Files read: `SKILL.md` (9,390 bytes, SHA-256
  `d91970639e9f5c37682ac7ab60094d35f1c7c1f38d731bd56396563aee10c1d3`),
  `LICENSE.txt` (Apache-2.0).
- How it is used here:
  - Design grounded in the subject: a Maharashtra HSC student's study
    notebook — warm paper, deep ink, ice-blue highlights, restrained
    handwritten margin notes (Caveat) — exactly the blueprint's
    "Annotated Study Notebook" direction, which the brief pins down and
    therefore wins over generic defaults.
  - One bold element: the interactive annotated walkthrough. Everything
    else is quiet editorial layout.
  - Typography carries personality: Manrope for all UI/body text, Caveat
    only for short margin notes, never for paragraphs or controls.
  - No templated tells: no gradient SaaS hero, no identical rounded-card
    kit everywhere, no scattered fade-up animations, no invented numbers.
  - Structural devices (step numbers, annotation numbers) only where the
    content really is a sequence: the 3-step setup and the numbered
    margin notes.

## 2. Web Design Guidelines — Vercel Labs

- Source: https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines
- Files read: `SKILL.md`, plus the bundled `references/command.md`
  (pinned snapshot, SHA-256
  `d246b026f4f29b5823a9cc857f9edf3d2507002e055e32040cadeaf3b38e0234`,
  191 lines — the full rule list).
- How it is used here: as the pre-launch review checklist for this
  codebase — semantic HTML with a skip link, `aria-label` on icon-only
  buttons, visible `:focus-visible` rings, explicit image dimensions,
  `loading="lazy"` below the fold, `prefers-reduced-motion` handling,
  `touch-action: manipulation`, 44 px targets, safe heading order with
  `scroll-margin-top`, no `transition: all`, curly quotes / proper
  ellipsis in copy, and real `<button>`/`<a>` elements throughout (the
  FAQ uses native `<details>`). Findings were fixed during Phase 6.

## 3. Playwright CLI skill — Microsoft (Playwright)

- Source: https://playwright.dev/agent-cli/skills
- Official install path followed: the skill ships inside the
  `@playwright/cli` npm package (0.1.25, Apache-2.0, Microsoft). The
  tarball was downloaded and inspected before execution: `playwright-cli.js`
  is a thin Apache-2.0 wrapper over `playwright-core` CLI tools; it spawns
  `npm view` only for a once-a-day update check (skippable with
  `NO_UPDATE_NOTIFIER=1`). No postinstall scripts, no telemetry beacons.
  (The unscoped `playwright-cli` package is deprecated in favour of
  `@playwright/cli`.)
- Files read: the bundled `SKILL.md` (497 lines) and its references —
  `running-code.md`, `request-mocking.md`, `test-generation.md`,
  `playwright-tests.md`, `session-management.md` and the rest of the
  `references/` set in the package.
- How it is used here: real browser QA with the installed headless
  Chromium — every required viewport (320×640 → 1440×900), screenshots of
  all six walkthrough screens and every annotation, keyboard/touch
  interaction checks, console-error collection, reduced-motion emulation,
  and axe accessibility runs injected into the same pages. Screenshots are
  inspected visually, not just asserted in code.

## Environment found (Phase 0)

- Node v24.23.0, npm 11.21.3.
- Firefox installed system-wide; Playwright Chromium downloaded locally
  (`~/.cache/ms-playwright`, headless shell 1255) for QA.
- Network access to GitHub/npm/raw CDNs confirmed.
- Fonts: Manrope + Caveat are not in the (currently non-public) Android
  repo, so self-hosted variable WOFF2 builds from Fontsource
  (OFL-1.1 licensed, bundled into the site build) are used instead of any
  third-party font CDN.
- GitHub API for `theSimpleCoder37/PenguinIQAI` returned 404 at research
  time (repository not public yet) — consistent with the blueprint's
  release-pending download state. The `/download` Function is built and
  mock-tested so it activates the moment the signed APK is published.
