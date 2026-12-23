export function drawPixelField(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cycleDuration = 10_000;
  let visible = false;
  let frame = 0;
  let width = 0;
  let height = 0;
  let gap = 0;
  let dots = [];

  function paint(time) {
    const phase = reducedMotion.matches ? 0 : (time % cycleDuration) / cycleDuration * 2 * Math.PI;
    context.clearRect(0, 0, width, height);

    for (const { x, y, u, v, basin, texture } of dots) {
      const curve = v + 0.4 * u + 0.14 * Math.sin(u * 7 - phase);
      const upperBand = Math.exp(-((curve - 0.28) ** 2) / 0.012);
      const lowerBand = Math.exp(-((curve - 1.03) ** 2) / 0.012);
      const size = gap * (0.90 * Math.max(upperBand, lowerBand) * basin * texture + 0.055);
      const displacement = Math.sin(u * 15 + v * 9 - phase) * gap * 0.24;

      context.globalAlpha = Math.min(1, 0.17 + 1.2 * size / gap);
      context.beginPath();
      context.roundRect(x - size / 2, y + displacement - size / 2, size, size, Math.min(1.7, size / 5));
      context.fill();
    }
  }

  function animate(time) {
    paint(time);
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !reducedMotion.matches) {
      frame = requestAnimationFrame(animate);
    } else if (reducedMotion.matches) {
      paint(0);
    }
  }

  function resize() {
    ({ width, height } = canvas.getBoundingClientRect());
    if (!width || !height) return;

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.fillStyle = '#fff';

    const columns = Math.max(24, Math.round(width / 20));
    gap = Math.max(15, width / columns);
    dots = [];
    for (let y = 0; y <= height + gap; y += gap) {
      for (let x = 0; x <= width + gap; x += gap) {
        const u = x / width;
        const v = y / height;
        const basin = 1 - Math.exp(-(((u - 0.5) / 0.30) ** 2 + ((v - 0.5) / 0.33) ** 2));
        const texture = 0.65 + 0.35 * Math.sin(20 * u + 9 * v) ** 2;
        dots.push({ x, y, u, v, basin, texture });
      }
    }
    paint(performance.now());
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(canvas);
  reducedMotion.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
}
