import { SCREENS } from './walkthrough-data.js';
import { buildOverlay } from './annotation-renderer.js';

const AUTOPLAY_MS = 3000;
const reducedMotionQuery = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Self-contained app tour.
 *
 * One linear path through every annotation on every screen (19 steps):
 * Home 1-3, Answer Maker 1-3, Learner Buddy 1-3, Exercise Maker 1-3,
 * Settings 1-4, About 1-3. One obvious way forward ("Next step"), one way
 * back ("Back"), and one Play/Pause/Watch again toggle. Screen tabs above
 * the tablet jump straight to a screen. Everything (screenshot, arrows,
 * explanation, progress, controls) lives inside or directly around the
 * single tablet frame, so nobody scrolls between preview and explanation.
 *
 * Autoplay starts only from the explicit Play button, never moves on its
 * own, pauses on manual navigation or when the tab is hidden, and is
 * disabled entirely for reduced-motion visitors. At the end of the tour a
 * completion state offers "Watch again".
 */
export function initWalkthrough(root) {
  if (!root) return;
  const reducedMotion = reducedMotionQuery();

  const stage = root.querySelector('[data-wt-stage]');
  const tabsWrap = root.querySelector('[data-wt-tabs]');
  const panelKicker = root.querySelector('[data-wt-kicker]');
  const panelTitle = root.querySelector('[data-wt-title]');
  const panelBody = root.querySelector('[data-wt-body]');
  const stepLabel = root.querySelector('[data-wt-step-label]');
  const progressBar = root.querySelector('[data-wt-progress-bar]');
  const panel = root.querySelector('[data-wt-caption]');
  const live = root.querySelector('[data-wt-live]');
  const prevBtn = root.querySelector('[data-wt-prev]');
  const nextBtn = root.querySelector('[data-wt-next]');
  const playBtn = root.querySelector('[data-wt-play]');
  const motionNote = root.querySelector('[data-wt-motion-note]');

  // Flattened global step list: [{screen, ann}, ...] across all screens.
  const steps = [];
  SCREENS.forEach((screen, si) => {
    screen.annotations.forEach((_, ai) => steps.push({ screen: si, ann: ai }));
  });
  const TOTAL = steps.length;

  const state = { step: 0, playing: false, finished: false, timer: null };

  // ---- One untouched screenshot + SVG overlay per screen -----------------
  const figures = SCREENS.map((screen, si) => {
    const fig = document.createElement('figure');
    fig.className = 'wt-figure';
    fig.dataset.screen = screen.id;
    fig.hidden = si !== 0;

    // WebP only: the site targets Android 8.0+ (Chrome 58+), and every
    // browser in that range supports WebP. Dropping the PNG fallbacks
    // saved ~2.7MB of dead payload (WEBSITE_AUDIT.md C1).
    const img = document.createElement('img');
    img.src = `/assets/screenshots/${screen.file}.webp`;
    img.type = 'image/webp';
    img.alt = screen.alt;
    img.width = 1280;
    img.height = 2048;
    img.decoding = 'async';
    img.loading = si === 0 ? 'eager' : 'lazy';
    if (si === 0) img.setAttribute('fetchpriority', 'high');
    const { svg, setActive } = buildOverlay(screen, { reducedMotion });
    fig.append(img, svg);
    stage.appendChild(fig);
    return { fig, img, setActive };
  });

  // ---- Screen tabs (jump straight to any screen) -------------------------
  const tabButtons = SCREENS.map((screen, si) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wt-tab';
    btn.setAttribute('aria-pressed', String(si === 0));
    btn.dataset.wtTab = String(si);
    btn.textContent = screen.tab;
    btn.addEventListener('click', () => {
      stopTour();
      goToStep(steps.findIndex((s) => s.screen === si));
    });
    tabsWrap.appendChild(btn);
    return btn;
  });

  // ---- Rendering ---------------------------------------------------------
  function render(announce = true) {
    const { screen: si, ann: ai } = steps[state.step];
    const screen = SCREENS[si];
    const ann = screen.annotations[ai];

    figures.forEach((f, i) => {
      f.fig.hidden = i !== si;
    });
    let activeTab = null;
    tabButtons.forEach((btn, i) => {
      const selected = i === si && !state.finished;
      btn.setAttribute('aria-pressed', String(i === si));
      btn.classList.toggle('is-active', selected);
      if (selected) activeTab = btn;
    });

    // On phones the tab rail scrolls sideways; move only the rail itself.
    // (Never call scrollIntoView here: it also scrolls the page vertically,
    // which made the site jump while the tour was playing.)
    if (activeTab && tabsWrap) {
      const tabRect = activeTab.getBoundingClientRect();
      const wrapRect = tabsWrap.getBoundingClientRect();
      if (tabRect.right > wrapRect.right - 12 || tabRect.left < wrapRect.left) {
        tabsWrap.scrollTo({
          left: tabsWrap.scrollLeft + (tabRect.left - wrapRect.left) - 12,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    }

    figures[si].setActive(state.finished ? -1 : ai);

    if (state.finished) {
      panelKicker.textContent = 'Tour complete';
      panelTitle.textContent = "That's the full tour";
      panelBody.textContent =
        'You have seen all six screens of PenguinIQ AI. Ready to start? Download the app below.';
      stepLabel.textContent = `${TOTAL} / ${TOTAL}`;
    } else {
      panelKicker.textContent = screen.kicker;
      panelTitle.textContent = ann.title;
      panelBody.textContent = ann.body;
      stepLabel.textContent = `${state.step + 1} / ${TOTAL}`;
    }

    if (progressBar) {
      const pct = state.finished ? 100 : ((state.step + (state.playing ? 1 : 0)) / TOTAL) * 100;
      progressBar.style.width = `${pct}%`;
    }

    // Gentle caption swap animation (skipped under reduced motion via CSS).
    if (panel) {
      panel.classList.remove('is-swapping');
      void panel.offsetWidth;
      panel.classList.add('is-swapping');
    }

    prevBtn.disabled = state.step === 0 && !state.finished;
    nextBtn.disabled = state.step === TOTAL - 1 && !state.finished;

    if (playBtn) {
      if (state.playing) {
        playBtn.textContent = 'Pause';
        playBtn.setAttribute('aria-pressed', 'true');
      } else if (state.finished) {
        playBtn.textContent = 'Play again';
        playBtn.setAttribute('aria-pressed', 'false');
      } else {
        playBtn.textContent = 'Play';
        playBtn.setAttribute('aria-pressed', 'false');
      }
    }

    if (announce && live) {
      live.textContent = state.finished
        ? "Tour complete. That's the full tour of PenguinIQ AI."
        : `${screen.kicker}: ${ann.title}. ${ann.body}`;
    }
  }

  function goToStep(step) {
    state.step = Math.min(Math.max(step, 0), TOTAL - 1);
    state.finished = false;
    render();
  }

  function nextStep() {
    if (state.step < TOTAL - 1) goToStep(state.step + 1);
  }

  function prevStep() {
    if (state.finished) {
      state.finished = false;
      render();
      return;
    }
    if (state.step > 0) goToStep(state.step - 1);
  }

  // ---- Autoplay (manual start only) --------------------------------------
  function scheduleNext() {
    clearTimeout(state.timer);
    if (!state.playing) return;
    state.timer = setTimeout(() => {
      if (state.step < TOTAL - 1) {
        goToStep(state.step + 1);
        scheduleNext();
      } else {
        // Last step has been shown for a full interval: finish gracefully.
        state.playing = false;
        state.finished = true;
        render();
      }
    }, AUTOPLAY_MS);
  }

  function startTour() {
    if (reducedMotion || state.playing) return;
    if (state.finished || state.step === TOTAL - 1) {
      // Restart from the very beginning so Play always shows motion.
      state.step = 0;
      state.finished = false;
      render(false);
    }
    state.playing = true;
    render(false);
    scheduleNext();
  }

  function stopTour() {
    if (!state.playing) return;
    state.playing = false;
    clearTimeout(state.timer);
    render(false);
  }

  if (playBtn) {
    if (reducedMotion) {
      playBtn.disabled = true;
      playBtn.title =
        'Autoplay is off because reduced motion is on in your device settings.';
      if (motionNote) motionNote.hidden = false;
    }
    playBtn.addEventListener('click', () => {
      if (state.playing) stopTour();
      else startTour();
    });
  }

  prevBtn.addEventListener('click', () => { stopTour(); prevStep(); });
  nextBtn.addEventListener('click', () => { stopTour(); nextStep(); });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTour();
  });

  function handleKeys(event) {
    if (event.defaultPrevented) return;
    if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.metaKey || event.ctrlKey) return;
    if (event.altKey && event.key === 'ArrowRight') { event.preventDefault(); stopTour(); nextStep(); }
    else if (event.altKey && event.key === 'ArrowLeft') { event.preventDefault(); stopTour(); prevStep(); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); stopTour(); nextStep(); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); stopTour(); prevStep(); }
    else if (event.key === 'Home') { event.preventDefault(); stopTour(); goToStep(0); }
    else if (event.key === 'End') { event.preventDefault(); stopTour(); goToStep(TOTAL - 1); }
  }

  root.addEventListener('keydown', handleKeys);

  // Once the frame is the thing on screen, arrow keys should just work even
  // if the click landed on plain text and focus sits on <body>.
  document.addEventListener('keydown', (event) => {
    const r = root.getBoundingClientRect();
    const onScreen = r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.25;
    if (!onScreen || !event.target.closest('body')) return;
    handleKeys(event);
  });

  // Swipe on the stage (mobile-first: thumb navigation, no buttons needed)
  let touchStartX = null;
  let touchStartY = null;
  stage.addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (touchStartX === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    touchStartX = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      stopTour();
      if (dx < 0) nextStep(); else prevStep();
    }
  }, { passive: true });

  render(false);

  return {
    startTour,
    stopTour,
    getState: () => ({ ...state }),
  };
}
