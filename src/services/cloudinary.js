/**
 * Cloudinary URL builder. Every image on the page goes through
 * resolveImage(), so delivery is configured in exactly one place:
 * src/config/cloudinary.config.js
 */
import { CLOUDINARY_CONFIG as CONFIG } from '../config/cloudinary.config.js';

const PARAM_KEYS = Object.freeze({
  width: 'w',
  height: 'h',
  crop: 'c',
  gravity: 'g',
  quality: 'q',
  format: 'f',
  radius: 'r',
  effect: 'e',
  dpr: 'dpr',
});

export const isCloudinaryReady = () => Boolean(CONFIG.cloudName);

function deliveryBase() {
  return CONFIG.secureDistribution
    ? `https://${CONFIG.secureDistribution}`
    : `https://res.cloudinary.com/${CONFIG.cloudName}`;
}

function withFolder(publicId) {
  const id = publicId.replace(/^\/+/, '');
  if (!CONFIG.folder || id.startsWith(`${CONFIG.folder}/`)) return id;
  return `${CONFIG.folder}/${id}`;
}

function toTransformation(options) {
  return Object.entries(options)
    .filter(([key, value]) => value != null && value !== '' && PARAM_KEYS[key])
    .map(([key, value]) => `${PARAM_KEYS[key]}_${value}`)
    .join(',');
}

/**
 * Builds a delivery URL, or returns null when Cloudinary is not set up
 * or no public ID was given.
 */
export function cloudinaryUrl(publicId, preset, overrides = {}) {
  if (!isCloudinaryReady() || !publicId) return null;
  const transformation = toTransformation({
    ...CONFIG.defaults,
    ...(CONFIG.presets[preset] ?? {}),
    ...overrides,
  });
  return `${deliveryBase()}/image/upload/${transformation}/${encodeURI(withFolder(publicId))}`;
}

/**
 * Resolves an image to { src, srcset } using Cloudinary when possible,
 * then the fallback URL, else null.
 */
export function resolveImage({ publicId, preset, fallback = null }) {
  const src = cloudinaryUrl(publicId, preset);
  if (src) {
    const srcset = `${src} 1x, ${cloudinaryUrl(publicId, preset, { dpr: '2.0' })} 2x`;
    return { src, srcset };
  }
  return fallback ? { src: fallback, srcset: '' } : null;
}
