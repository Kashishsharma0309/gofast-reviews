/** Lights the glass card under the pointer from the pointer's position. */
import { isCoarsePointer } from '../core/motion.js';

export function initGlassSpotlight() {
  if (isCoarsePointer()) return;

  let pending = null;

  const apply = () => {
    const { card, x, y } = pending;
    pending = null;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${x - rect.left}px`);
    card.style.setProperty('--my', `${y - rect.top}px`);
  };

  document.addEventListener(
    'pointermove',
    (event) => {
      const card = event.target.closest?.('.glass');
      if (!card) return;
      if (!pending) requestAnimationFrame(apply);
      pending = { card, x: event.clientX, y: event.clientY };
    },
    { passive: true },
  );
}
