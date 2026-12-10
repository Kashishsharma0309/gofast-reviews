/** A deck of review cards: click and the top card flies away. */
import { esc, toElement } from '../core/dom.js';
import { prefersReducedMotion } from '../core/motion.js';
import { reviewCardMarkup } from '../components/reviewCard.js';

const FLY_MS = 900;
const MAX_DEPTH = 4;
const SWIPE_PX = 40;

const random = (min, max) => min + Math.random() * (max - min);
const pad = (n) => String(n).padStart(2, '0');

export function createStack(root, { counter, nextButton }) {
  let cards = [];
  let total = 0;

  const layout = () => {
    cards.forEach((card, i) => {
      card.style.setProperty('--i', i);
      // Cards underneath sit slightly askew; the top card straightens up.
      card.style.setProperty('--tilt', i === 0 ? '0deg' : card.dataset.tilt);
      card.dataset.depth = Math.min(i, MAX_DEPTH);
      card.inert = i !== 0;
    });
    const top = cards[0];
    counter.textContent = top ? `Review ${pad(Number(top.dataset.index) + 1)} / ${pad(total)}` : '';
    nextButton.disabled = cards.length < 2;
  };

  const next = () => {
    if (cards.length < 2) return;
    const leaving = cards.shift();
    const direction = Math.random() < 0.5 ? -1 : 1;

    leaving.style.setProperty('--fly-x', `${direction * random(70, 95)}vw`);
    leaving.style.setProperty('--fly-r', `${direction * random(16, 32)}deg`);
    leaving.style.setProperty('--fly-ry', `${direction * random(25, 45)}deg`);
    leaving.classList.add('is-leaving');
    cards.push(leaving);
    layout();

    // Once off-screen, slip it silently under the deck.
    window.setTimeout(
      () => {
        leaving.classList.add('is-returning');
        leaving.classList.remove('is-leaving');
        void leaving.offsetWidth; // commit the jump with no transition
        leaving.classList.remove('is-returning');
      },
      prefersReducedMotion() ? 0 : FLY_MS,
    );
  };

  // Click / tap, swipe, and keyboard
  let startX = null;
  root.addEventListener('pointerdown', (event) => {
    startX = event.clientX;
  });
  root.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const moved = Math.abs(event.clientX - startX);
    startX = null;
    if (moved > SWIPE_PX || moved < 6) next();
  });
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    }
  });
  nextButton.addEventListener('click', next);

  return {
    update(reviews) {
      total = reviews.length;
      root.replaceChildren();
      cards = reviews.map((review, index) => {
        const card = toElement(`
          <div class="stack__card" data-index="${index}" aria-label="${esc(review.name)}">
            ${reviewCardMarkup(review, { variant: 'stack' })}
          </div>`);
        card.dataset.tilt = `${random(-5, 5).toFixed(2)}deg`;
        return card;
      });
      root.append(...cards);
      if (!cards.length) {
        root.append(toElement('<div class="empty"><strong>No cards here</strong><span>Try another country or search.</span></div>'));
      }
      layout();
    },
  };
}
