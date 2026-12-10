/** Country buttons, search box and "Surprise me". All write to filterStore. */
import { countBy } from '../core/filters.js';
import { debounce, qs, qsa } from '../core/dom.js';
import { filterStore } from '../core/store.js';

export function initControls(root, { reviews, onSurprise }) {
  const chips = qsa('[data-country]', root);
  const thumb = qs('[data-thumb]', root);
  const input = qs('[data-search]', root);
  const clear = qs('[data-search-clear]', root);

  // Review counts on each country button
  const counts = { all: reviews.length, ...countBy(reviews, 'country') };
  qsa('[data-count]', root).forEach((el) => {
    el.textContent = counts[el.dataset.count] ?? 0;
  });

  const moveThumb = () => {
    const active = chips.find((chip) => chip.getAttribute('aria-pressed') === 'true');
    if (!active) return;
    thumb.style.setProperty('--thumb-x', `${active.offsetLeft}px`);
    thumb.style.setProperty('--thumb-w', `${active.offsetWidth}px`);
  };

  chips.forEach((chip) =>
    chip.addEventListener('click', () => filterStore.set({ country: chip.dataset.country })),
  );

  const applyQuery = debounce((query) => filterStore.set({ query }), 140);
  input.addEventListener('input', () => {
    clear.hidden = !input.value;
    applyQuery(input.value);
  });

  clear.addEventListener('click', () => {
    input.value = '';
    clear.hidden = true;
    filterStore.set({ query: '' });
    input.focus();
  });

  qsa('[data-query-hint]').forEach((hint) =>
    hint.addEventListener('click', () => {
      input.value = hint.dataset.queryHint;
      clear.hidden = false;
      filterStore.set({ query: input.value });
    }),
  );

  // Press "/" anywhere to jump to search
  document.addEventListener('keydown', (event) => {
    const typing = event.target.closest?.('input, textarea, [contenteditable="true"]');
    if (event.key === '/' && !typing) {
      event.preventDefault();
      input.focus();
    }
  });

  qs('[data-surprise-open]', root).addEventListener('click', onSurprise);

  filterStore.subscribe(({ country, query }) => {
    chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.country === country)));
    if (input.value !== query) input.value = query;
    clear.hidden = !query;
    moveThumb();
  });

  new ResizeObserver(moveThumb).observe(root);
  document.fonts?.ready.then(moveThumb);
}
