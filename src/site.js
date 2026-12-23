export function revealOnScroll(...sections) {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches || !('IntersectionObserver' in window)) return;

  const revealOffset = 24;
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-revealing');
      observer.unobserve(target);
    }
  }, { rootMargin: `0px 0px -${revealOffset}px` });

  for (const section of sections) {
    if (section && section.getBoundingClientRect().top >= window.innerHeight - revealOffset) observer.observe(section);
  }
}

export function searchKey(value) {
  return value.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
}
