// Malt die Zeichen für Waren und Stimmung, 24 × 24
import { FEIN as F } from './palette.mjs';
import { leinen, vieleck, oval, kugel, rausch, K } from './stoffe.mjs';

const stamm = (L, x, y) => { // Stirnseite links, Länge nach rechts
  L.r(x, y - 4, 13, 9, K); L.flaeche(x, y - 3, 12, 7, F.holz, (i, j) => 0.55 - j * 0.07 + (rausch(i >> 2, j, 3) - 0.5) * 0.25, 0.2);
  oval(L, x, y + 0.5, 3.8, 3.8, F.holz, (u, v) => { const r = Math.hypot(u, v); return r > 0.8 ? 0.45 : r < 0.3 ? 0.55 : 0.98 - (Math.floor(r * 4) % 2) * 0.15; }, 0);
};
const block = (L, x, y, b, t) => { L.r(x - 1, y - 1, b + 2, t + 2, K); L.flaeche(x, y, b, t, F.kreide, (i, j) => (j < 3 ? 1 : 0.62 - (i / b) * 0.4 - (rausch(i >> 1, j >> 1, 5) > 0.85 ? 0.2 : 0)), 0.3); };
const aehre = (L, x, y, s) => { L.linie(x, y, x + s * 5, y + 12, F.korn[1], 1); L.linie(x + 1, y, x + 1 + s * 5, y + 12, F.korn[3], 1); for (const rand of [K, null]) { for (let k = 0; k < 4; k++) for (const q of [-1, 1]) oval(L, x + 0.8 + q * 1.2 + s * k * 0.5, y - 4 + k * 3, rand ? 1.4 : 1.6, 1.9, F.korn, (u, v) => 0.8 - v * 0.5 - u * 0.15, 0, rand); oval(L, x + 0.8, y - 6, 1.1, 2.2, F.korn, 1, 0, rand); } };
const gesicht = (reihe, mund) => (L) => { oval(L, 12, 12, 10, 10, reihe, kugel(0.72, 0.2), 0.4); for (const x of [7, 14]) { L.r(x, 8, 3, 4, K); L.p(x, 8, F.putz[4]); } for (const [x, y] of mund) L.r(x, y, 1, 2, K); };
const bogen = (h) => Array.from({ length: 11 }, (_, i) => [7 + i, 15 + Math.round(h * (1 - ((i - 5) / 5) ** 2)) - (h < 0 ? -2 : 0)]);
const Z = {
  fisch(L) {
    vieleck(L, [[16, 12], [23, 5], [22, 12], [23, 19]], F.blau, (x) => 0.2 + (x - 16) * 0.05, 0.3); vieleck(L, [[7, 8], [12, 3], [15, 8]], F.blau, 0.25, 0.3);
    oval(L, 10, 12, 8.6, 5.6, F.blau, (u, v) => (v > 0.35 ? 1 : 0.75 - v * 0.55) - (u > -0.3 && (Math.round(u * 9) + Math.round(v * 6)) % 3 === 0 ? 0.25 : 0), 0.3);
    for (let i = 5; i < 14; i++) L.p(i, 16, F.putz[4]); L.r(4, 10, 3, 3, F.putz[4]); L.r(5, 11, 1, 1, K); L.linie(8, 9, 8, 14, F.blau[0]); L.r(11, 13, 3, 1, F.blau[0]); L.p(2, 13, K);
  },
  holz(L) { stamm(L, 9, 17); stamm(L, 5, 18); stamm(L, 8, 9); },
  stein(L) { block(L, 2, 12, 9, 9); block(L, 13, 13, 9, 8); block(L, 6, 3, 11, 8); },
  korn(L) { aehre(L, 3, 10, 1.4); aehre(L, 19, 10, -1.4); aehre(L, 11, 8, 0); vieleck(L, [[8, 17], [16, 17], [18, 23], [6, 23]], F.korn, (x) => 0.7 - (x % 3) * 0.2, 0.2); L.r(7, 16, 10, 3, K); L.r(8, 17, 8, 1, F.ziegel[4]); },
  brot(L) { oval(L, 12, 13, 10.4, 7, F.holz, (u, v) => 0.9 - v * 0.4 - u * 0.12, 0.4); for (const x of [6, 11, 16]) { L.linie(x, 10, x + 3, 7, F.holz[2], 2); L.linie(x, 12, x + 3, 9, F.holz[7], 1); L.linie(x + 1, 12, x + 4, 9, F.putz[3], 1); } },
  wolle(L) { oval(L, 11.5, 12, 9.6, 9.2, F.putz, kugel(0.85, 0.26), 0.3); for (let k = -3; k <= 3; k++) for (let i = -8; i <= 8; i++) { const y = 12 + k * 3 + Math.round(((i * i) / 64) * -2), r = Math.hypot(i / 9, (y - 12) / 8.6); if (r < 0.94) L.p(11 + i + (k % 2), y, F.putz[k > 0 ? 0 : 1]); } L.linie(17, 19, 22, 21, K); L.linie(17, 18, 22, 20, F.putz[3]); },
  schuessel(L) { vieleck(L, [[2, 11], [22, 11], [20, 17], [16, 21], [8, 21], [4, 17]], F.holz, (x, y) => 0.8 - (x / 24) * 0.45 - (y - 11) * 0.02, 0.3); oval(L, 12, 10.5, 10.4, 3.4, F.holz, (u, v) => (Math.hypot(u, v) > 0.78 ? 0.95 : 0.15 + v * 0.1), 0.1); L.r(6, 18, 11, 1, F.holz[2]); },
  froh: gesicht(F.korn, bogen(4)), maessig: gesicht(F.reet, Array.from({ length: 9 }, (_, i) => [8 + i, 16])), traurig: gesicht(F.blau, bogen(-3)),
  still(L) { L.r(2, 2, 20, 20, K); L.flaeche(3, 3, 18, 18, F.ziegel, (i, j) => 0.8 - (i + j) * 0.018 + (i === 0 || j === 0 ? 0.2 : 0), 0.2); for (const x of [7, 13]) { L.r(x, 7, 4, 11, K); L.r(x, 7, 3, 10, F.putz[4]); } },
  leute(L) { vieleck(L, [[3, 22], [3, 18], [6, 14], [18, 14], [21, 18], [21, 22]], F.blau, (x, y) => 0.75 - (x / 24) * 0.6, 0.3); oval(L, 12, 8, 5.4, 6, F.haut, (u, v) => 0.95 - u * 0.4, 0.2); L.r(7, 2, 10, 3, F.holz[1]); L.r(8, 1, 8, 2, F.holz[2]); L.r(9, 8, 2, 2, K); L.r(13, 8, 2, 2, K); L.r(10, 11, 4, 1, F.haut[0]); },
};
export const alle = Object.entries(Z).map(([k, male]) => () => { const L = leinen(24, 24); male(L); L.sichern(`ware-${k}.png`); });
