/** A slow 3D wheel of reviews that turns on its own. Hover pauses, drag spins. */
import { toElement } from '../core/dom.js';
import { prefersReducedMotion, watchVisibility } from '../core/motion.js';
import { reviewCardMarkup } from '../components/reviewCard.js';

const MAX_CARDS = 12;
const MIN_CARDS = 6;
const AUTO_SPEED = 7; // degrees per second
const DRAG_FACTOR = 0.22;
const FRICTION = 0.94;
const SCROLL_SPIN = 0.05; // degrees per pixel scrolled

/** Repeats short lists so the ring always looks full. */
function fillRing(reviews) {
  if (!reviews.length) return [];
  const ring = reviews.slice(0, MAX_CARDS);
  while (ring.length < MIN_CARDS) ring.push(...reviews.slice(0, MIN_CARDS - ring.length));
  return ring;
}

export function createWheel(root) {
  const ring = root.querySelector('[data-wheel-ring]');
  let cards = [];
  let step = 0;
  let angle = 0;
  let velocity = 0;
  let hovering = false;
  let dragging = false;
  let lastX = 0;
  let visible = false;
  let frame = 0;
  let lastTime = 0;
  let lastScroll = window.scrollY;

  const radiusFor = (count) => {
    const width = ring.offsetWidth || 300;
    return Math.round(width / 2 / Math.tan(Math.PI / count) + width * 0.18);
  };

  let drawnAngle = null;
  const drawnOpacity = [];

  const render = () => {
    const rounded = Math.round(angle * 100) / 100;
    if (rounded === drawnAngle) return; // nothing moved, touch nothing
    drawnAngle = rounded;
    ring.style.transform = `translateZ(${-ring.dataset.radius}px) rotateY(${rounded}deg)`;
    // Cards fade as they turn away; only write opacities that changed.
    cards.forEach((card, i) => {
      const facing = Math.cos(((i * step + rounded) * Math.PI) / 180);
      const opacity = Math.max(0, (facing + 0.35) / 1.35).toFixed(2);
      if (drawnOpacity[i] !== opacity) {
        drawnOpacity[i] = opacity;
        card.style.opacity = opacity;
      }
    });
  };

  const tick = (time) => {
    const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
    lastTime = time;
    // Scrolling turns the wheel too.
    const scrolled = window.scrollY - lastScroll;
    lastScroll = window.scrollY;
    if (!dragging) {
      const auto = hovering || prefersReducedMotion() ? 0 : -AUTO_SPEED;
      velocity *= FRICTION;
      angle += auto * dt + velocity - (prefersReducedMotion() ? 0 : scrolled * SCROLL_SPIN);
    }
    render();
    frame = visible ? requestAnimationFrame(tick) : 0;
  };

  const start = () => {
    if (frame || !cards.length) return;
    lastTime = performance.now();
    lastScroll = window.scrollY;
    frame = requestAnimationFrame(tick);
  };

  watchVisibility(root, (isVisible) => {
    visible = isVisible;
    if (visible) start();
  });

  root.addEventListener('pointerenter', () => { hovering = true; });
  root.addEventListener('pointerleave', () => { hovering = false; });

  root.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastX = event.clientX;
    velocity = 0;
    root.classList.add('is-dragging');
    root.setPointerCapture(event.pointerId);
  });
  root.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const delta = (event.clientX - lastX) * DRAG_FACTOR;
    lastX = event.clientX;
    angle += delta;
    velocity = delta;
  });
  const endDrag = () => {
    dragging = false;
    root.classList.remove('is-dragging');
  };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);

  const relayout = () => {
    if (!cards.length) return;
    ring.dataset.radius = radiusFor(cards.length);
    cards.forEach((card) => card.style.setProperty('--radius', `${ring.dataset.radius}px`));
    drawnAngle = null; // new cards or size: redraw everything
    drawnOpacity.length = 0;
    render();
  };
  new ResizeObserver(relayout).observe(ring);

  return {
    update(reviews) {
      const items = fillRing(reviews);
      step = items.length ? 360 / items.length : 0;
      ring.replaceChildren();
      root.querySelector('.empty')?.remove();

      cards = items.map((review, i) => {
        const card = toElement(`<div class="wheel__card">${reviewCardMarkup(review, { variant: 'wheel', clamp: true })}</div>`);
        card.style.setProperty('--angle', `${i * step}deg`);
        return card;
      });
      ring.append(...cards);

      if (!cards.length) {
        root.append(toElement('<div class="empty"><strong>The wheel is empty</strong><span>No reviews match this filter.</span></div>'));
        return;
      }
      relayout();
      if (visible) start();
    },
  };
}
