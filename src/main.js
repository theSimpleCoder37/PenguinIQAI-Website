import '@fontsource-variable/manrope';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/layout.css';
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

const reducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Menu sheet ---------------- */
function initMenu() {
  const btn = document.querySelector('[data-menu-btn]');
  const sheet = document.querySelector('[data-mobile-menu]');
  if (!btn || !sheet) return;
  const closeBtn = sheet.querySelector('[data-menu-close]');
  const focusables = () =>
    [...sheet.querySelectorAll('a[href], button:not([disabled])')].filter(
      (n) => n.offsetParent !== null,
    );

  function setOpen(open) {
    sheet.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    if (open) closeBtn?.focus();
    else btn.focus();
  }

  btn.addEventListener('click', () => setOpen(sheet.hidden));
  closeBtn?.addEventListener('click', () => setOpen(false));

  // Any navigation inside the sheet closes it, so you can never get stuck.
  sheet.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  sheet.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (event.key !== 'Tab') return;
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
  });

  window.matchMedia('(min-width: 60rem)').addEventListener('change', (e) => {
    if (e.matches && !sheet.hidden) {
      sheet.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    }
  });
}

/* ---------------- Header + scrollspy ---------------- */
function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const links = [...document.querySelectorAll('.desktop-nav a')];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  let ticking = false;
  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 4);
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();

  if (!('IntersectionObserver' in window) || !sections.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = `#${entry.target.id}`;
        links.forEach((a) => {
          if (a.getAttribute('href') === id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      }
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
  );
  sections.forEach((s) => io.observe(s));
}

/* ---------------- Scroll reveal ---------------- */
function initReveal() {
  const nodes = document.querySelectorAll('[data-reveal]');
  if (!nodes.length || reducedMotion() || !('IntersectionObserver' in window)) return;
  nodes.forEach((n) => n.classList.add('reveal-init'));
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -4% 0px' },
  );
  nodes.forEach((n) => io.observe(n));
}

/* ---------------- Download, release sync, year ---------------- */
function initDownloadAndTutorial() {
  const linkNodes = document.querySelectorAll('[data-download-link]');
  if (RELEASE_READY) {
    linkNodes.forEach((node) => node.setAttribute('href', '/download'));
  }

  // Keep the visitor on the page: start the APK download in a hidden iframe.
  linkNodes.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      let pathname = '';
      try {
        pathname = new URL(link.href).pathname;
      } catch {
        return;
      }
      if (pathname !== '/download') return;
      event.preventDefault();
      document.querySelectorAll('[data-apk-download-frame]').forEach((f) => f.remove());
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

  if (CURRENT_APP_VERSION && /^v\d+\.\d+(?:\.\d+)?$/i.test(CURRENT_APP_VERSION.trim())) {
    document.querySelectorAll('[data-current-version]').forEach((node) => {
      node.textContent = CURRENT_APP_VERSION.trim();
    });
  }
  if (CURRENT_APP_RELEASE_DATE) {
    document.querySelectorAll('[data-current-release-date]').forEach((node) => {
      node.textContent = CURRENT_APP_RELEASE_DATE;
      if (CURRENT_APP_RELEASE_DATE_ISO && /^\d{4}-\d{2}-\d{2}$/.test(CURRENT_APP_RELEASE_DATE_ISO)) {
        node.setAttribute('datetime', CURRENT_APP_RELEASE_DATE_ISO);
      }
    });
  }
  if (
    CURRENT_APP_RELEASE_URL &&
    /^https:\/\/github\.com\/theSimpleCoder37\/PenguinIQAI\/releases\/tag\/[A-Za-z0-9][A-Za-z0-9._-]*$/i.test(CURRENT_APP_RELEASE_URL)
  ) {
    document.querySelectorAll('[data-current-release-link]').forEach((node) => {
      node.setAttribute('href', CURRENT_APP_RELEASE_URL);
    });
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('download') === 'unavailable') {
    const err = document.querySelector('[data-download-error]');
    if (err) err.hidden = false;
  }

  if (TUTORIAL_URL && /^https:\/\//i.test(TUTORIAL_URL)) {
    const link = document.querySelector('[data-tutorial-link]');
    if (link) link.setAttribute('href', TUTORIAL_URL);
  }

  const yearNode = document.querySelector('[data-year]');
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());
}

/* ---------------- Boot ---------------- */
initWalkthrough(document.querySelector('[data-walkthrough]'));
initMenu();
initHeader();
initReveal();
initDownloadAndTutorial();
