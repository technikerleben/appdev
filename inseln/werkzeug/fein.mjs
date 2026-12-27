// Malt die Bilder in doppelter Auflösung nach inseln/bilder/fein/: zwei Bildpixel je Szenenpixel.
// Aufruf: node inseln/werkzeug/fein.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { wuerfel } from '../js/stift.js';
import { schreibe } from './png.mjs';
import { FEIN as F } from './palette.mjs';
const ZIEL = new URL('../bilder/fein/', import.meta.url);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const K = '#2a1f1a';
const klemme = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rausch = (x, y, s = 1) => { let n = Math.imul(x * 374761 + y * 668265 + s * 9973, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const wolke = (x, y, g, s) => { const a = Math.floor(x / g), b = Math.floor(y / g), u = x / g - a, v = y / g - b, f = (t) => t * t * (3 - 2 * t), m = (p, q, t) => p + (q - p) * f(t); return m(m(rausch(a, b, s), rausch(a + 1, b, s), u), m(rausch(a, b + 1, s), rausch(a + 1, b + 1, s), u), v); };

export function leinen(w, h) {
  const px = new Uint8Array(w * h * 4); let ox = 0, l = 0, r = w;
  const p = (x, y, c) => { x = Math.round(x) + ox; y = Math.round(y); if (x < l || x >= r || y < 0 || y >= h || !c) return; const i = (y * w + x) * 4; px[i] = parseInt(c.slice(1, 3), 16); px[i + 1] = parseInt(c.slice(3, 5), 16); px[i + 2] = parseInt(c.slice(5, 7), 16); px[i + 3] = 255; };
  const voll = (x, y) => { x += ox; return x >= l && x < r && y >= 0 && y < h && px[(y * w + x) * 4 + 3] > 0; };
  // Ton 0 (dunkel) bis 1 (hell) aus einer Farbreihe, Übergänge mit etwas Punktraster
  const ton = (x, y, reihe, t, korn = 0.55) => { const n = reihe.length - 1, v = klemme(t) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * korn; p(x, y, reihe[klemme(Math.round(v), 0, n)]); };
  const flaeche = (x, y, b, t, reihe, f, korn) => { for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) ton(x + i, y + j, reihe, typeof f === 'function' ? f(i, j) : f, korn); };
  const r1 = (x, y, b, t, c) => { for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) p(x + i, y + j, c); };
  const linie = (x0, y0, x1, y1, c, d = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) for (let k = 0; k < d; k++) p(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n + k, c); };
  return { w, h, p, ton, flaeche, r: r1, linie, voll, feld(x, b) { ox = x; l = x; r = x + b; }, sichern(n) { writeFileSync(new URL(n, ZIEL), schreibe(w, h, px)); } };
}

// ---------- Werkstoffe ----------
function dachform(x, y, w, h) { const ein = h * 0.5; return (j) => [Math.round(x - w / 2 + ((j + 0.5) / h) * ein), Math.round(x + w / 2 - ((j + 0.5) / h) * ein)]; } // j zählt von der Traufe hoch
function ziegel(L, x, y, w, h, reihe) {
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
function reet(L, x, y, w, h) {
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
function putzwand(L, x, y, w, h, traufe = 4) { L.r(x - 1, y, w + 2, h, K); L.flaeche(x, y, w, h, F.putz, (i, j) => 0.86 - (i / w) * 0.3 - (j < traufe ? 0.6 - j * 0.1 : 0) + (wolke(x + i, y + j, 5, 2) - 0.5) * 0.28 - klemme((j - h + 8) / 24) * 0.5, 0.6); }
function balken(L, x, y, b, t) { const quer = b > t; L.flaeche(x, y, b, t, F.holz, (i, j) => { const v = quer ? j : i, n = quer ? t : b; return 0.44 + (v === 0 ? 0.2 : v === n - 1 ? -0.3 : 0) + (rausch(quer ? (x + i) >> 2 : x + i, quer ? y + j : (y + j) >> 2, 4) - 0.5) * 0.22; }, 0.2); }
function strebe(L, x0, y0, x1, y1) { L.linie(x0, y0, x1, y1, F.holz[4]); L.linie(x0, y0 + 1, x1, y1 + 1, F.holz[3]); L.linie(x0, y0 + 2, x1, y1 + 2, F.holz[1]); }
function sockel(L, x, y, w, h) { L.r(x, y, w, h, F.fels[1]); for (let j = 0; j < h; j += 4) for (let i = -(j % 8 ? 4 : 0); i < w; i += 8) { const a = Math.max(0, i), b = Math.min(w, i + 7); L.flaeche(x + a, y + j, b - a, 3, F.fels, (u, v) => 0.78 + (v === 0 ? 0.14 : v === 2 ? -0.2 : 0) + (rausch(i + x, j, 6) - 0.5) * 0.3, 0.3); } }
function fenster(L, x, y, b = 8, t = 9, laeden = true) { // linke obere Ecke der Scheibe
  if (laeden) for (const [q, d] of [[x - 5, 0], [x + b + 1, 0.12]]) { L.r(q, y - 1, 4, t + 2, K); L.flaeche(q, y, 4, t, F.blau, (i, j) => 0.34 - d + (j % 3 === 0 ? -0.25 : 0.1), 0); }
  L.r(x - 1, y - 1, b + 2, t + 2, K); L.flaeche(x, y, b, t, F.glas, (i, j) => 0.75 - (i + j) / (b + t) * 0.75 + (i - j === 1 || i - j === 2 ? 0.35 : 0), 0.4);
  L.r(x + (b >> 1), y, 1, t, F.holz[6]); L.r(x, y + (t >> 1), b, 1, F.holz[6]); L.r(x - 2, y + t + 1, b + 4, 1, F.holz[7]); L.r(x - 2, y + t + 2, b + 4, 1, F.holz[2]);
}
function blumen(L, x, y, b) { L.r(x, y, b, 3, F.holz[3]); L.r(x, y + 2, b, 1, F.holz[1]); for (let i = 0; i < b; i++) { L.p(x + i, y - 1, F.gras[3 + (i % 3)]); if (rausch(i, x, 7) > 0.35) L.p(x + i, y - 2, i % 3 === 0 ? '#c4532f' : i % 3 === 1 ? '#ffd36b' : F.gras[5]); } }
function tuer(L, x, y, b, t, bogen) { // x = links, y = Schwelle
  for (let j = 0; j < t + 1; j++) { const e = bogen && j > t - 4 ? [1, 2, 4, 5][j - t + 3] || 0 : 0; L.r(x - 1 + e, y - 1 - j, b + 2 - e * 2, 1, K); }
  for (let j = 0; j < t; j++) { const e = bogen && j > t - 4 ? [1, 2, 4][j - t + 3] : 0; for (let i = e; i < b - e; i++) L.ton(x + i, y - 1 - j, F.holz, 0.36 - (i / b) * 0.16 + (i % 4 === 0 ? -0.2 : i % 4 === 1 ? 0.12 : 0) + (rausch(x + i, j >> 2, 2) - 0.5) * 0.12, 0.2); }
  for (const j of [4, t - 6]) { L.r(x, y - 1 - j, b - 3, 1, F.schiefer[1]); L.p(x + 1, y - 1 - j, F.schiefer[3]); } L.r(x + b - 3, y - (t >> 1) - 1, 1, 2, '#ffd36b'); L.r(x - 2, y - 1, b + 4, 1, F.fels[7]);
}
function kamin(L, x, y, b, t, reihe) { L.r(x - 1, y - 1, b + 2, t + 1, K); for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) { const lage = j >> 2, fuge = j % 4 === 3 || (i + (lage % 2) * 3) % 6 === 5; L.ton(x + i, y + j, reihe, fuge ? 0.12 : 0.74 - (i / b) * 0.45 + (rausch((i + (lage % 2) * 3) / 6 | 0, lage, x) - 0.5) * 0.2, 0.3); } L.r(x - 2, y - 1, b + 4, 3, K); L.flaeche(x - 1, y, b + 2, 1, F.fels, (i) => 1 - i * 0.07, 0); }

// ---------- Gebäude, Maße doppelt so groß wie in male.mjs ----------
function kontor() {
  const w = 76, h = 82, L = leinen(w * 2, h);
  for (let f = 0; f < 2; f++) {
    L.feld(f * w, w); const x = 38, y = h;
    kamin(L, x + 17, y - 66, 8, 20, F.ziegel);
    putzwand(L, x - 30, y - 33, 60, 33, 6); sockel(L, x - 30, y - 6, 60, 6);
    balken(L, x - 30, y - 21, 60, 3); for (const d of [-30, -15, 12, 27]) balken(L, x + d, y - 33, 3, 27);
    strebe(L, x - 27, y - 22, x - 16, y - 31); strebe(L, x + 15, y - 31, x + 26, y - 23);
    ziegel(L, x, y - 32, 70, 22, F.ziegel);
    // Zwerchgiebel
    for (let j = 0; j < 17; j++) { const b = 14 - j * 0.82; L.r(x - b - 1, y - 30 - j, b * 2 + 2, 1, K); for (let i = Math.ceil(-b + 3); i < b - 3; i++) L.ton(x + i, y - 30 - j, F.putz, 0.8 - (i + 12) * 0.012 - (j > 9 ? 0.2 : 0), 0.4); }
    for (let j = 0; j < 17; j++) { const b = 14 - j * 0.82; L.r(x - b, y - 30 - j, 3, 1, F.ziegel[5]); L.r(x + b - 3, y - 30 - j, 3, 1, F.ziegel[2]); }
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j < 12) L.p(x + i, y - 37 + j, i * i + j * j > 6 ? K : i + j < 0 ? F.glas[4] : F.glas[2]); // Rundfenster
    tuer(L, x - 7, y - 1, 14, 20, true); L.r(x - 10, y - 2, 20, 2, F.fels[6]); L.r(x - 10, y - 1, 20, 1, F.fels[3]);
    L.r(x - 11, y - 28, 22, 6, K); L.flaeche(x - 10, y - 27, 20, 4, F.holz, 0.55, 0.3); for (let i = -8; i < 8; i++) if (![-4, 1, 5].includes(i)) L.p(x + i, y - 26 + (rausch(i, 2) > 0.5), '#ffd36b'); // Schild
    fenster(L, x - 24, y - 17, 7, 8, false); fenster(L, x + 18, y - 17, 7, 8, false); blumen(L, x - 25, y - 6, 9); blumen(L, x + 17, y - 6, 9);
    for (const q of [x - 13, x + 11]) { L.r(q, y - 17, 3, 4, K); L.p(q + 1, y - 16, '#ffd36b'); L.p(q + 1, y - 15, '#e08a58'); } // Laternen
    // Fahnenmast mit wehender Fahne
    L.r(x - 17, y - 82, 1, 30, K); L.r(x - 16, y - 82, 1, 30, F.holz[5]);
    for (let i = 0; i < 19; i++) { const v = Math.round(Math.sin(i * 0.5 + f * 2.6) * 1.3 * klemme(i / 6)), hell = Math.cos(i * 0.5 + f * 2.6); for (let j = 0; j < 10; j++) L.p(x - 15 + i, y - 80 + v + j, j < 5 ? (hell > 0.35 ? F.ziegel[5] : hell < -0.35 ? F.ziegel[2] : '#c4532f') : (hell < -0.35 ? F.putz[1] : F.putz[3])); }
  }
  L.sichern('kontor.png');
}
function haus1() {
  const L = leinen(64, 52), x = 30, y = 52;
  kamin(L, x + 12, y - 45, 7, 20, F.fels);
  L.r(x - 23, y - 21, 46, 21, K); // Bretterwand
  L.flaeche(x - 22, y - 21, 44, 21, F.holz, (i, j) => 0.68 - (i / 44) * 0.24 - (j < 5 ? 0.42 - j * 0.07 : 0) + (i % 6 === 0 ? -0.36 : i % 6 === 1 ? 0.1 : 0) + (rausch(i, j >> 2, 3) - 0.5) * 0.16, 0.3);
  sockel(L, x - 22, y - 4, 44, 4); balken(L, x - 22, y - 19, 3, 16); balken(L, x + 19, y - 19, 3, 16);
  reet(L, x, y - 20, 56, 21);
  tuer(L, x - 16, y - 1, 11, 15); fenster(L, x + 6, y - 14, 8, 7, true); blumen(L, x + 5, y - 5, 10);
  L.r(x + 24, y - 9, 8, 9, K); L.flaeche(x + 25, y - 8, 6, 8, F.holz, (i, j) => 0.7 - i * 0.09 - (j === 2 || j === 5 ? 0.3 : 0), 0.2); L.flaeche(x + 25, y - 9, 6, 1, F.blau, 0.8, 0); // Regentonne
  L.r(x - 27, y - 6, 4, 6, K); for (const [a, b] of [[-28, 2], [-26, 4], [-28, 5]]) { L.r(x + a, y - b - 1, 4, 3, K); L.r(x + a + 1, y - b, 2, 1, F.holz[7]); } // Holzscheite
  L.sichern('haus1.png');
}
function haus2() {
  const L = leinen(64, 70), x = 32, y = 70;
  kamin(L, x + 11, y - 69, 9, 22, F.ziegel);
  putzwand(L, x - 24, y - 41, 48, 41, 5); sockel(L, x - 24, y - 5, 48, 5);
  balken(L, x - 25, y - 22, 50, 4); L.r(x - 24, y - 18, 48, 1, F.putz[0]); L.r(x - 24, y - 17, 48, 1, F.putz[1]); for (const d of [-24, -10, 7, 21]) { balken(L, x + d, y - 40, 3, 18); balken(L, x + d, y - 18, 3, 13); }
  strebe(L, x - 21, y - 24, x - 11, y - 36); strebe(L, x + 10, y - 36, x + 20, y - 24);
  ziegel(L, x, y - 40, 58, 22, F.ziegel);
  tuer(L, x - 6, y - 1, 12, 15, true); fenster(L, x - 20, y - 15, 7, 8, false); fenster(L, x + 13, y - 15, 7, 8, false); fenster(L, x - 4, y - 35, 8, 8, true); blumen(L, x - 6, y - 25, 12);
  L.r(x + 10, y - 29, 8, 1, K); L.linie(x + 17, y - 28, x + 17, y - 26, K); // Zunftzeichen
  L.sichern('haus2.png');
}
function fischerei() {
  const w = 68, h = 54, L = leinen(w * 2, h);
  for (let f = 0; f < 2; f++) {
    L.feld(f * w, w); const x = 34, y = h;
    for (const k of [4, 20, 40, 58]) { L.r(k, y - 4, 4, 4, K); L.r(k + 1, y - 4, 1, 4, F.holz[4]); L.r(k + 2, y - 4, 1, 4, F.holz[2]); }
    L.r(0, y - 7, 68, 4, K); L.flaeche(0, y - 6, 68, 2, F.holz, (i, j) => 0.66 - j * 0.3 - (i % 7 === 0 ? 0.5 : 0) + (rausch(i / 7 | 0, 1) - 0.5) * 0.2, 0.2); // Steg
    L.r(x - 31, y - 28, 42, 22, K); L.flaeche(x - 30, y - 28, 40, 21, F.blau, (i, j) => 0.66 - (i / 40) * 0.3 - (j < 5 ? 0.42 - j * 0.07 : 0) + (j % 4 === 3 ? -0.3 : j % 4 === 0 ? 0.12 : 0) + (rausch(i >> 3, j >> 2, 7) - 0.5) * 0.2, 0.3);
    balken(L, x - 30, y - 26, 2, 19); balken(L, x + 8, y - 26, 2, 19);
    ziegel(L, x - 10, y - 26, 48, 18, F.holz.slice(1, 7)); // Holzschindeln
    L.r(x - 27, y - 22, 20, 15, K); L.flaeche(x - 26, y - 21, 18, 14, F.holz, (i, j) => 0.02 + j * 0.008, 0.2); // Bootsschuppen
    for (let j = 0; j < 6; j++) for (let i = j >> 1; i < 16 - (j >> 1); i++) L.ton(x - 25 + i, y - 13 + j, j === 0 ? F.holz : F.ziegel, j === 0 ? 0.9 : 0.62 - i * 0.02 - (j === 3 ? 0.25 : 0), 0.2); L.linie(x - 24, y - 15, x - 12, y - 17, F.holz[6]);
    fenster(L, x - 2, y - 20, 7, 7, false); for (let i = 0; i < 5; i++) L.p(x - 3 + i * 2, y - 10, F.putz[2]);
    // Trockengestell mit Fischen und Netz
    for (const q of [x + 16, x + 31]) { L.r(q, y - 35, 2, 29, F.holz[4]); L.r(q + 1, y - 35, 1, 29, F.holz[1]); } L.r(x + 14, y - 34, 20, 1, F.holz[5]); L.r(x + 14, y - 33, 20, 1, F.holz[1]);
    for (let k = 0; k < 4; k++) { const q = x + 19 + k * 3, v = Math.round(Math.sin(k * 2 + f * 3)); L.p(q, y - 32, K); for (let j = 0; j < 8; j++) { L.p(q + (v && j > 4 ? v : 0), y - 31 + j, j === 6 ? F.blau[1] : F.blau[j < 5 ? 4 : 3]); if (j > 1 && j < 5) L.p(q + 1, y - 31 + j, F.blau[1]); } L.p(q, y - 31, K); }
    for (let j = 0; j < 12; j++) for (let i = 0; i < 13; i++) if ((i + j) % 4 === 0 || (i - j + 24) % 4 === 0) if (j < 11 - Math.sin((i / 12) * 3.14) * -1) L.p(x + 18 + i, y - 21 + j, F.putz[(i + j) % 3 ? 1 : 2]);
    for (let i = 0; i < 5; i++) L.r(x + 18 + i * 3, y - 9, 2, 2, i % 2 ? '#c4532f' : F.putz[3]); // Schwimmer
    L.r(x + 25, y - 13, 9, 7, K); L.flaeche(x + 26, y - 12, 7, 5, F.holz, (i, j) => 0.75 - (j % 2) * 0.35, 0); L.r(x + 27, y - 14, 5, 2, F.blau[4]); L.p(x + 28, y - 14, F.blau[2]); // Kiste voll Fisch
  }
  L.sichern('fischerei.png');
}

// ---------- Tannhorn ----------
const BODEN = [564, 448, 332, 216], LINKS = [12, 20, 44, 68], RECHTS = [424, 422, 412, 402], TREPPE = [0, 52, 72, 96];
function tanne(L, x, y, h, rnd, fern = 0) {
  x = Math.round(x); y = Math.round(y); L.r(x - 1, y - 6, 4, 6, K); L.r(x, y - 6, 1, 6, F.holz[3]); L.r(x + 1, y - 6, 1, 6, F.holz[1]);
  const lagen = Math.round(h / 6), s0 = Math.floor(rnd() * 999);
  for (let k = 0; k < lagen; k++) { // von oben nach unten, jede Lage hängt über der nächsten
    const o = y - 5 - h + k * 6, breite = 3 + (k / lagen) * h * 0.3, hoch = 10;
    for (let j = 0; j < hoch; j++) {
      const w = breite * (0.25 + (j / hoch) * 0.85) + rausch(j, k, s0) * 2;
      for (let i = -Math.round(w); i <= w; i++) {
        const u = i / (w + 0.5), zotte = rausch((i + 60) >> 1, k, s0 + 1) * 4; if (j > hoch - zotte + Math.abs(u) * 1.5) continue;
        L.ton(x + i, o + j, F.tanne, 0.66 - fern - u * 0.34 - (j < 3 && k ? 0.34 - j * 0.08 : 0) + (rausch((x + i) >> 1, o + j, 5) - 0.5) * 0.34 + (j > hoch - zotte - 2 ? 0.12 : 0), 0.5);
      }
    }
  }
  L.r(x, y - 8 - h, 1, 5, F.tanne[4]);
}
function fels(L, kante, y0, y1, rnd) {
  const l = kante(y1)[0] - 8, r = kante(y1)[1] + 8, g = 21, kerne = [], spalte = new Map();
  for (let y = y0 - 14; y < y1 + 22; y += 17) for (let x = l; x < r; x += g) { const k = [x + rnd() * 19, y + rnd() * 16, rnd(), rnd() * 6.3]; const s = Math.floor(k[0] / 32); (spalte.get(s) || spalte.set(s, []).get(s)).push(kerne.push(k) - 1); }
  const zelle = (x, y) => { // nächster und zweitnächster Kern
    x += (wolke(x, y, 7, 11) - 0.5) * 7; y += (wolke(x, y, 7, 12) - 0.5) * 7; let n = 0, d = 1e9, d2 = 1e9; const s = Math.floor(x / 32);
    for (const q of [s - 1, s, s + 1]) for (const k of spalte.get(q) || []) { const [a, b] = kerne[k], m = Math.abs(x - a) * 0.75 + Math.abs(y - b) * 0.6 + Math.hypot(x - a, y - b) * 0.6; if (m < d) { d2 = d; d = m; n = k; } else if (m < d2) d2 = m; }
    return [n, d2 - d];
  };
  for (let y = y0; y < y1; y++) {
    const [a, b] = kante(y);
    for (let x = a; x < b; x++) {
      const [k, rand] = zelle(x, y), [kx, ky, hell, dreh] = kerne[k], dx = (x - kx) / 13, dy = (y - ky) / 13, s = (x - a) / (b - a);
      let t = 0.66 - s * 0.28 + (hell - 0.5) * 0.22 - dx * 0.17 - dy * 0.2 + (Math.cos(dreh) * dx + Math.sin(dreh) * dy > 0.25 ? -0.1 : 0.04) + (wolke(x, y, 3, 4) - 0.5) * 0.16;
      if (rand < 1.1) t = 0.2 + (1 - s) * 0.1; else if (rand < 3) t += dy < -0.1 || dx < -0.35 ? 0.2 : -0.12;
      t -= klemme(1 - (y - y0) / 16) * 0.42 + klemme(1 - (b - x) / 14) * 0.2 + klemme((y - y1 + 8) / 8) * 0.2; // Schatten unter der Narbe, an der Kante und am Fuß
      L.ton(x, y, F.fels, t, 0.6);
    }
  }
}
function busch(L, x, y, r, rnd) { for (let k = 0; k < 5; k++) { const a = x + (rnd() - 0.5) * r * 1.6, b = y - r * 0.5 - rnd() * r * 0.6, q = r * (0.45 + rnd() * 0.3); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j < q * q * (0.75 + rausch(Math.round(a + i), Math.round(b + j), 2) * 0.35)) L.ton(Math.round(a + i), Math.round(b + j), F.tanne, 0.55 - (i + j) / q * 0.25 + (rausch(Math.round(a + i) >> 1, Math.round(b + j) >> 1, 3) - 0.5) * 0.3, 0.4); } }
function tannhorn() {
  const L = leinen(432, 660), rnd = wuerfel(77);
  const kuppe = (x) => BODEN[3] - 30 - Math.sin(((x - 76) / 320) * Math.PI) * 22 - Math.sin(x * 0.105) * 4;
  for (let x = LINKS[3] + 10; x < RECHTS[3] - 10; x++) { const o = Math.round(kuppe(x)); for (let y = o; y < BODEN[3]; y++) L.ton(x, y, F.gras, 0.42 - (y - o) * 0.006 + (y - o < 2 ? 0.25 : 0) + (wolke(x, y, 6, 1) - 0.5) * 0.4, 0.7); }
  const wald = Array.from({ length: 44 }, () => [86 + rnd() * 298, rnd()]).sort((a, b) => a[1] - b[1]);
  for (const [x, t] of wald) tanne(L, x, kuppe(x) + 6 + t * 22, 26 + rnd() * 20, rnd, 0.24 - t * 0.22);
  for (let e = 3; e >= 0; e--) {
    const y = BODEN[e], l = LINKS[e], r = RECHTS[e], unten = e ? BODEN[e - 1] - 8 : 584, w1 = rnd() * 6, w2 = rnd() * 6;
    const kante = (yy) => { const t = Math.max(0, (yy - y) / (unten - y)), z = (q) => (wolke(q * 40, yy, 9, 3) - 0.5) * 9 + (wolke(q * 40, yy, 3, 3) - 0.5) * 4; return [Math.round(l + 3 - (e ? 12 : 4) * t + z(w1)), Math.round(r - 3 + (e ? 8 : 2) * t + z(w2))]; };
    if (e) {
      fels(L, kante, y + 4, unten + 8, rnd);
      for (let k = 0; k < 6; k++) { // Simse mit Gras und Farn
        const x = l + 50 + rnd() * (r - l - 110), yy = y + 32 + rnd() * 52, b = 16 + rnd() * 20;
        for (let i = 0; i < b; i++) { const v = Math.round(Math.sin(i / b * 3.14) * 1.2), n = 2 + Math.floor(rausch(i, k, 6) * 6 * Math.sin((i + 1) / b * 3)); for (let j = -v; j < 3 + n; j++) L.ton(x + i, yy + j, F.gras, j < 1 ? 0.75 - i / b * 0.2 : 0.4 - j * 0.05, 0.3); }
        if (rnd() > 0.5) for (let q = -3; q <= 3; q++) L.linie(x + b / 2, yy - 2, x + b / 2 + q * 2, yy - 7 + Math.abs(q), F.gras[q < 0 ? 5 : 3]);
      }
      for (let k = 0; k < 8; k++) { let x = l + 50 + rnd() * (r - l - 80); const n = 16 + rnd() * 34; for (let j = 0; j < n; j++) { L.p(x, y + 8 + j, F.gras[1]); if (j % 3 === 0) { L.p(x - 1, y + 8 + j, F.gras[4]); L.p(x + 1, y + 9 + j, F.gras[2]); } if (rnd() > 0.72) x += rnd() > 0.5 ? 1 : -1; } } // Ranken
      // Steintreppe mit Geländer
      const tx = TREPPE[e] - 28, breit = 22; L.r(tx - 1, y + 2, breit + 3, unten - y + 8, K);
      for (let j = 0; j < unten - y + 6; j++) for (let i = 0; i < breit; i++) { const st = j % 6; L.ton(tx + i, y + 3 + j, F.fels, (st < 2 ? 0.98 : st < 5 ? 0.62 : 0.06) - (i / breit) * 0.26 + (rausch((i + (j / 6 | 0) * 5) / 8 | 0, j / 6 | 0, 2) - 0.5) * 0.16, 0.4); }
      for (let j = -6; j < unten - y; j += 18) { L.r(tx + breit, y + j, 3, 15, K); L.r(tx + breit + 1, y + j + 1, 1, 13, F.holz[5]); } L.r(tx + breit + 1, y - 6, 1, unten - y + 8, F.holz[4]); L.r(tx + breit + 2, y - 6, 1, unten - y + 8, F.holz[1]);
    } else { // Kaimauer
      for (let j = 0; j < 22; j++) for (let x = l - 4; x < r + 4; x++) {
        const lage = Math.floor(j / 7), q = x + (lage % 2) * 9 + 40, st = Math.floor(q / 18), m = q % 18, v = j % 7;
        const t = v === 6 || m === 17 ? 0.05 : 0.5 + (rausch(st, lage, 4) - 0.5) * 0.3 + (v === 0 || m === 0 ? 0.24 : 0) - (v === 5 || m === 16 ? 0.16 : 0) + (wolke(x, j, 3, 5) - 0.5) * 0.18 - lage * 0.08;
        if (j > 13 && wolke(x, j, 8, 9) > 0.62) L.ton(x, y + 6 + j, F.gras, 0.25 + rausch(x, j) * 0.2, 0.3); else L.ton(x, y + 6 + j, F.fels, t, 0.5); // unten Algen
      }
      L.r(l - 4, y + 5, r - l + 8, 1, F.fels[7]); L.r(l - 4, y + 28, r - l + 8, 1, K);
    }
    if (e) {
      for (let x = l - 4; x < r + 4; x++) { // Grasnarbe mit einzelnen Halmen
        const n = 3 + Math.floor(wolke(x, e, 4, 2) * 9 + rausch(x, e, 3) * 5), ho = Math.floor(rausch(x, e, 4) * 3.4);
        for (let j = -12 - ho; j < 6 + n; j++) L.ton(x, y + j, F.gras, j < -11 ? 0.8 : j < 5 ? 0.62 - (j + 11) * 0.014 + (wolke(x, y + j, 5, 6) - 0.5) * 0.42 + (rausch(x, y + j, 8) > 0.9 ? 0.2 : 0) : 0.4 - (j - 5) * 0.035 + (x % 2) * 0.1, 0.7);
      }
      for (let x = l + 8; x < r - 12; x++) { const m = Math.round(Math.sin(x * 0.07) * 1.2), b = 3 + Math.round(wolke(x, 1, 9, 4) * 2); for (let j = 0; j < b; j++) L.ton(x, y - 2 + m + j, F.fels, 0.95 - j * 0.09 + (rausch(x >> 1, j, 5) - 0.5) * 0.35, 0.4); if (rausch(x, 3, 3) > 0.93) L.r(x, y - 2 + m, 2, 1, F.putz[1]); } // Pfad
      for (let k = 0; k < 22; k++) { const x = l + 6 + rnd() * (r - l - 12), yy = y - 10 + rnd() * 6, c = ['#dcae3c', '#f6f1e6', '#c4532f'][k % 3]; L.p(x, yy + 1, F.gras[1]); L.p(x, yy, c); if (k % 2) L.p(x + 1, yy, c); }
      for (let k = 0; k < 4; k++) { const x = l + 30 + rnd() * (r - l - 60); L.flaeche(Math.round(x), y - 9, 5, 3, F.fels, (i, j) => 0.95 - i * 0.12 - j * 0.15, 0.2); } // Findlinge
      busch(L, l + 18, y - 2, 6, rnd); busch(L, r - 24, y - 2, 7, rnd);
      tanne(L, l + 6, y - 3, 34, rnd); tanne(L, r - 6, y - 2, 30, rnd); if (e < 3) tanne(L, r - 20, y - 6, 20, rnd, 0.06);
    } else {
      for (let j = 0; j < 18; j++) for (let x = l - 4; x < r + 4; x++) { // Kopfsteinpflaster
        const lage = Math.floor(j / 4), q = x + (lage % 2) * 4 + 40, st = Math.floor(q / 8), m = q % 8, v = j % 4, ecke = (m === 0 || m === 6) && (v === 0 || v === 2);
        L.ton(x, y - 12 + j, F.fels, v === 3 || m === 7 || ecke ? 0.5 : 0.84 + (rausch(st, lage, 7) - 0.5) * 0.28 + (v === 0 ? 0.12 : 0) - j * 0.008, 0.4);
      }
      for (const x of [64, 244, 308]) { L.r(x, y - 8, 8, 14, K); L.flaeche(x + 1, y - 7, 6, 3, F.schiefer, (i) => 1 - i * 0.12, 0.3); L.flaeche(x + 2, y - 3, 4, 8, F.schiefer, (i) => 0.7 - i * 0.2, 0.3); L.r(x, y - 1, 8, 1, F.putz[1]); L.r(x, y + 1, 8, 1, F.putz[0]); } // Poller mit Tau
    }
  }
  // Anleger
  const y = BODEN[0]; for (let x = 328; x < 432; x += 26) { L.r(x, y + 4, 6, 30, K); L.flaeche(x + 1, y + 4, 4, 29, F.holz, (i, j) => 0.62 - i * 0.14 - (j > 18 ? 0.25 : 0) + (rausch(x + i, j >> 2, 5) - 0.5) * 0.2, 0.3); if (x % 52 === 16) for (const j of [10, 12, 14]) L.r(x, y + j, 6, 1, F.putz[j % 4 ? 0 : 1]); }
  L.r(316, y - 4, 116, 9, K); for (let x = 317; x < 432; x++) for (let j = 0; j < 7; j++) { const m = (x - 317) % 10, br = (x - 317) / 10 | 0; L.ton(x, y - 3 + j, F.holz, m === 9 ? 0.05 : j < 3 ? 0.8 + (rausch(br, 1) - 0.5) * 0.2 - j * 0.05 + (rausch(x, j, 3) - 0.5) * 0.08 : 0.42 - (j - 3) * 0.09, 0.3); if (j === 1 && (m === 2 || m === 6)) L.p(x, y - 2, F.holz[2]); }
  L.sichern('insel-tannhorn.png');
}
mkdirSync(ZIEL, { recursive: true });
kontor(); haus1(); haus2(); fischerei(); tannhorn();
