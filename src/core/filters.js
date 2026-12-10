/** Filtering, searching and summarising reviews. */

const TAG_ALIASES = new Map([
  ['website', 'Website'],
  ['websites', 'Website'],
  ['site', 'Website'],
  ['web', 'Website'],
  ['app', 'App'],
  ['apps', 'App'],
  ['mobile', 'App'],
  ['seo', 'SEO'],
]);

/** "seo" → "SEO". A query that names a tag filters by that tag only. */
export const tagFromQuery = (query) => TAG_ALIASES.get(query.trim().toLowerCase()) ?? null;

const searchIndex = new WeakMap();

function searchableText(review) {
  if (!searchIndex.has(review)) {
    const text = [
      review.name, review.role, review.company, review.city,
      review.country, review.tag, review.text,
    ].join(' ').toLowerCase();
    searchIndex.set(review, text);
  }
  return searchIndex.get(review);
}

export function filterReviews(reviews, { country, query }) {
  const q = query.trim().toLowerCase();
  const tag = tagFromQuery(q);

  return reviews.filter((review) => {
    if (country !== 'all' && review.country !== country) return false;
    if (!q) return true;
    if (tag) return review.tag === tag;
    return searchableText(review).includes(q);
  });
}

export function computeRating(reviews) {
  if (!reviews.length) return { average: 0, count: 0 };
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return { average: Math.round((total / reviews.length) * 10) / 10, count: reviews.length };
}

export function countBy(reviews, key) {
  return reviews.reduce((counts, review) => {
    counts[review[key]] = (counts[review[key]] ?? 0) + 1;
    return counts;
  }, {});
}

/** One human sentence describing the current results. */
export function describeResults(count, { country, query }) {
  const tag = tagFromQuery(query);
  const noun = count === 1 ? 'review' : 'reviews';
  const what = tag ? `${tag} ${noun}` : noun;
  const where = country === 'all' ? '' : ` from ${country}`;
  const matching = query.trim() && !tag ? ` matching “${query.trim()}”` : '';
  if (!count) return `No ${what}${where}${matching} yet.`;
  return `Showing ${count} ${what}${where}${matching}`;
}
