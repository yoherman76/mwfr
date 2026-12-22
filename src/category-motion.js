// Only the paint moves. The buttons keep their hit areas and keyboard focus.
export function createCategoryMotion(list) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = document.createElement('div');
  ink.className = 'category-ink';
  ink.setAttribute('aria-hidden', 'true');
  ink.innerHTML = `
    <svg width="0" height="0">
      <filter id="merge-ink" color-interpolation-filters="sRGB">
        <feGaussianBlur stdDeviation="5"/>
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"/>
      </filter>
    </svg>
    <span></span><span></span><span></span>`;
  const [origin, drop, destination] = ink.querySelectorAll('span');
  let active = list.querySelector('[aria-pressed="true"]');
  let flight;

  function stop() {
    for (const animation of ink.getAnimations({ subtree: true })) animation.cancel();
    flight = null;
    ink.remove();
  }

  reduced.addEventListener('change', stop);
  new ResizeObserver(stop).observe(list);

  return function select(button) {
    if (active === button) return;
    const start = (flight ? drop : active).getBoundingClientRect();
    const end = button.getBoundingClientRect();
    const bounds = list.getBoundingClientRect();
    stop();
    active.setAttribute('aria-pressed', 'false');
    active = button;
    active.setAttribute('aria-pressed', 'true');
    if (reduced.matches || !ink.animate) return;

    const x = start.x + start.width / 2 - bounds.x;
    const y = start.y + start.height / 2 - bounds.y - list.clientTop;
    const dx = end.x + end.width / 2 - bounds.x - x;
    const dy = end.y + end.height / 2 - bounds.y - list.clientTop - y;
    const distance = Math.hypot(dx, dy);
    const duration = Math.min(700, 500 + distance * .25);
    const size = end.height;
    const timing = { duration, easing: 'cubic-bezier(.35, 0, .35, 1)', fill: 'both' };
    function bubble(progress, width, height, offset, angle = 0) {
      return {
        offset, width: width + 'px', height: height + 'px',
        transform: `translate(${x + dx * progress}px, ${y + dy * progress}px) translate(-50%, -50%) rotate(${angle}rad)`
      };
    }

    // Stretch along the direction of travel, including diagonals between rows.
    const angle = Math.atan2(dy, dx);
    // Keep both ends full while the bridge forms between adjacent buttons.
    // On longer jumps the drop separates and travels across the list.
    const gap = Math.abs(dx) - (start.width + end.width) / 2;
    const nearby = distance < size * 4.5 || (Math.abs(dy) < 1 && gap < 12);
    const stretch = nearby ? distance * .7 : Math.min(distance * .7, size * 2.6);
    const lead = nearby ? .22 : Math.min(.22, size * 1.4 / distance);
    const tail = nearby ? .27 : lead;
    const overlap = nearby ? .46 : .11;
    const release = nearby ? .76 : .2;
    const depart = nearby ? .3 : release;
    list.append(ink);
    origin.animate([
      bubble(0, start.width, start.height, 0),
      bubble(lead * .36, start.width * .78, size * .96, overlap),
      bubble(tail, 0, 0, release),
      bubble(tail, 0, 0, 1)
    ], timing);
    destination.animate([
      bubble(1 - tail, 0, 0, 0),
      bubble(1 - tail, 0, 0, 1 - release),
      bubble(1 - lead * .36, end.width * .78, size * .96, 1 - overlap),
      bubble(1, end.width + 5, size - 2, .9),
      bubble(1, end.width, size, 1)
    ], timing);
    flight = drop.animate([
      bubble(0, size * .75, size * .75, 0, angle),
      bubble(lead, size, size * .84, depart, angle),
      bubble(.5, stretch, size * .48, .5, angle),
      bubble(1 - lead, size, size * .84, 1 - depart, angle),
      bubble(1, size * .75, size * .75, 1, angle)
    ], timing);
    flight.onfinish = (event) => {
      if (event.target === flight) stop();
    };
  };
}
