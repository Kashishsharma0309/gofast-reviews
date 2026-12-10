/** The review card used by the stack, wheel and surprise flip. */
import { esc } from '../core/dom.js';
import { avatarMarkup } from './avatar.js';
import { starsMarkup } from './stars.js';

const dateFormat = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' });

export const formatDate = (iso) => dateFormat.format(new Date(`${iso}T12:00:00`));

export const tagMarkup = (tag) =>
  `<span class="tag tag--${esc(tag.toLowerCase())}">${esc(tag)}</span>`;

export const placeMarkup = (review) => `
  <span class="place">
    <span class="place__city">${esc(review.city)}</span>
    <span class="place__country">${esc(review.country)}</span>
  </span>`;

export const personMarkup = (review, { avatarSize = 'md' } = {}) => `
  <div class="person">
    ${avatarMarkup(review, { size: avatarSize })}
    <div class="person__text">
      <p class="person__name">${esc(review.name)}</p>
      <p class="person__role">${esc(review.role)}, ${esc(review.company)}</p>
    </div>
  </div>`;

/**
 * @param {object} review
 * @param {{ variant?: string, element?: string, clamp?: boolean, attrs?: string }} options
 */
export function reviewCardMarkup(review, { variant = 'stack', element = 'article', clamp = false, attrs = '' } = {}) {
  const long = review.text.length > 340 ? ' review-card--long' : '';
  // The wheel's glass stays a little see-through; stacked and flipped
  // cards are solid so the card underneath never shows through.
  const glass = variant === 'wheel' ? 'glass glass--lite' : 'glass glass--lite glass--solid';
  return `
    <${element} class="review-card review-card--${variant}${long} ${glass}"data-review-id="${esc(review.id)}" ${attrs}>
      <header class="review-card__top">
        ${tagMarkup(review.tag)}
        ${starsMarkup(review.rating)}
      </header>
      <blockquote class="review-card__quote${clamp ? ' is-clamped' : ''}">
        <p>${esc(review.text)}</p>
      </blockquote>
      <footer class="review-card__foot">
        ${personMarkup(review)}
        ${placeMarkup(review)}
      </footer>
    </${element}>`;
}
