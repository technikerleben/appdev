// So viele Leinwandpixel je Szenenpixel. Feine Bilder nutzen sie aus, alles Übrige bleibt im groben Raster.
export const FEIN = 2;
// Pixelstift: zeichnet ohne Kantenglättung auf eine kleine Leinwand. f = Schritte je Szenenpixel,
// mit 2 werden Rundungen, Schrägen und Bewegungen doppelt so fein.
export function stift(ctx, f = 1) {
  const R = (v) => Math.round(v * f) / f, d = 1 / f;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(R(x), R(y), R(w), R(h)); };
  function poly(p, c) {
    ctx.fillStyle = c;
    let y0 = Infinity, y1 = -Infinity;
    for (const [, y] of p) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = R(y0); y < R(y1); y += d) {
      const m = y + d / 2, xs = [];
      for (let i = 0; i < p.length; i++) {
        const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length];
        if ((ay <= m && by > m) || (by <= m && ay > m)) xs.push(ax + ((m - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = R(xs[i]); ctx.fillRect(a, y, R(xs[i + 1]) - a, d); }
    }
  }
  function kreis(cx, cy, rad, c, ry = rad) {
    ctx.fillStyle = c;
    for (let y = -Math.ceil(ry); y < ry; y += d) {
      const t = 1 - ((y + d / 2) / ry) ** 2;
      if (t > 0) { const w = R(rad * Math.sqrt(t)); if (w) ctx.fillRect(R(cx) - w, R(cy) + y, w * 2, d); }
    }
  }
  function raster(x, y, w, h, c, dicht = 2) { // Punktmuster für weiche Übergänge
    ctx.fillStyle = c; x = R(x); y = R(y);
    for (let j = 0; j < h * f; j++) for (let i = (j % 2) * (dicht >> 1); i < w * f; i += dicht) ctx.fillRect(x + i * d, y + j * d, d, d);
  }
  function linie(x0, y0, x1, y1, c) {
    ctx.fillStyle = c;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * f;
    for (let i = 0; i <= n; i++) ctx.fillRect(R(x0 + ((x1 - x0) * i) / n), R(y0 + ((y1 - y0) * i) / n), 1, 1);
  }
  function feinlinie(x0, y0, x1, y1, c) { // so dünn, wie die Leinwand es hergibt
    ctx.fillStyle = c;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * f;
    for (let i = 0; i <= n; i++) ctx.fillRect(R(x0 + ((x1 - x0) * i) / n), R(y0 + ((y1 - y0) * i) / n), d, d);
  }
  return { ctx, r, poly, kreis, raster, linie, feinlinie };
}
export function wuerfel(saat) {
  let a = saat | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function leinwand(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
