/**
 * Scroll-linked animation engine.
 *
 * A scene maps the scroll position to a progress value from 0 to 1 and
 * calls update(progress). To keep every frame cheap:
 *   - element positions are measured once and cached (re-measured only
 *     when the page resizes), never read while scrolling;
 *   - work runs at most once per animation frame, and only after a scroll;
 *   - scenes whose progress did not change are skipped.
 * Scenes should write only transform and opacity.
 *
 * start / end are [elementPoint, viewportPoint] pairs (0 = top, 1 = bottom):
 * [0, 1] means "the element's top meets the viewport's bottom".
 */
import { clamp, prefersReducedMotion } from '../core/motion.js';

const scenes = [];
let viewportHeight = window.innerHeight;
let renderQueued = false;
let measureQueued = false;

/** Page offset that ignores transforms (unlike getBoundingClientRect). */
function documentTop(element) {
  let top = 0;
  for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
  return top;
}

function measure() {
  measureQueued = false;
  viewportHeight = window.innerHeight;
  for (const scene of scenes) {
    const top = documentTop(scene.trigger);
    const height = scene.trigger.offsetHeight;
    scene.from = top + height * scene.start[0] - viewportHeight * scene.start[1];
    scene.to = top + height * scene.end[0] - viewportHeight * scene.end[1];
    scene.progress = -1; // force a redraw with the new numbers
  }
  render();
}

function render() {
  renderQueued = false;
  const y = window.scrollY;
  for (const scene of scenes) {
    const progress = clamp((y - scene.from) / (scene.to - scene.from || 1), 0, 1);
    if (progress === scene.progress) continue;
    scene.progress = progress;
    scene.update(progress);
  }
}

const queueRender = () => {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(render);
};

const queueMeasure = () => {
  if (measureQueued) return;
  measureQueued = true;
  requestAnimationFrame(measure);
};

export const scrollScenesEnabled = () => !prefersReducedMotion();

export function addScrollScene({ trigger, start = [0, 1], end = [1, 0], update }) {
  if (!trigger || !scrollScenesEnabled()) return;
  scenes.push({ trigger, start, end, update, from: 0, to: 1, progress: -1 });
  queueMeasure();
}

export function initScrollScenes() {
  if (!scrollScenesEnabled()) return;
  window.addEventListener('scroll', queueRender, { passive: true });
  window.addEventListener('resize', queueMeasure, { passive: true });
  // Content height changes (filters, fonts, images) move everything below.
  new ResizeObserver(queueMeasure).observe(document.body);
}
