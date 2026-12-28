// Dieselbe leichte Canvas-Ebene auch auf Geräten ohne WebGL.
export function createSnow(canvas, { count = 260, speed = 1 } = {}) {
  const ctx = canvas.getContext('2d');
  canvas.width = 1672;
  canvas.height = 941;
  const flakes = Array.from({ length: count }, () => ({
    x: Math.random() * 1672,
    y: Math.random() * 941,
    d: Math.random(),
    phase: Math.random() * 6.28,
  }));
  let id = 0,
    prev;
  function paint(now) {
    const dt = Math.min(0.06, (now - prev) / 1000);
    prev = now;
    ctx.clearRect(0, 0, 1672, 941);
    ctx.fillStyle = '#fffcf6';
    for (const p of flakes) {
      p.y += dt * speed * (28 + p.d * 66);
      p.x += dt * 20 * Math.sin(now / 1200 + p.phase);
      if (p.y > 946) {
        p.y = -5;
        p.x = Math.random() * 1672;
      }
      ctx.globalAlpha = 0.2 + 0.6 * p.d;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1 + 2.6 * p.d, 0, Math.PI * 2);
      ctx.fill();
    }
    id = requestAnimationFrame(paint);
  }
  return {
    resume() {
      if (!id && ctx && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        prev = performance.now();
        id = requestAnimationFrame(paint);
      }
    },
    pause() {
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}
