/** Big "4.9 out of 5" that counts up the first time it is seen. */
import { computeRating } from '../core/filters.js';
import { qs } from '../core/dom.js';
import { onceVisible, tween } from '../core/motion.js';

export function initRating(root, reviews) {
  const { average, count } = computeRating(reviews);
  const value = qs('[data-rating-value]', root);
  const total = qs('[data-rating-count]', root);
  const stars = qs('[data-rating-stars]', root);

  qs('[data-rating-summary]', root).textContent =
    `Rated ${average.toFixed(1)} out of 5 from ${count} client reviews.`;

  onceVisible(root, () =>
    tween({
      duration: 2600,
      onUpdate: (t) => {
        value.textContent = (average * t).toFixed(1);
        total.textContent = Math.round(count * t);
        stars.style.setProperty('--fill', `${((average * t) / 5) * 100}%`);
      },
    }),
  );
}
