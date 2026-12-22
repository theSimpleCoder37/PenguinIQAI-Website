import '@fontsource-variable/manrope';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource-variable/caveat';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/walkthrough.css';

import {
  RELEASE_READY,
  TUTORIAL_URL,
  CURRENT_APP_VERSION,
  CURRENT_APP_RELEASE_DATE,
  CURRENT_APP_RELEASE_DATE_ISO,
  CURRENT_APP_RELEASE_URL,
} from './content/config.js';
import { initWalkthrough } from './walkthrough/walkthrough-controller.js';

/* ---------------- Mobile menu ---------------- */
function initMenu() {
  const btn = document.querySelector('[data-menu-btn]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!btn || !menu) return;

  const focusables = () =>
    [...menu.querySelectorAll('a[href], button:not([disabled])')].filter(
      (n) => !n.hidden && n.offsetParent !== null,
    );

  function setOpen(open) {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) focusables()[0]?.focus();
  }

  btn.addEventListener('click', () => setOpen(menu.hidden));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (!menu.hidden && !event.target.closest('[data-mobile-menu]') && !event.target.closest('[data-menu-btn]')) {
      setOpen(false);
    }
  });

  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      btn.focus();
    }
    if (event.key === 'Tab') {
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

/* ---------------- Scroll reveal (subtle, JS-gated so no-JS/no-IO stays visible) ---------------- */
function initReveal() {
  const nodes = document.querySelectorAll('[data-reveal]');
  if (!nodes.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    return; // CSS default keeps everything visible; nothing to do
  }

  // Stagger the direct children of each reveal block so a section enters
  // as a short cascade instead of one flat fade. Delay is capped so long
  // lists never feel sluggish.
  nodes.forEach((n) => {
    n.classList.add('reveal-init');
    [...n.children].forEach((child, i) => {
      child.classList.add('reveal-child');
      child.style.setProperty('--reveal-i', String(Math.min(i, 6)));
    });
  });

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
  );
  nodes.forEach((n) => io.observe(n));
}

/* ---------------- Header state on scroll ---------------- */
function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  let ticking = false;
  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    header.style.setProperty('--scroll-p', String(p));
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

/* ---------------- Download state + tutorial + year ---------------- */
function initDownloadAndTutorial() {
  const linkNodes = document.querySelectorAll('[data-download-link]');
  const ready = document.querySelector('[data-download-ready]');
  if (RELEASE_READY) {
    linkNodes.forEach((node) => node.setAttribute('href', '/download'));
    if (ready) ready.hidden = false;
  }

  // Start the APK download in the background (hidden iframe) so the
  // visitor stays on this page: no new tab, no navigation away. The
  // browser shows its own native "download started" popup. Modified
  // clicks (Ctrl/Cmd/shift/middle) keep their normal new-tab behaviour,
  // and without JS the plain /download links still work as fallback.
  linkNodes.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }
      let pathname = '';
      try {
        pathname = new URL(link.href).pathname;
      } catch {
        return;
      }
      if (pathname !== '/download') return;
      event.preventDefault();
      document
        .querySelectorAll('[data-apk-download-frame]')
        .forEach((frame) => frame.remove());
      const frame = document.createElement('iframe');
      frame.setAttribute('data-apk-download-frame', '');
      frame.setAttribute('aria-hidden', 'true');
      frame.setAttribute('tabindex', '-1');
      frame.style.cssText =
        'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none';
      frame.src = '/download';
      document.body.appendChild(frame);
      window.setTimeout(() => frame.remove(), 10000);
    });
  });

  // Keep every displayed current-release label in step with config.js.
  // The same values are hardcoded in index.html so they are correct
  // before JS runs; this only re-syncs them from the single source.
  if (CURRENT_APP_VERSION && /^v\d+\.\d+(?:\.\d+)?$/i.test(CURRENT_APP_VERSION.trim())) {
    document
      .querySelectorAll('[data-current-version]')
      .forEach((node) => {
        node.textContent = CURRENT_APP_VERSION.trim();
      });
  }
  if (CURRENT_APP_RELEASE_DATE) {
    document
      .querySelectorAll('[data-current-release-date]')
      .forEach((node) => {
        node.textContent = CURRENT_APP_RELEASE_DATE;
        if (
          CURRENT_APP_RELEASE_DATE_ISO &&
          /^\d{4}-\d{2}-\d{2}$/.test(CURRENT_APP_RELEASE_DATE_ISO)
        ) {
          node.setAttribute('datetime', CURRENT_APP_RELEASE_DATE_ISO);
        }
      });
  }
  if (
    CURRENT_APP_RELEASE_URL &&
    /^https:\/\/github\.com\/theSimpleCoder37\/PenguinIQAI\/releases\/tag\/[A-Za-z0-9][A-Za-z0-9._-]*$/i.test(
      CURRENT_APP_RELEASE_URL,
    )
  ) {
    document
      .querySelectorAll('[data-current-release-link]')
      .forEach((node) => node.setAttribute('href', CURRENT_APP_RELEASE_URL));
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('download') === 'unavailable') {
    const err = document.querySelector('[data-download-error]');
    if (err) err.hidden = false;
  }

  // Tutorial button href is hardcoded in index.html so it works without
  // JS; keep it in sync with TUTORIAL_URL from config when it changes.
  if (TUTORIAL_URL && /^https:\/\//i.test(TUTORIAL_URL)) {
    const link = document.querySelector('[data-tutorial-link]');
    if (link) link.setAttribute('href', TUTORIAL_URL);
  }

  const yearNode = document.querySelector('[data-year]');
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());
}

/* ---------------- Scrollspy: highlight the nav link in view ---------------- */
function initScrollspy() {
  const ids = ['tour', 'whats-new', 'start', 'faq', 'why'];
  const links = [...document.querySelectorAll('.main-nav a, .mobile-menu a, .footer-links a')].filter(
    (a) => ids.some((id) => a.getAttribute('href') === `#${id}`),
  );
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => {
          const on = a.getAttribute('href') === `#${e.target.id}`;
          a.classList.toggle('is-active', on);
          if (a.closest('.main-nav')) {
            if (on) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
          }
        });
      }
    },
    { rootMargin: '-38% 0px -55% 0px', threshold: 0 },
  );
  ids.forEach((id) => {
    const el = document.getElementById(id);
    if (el && byId.has(id)) io.observe(el);
  });
}

/* ---------------- Sticky mobile download bar ---------------- */
function initStickyCta() {
  const bar = document.querySelector('[data-sticky-cta]');
  if (!bar) return;
  let pastHero = false;
  let atFinal = false;
  let hideTimer = null;
  function update() {
    const show = pastHero && !atFinal;
    if (show) {
      window.clearTimeout(hideTimer);
      bar.hidden = false;
      window.requestAnimationFrame(() => bar.classList.add('is-visible'));
      document.body.classList.add('has-sticky-cta');
    } else {
      bar.classList.remove('is-visible');
      document.body.classList.remove('has-sticky-cta');
      hideTimer = window.setTimeout(() => {
        if (!bar.classList.contains('is-visible')) bar.hidden = true;
      }, 600);
    }
  }
  const hero = document.querySelector('.hero');
  const finalSection = document.getElementById('download');
  if ('IntersectionObserver' in window && hero) {
    new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
        }
        update();
      },
      { threshold: 0.12 },
    ).observe(hero);
    if (finalSection) {
      new IntersectionObserver(
        (entries) => {
          atFinal = entries.some((e) => e.isIntersecting);
          update();
        },
        { threshold: 0.08 },
      ).observe(finalSection);
    }
  } else {
    window.addEventListener('scroll', () => {
      pastHero = window.scrollY > (hero ? hero.offsetHeight : 400);
      update();
    }, { passive: true });
  }
}

/* ---------------- Boot ---------------- */
initWalkthrough(document.querySelector('[data-walkthrough]'));
initMenu();
initHeader();
initScrollspy();
initStickyCta();
initReveal();
initDownloadAndTutorial();
