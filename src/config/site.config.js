/**
 * Site-wide settings: brand, contact, countries and globe.
 * Images use { publicId, fallback }: the Cloudinary ID is used once
 * a cloud name is set in cloudinary.config.js, the fallback before that.
 */
export const SITE_CONFIG = Object.freeze({
  brand: {
    name: 'GoFast Labs',
    website: 'https://gofastlabs.in',
    contactPage: 'https://gofastlabs.in/contact',
    mark: {
      publicId: 'brand/gofast-symbol',
      fallback: 'https://gofastlabs.in/images/brand/gofast-symbol.png',
    },
    social: {
      instagram: 'https://www.instagram.com/gofastlabs/',
      linkedin: 'https://www.linkedin.com/in/gofast-labs-1ba131451/',
    },
  },

  /**
   * Email, plus the WhatsApp chat button in the header. The number is never shown
   * as text on the page; it lives only inside the wa.me link.
   */
  contact: {
    email: 'gofastlabswork@gmail.com',
    whatsapp: 'https://wa.me/917986080212',
    projectSubject: 'New project enquiry',
    reviewSubject: 'My review for GoFast Labs',
    reviewBody: [
      'Hi GoFast Labs team,',
      '',
      'Name:',
      'Company and role:',
      'City and country:',
      'What you built for us (Website / App / SEO):',
      '',
      'My review:',
      '',
    ].join('\n'),
  },

  /** Order here is the order of the filter buttons and globe pins. */
  countries: [
    { id: 'USA', label: 'USA', code: 'US', lat: 39.5, lon: -98.35 },
    { id: 'India', label: 'India', code: 'IN', lat: 21.15, lon: 79.09 },
    { id: 'Australia', label: 'Australia', code: 'AU', lat: -25.27, lon: 133.78 },
  ],

  globe: {
    /** Equirectangular water mask (water = light, land = dark). */
    landMask: {
      publicId: 'textures/earth-water',
      fallback: 'https://cdn.jsdelivr.net/npm/three-globe@2.31.0/example/img/earth-water.png',
    },
    /** Radians per second. */
    spinSpeed: 0.11,
  },
});
