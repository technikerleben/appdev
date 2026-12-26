// Pixelstift: zeichnet ohne Kantenglättung auf eine kleine Leinwand
export function stift(ctx) {
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function poly(p, c) {
    ctx.fillStyle = c;
    let y0 = Infinity, y1 = -Infinity;
    for (const [, y] of p) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = Math.round(y0); y < Math.round(y1); y++) {
      const m = y + 0.5, xs = [];
      for (let i = 0; i < p.length; i++) {
        const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length];
        if ((ay <= m && by > m) || (by <= m && ay > m)) xs.push(ax + ((m - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]); ctx.fillRect(a, y, Math.round(xs[i + 1]) - a, 1); }
    }
  }
  function kreis(cx, cy, rad, c, ry = rad) {
    ctx.fillStyle = c;
    for (let y = -Math.ceil(ry); y < ry; y++) {
      const t = 1 - ((y + 0.5) / ry) ** 2;
      if (t > 0) { const w = Math.round(rad * Math.sqrt(t)); if (w) ctx.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2, 1); }
    }
  }
  function raster(x, y, w, h, c, dicht = 2) { // Punktmuster für weiche Übergänge
    ctx.fillStyle = c; x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = (j % 2) * (dicht >> 1); i < w; i += dicht) ctx.fillRect(x + i, y + j, 1, 1);
  }
  function linie(x0, y0, x1, y1, c) {
    ctx.fillStyle = c;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), 1, 1);
  }
  return { ctx, r, poly, kreis, raster, linie };
}
export function wuerfel(saat) {
  let a = saat | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function leinwand(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
