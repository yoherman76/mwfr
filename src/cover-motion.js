// Short gestures can fall below the browser's snap threshold. Only complete
// the step between panels, leaving any overflow in the index freely scrollable.
export function snapCover(cover) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let destination;
  let touch;
  window.addEventListener('scrollend', () => { destination = undefined; });
  window.addEventListener('wheel', (event) => {
    if (reduced.matches || event.ctrlKey || event.shiftKey || !event.cancelable ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    const boundary = cover.offsetHeight;
    const target = event.deltaY > 0 ? boundary : 0;
    if (scrollY > boundary + 1 || Math.abs(scrollY - target) < 1) return;

    event.preventDefault();
    if (destination === target && scrollY > 0 && scrollY < boundary) return;
    destination = target;
    window.scrollTo({ top: target, behavior: 'smooth' });
  }, { passive: false });

  window.addEventListener('touchstart', (event) => {
    touch = event.touches.length === 1 && scrollY <= cover.offsetHeight + 1
      ? event.touches[0] : null;
  }, { passive: true });

  window.addEventListener('touchend', (event) => {
    if (!touch || reduced.matches) return;
    const end = event.changedTouches[0];
    const dy = touch.clientY - end.clientY;
    const dx = touch.clientX - end.clientX;
    touch = null;
    const boundary = cover.offsetHeight;
    if (Math.abs(dy) < Math.max(40, Math.abs(dx)) || scrollY >= boundary || scrollY <= 0) return;
    requestAnimationFrame(() => window.scrollTo({ top: dy > 0 ? boundary : 0, behavior: 'smooth' }));
  }, { passive: true });
}
