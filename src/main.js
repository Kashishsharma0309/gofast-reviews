/**
 * GoFast Labs — Client Reviews
 * Entry point: wires data, sections and effects together.
 */
import { SITE_CONFIG } from './config/site.config.js';
import { REVIEWS } from './data/reviews.js';
import { countBy, describeResults, filterReviews } from './core/filters.js';
import { filterStore } from './core/store.js';
import { mailtoHref, qs, qsa } from './core/dom.js';
import { resolveImage } from './services/cloudinary.js';
import { installAvatarFallback } from './components/avatar.js';

import { initSmoothScroll } from './effects/smoothScroll.js';
import { initScrollProgress } from './effects/scrollProgress.js';
import { initCursorGlow } from './effects/cursorGlow.js';
import { initGlassSpotlight } from './effects/spotlight.js';
import { initReveal } from './effects/reveal.js';
import { initScrollScenes } from './effects/scrollScenes.js';
import { initScrollAnimations } from './effects/scrollAnimations.js';

import { initRating } from './sections/rating.js';
import { renderMarquee } from './sections/marquee.js';
import { initControls } from './sections/controls.js';
import { createStack } from './sections/stack.js';
import { createWheel } from './sections/wheel.js';
import { createChats } from './sections/chats.js';
import { createSurprise } from './sections/surprise.js';

const reviews = [...REVIEWS].sort((a, b) => b.date.localeCompare(a.date));

function initBrand() {
  const mark = resolveImage({ ...SITE_CONFIG.brand.mark, preset: 'brand' });
  const img = qs('[data-brand-mark]');
  if (mark && img) {
    img.addEventListener('error', () => img.removeAttribute('src'), { once: true });
    img.src = mark.src;
    if (mark.srcset) img.srcset = mark.srcset;
  }

  // data-mailto="review" opens a review email, data-mailto="project" an enquiry.
  const { email, projectSubject, reviewSubject, reviewBody } = SITE_CONFIG.contact;
  const mailto = {
    review: mailtoHref({ email, subject: reviewSubject, body: reviewBody }),
    project: mailtoHref({ email, subject: projectSubject }),
  };
  qsa('[data-mailto]').forEach((link) => {
    link.href = mailto[link.dataset.mailto] ?? mailto.project;
  });
  qsa('[data-email-text]').forEach((el) => {
    el.textContent = email;
  });
  qsa('[data-whatsapp]').forEach((link) => {
    link.href = SITE_CONFIG.contact.whatsapp;
  });

  qs('[data-year]').textContent = new Date().getFullYear();
}

function initGlobeWhenNear() {
  const container = qs('[data-globe]');
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import('./sections/globe.js')
        .then(({ initGlobe }) => initGlobe(container, { counts: countBy(reviews, 'country') }))
        .catch((error) => {
          console.warn('[globe] Could not start the 3D globe.', error);
          container.classList.add('is-fallback');
        });
    },
    { rootMargin: '300px' },
  );
  observer.observe(container);
}

function initReviews() {
  const stack = createStack(qs('[data-stack]'), {
    counter: qs('[data-stack-counter]'),
    nextButton: qs('[data-stack-next]'),
  });
  const wheel = createWheel(qs('[data-wheel]'));
  const chats = createChats(qs('[data-chats]'));
  const results = qs('[data-results]');

  let visible = reviews;
  const surprise = createSurprise(qs('[data-surprise]'), { getReviews: () => visible });

  initControls(qs('[data-controls]'), { reviews, onSurprise: surprise.open });

  filterStore.subscribe((state) => {
    visible = filterReviews(reviews, state);
    results.textContent = describeResults(visible.length, state);
    [stack, wheel, chats].forEach((section) => section.update(visible));
  });
}

function init() {
  installAvatarFallback();
  initBrand();
  initSmoothScroll();
  initScrollProgress({ bar: qs('[data-scroll-progress]'), header: qs('[data-header]') });
  initCursorGlow(qs('[data-cursor-glow]'));
  initGlassSpotlight();

  initRating(qs('[data-rating]'), reviews);
  renderMarquee(qs('[data-marquee]'), reviews);
  initReviews();
  initReveal();
  initScrollScenes();
  initScrollAnimations();
  initGlobeWhenNear();
}

init();
