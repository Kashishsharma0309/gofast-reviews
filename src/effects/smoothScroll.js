/**
 * Buttery smooth scrolling (Lenis), with in-page anchor links.
 * Falls back to native smooth scrolling if Lenis can't load.
 */
import { prefersReducedMotion } from '../core/motion.js';

let lenis = null;

const headerOffset = () =>
  -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) * 16 || 68) - 72;

const MAX_CORRECTIONS = 2;

/**
 * Sections far below are only drawn when near the screen, so the page can
 * grow during a long scroll and the target moves. When the scroll ends,
 * check where the target landed and finish the trip if it moved.
 */
export function scrollToElement(element, corrections = MAX_CORRECTIONS) {
  if (!lenis) {
    element.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    return;
  }
  const offset = headerOffset();
  lenis.scrollTo(element, {
    offset,
    duration: corrections === MAX_CORRECTIONS ? 1.6 : 0.7,
    onComplete: () => {
      const missedBy = Math.abs(element.getBoundingClientRect().top + offset);
      const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (missedBy > 4 && !atPageEnd && corrections > 0) scrollToElement(element, corrections - 1);
    },
  });
}

export const pauseScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();

function bindAnchorLinks() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hasAttribute('data-mailto')) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    scrollToElement(target);
  });
}

export async function initSmoothScroll() {
  bindAnchorLinks();
  if (prefersReducedMotion()) return;

  try {
    const { default: Lenis } = await import('lenis');
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  } catch (error) {
    console.warn('[smooth-scroll] Lenis unavailable, using native scrolling.', error);
  }
}
