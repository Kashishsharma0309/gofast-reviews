/** Endless moving line of client logos (built from the review data). */
import { esc } from '../core/dom.js';
import { resolveImage } from '../services/cloudinary.js';

const GLYPHS = ['', '', '◆', '', '▲', '●'];

function logoMarkup(review, index) {
  const style = index % 6;
  const image = resolveImage({ publicId: review.companyLogo, preset: 'logo' });
  const inner = image
    ? `<img src="${esc(image.src)}" srcset="${esc(image.srcset)}" alt="${esc(review.company)}" height="28" loading="lazy" decoding="async">`
    : `${GLYPHS[style] ? `<span class="client-logo__glyph" aria-hidden="true">${GLYPHS[style]}</span>` : ''}${esc(review.company)}`;
  return `<li class="client-logo client-logo--${style}">${inner}</li>`;
}

export function renderMarquee(track, reviews) {
  const seen = new Set();
  const clients = reviews.filter((review) => !seen.has(review.company) && seen.add(review.company));
  const items = clients.map(logoMarkup).join('');

  // Two identical groups make the loop seamless; the copy is hidden from screen readers.
  track.innerHTML = `
    <ul class="marquee__group" role="list">${items}</ul>
    <ul class="marquee__group" role="list" aria-hidden="true">${items}</ul>`;
}
