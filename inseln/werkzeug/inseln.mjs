// Malt die drei Inseln
import { wuerfel } from '../js/stift.js';
import { FEIN as F } from './palette.mjs';
import { leinen, form, vieleck, oval, kugel, klemme, rausch, wolke, K } from './stoffe.mjs';

const BODEN = [564, 448, 332, 216], LINKS = [12, 20, 44, 68], RECHTS = [424, 422, 412, 402], TREPPE = [0, 52, 72, 96];
export function tanne(L, x, y, h, rnd, fern = 0) {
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
// Relief: Licht von links oben auf einer gedachten Höhe
const relief = (hoch, x, y, d = 2) => hoch(x + d, y + d * 0.5) - hoch(x - d, y - d * 0.5);
function kreide(L, kante, y0, y1) { // senkrechte Pfeiler, feine Klüfte und dünne Feuersteinbänder
  const hoch = (x, y) => { const q = x + (wolke(x, y, 18, 21) - 0.5) * 12; return wolke(q, y * 0.16, 22, 22) * 1.1 + wolke(q, y * 0.3, 9, 23) * 0.55 + wolke(x, y * 0.8, 5, 24) * 0.22; };
  for (let y = y0; y < y1; y++) {
    const [a, b] = kante(y);
    for (let x = a; x < b; x++) {
      const s = (x - a) / (b - a), lage = (y - y0 + Math.round(Math.sin(x * 0.03) * 4 + wolke(x, 1, 14, 25) * 5)) % 27, tief = hoch(x, y);
      let t = 0.78 - s * 0.3 - relief(hoch, x, y) * 0.95 + (tief - 0.95) * 0.3 + (rausch(x, y, 26) - 0.5) * 0.07;
      if (lage === 13) t -= 0.2; if (lage === 14) t += 0.12; // Bankung
      const kluft = wolke(x + y * 0.12, y * 0.22, 7, 27); if (Math.abs(kluft - 0.5) < 0.018) t -= 0.28;
      t -= klemme(1 - (y - y0) / 16) * 0.5 + klemme(1 - (b - x) / 14) * 0.2 + klemme((y - y1 + 8) / 8) * 0.2;
      if (lage === 13 && wolke(x, y0, 5, 28) > 0.62) L.ton(x, y, F.fels, 0.75 + (x % 3) * 0.12, 0.2); else L.ton(x, y, F.kreide, t, 0.6);
    }
  }
}
function lehm(L, kante, y0, y1, rnd) { // waagerechte Lagen, Regenrinnen und eingeschlossene Steine
  const hoch = (x, y) => { const q = x + (wolke(x, y, 16, 31) - 0.5) * 9; return wolke(q, y * 0.2, 24, 32) * 1.2 + wolke(q, y * 0.35, 9, 33) * 0.5; };
  const steine = Array.from({ length: 26 }, () => { const y = y0 + 16 + rnd() * (y1 - y0 - 30), [a, b] = kante(Math.round(y)); return [a + 44 + rnd() * (b - a - 60), y, 3 + rnd() * 4, 2 + rnd() * 1.8]; });
  for (let y = y0; y < y1; y++) {
    const [a, b] = kante(y);
    for (let x = a; x < b; x++) {
      const s = (x - a) / (b - a), q = y - y0 + Math.sin(x * 0.028 + 1) * 5 + wolke(x, 2, 26, 34) * 9, n = Math.floor(q / 9), v = q / 9 - n;
      let t = 0.66 - s * 0.28 - relief(hoch, x, y) * 0.75 + (rausch(n, 7, 35) - 0.5) * 0.3 + (v < 0.12 ? 0.16 : v > 0.86 ? -0.2 : 0) + (wolke(x, y * 3, 5, 36) - 0.5) * 0.18;
      t -= klemme(1 - (y - y0) / 16) * 0.5 + klemme(1 - (b - x) / 14) * 0.2 + klemme((y - y1 + 8) / 8) * 0.2;
      L.ton(x, y, F.lehm, t, 0.6);
    }
  }
  for (const [x, y, a, b] of steine) oval(L, Math.round(x), Math.round(y), a, b, F.fels, kugel(0.75, 0.24), 0.4, F.lehm[0]);
}
function busch(L, x, y, r, rnd) { for (let k = 0; k < 5; k++) { const a = x + (rnd() - 0.5) * r * 1.6, b = y - r * 0.5 - rnd() * r * 0.6, q = r * (0.45 + rnd() * 0.3); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (i * i + j * j < q * q * (0.75 + rausch(Math.round(a + i), Math.round(b + j), 2) * 0.35)) L.ton(Math.round(a + i), Math.round(b + j), F.tanne, 0.55 - (i + j) / q * 0.25 + (rausch(Math.round(a + i) >> 1, Math.round(b + j) >> 1, 3) - 0.5) * 0.3, 0.4); } }
export function obstbaum(L, x, y, g, rnd) { // g = Kronenradius
  x = Math.round(x); y = Math.round(y); L.r(x - 2, y - g, 5, g, K); L.flaeche(x - 1, y - g, 3, g, F.holz, (i) => 0.6 - i * 0.2, 0.2); for (let i = -4; i < 6; i++) if (L.voll(x + i, y)) L.p(x + i, y, F.gras[1]);
  const my = y - g * 1.75, ball = Array.from({ length: 9 }, (_, k) => { const w = k * 0.7 + rnd(), q = k ? g * 0.52 : 0; return [x + Math.cos(w) * q, my + Math.sin(w) * q * 0.85, g * (k ? 0.45 + rnd() * 0.14 : 0.8)]; });
  const drin = (a, b) => ball.some(([u, v, q]) => Math.hypot(a + 0.5 - u, b + 0.5 - v) < q - rausch(a, b, 6) * 0.9);
  form(L, [x - g * 1.3, my - g * 1.2, x + g * 1.3, my + g * 1.2], drin, F.tanne, (a, b) => { let t = 0; for (const [u, v, q] of ball) { const du = (a - u) / q, dv = (b - v) / q; if (du * du + dv * dv < 1.1) t = Math.max(t, 0.52 - (du + dv) * 0.24); } return t - ((a - x) / g + (b - my) / g) * 0.13 + (rausch(a >> 1, b >> 1, 7) - 0.5) * 0.3; }, 0.4, F.tanne[0]);
  for (let k = 0; k < g * 0.8; k++) { const w = rnd() * 6.3, q = rnd() * g * 0.85, a = Math.round(x + Math.cos(w) * q), b = Math.round(my + Math.sin(w) * q * 0.9); L.r(a, b, 2, 2, F.ziegel[3]); L.p(a, b, F.ziegel[6]); L.p(a + 1, b + 1, F.ziegel[1]); }
}
function garbe(L, x, y) { x = Math.round(x); y = Math.round(y); vieleck(L, [[x - 7, y], [x - 2, y - 9], [x - 5, y - 16], [x + 6, y - 16], [x + 3, y - 9], [x + 8, y]], F.korn, (a, b) => 0.75 - (a - x + 7) * 0.035 + (rausch(a, 1, 4) - 0.5) * 0.5, 0.3); L.r(x - 2, y - 9, 5, 2, F.ziegel[2]); }
function kuppeTannhorn(L, rnd) {
  const kuppe = (x) => BODEN[3] - 30 - Math.sin(((x - 76) / 320) * Math.PI) * 22 - Math.sin(x * 0.105) * 4;
  for (let x = LINKS[3] + 10; x < RECHTS[3] - 10; x++) { const o = Math.round(kuppe(x)); for (let y = o; y < BODEN[3]; y++) L.ton(x, y, F.gras, 0.42 - (y - o) * 0.006 + (y - o < 2 ? 0.25 : 0) + (wolke(x, y, 6, 1) - 0.5) * 0.4, 0.7); }
  const wald = Array.from({ length: 44 }, () => [86 + rnd() * 298, rnd()]).sort((a, b) => a[1] - b[1]);
  for (const [x, t] of wald) tanne(L, x, kuppe(x) + 6 + t * 22, 26 + rnd() * 20, rnd, 0.24 - t * 0.22);
}
function kuppeWitthall(L, rnd) { // Hügelrücken mit Steinkreis
  const kuppe = (x) => BODEN[3] - 26 - Math.sin(((x - 76) / 320) * Math.PI) * 28 - Math.sin(x * 0.03) * 6;
  for (let x = LINKS[3] + 10; x < RECHTS[3] - 10; x++) { const o = Math.round(kuppe(x)) - Math.floor(rausch(x, 2) * 2.5); for (let y = o; y < BODEN[3]; y++) L.ton(x, y, F.gras, 0.72 - (y - o) * 0.008 - ((x - 76) / 320) * 0.12 + (y - o < 3 ? 0.18 : 0) + (wolke(x, y * 2.2, 16, 41) - 0.5) * 0.5 + (wolke(x, y, 4, 42) - 0.5) * 0.22, 0.7); }
  for (let k = 0; k < 34; k++) { const x = 84 + rnd() * 300, y = Math.round(kuppe(x) + 8 + rnd() * 34); L.p(x, y, ['#f6f1e6', '#ffd36b', '#c4532f'][k % 3]); L.p(x, y + 1, F.gras[1]); }
  const stein = (x, y, b, h, s) => { vieleck(L, [[x - b / 2, y], [x - b / 2 + 1, y - h + 2], [x - b / 4, y - h], [x + b / 3, y - h + 1], [x + b / 2, y - h + 4], [x + b / 2 + 0.6, y]], F.fels, (a, c) => 0.98 - ((a - x) / b + 0.5) * 0.5 + (wolke(a, c, 3, s) - 0.5) * 0.36 - (y - c < 4 ? 0.12 : 0), 0.4); for (let i = -b / 2 - 1; i < b / 2 + 2; i++) { L.p(x + i, y, F.gras[1]); if (rausch(i, s, 3) > 0.4) L.p(x + i, y - 1, F.gras[4]); } if (s % 2) for (let i = 0; i < 4; i++) L.p(x - b / 2 + 1 + i, y - h + 6 + i % 3, F.gras[4]); };
  for (const [x, h] of [[212, 13], [230, 15], [250, 12]]) stein(x, Math.round(kuppe(x)) + 5, 7, h, x); // hintere Reihe
  for (const [x, h] of [[188, 20], [206, 28], [224, 29], [244, 25], [264, 17]]) stein(x, Math.round(kuppe(x)) + 12, 11, h, x + 1);
  const o = Math.round(kuppe(215)) - 21; vieleck(L, [[197, o + 7], [198, o], [231, o - 1], [234, o + 6]], F.fels, (a, c) => 1 - (c - o) * 0.09 - (a - 197) * 0.006, 0.4); // Deckstein
  for (const [x, r] of [[112, 12], [130, 8], [318, 11], [340, 14], [360, 9]]) busch(L, x, kuppe(x) + 12, r, rnd);
}
function kuppeHalmerau(L, rnd) { // Felder im Hintergrund, Obstbäume und Garben
  const kuppe = (x) => BODEN[3] - 28 - Math.sin(((x - 76) / 320) * Math.PI) * 20 - Math.sin(x * 0.025 + 1) * 6, feld = (x) => (x > 122 && x < 210) || (x > 236 && x < 334);
  for (let x = LINKS[3] + 10; x < RECHTS[3] - 10; x++) { const o = Math.round(kuppe(x)); for (let y = o; y < BODEN[3]; y++) L.ton(x, y, F.gras, 0.66 - (y - o) * 0.006 + (y - o < 2 ? 0.25 : 0) + (wolke(x, y * 2, 12, 51) - 0.5) * 0.45, 0.7); }
  for (let x = 120; x < 336; x++) if (feld(x)) { const o = Math.round(kuppe(x)); for (let j = 2; j < 32; j++) { const v = j % 5; L.ton(x, o + j - (rausch(x, j / 5 | 0, 5) > 0.6 ? 1 : 0), F.korn, 0.86 - v * 0.15 + (rausch(x, j, 52) - 0.5) * 0.3 - (x % 98) * 0.001, 0.4); } if (!feld(x - 1) || !feld(x + 1)) L.r(x, o + 2, 1, 30, F.korn[0]); }
  for (const x of [142, 166, 190, 256, 282, 308]) garbe(L, x, kuppe(x) + 9);
  for (const [x, g] of [[104, 13], [223, 17], [348, 13], [372, 12]]) obstbaum(L, x, kuppe(x) + 12, g, rnd);
}
const ART = {
  tannhorn: { stein: F.fels, kuppe: kuppeTannhorn, wand: fels },
  witthall: { stein: F.kreide, kuppe: kuppeWitthall, wand: kreide },
  halmerau: { stein: F.lehm, kuppe: kuppeHalmerau, wand: lehm },
};
function insel(id) {
  const L = leinen(432, 660), rnd = wuerfel(77), A = ART[id], nadel = id === 'tannhorn';
  A.kuppe(L, rnd);
  for (let e = 3; e >= 0; e--) {
    const y = BODEN[e], l = LINKS[e], r = RECHTS[e], unten = e ? BODEN[e - 1] - 8 : 584, w1 = rnd() * 6, w2 = rnd() * 6;
    const kante = (yy) => { const t = Math.max(0, (yy - y) / (unten - y)), z = (q) => (wolke(q * 40, yy, 9, 3) - 0.5) * 9 + (wolke(q * 40, yy, 3, 3) - 0.5) * 4; return [Math.round(l + 3 - (e ? 12 : 4) * t + z(w1)), Math.round(r - 3 + (e ? 8 : 2) * t + z(w2))]; };
    if (e) {
      A.wand(L, kante, y + 4, unten + 8, rnd);
      for (let k = 0; k < 6; k++) { // Simse mit Gras und Farn
        const x = l + 50 + rnd() * (r - l - 110), yy = y + 32 + rnd() * 52, b = 16 + rnd() * 20;
        for (let i = 0; i < b; i++) { const v = Math.round(Math.sin(i / b * 3.14) * 1.2), n = 2 + Math.floor(rausch(i, k, 6) * 6 * Math.sin((i + 1) / b * 3)); for (let j = -v; j < 3 + n; j++) L.ton(x + i, yy + j, F.gras, j < 1 ? 0.75 - i / b * 0.2 : 0.4 - j * 0.05, 0.3); }
        if (rnd() > 0.5) for (let q = -3; q <= 3; q++) L.linie(x + b / 2, yy - 2, x + b / 2 + q * 2, yy - 7 + Math.abs(q), F.gras[q < 0 ? 5 : 3]);
      }
      for (let k = 0; k < 8; k++) { let x = l + 50 + rnd() * (r - l - 80); const n = 16 + rnd() * 34; for (let j = 0; j < n; j++) { L.p(x, y + 8 + j, F.gras[1]); if (j % 3 === 0) { L.p(x - 1, y + 8 + j, F.gras[4]); L.p(x + 1, y + 9 + j, F.gras[2]); } if (rnd() > 0.72) x += rnd() > 0.5 ? 1 : -1; } } // Ranken
      // Steintreppe mit Geländer
      const tx = TREPPE[e] - 28, breit = 22; L.r(tx - 1, y + 2, breit + 3, unten - y + 8, K);
      for (let j = 0; j < unten - y + 6; j++) for (let i = 0; i < breit; i++) { const st = j % 6; L.ton(tx + i, y + 3 + j, A.stein, (st < 2 ? 0.98 : st < 5 ? 0.62 : 0.06) - (i / breit) * 0.26 + (rausch((i + (j / 6 | 0) * 5) / 8 | 0, j / 6 | 0, 2) - 0.5) * 0.16, 0.4); }
      for (let j = -6; j < unten - y; j += 18) { L.r(tx + breit, y + j, 3, 15, K); L.r(tx + breit + 1, y + j + 1, 1, 13, F.holz[5]); } L.r(tx + breit + 1, y - 6, 1, unten - y + 8, F.holz[4]); L.r(tx + breit + 2, y - 6, 1, unten - y + 8, F.holz[1]);
    } else { // Kaimauer
      for (let j = 0; j < 22; j++) for (let x = l - 4; x < r + 4; x++) {
        const lage = Math.floor(j / 7), q = x + (lage % 2) * 9 + 40, st = Math.floor(q / 18), m = q % 18, v = j % 7;
        const t = v === 6 || m === 17 ? 0.05 : 0.5 + (rausch(st, lage, 4) - 0.5) * 0.3 + (v === 0 || m === 0 ? 0.24 : 0) - (v === 5 || m === 16 ? 0.16 : 0) + (wolke(x, j, 3, 5) - 0.5) * 0.18 - lage * 0.08;
        if (j > 13 && wolke(x, j, 8, 9) > 0.62) L.ton(x, y + 6 + j, F.gras, 0.25 + rausch(x, j) * 0.2, 0.3); else L.ton(x, y + 6 + j, A.stein, nadel ? t : t + 0.12, 0.5); // unten Algen
      }
      L.r(l - 4, y + 5, r - l + 8, 1, A.stein[A.stein.length - 1]); L.r(l - 4, y + 28, r - l + 8, 1, K);
    }
    if (e) {
      for (let x = l - 4; x < r + 4; x++) { // Grasnarbe mit einzelnen Halmen
        const n = 3 + Math.floor(wolke(x, e, 4, 2) * 9 + rausch(x, e, 3) * 5), ho = Math.floor(rausch(x, e, 4) * 3.4);
        for (let j = -12 - ho; j < 6 + n; j++) L.ton(x, y + j, F.gras, j < -11 ? 0.8 : j < 5 ? 0.62 - (j + 11) * 0.014 + (wolke(x, y + j, 5, 6) - 0.5) * 0.42 + (rausch(x, y + j, 8) > 0.9 ? 0.2 : 0) : 0.4 - (j - 5) * 0.035 + (x % 2) * 0.1, 0.7);
      }
      for (let x = l + 8; x < r - 12; x++) { const m = Math.round(Math.sin(x * 0.07) * 1.2), b = 3 + Math.round(wolke(x, 1, 9, 4) * 2); for (let j = 0; j < b; j++) L.ton(x, y - 2 + m + j, F.fels, 0.95 - j * 0.09 + (rausch(x >> 1, j, 5) - 0.5) * 0.35, 0.4); if (rausch(x, 3, 3) > 0.93) L.r(x, y - 2 + m, 2, 1, F.putz[1]); } // Pfad
      for (let k = 0; k < 22; k++) { const x = l + 6 + rnd() * (r - l - 12), yy = y - 10 + rnd() * 6, c = ['#dcae3c', '#f6f1e6', '#c4532f'][k % 3]; L.p(x, yy + 1, F.gras[1]); L.p(x, yy, c); if (k % 2) L.p(x + 1, yy, c); }
      for (let k = 0; k < 4; k++) { const x = l + 30 + rnd() * (r - l - 60); L.flaeche(Math.round(x), y - 9, 5, 3, F.fels, (i, j) => 0.95 - i * 0.12 - j * 0.15, 0.2); } // Findlinge
      if (id !== 'halmerau') { busch(L, l + 18, y - 2, 6, rnd); busch(L, r - 24, y - 2, 7, rnd); }
      if (id === 'witthall') { busch(L, l + 6, y - 2, 10, rnd); busch(L, r - 6, y - 2, 12, rnd); vieleck(L, [[r - 43, y - 1], [r - 42, y - 7], [r - 37, y - 11], [r - 31, y - 8], [r - 29, y - 1]], F.kreide, (a, b) => 0.85 - (a - r + 43) * 0.045 - (b - y + 11) * 0.03 + (a - r + 43 > (b - y + 14) ? -0.12 : 0.05), 0.4); }
      if (id === 'halmerau') { obstbaum(L, l + 7, y - 2, 13, rnd); obstbaum(L, r - 7, y - 2, 11, rnd); }
      if (nadel) { tanne(L, l + 6, y - 3, 34, rnd); tanne(L, r - 6, y - 2, 30, rnd); if (e < 3) tanne(L, r - 20, y - 6, 20, rnd, 0.06); }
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
  L.sichern(`insel-${id}.png`);
}
export const alle = Object.keys(ART).map((id) => () => insel(id));
