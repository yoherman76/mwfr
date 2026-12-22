const base = import.meta.env.BASE_URL;
const pages = {
  arsenal: 'Arsenal',
  clases: 'Clases',
  ventajas: 'Ventajas',
  mapas: 'Mapas'
};

export function renderNavigation() {
  const page = document.body.dataset.page;
  const rail = document.querySelector('.rail');

  rail.innerHTML = `
    <div class="frame rail-inner">
      <a class="brand" href="${base}" aria-label="Archivo MW19, inicio">
        <img src="${base}emblema.svg" width="23" height="23" alt="">
        <span>Archivo <b>MW19</b></span>
      </a>
      <div class="rail-links">
        ${Object.entries(pages).map(([id, name]) =>
          `<a href="${base}${id}/"${id === page ? ' aria-current="page"' : ''}>${name}</a>`
        ).join('')}
      </div>
    </div>`;

  return rail;
}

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
