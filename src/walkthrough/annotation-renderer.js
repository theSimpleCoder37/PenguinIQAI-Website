import { SCREEN_W, SCREEN_H } from './walkthrough-data.js';

const NS = 'http://www.w3.org/2000/svg';

function el(name, attrs = {}) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

/**
 * Organic leader path from pin to target: a gentle quadratic curve whose
 * control point is offset perpendicular to the straight line, so the stroke
 * feels hand-drawn without ever becoming a scribble.
 */
function leaderPath(pin, target, bend = 0.1) {
  const mx = (pin.x + target.x) / 2;
  const my = (pin.y + target.y) / 2;
  const dx = target.x - pin.x;
  const dy = target.y - pin.y;
  // Cap the perpendicular bow so long leaders never arc across content.
  let ox = -dy * bend;
  let oy = dx * bend;
  const len = Math.hypot(ox, oy);
  const cap = 64;
  if (len > cap) { ox *= cap / len; oy *= cap / len; }
  const cx = mx + ox;
  const cy = my + oy;
  return { d: `M ${pin.x} ${pin.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${target.x} ${target.y}`, cx, cy };
}

function handEllipse(cx, cy, rx, ry) {
  // Slightly imperfect closed curve: four beziers with jittered anchors.
  const j = (v) => v.toFixed(1);
  return [
    `M ${j(cx - rx)} ${j(cy - ry * 0.12)}`,
    `C ${j(cx - rx * 0.55)} ${j(cy - ry * 1.18)}, ${j(cx + rx * 0.5)} ${j(cy - ry * 1.22)}, ${j(cx + rx)} ${j(cy + ry * 0.08)}`,
    `C ${j(cx + rx * 0.6)} ${j(cy + ry * 1.16)}, ${j(cx - rx * 0.45)} ${j(cy + ry * 1.2)}, ${j(cx - rx)} ${j(cy - ry * 0.12)}`,
  ].join(' ');
}

function handUnderline(x1, x2, y) {
  const mid = (x1 + x2) / 2;
  return `M ${x1} ${y} Q ${mid} ${y + 14} ${x2} ${y - 4}`;
}

function bracketPath(x, y1, y2) {
  const mid = (y1 + y2) / 2;
  return `M ${x + 26} ${y1} L ${x} ${y1} Q ${x - 18} ${mid} ${x} ${y2} L ${x + 26} ${y2}`;
}

const activeGroup = (svg) => svg.querySelector('[data-active]');

/**
 * Build the SVG overlay for one screen.
 * Returns { svg, setActive(index) } — setActive(null) hides the arrow/marks
 * but keeps the quiet numbered pins.
 */
export function buildOverlay(screen, { reducedMotion = false } = {}) {
  const svg = el('svg', {
    class: 'wt-overlay',
    viewBox: `0 0 ${SCREEN_W} ${SCREEN_H}`,
    preserveAspectRatio: 'xMidYMid meet',
    'aria-hidden': 'true',
    focusable: 'false',
  });

  // Always-on subtle decorative emphasis (never a numbered annotation).
  for (const deco of screen.deco ?? []) {
    if (deco.type === 'underline') {
      const p = el('path', {
        d: handUnderline(deco.x1, deco.x2, deco.y),
        class: 'wt-deco-line',
      });
      svg.appendChild(p);
    }
  }

  // Quiet numbered pins for every annotation.
  const pins = el('g', { class: 'wt-pins' });
  screen.annotations.forEach((ann, i) => {
    const g = el('g', { class: 'wt-pin', 'data-pin': String(i) });
    g.appendChild(el('circle', { cx: ann.pin.x, cy: ann.pin.y, r: 37, class: 'wt-pin-badge' }));
    const text = el('text', {
      x: ann.pin.x,
      y: ann.pin.y,
      class: 'wt-pin-num',
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
    });
    text.textContent = String(i + 1);
    g.appendChild(text);
    pins.appendChild(g);
  });
  svg.appendChild(pins);

  // The one active annotation: full hand-drawn stroke + focus mark.
  const active = el('g', { class: 'wt-active', 'data-active': '' });
  svg.appendChild(active);

  function setActive(index) {
    active.replaceChildren();
    pins.querySelectorAll('.wt-pin').forEach((node, i) => {
      node.classList.toggle('is-active', i === index);
    });
    if (index == null || index < 0) return;

    const ann = screen.annotations[index];
    const { d } = leaderPath(ann.pin, ann.target);

    const path = el('path', { d, class: 'wt-leader' });
    if (!reducedMotion) {
      const len = path.getTotalLength?.() ?? 400;
      path.style.strokeDasharray = String(len);
      path.style.strokeDashoffset = String(len);
      path.getBoundingClientRect(); // flush before animating
      path.style.transition = 'stroke-dashoffset 650ms ease-out';
      requestAnimationFrame(() => {
        path.style.strokeDashoffset = '0';
      });
    }
    active.appendChild(path);

    // Arrowhead at the target, oriented along the curve end.
    const head = el('path', {
      d: 'M 0 0 L -34 -15 L -34 17 Z',
      class: 'wt-arrowhead',
    });
    const angle = Math.atan2(ann.target.y - ann.pin.y, ann.target.x - ann.pin.x) * (180 / Math.PI);
    head.setAttribute('transform', `translate(${ann.target.x} ${ann.target.y}) rotate(${angle.toFixed(1)})`);
    active.appendChild(head);

    // Small ring exactly on the target point.
    active.appendChild(el('circle', {
      cx: ann.target.x, cy: ann.target.y, r: 13, class: 'wt-target-dot',
    }));

    const mark = ann.mark;
    if (mark) {
      if (mark.type === 'ellipse') {
        active.appendChild(el('path', { d: handEllipse(mark.cx, mark.cy, mark.rx, mark.ry), class: 'wt-mark' }));
      } else if (mark.type === 'underline') {
        active.appendChild(el('path', { d: handUnderline(mark.x1, mark.x2, mark.y), class: 'wt-mark' }));
      }
    }
    if (ann.extraBracket) {
      const b = ann.extraBracket;
      active.appendChild(el('path', { d: bracketPath(b.x, b.y1, b.y2), class: 'wt-mark wt-bracket' }));
    }
  }

  return { svg, setActive, activeGroup: () => activeGroup(svg) };
}
