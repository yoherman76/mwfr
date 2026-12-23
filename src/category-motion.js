export function createCategoryMotion(list, indicator) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = list.querySelector('[aria-pressed="true"]');
  let slide;

  function stop() {
    slide?.cancel();
    slide = null;
    indicator.hidden = true;
  }

  reduced.addEventListener('change', stop);
  const size = new ResizeObserver(stop);
  size.observe(list);

  function select(button) {
    if (active === button) return;
    if (!active || !button || reduced.matches || !indicator.animate) {
      stop();
      active = button;
      return;
    }

    const start = (slide ? indicator : active).getBoundingClientRect();
    const end = button.getBoundingClientRect();
    const bounds = list.getBoundingClientRect();
    stop();
    active = button;

    function frame(rect) {
      return {
        width: rect.width + 'px',
        height: rect.height + 'px',
        transform: `translate(${rect.left - bounds.left - list.clientLeft}px, ${rect.top - bounds.top - list.clientTop}px)`
      };
    }

    indicator.hidden = false;
    const animation = indicator.animate([frame(start), frame(end)], {
      duration: 320,
      easing: 'cubic-bezier(.2, .8, .2, 1)',
      fill: 'both'
    });
    slide = animation;
    animation.onfinish = () => {
      if (slide === animation) stop();
    };
  };

  function destroy() {
    stop();
    size.disconnect();
    reduced.removeEventListener('change', stop);
  }

  return { select, destroy };
}
