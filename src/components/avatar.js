/**
 * Client photo. Served by Cloudinary (face-cropped); while no photo is
 * available, elegant initials sit underneath and show through.
 */
import { esc } from '../core/dom.js';
import { resolveImage } from '../services/cloudinary.js';

const SIZES = { sm: 40, md: 48, lg: 112 };

const initialsOf = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** Stable 0–4 variant from the name, so each person keeps one colour. */
const toneOf = (name) => [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 5;

export function avatarMarkup(review, { size = 'md' } = {}) {
  const px = SIZES[size];
  const image = resolveImage({
    publicId: review.photo,
    preset: size === 'lg' ? 'avatarLarge' : 'avatar',
  });
  const img = image
    ? `<img data-avatar src="${esc(image.src)}" srcset="${esc(image.srcset)}" width="${px}" height="${px}"
         alt="Photo of ${esc(review.name)}" loading="lazy" decoding="async">`
    : '';

  return `
    <span class="avatar avatar--${size} avatar--tone-${toneOf(review.name)}">
      <span class="avatar__initials" ${image ? 'aria-hidden="true"' : `role="img" aria-label="${esc(review.name)}"`}>${esc(initialsOf(review.name))}</span>
      ${img}
    </span>`;
}

/** If a photo fails to load, remove it so the initials show instead. */
export function installAvatarFallback() {
  document.addEventListener(
    'error',
    (event) => {
      const target = event.target;
      if (target instanceof HTMLImageElement && target.hasAttribute('data-avatar')) {
        const initials = target.previousElementSibling;
        initials?.removeAttribute('aria-hidden');
        initials?.setAttribute('role', 'img');
        initials?.setAttribute('aria-label', target.alt.replace(/^Photo of /, ''));
        target.remove();
      }
    },
    true,
  );
}
