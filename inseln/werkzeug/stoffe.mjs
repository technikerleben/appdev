// Leinwand und Werkstoffe für die Pixelbilder: zwei Bildpixel je Szenenpixel, Licht von links oben
import { writeFileSync, mkdirSync } from 'node:fs';
import { schreibe } from './png.mjs';
import { FEIN as F } from './palette.mjs';
const ZIEL = new URL('../bilder/', import.meta.url);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const K = '#2a1f1a';
export const klemme = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const rausch = (x, y, s = 1) => { let n = Math.imul(x * 374761 + y * 668265 + s * 9973, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const wolke = (x, y, g, s) => { const a = Math.floor(x / g), b = Math.floor(y / g), u = x / g - a, v = y / g - b, f = (t) => t * t * (3 - 2 * t), m = (p, q, t) => p + (q - p) * f(t); return m(m(rausch(a, b, s), rausch(a + 1, b, s), u), m(rausch(a, b + 1, s), rausch(a + 1, b + 1, s), u), v); };

export function leinen(w, h) {
  const px = new Uint8Array(w * h * 4); let ox = 0, l = 0, r = w;
  const p = (x, y, c) => { x = Math.round(x) + ox; y = Math.round(y); if (x < l || x >= r || y < 0 || y >= h || !c) return; const i = (y * w + x) * 4; px[i] = parseInt(c.slice(1, 3), 16); px[i + 1] = parseInt(c.slice(3, 5), 16); px[i + 2] = parseInt(c.slice(5, 7), 16); px[i + 3] = 255; };
  const voll = (x, y) => { x += ox; return x >= l && x < r && y >= 0 && y < h && px[(y * w + x) * 4 + 3] > 0; };
  // Ton 0 (dunkel) bis 1 (hell) aus einer Farbreihe, Übergänge mit etwas Punktraster
  const ton = (x, y, reihe, t, korn = 0.55) => { const n = reihe.length - 1, v = klemme(t) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * korn; p(x, y, reihe[klemme(Math.round(v), 0, n)]); };
  const flaeche = (x, y, b, t, reihe, f, korn) => { for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) ton(x + i, y + j, reihe, typeof f === 'function' ? f(i, j) : f, korn); };
  const r1 = (x, y, b, t, c) => { for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) p(x + i, y + j, c); };
  const linie = (x0, y0, x1, y1, c, d = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) for (let k = 0; k < d; k++) p(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n + k, c); };
  return { w, h, p, ton, flaeche, r: r1, linie, voll, feld(x, b) { ox = x; l = x; r = x + b; }, sichern(n) { mkdirSync(ZIEL, { recursive: true }); writeFileSync(new URL(n, ZIEL), schreibe(w, h, px)); } };
}

// ---------- Werkstoffe ----------
export function dachform(x, y, w, h) { const ein = h * 0.5; return (j) => [Math.round(x - w / 2 + ((j + 0.5) / h) * ein), Math.round(x + w / 2 - ((j + 0.5) / h) * ein)]; } // j zählt von der Traufe hoch
export function ziegel(L, x, y, w, h, reihe) {
  const kante = dachform(x, y, w, h);
  for (let j = 0; j < h; j++) { const [a, b] = kante(j); L.r(a - 1, y - 1 - j, b - a + 2, 1, K); }
  for (let j = 1; j < h; j++) {
    const [a, b] = kante(j), yy = y - 1 - j, lage = Math.floor(j / 5), jj = j % 5;
    for (let i = a; i < b; i++) {
      const q = i - x + 200 + (lage % 2) * 3, z = Math.floor(q / 6), m = q % 6, s = (i - a) / (b - a);
      let t = 0.66 - s * 0.34 + (rausch(z, lage, 3) - 0.5) * 0.24 + (j / h) * 0.12;
      if (jj === 0 && (m === 0 || m === 5)) t -= 0.42; else if (jj === 0) t -= 0.12; // runde Unterkante
      if (jj === 4) t -= 0.34; // Schatten der Reihe darüber
      if (m === 0) t -= 0.2; if (m === 1 && jj > 0 && jj < 4) t += 0.16; if (jj === 3) t -= 0.06;
      L.ton(i, yy, reihe, t, 0.4);
    }
  }
  const [a, b] = kante(h - 1); for (let i = a - 1; i < b + 1; i++) { L.p(i, y - h - 2, K); L.ton(i, y - h - 1, reihe, (i - a) % 7 === 0 ? 0.25 : 0.95 - ((i - a) / (b - a)) * 0.3, 0); L.ton(i, y - h, reihe, 0.55, 0); L.ton(i, y - h + 1, reihe, 0.08, 0); }
}
export function reet(L, x, y, w, h) {
  const kante = dachform(x, y, w, h), R = F.reet;
  for (let j = -2; j < h; j++) { const [a, b] = kante(Math.max(0, j)); L.r(a - 1, y - 1 - j, b - a + 2, 1, K); }
  for (let j = -2; j < h; j++) {
    const [a, b] = kante(Math.max(0, j)), lage = (j + 2) % 8;
    for (let i = a; i < b; i++) {
      const s = (i - a) / (b - a), halm = rausch(i, Math.floor((j + 2) / 8), 5), franse = lage < 2 && rausch(i, Math.floor((j + 2) / 8), 8) > 0.5;
      if (j < 0 && rausch(i, 1, 9) > (j === -2 ? 0.45 : 0.8)) continue;
      L.ton(i, y - 1 - j, R, 0.72 - s * 0.4 + (halm - 0.5) * 0.36 - (franse ? 0.3 : 0) + (lage > 5 ? 0.1 : 0), 0.5);
    }
  }
  const [a, b] = kante(h - 1); L.r(a - 2, y - h - 3, b - a + 4, 1, K); L.flaeche(a - 2, y - h - 2, b - a + 4, 5, R, (i, jj) => 0.75 - jj * 0.13 - (i / (b - a)) * 0.2); // First mit Knüpfmuster
  for (let i = a - 1; i < b + 1; i += 4) { L.linie(i, y - h - 2, i + 3, y - h + 2, F.reet[0]); L.linie(i + 3, y - h - 2, i, y - h + 2, F.reet[1]); } L.r(a - 2, y - h + 3, b - a + 4, 1, F.reet[0]);
}
export function putzwand(L, x, y, w, h, traufe = 4) { L.r(x - 1, y, w + 2, h, K); L.flaeche(x, y, w, h, F.putz, (i, j) => 0.86 - (i / w) * 0.3 - (j < traufe ? 0.6 - j * 0.1 : 0) + (wolke(x + i, y + j, 5, 2) - 0.5) * 0.28 - klemme((j - h + 8) / 24) * 0.5, 0.6); }
export function balken(L, x, y, b, t) { const quer = b > t; L.flaeche(x, y, b, t, F.holz, (i, j) => { const v = quer ? j : i, n = quer ? t : b; return 0.44 + (v === 0 ? 0.2 : v === n - 1 ? -0.3 : 0) + (rausch(quer ? (x + i) >> 2 : x + i, quer ? y + j : (y + j) >> 2, 4) - 0.5) * 0.22; }, 0.2); }
export function strebe(L, x0, y0, x1, y1) { L.linie(x0, y0, x1, y1, F.holz[4]); L.linie(x0, y0 + 1, x1, y1 + 1, F.holz[3]); L.linie(x0, y0 + 2, x1, y1 + 2, F.holz[1]); }
export function sockel(L, x, y, w, h) { L.r(x, y, w, h, F.fels[1]); for (let j = 0; j < h; j += 4) for (let i = -(j % 8 ? 4 : 0); i < w; i += 8) { const a = Math.max(0, i), b = Math.min(w, i + 7); L.flaeche(x + a, y + j, b - a, 3, F.fels, (u, v) => 0.78 + (v === 0 ? 0.14 : v === 2 ? -0.2 : 0) + (rausch(i + x, j, 6) - 0.5) * 0.3, 0.3); } }
export function fenster(L, x, y, b = 8, t = 9, laeden = true) { // linke obere Ecke der Scheibe
  if (laeden) for (const [q, d] of [[x - 5, 0], [x + b + 1, 0.12]]) { L.r(q, y - 1, 4, t + 2, K); L.flaeche(q, y, 4, t, F.blau, (i, j) => 0.34 - d + (j % 3 === 0 ? -0.25 : 0.1), 0); }
  L.r(x - 1, y - 1, b + 2, t + 2, K); L.flaeche(x, y, b, t, F.glas, (i, j) => 0.75 - (i + j) / (b + t) * 0.75 + (i - j === 1 || i - j === 2 ? 0.35 : 0), 0.4);
  L.r(x + (b >> 1), y, 1, t, F.holz[6]); L.r(x, y + (t >> 1), b, 1, F.holz[6]); L.r(x - 2, y + t + 1, b + 4, 1, F.holz[7]); L.r(x - 2, y + t + 2, b + 4, 1, F.holz[2]);
}
export function blumen(L, x, y, b) { L.r(x, y, b, 3, F.holz[3]); L.r(x, y + 2, b, 1, F.holz[1]); for (let i = 0; i < b; i++) { L.p(x + i, y - 1, F.gras[3 + (i % 3)]); if (rausch(i, x, 7) > 0.35) L.p(x + i, y - 2, i % 3 === 0 ? '#c4532f' : i % 3 === 1 ? '#ffd36b' : F.gras[5]); } }
export function tuer(L, x, y, b, t, bogen) { // x = links, y = Schwelle
  for (let j = 0; j < t + 1; j++) { const e = bogen && j > t - 4 ? [1, 2, 4, 5][j - t + 3] || 0 : 0; L.r(x - 1 + e, y - 1 - j, b + 2 - e * 2, 1, K); }
  for (let j = 0; j < t; j++) { const e = bogen && j > t - 4 ? [1, 2, 4][j - t + 3] : 0; for (let i = e; i < b - e; i++) L.ton(x + i, y - 1 - j, F.holz, 0.36 - (i / b) * 0.16 + (i % 4 === 0 ? -0.2 : i % 4 === 1 ? 0.12 : 0) + (rausch(x + i, j >> 2, 2) - 0.5) * 0.12, 0.2); }
  for (const j of [4, t - 6]) { L.r(x, y - 1 - j, b - 3, 1, F.schiefer[1]); L.p(x + 1, y - 1 - j, F.schiefer[3]); } L.r(x + b - 3, y - (t >> 1) - 1, 1, 2, '#ffd36b'); L.r(x - 2, y - 1, b + 4, 1, F.fels[7]);
}
export function kamin(L, x, y, b, t, reihe) { L.r(x - 1, y - 1, b + 2, t + 1, K); for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) { const lage = j >> 2, fuge = j % 4 === 3 || (i + (lage % 2) * 3) % 6 === 5; L.ton(x + i, y + j, reihe, fuge ? 0.12 : 0.74 - (i / b) * 0.45 + (rausch((i + (lage % 2) * 3) / 6 | 0, lage, x) - 0.5) * 0.2, 0.3); } L.r(x - 2, y - 1, b + 4, 3, K); L.flaeche(x - 1, y, b + 2, 1, F.fels, (i) => 1 - i * 0.07, 0); }
// Freie Formen: drin(x, y) sagt, was dazugehört. rand zeichnet einen Umriss darum, null lässt ihn weg
export function form(L, [x0, y0, x1, y1], drin, reihe, f, korn = 0.4, rand = K) {
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (drin(x, y)) L.ton(x, y, reihe, typeof f === 'function' ? f(x, y) : f, korn);
    else if (rand && (drin(x - 1, y) || drin(x + 1, y) || drin(x, y - 1) || drin(x, y + 1))) L.p(x, y, rand);
  }
}
export function vieleck(L, punkte, reihe, f, korn, rand) {
  const xs = punkte.map((p) => p[0]), ys = punkte.map((p) => p[1]);
  const drin = (x, y) => { x += 0.5; y += 0.5; let r = false; for (let i = 0, j = punkte.length - 1; i < punkte.length; j = i++) { const [ax, ay] = punkte[i], [bx, by] = punkte[j]; if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) r = !r; } return r; };
  form(L, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], drin, reihe, f, korn, rand);
}
export function oval(L, cx, cy, rx, ry, reihe, f, korn, rand) { // f(u, v) mit u, v von -1 bis 1
  form(L, [cx - rx, cy - ry, cx + rx, cy + ry], (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 1, reihe, typeof f === 'function' ? (x, y) => f((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry) : f, korn, rand);
}
export const kugel = (hell = 0.6, k = 0.32) => (u, v) => hell - (u + v) * k; // Licht von links oben
export function mann(L, x, y, jacke) { // 16 hoch, y = Boden
  L.r(x - 3, y - 16, 6, 16, K); L.r(x - 4, y - 10, 8, 6, K);
  L.r(x - 2, y - 16, 4, 2, F.holz[1]); L.r(x - 2, y - 14, 4, 3, F.haut[2]); L.r(x + 1, y - 14, 1, 3, F.haut[1]); L.p(x - 2, y - 14, F.haut[1]);
  L.flaeche(x - 3, y - 10, 6, 6, jacke, (i, j) => 0.8 - i * 0.1 - (j === 5 ? 0.3 : 0), 0.2); L.r(x - 2, y - 4, 1, 3, F.schiefer[2]); L.r(x + 1, y - 4, 1, 3, F.schiefer[1]);
}
