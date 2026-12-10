/**
 * Shared filter state (country + search). Every review section
 * subscribes here, so one change updates the whole page.
 */
const listeners = new Set();
let state = Object.freeze({ country: 'all', query: '' });

export const filterStore = {
  get: () => state,

  set(patch) {
    const next = { ...state, ...patch };
    if (next.country === state.country && next.query === state.query) return;
    state = Object.freeze(next);
    listeners.forEach((listener) => listener(state));
  },

  subscribe(listener) {
    listeners.add(listener);
    listener(state);
    return () => listeners.delete(listener);
  },
};
