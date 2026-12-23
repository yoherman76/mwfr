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

export function settleSectionScroll() {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let previousY = window.scrollY;
  let pending;
  let timer;

  function onScroll() {
    const currentY = window.scrollY;
    const distance = currentY - previousY;
    previousY = currentY;
    clearTimeout(timer);
    if (distance <= 0 || reducedMotion.matches || document.querySelector('dialog[open]')) {
      pending = undefined;
      return;
    }

    const midpoint = window.innerHeight / 2;
    for (const section of document.querySelectorAll('[data-scroll-section]:not(details:not([open]))')) {
      const trigger = section.dataset.scrollTrigger && document.getElementById(section.dataset.scrollTrigger);
      if (trigger) {
        const railHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rail')) || 0;
        const visibleBottom = window.innerHeight - railHeight;
        const top = trigger.getBoundingClientRect().top;
        if (top < visibleBottom && top + distance >= visibleBottom) pending = section;
        continue;
      }

      const titleId = section.getAttribute('aria-labelledby');
      const title = (titleId && document.getElementById(titleId)) || section;
      const top = title.getBoundingClientRect().top;
      if (top <= midpoint && top + distance > midpoint) pending = section;
    }

    if (pending) {
      // Wait for the wheel or touch momentum to settle before aligning the section.
      timer = setTimeout(() => {
        const section = pending;
        pending = undefined;
        if (!section.isConnected || reducedMotion.matches || document.querySelector('dialog[open]')) return;
        const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        if (section.getBoundingClientRect().top > inset + 1) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    clearTimeout(timer);
    window.removeEventListener('scroll', onScroll);
  };
}
