/** Fades `.reveal` elements up as they scroll into view. */
export function initReveal(root = document) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.1 },
  );

  root.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}
