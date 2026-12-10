/** Five-star rating, as markup. */

const STAR_PATH = 'M12 2.6l2.84 5.98 6.56.77-4.86 4.5 1.3 6.49L12 17.08l-5.84 3.26 1.3-6.49-4.86-4.5 6.56-.77z';

export const starIcon = (className = '') =>
  `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`;

export function starsMarkup(rating, { size = 'sm' } = {}) {
  const filled = Math.round(rating);
  const icons = Array.from({ length: 5 }, (_, i) => starIcon(i < filled ? 'is-on' : '')).join('');
  return `<span class="stars stars--${size}" role="img" aria-label="${rating} out of 5 stars">${icons}</span>`;
}
