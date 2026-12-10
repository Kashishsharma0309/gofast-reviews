/**
 * ─────────────────────────────────────────────────────────────
 *  CLOUDINARY SETTINGS — the one place to configure images.
 * ─────────────────────────────────────────────────────────────
 *
 *  1. Paste your Cloud name below (Cloudinary dashboard → "Product
 *     environment"). That alone switches every image on the page
 *     (client photos, client logos, brand mark, globe texture) to
 *     Cloudinary delivery with automatic format and quality.
 *  2. Upload images using the public IDs written in
 *     src/data/reviews.js and src/config/site.config.js
 *     (for example  gofast-reviews/avatars/jenna-whitaker).
 *
 *  Until cloudName is filled in, the page falls back safely:
 *  client photos show elegant initials, other images use their
 *  fallback URL.
 *
 *  SECURITY: everything in this file is sent to the browser.
 *  The API key is public-safe, but your API SECRET is not.
 *  Never put the secret here; keep it on a server only.
 */
export const CLOUDINARY_CONFIG = Object.freeze({
  /** Your Cloudinary cloud name, e.g. 'gofastlabs'. */
  cloudName: '',

  /** Public API key. Only needed if you later add signed uploads. */
  apiKey: '',

  /** Unsigned upload preset name. Only needed for browser uploads. */
  uploadPreset: '',

  /** Folder every public ID lives in. */
  folder: 'gofast-reviews',

  /** Optional custom delivery domain (CNAME), e.g. 'media.gofastlabs.in'. */
  secureDistribution: '',

  /** Applied to every image: modern format + smart compression. */
  defaults: Object.freeze({ format: 'auto', quality: 'auto' }),

  /** Named transformation presets used across the page. */
  presets: Object.freeze({
    avatar: { width: 96, height: 96, crop: 'fill', gravity: 'face' },
    avatarLarge: { width: 220, height: 220, crop: 'fill', gravity: 'face' },
    logo: { height: 56, crop: 'fit' },
    brand: { width: 64, height: 64, crop: 'fit' },
    texture: { width: 2048, crop: 'scale' },
  }),
});
