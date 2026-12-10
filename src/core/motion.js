/** Motion utilities: easing, tweening and visibility triggers. */

const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export const prefersReducedMotion = () => reducedQuery.matches;
export const isCoarsePointer = () => window.matchMedia('(pointer: coarse)').matches;

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const lerp = (from, to, t) => from + (to - from) * t;

export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

/** Runs onUpdate(progress) every frame for `duration` ms. */
export function tween({ duration, ease = easeOutExpo, onUpdate }) {
  return new Promise((resolve) => {
    if (prefersReducedMotion() || duration <= 0) {
      onUpdate(1);
      resolve();
      return;
    }
    const start = performance.now();
    const frame = (now) => {
      const t = clamp((now - start) / duration, 0, 1);
      onUpdate(ease(t));
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });
}

/** Calls `callback` the first time `element` scrolls into view. */
export function onceVisible(element, callback, options = { threshold: 0.35 }) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, options);
  observer.observe(element);
  return () => observer.disconnect();
}

/** Calls `onChange(isVisible)` whenever `element` enters or leaves the viewport. */
export function watchVisibility(element, onChange, rootMargin = '120px') {
  const observer = new IntersectionObserver(
    ([entry]) => onChange(entry.isIntersecting),
    { rootMargin },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
