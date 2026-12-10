/** "Surprise me": shows one random review with a 3D flip. */
import { qs } from '../core/dom.js';
import { reviewCardMarkup } from '../components/reviewCard.js';
import { pauseScroll, resumeScroll } from '../effects/smoothScroll.js';

const COVER = `
  <div class="flip-cover">
    <span class="label label--accent">✦ Surprise review ✦</span>
    <p class="flip-cover__mark">GOFAST<span>.</span>LABS</p>
  </div>`;

export function createSurprise(dialog, { getReviews }) {
  const inner = qs('[data-flip-inner]', dialog);
  const faces = [qs('[data-flip-face="0"]', dialog), qs('[data-flip-face="1"]', dialog)];
  let rotation = 0;
  let lastId = null;

  const pick = () => {
    const pool = getReviews();
    const options = pool.length > 1 ? pool.filter((review) => review.id !== lastId) : pool;
    const review = options[Math.floor(Math.random() * options.length)];
    lastId = review?.id ?? null;
    return review;
  };

  /** Writes the next review onto the hidden face, then flips to it. */
  const flip = () => {
    const review = pick();
    if (!review) return;
    rotation += 180;
    const hiddenFace = faces[(rotation / 180) % 2];
    hiddenFace.innerHTML = reviewCardMarkup(review, { variant: 'flip' });
    inner.style.setProperty('--flip-rotation', `${rotation}deg`);
  };

  const open = () => {
    if (!getReviews().length) return;
    rotation = 0;
    inner.style.transition = 'none';
    inner.style.setProperty('--flip-rotation', '0deg');
    faces[0].innerHTML = COVER;
    void inner.offsetWidth;
    inner.style.transition = '';

    dialog.showModal();
    pauseScroll();
    window.setTimeout(flip, 420);
  };

  const close = () => dialog.close();

  dialog.addEventListener('close', resumeScroll);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  qs('[data-surprise-again]', dialog).addEventListener('click', flip);
  qs('[data-surprise-close]', dialog).addEventListener('click', close);

  return { open };
}
