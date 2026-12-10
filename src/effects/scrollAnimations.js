/**
 * The page's scroll-linked animations, built on scrollScenes.js.
 * Each one follows the scroll position exactly (and Lenis makes the
 * scroll itself smooth), so motion speeds up, slows and reverses with you.
 */
import { qs, qsa } from '../core/dom.js';
import { clamp } from '../core/motion.js';
import { addScrollScene } from './scrollScenes.js';

const px = (value) => `${value.toFixed(2)}px`;

/** Wraps every word of an element in a span, keeping inner tags like <em>. */
function splitWords(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  for (const node of textNodes) {
    const fragment = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        fragment.append(part);
        return;
      }
      const word = document.createElement('span');
      word.className = 'word';
      word.textContent = part;
      fragment.append(word);
    });
    node.replaceWith(fragment);
  }
  return qsa('.word', element);
}

/** Hero: the copy rises and fades, the globe sinks and shrinks (parallax). */
function heroScene() {
  const hero = qs('.hero');
  const copy = qs('.hero__copy');
  const visual = qs('.hero__visual');
  addScrollScene({
    trigger: hero,
    start: [0, 0],
    end: [1, 0],
    update: (p) => {
      copy.style.transform = `translate3d(0, ${px(-p * 140)}, 0)`;
      copy.style.opacity = clamp(1 - p * 1.25, 0, 1).toFixed(3);
      visual.style.transform = `translate3d(0, ${px(p * 90)}, 0) scale(${(1 - p * 0.14).toFixed(4)})`;
    },
  });
}

/** Section titles light up word by word as they scroll in. */
function titleScenes() {
  qsa('.section__title, .cta__title').forEach((title) => {
    const words = splitWords(title);
    const count = words.length;
    addScrollScene({
      trigger: title,
      start: [0, 0.92],
      end: [1, 0.5],
      update: (p) => {
        words.forEach((word, i) => {
          const t = clamp(p * count - i, 0, 1);
          word.style.opacity = (0.12 + t * 0.88).toFixed(3);
          // 2D move (no extra GPU layer per word); cleared once in place.
          word.style.transform = t < 1 ? `translateY(${((1 - t) * 0.22).toFixed(3)}em)` : '';
        });
      },
    });
  });
}

/** The logo line drifts sideways with the scroll, on top of its own motion. */
function marqueeScene() {
  const shift = qs('.marquee__shift');
  addScrollScene({
    trigger: qs('.marquee'),
    update: (p) => {
      shift.style.transform = `translate3d(${px((0.5 - p) * 260)}, 0, 0)`;
    },
  });
}

/** The card stack tips up from flat into place. */
function stackScene() {
  const stack = qs('[data-stack]');
  addScrollScene({
    trigger: stack,
    start: [0, 1],
    end: [0.5, 0.55],
    update: (p) => {
      const q = 1 - p;
      stack.style.transform =
        `perspective(1200px) translate3d(0, ${px(q * 90)}, 0) rotateX(${(q * 32).toFixed(2)}deg) scale(${(0.88 + p * 0.12).toFixed(4)})`;
    },
  });
}

/** The wheel rises and opens out as it arrives. */
function wheelScene() {
  const ring = qs('.wheel');
  addScrollScene({
    trigger: ring,
    start: [0, 1],
    end: [0.5, 0.55],
    update: (p) => {
      const q = 1 - p;
      ring.style.transform = `translate3d(0, ${px(q * 80)}, 0) scale(${(0.86 + p * 0.14).toFixed(4)})`;
      ring.style.opacity = (0.25 + p * 0.75).toFixed(3);
    },
  });
}

/** Chat windows float up at different speeds, for depth. */
function chatScene() {
  const chats = qs('[data-chats]');
  addScrollScene({
    trigger: chats,
    start: [0, 1],
    end: [0.6, 0.5],
    update: (p) => {
      const q = 1 - p;
      [...chats.children].forEach((chat, i) => {
        chat.style.transform = `translate3d(0, ${px(q * (60 + (i % 3) * 55))}, 0)`;
      });
    },
  });
}

/** The "your review" card drops into place; the footer word slides in. */
function closingScenes() {
  const ghost = qs('.cta__ghost');
  addScrollScene({
    trigger: qs('.cta'),
    start: [0, 1],
    end: [0.4, 0.5],
    update: (p) => {
      const q = 1 - p;
      ghost.style.transform = `translate3d(0, ${px(-q * 70)}, 0) rotate(${(q * -9).toFixed(2)}deg) scale(${(0.9 + p * 0.1).toFixed(4)})`;
    },
  });

  const word = qs('.site-footer__word');
  addScrollScene({
    trigger: qs('.site-footer'),
    start: [0, 1],
    end: [1, 1],
    update: (p) => {
      word.style.transform = `translate3d(${((1 - p) * -18).toFixed(2)}%, 0, 0)`;
      word.style.opacity = (0.2 + p * 0.8).toFixed(3);
    },
  });
}

export function initScrollAnimations() {
  heroScene();
  titleScenes();
  marqueeScene();
  stackScene();
  wheelScene();
  chatScene();
  closingScenes();
}
