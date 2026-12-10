/** A soft light that follows the mouse with a gentle delay. */
import { isCoarsePointer, lerp } from '../core/motion.js';

const FOLLOW = 0.12;

export function initCursorGlow(glow) {
  if (!glow) return;
  if (isCoarsePointer()) {
    glow.remove();
    return;
  }

  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;
  let frame = 0;
  let active = false;

  const render = () => {
    x = lerp(x, targetX, FOLLOW);
    y = lerp(y, targetY, FOLLOW);
    glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.4 ? requestAnimationFrame(render) : 0;
  };

  window.addEventListener(
    'pointermove',
    (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!active) {
        active = true;
        x = targetX;
        y = targetY;
        glow.classList.add('is-active');
      }
      if (!frame) frame = requestAnimationFrame(render);
    },
    { passive: true },
  );

  document.documentElement.addEventListener('pointerleave', () => {
    active = false;
    glow.classList.remove('is-active');
  });
}
