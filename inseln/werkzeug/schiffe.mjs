// Malt die drei Schiffsstufen. Bug rechts, Einzelbild 0 mit gerefften Segeln, 1 unter Segeln
import { FEIN as F } from './palette.mjs';
import { leinen, form, vieleck, oval, klemme, rausch, K } from './stoffe.mjs';

const TAU = F.holz[0], BLAU = [F.schiefer[0], F.schiefer[1], F.blau[0], F.blau[1]];
function segel(L, f, mx, o, b, t, streifen) { // Rah in Höhe o, b = halbe Breite, t = Tuchlänge
  if (f) {
    const bauch = (j) => Math.sin(klemme(j / t) * Math.PI) * 5, halb = (j) => b * (0.86 + 0.16 * klemme(j / t));
    form(L, [mx - b - 4, o, mx + b + 9, o + t], (x, y) => { const j = y - o, h = halb(j), i = x + 0.5 - mx - bauch(j); return j >= 0 && j < t - 4 * (1 - (i / h) ** 2) && Math.abs(i) < h; }, F.putz, (x, y) => {
      const j = y - o, h = halb(j), u = (x + 0.5 - mx - bauch(j)) / h;
      return 0.86 - Math.max(0, -u - 0.1) * 0.55 - Math.max(0, u - 0.55) * 0.3 - (j < 3 ? 0.35 - j * 0.1 : 0) - klemme((j / t - 0.75) * 2) * 0.3 - (Math.round((u + 1) * h) % 7 === 0 ? 0.16 : 0);
    }, 0.4);
    if (streifen) for (let y = o + Math.round(t * 0.36); y < o + Math.round(t * 0.64); y++) for (let x = mx - b - 4; x < mx + b + 9; x++) { const j = y - o, h = halb(j), u = (x + 0.5 - mx - bauch(j)) / h; if (Math.abs(u) < 1) L.ton(x, y, F.ziegel, 0.72 - Math.max(0, -u - 0.1) * 0.6 - Math.max(0, u - 0.55) * 0.35 - (Math.round((u + 1) * h) % 7 === 0 ? 0.14 : 0), 0.4); }
  } else for (let x = mx - b; x <= mx + b; x++) { const q = (x - mx + b) % 8, d = q === 0 ? 3 : q === 1 || q === 7 ? 4 : 5; L.r(x, o, 1, d + 1, K); for (let j = 0; j < d; j++) L.ton(x, o + j, q === 0 ? F.holz : F.putz, q === 0 ? 0.3 : 0.95 - j * 0.17, 0.2); }
  L.r(mx - b - 3, o - 3, b * 2 + 7, 4, K); L.r(mx - b - 2, o - 2, b * 2 + 5, 1, F.holz[5]); L.r(mx - b - 2, o - 1, b * 2 + 5, 1, F.holz[2]);
}
function mast(L, x, oben, unten) { L.r(x - 2, oben, 5, unten - oben, K); L.r(x - 1, oben, 1, unten - oben, F.holz[6]); L.r(x, oben, 1, unten - oben, F.holz[4]); L.r(x + 1, oben, 1, unten - oben, F.holz[2]); }
function wimpel(L, x, y, reihe, f, n = 15) { for (let i = 0; i < n; i++) { const v = Math.round(Math.sin(i * 0.55 + f * 2.5) * 1.2 * klemme(i / 5)), h = 6 - Math.floor((i / n) * 3); for (let j = 0; j < h; j++) L.ton(x + i, y + v + j + (6 - h) / 2, reihe, 0.62 + Math.cos(i * 0.55 + f * 2.5) * 0.3 - j * 0.06, 0); } }
function wanten(L, x, oben, breite, unten) { for (const d of [-1, -0.6, 0.6, 1]) L.linie(x + d * 2, oben, x + d * breite, unten, TAU); for (let y = oben + 10; y < unten; y += 5) { const b = (breite * (y - oben)) / (unten - oben); for (const s of [-1, 1]) L.linie(x + s * b * 0.6, y, x + s * b, y, TAU); } }
function kiste(L, x, y, g) { L.r(x, y - g, g, g, K); L.flaeche(x + 1, y - g + 1, g - 2, g - 1, F.holz, (i, j) => (i === 0 || j === 0 || i === g - 3 ? 0.95 : 0.65) - (i === j ? 0.25 : 0), 0); }
function fass(L, x, y) { L.r(x, y - 9, 8, 9, K); L.flaeche(x + 1, y - 8, 6, 8, F.holz, (i, j) => (j === 2 || j === 6 ? 0.1 : 0.8 - i * 0.09), 0.1); }
// Rumpf: l = halbe Länge, heck = Höhe des Hecks über Wasser, deck = Höhe des Decks
function rumpf(L, x, y, l, heck, deck, luken) {
  const a = x - l * 1, stufe = a + l * 0.42, ende = x + l;
  const oben = (q) => (q < stufe ? y - heck + (q - a) * 0.06 : y - deck - Math.max(0, (q - x) / l) ** 2 * (deck * 0.55)), unten = (q) => y + 6;
  const drin = (q, z) => { const v = (z - y) / 6, vorn = ende - (z > y - deck * 1.5 ? klemme((z - y + deck * 1.5) / (deck * 1.5 + 6)) ** 1.6 * l * 0.36 : 0), hinten = a + klemme((z - y + heck) / (heck + 6)) * 7; return q >= hinten && q < vorn && z >= oben(q) && z < unten(q) && v < 1; };
  form(L, [a, y - Math.max(heck, deck * 1.6), ende, y + 6], drin, F.holz, (q, z) => {
    const s = (q - a) / (l * 2), schwung = Math.max(0, (q - x) / l) ** 2 * deck * 0.5, k = z + schwung - y + 40, lage = Math.floor(k / 4), v = Math.floor(k) % 4, tiefe = klemme((z - y + deck) / (deck + 6));
    return 0.66 - tiefe * 0.3 - s * 0.12 + (v === 3 ? -0.26 : v === 0 ? 0.12 : 0) + (rausch(Math.floor((q + lage * 11) / 17), lage, 4) - 0.5) * 0.14 - (Math.floor(q + lage * 11) % 17 === 0 ? 0.2 : 0);
  }, 0.3);
  for (let q = a; q < ende; q++) for (let z = y - heck; z < y + 6; z++) { if (!drin(q, z)) continue; const d = z - Math.round(oben(q)); if (d === 0) L.p(q, z, F.holz[7]); else if (d === 1) L.p(q, z, F.holz[5]); else if (d === 2) L.p(q, z, F.holz[1]); if (z >= y + 1) L.ton(q, z, F.ziegel, 0.5 - ((q - a) / (l * 2)) * 0.25 - (z - y) * 0.07, 0.3); } // Reling und roter Unterwasseranstrich
  for (let q = a + 8; q < ende - 8; q++) { const z = Math.round(y - deck * 0.42 - Math.max(0, (q - x) / l) ** 2 * deck * 0.5); if (drin(q, z)) L.p(q, z, luken ? F.putz[3] : F.holz[6]); if (luken && drin(q, z + 1)) L.p(q, z + 1, F.putz[1]); }
  if (luken) for (let q = a + 18; q < ende - 20; q += 11) { L.r(q, y - deck * 0.42 - 2, 5, 5, K); L.r(q + 1, y - deck * 0.42 - 1, 3, 3, F.holz[0]); L.r(q, y - deck * 0.42 - 3, 5, 1, F.ziegel[3]); }
  for (let k = 0; k < (luken ? 3 : 2); k++) { const q = a + 4 + k * 6; L.r(q, y - heck + 4, 5, 6, K); L.r(q + 1, y - heck + 5, 3, 4, '#ffd36b'); L.r(q + 1, y - heck + 5, 1, 4, F.korn[3]); L.p(q + 3, y - heck + 5, '#fffdf6'); } // Heckfenster
  L.r(a - 1, y - heck - 3, l * 0.42 + 2, 1, K); for (let q = a; q <= stufe; q += 4) L.r(q, y - heck - 3, 1, 4, K); // Geländer am Achterdeck
  L.r(a + 1, y - 9, 5, 15, K); L.r(a + 2, y - 8, 3, 13, F.holz[2]); // Ruder
  L.linie(ende - 4, y - deck * 1.5 - 1, ende + 9, y - deck * 1.5 - 8, K, 3); L.linie(ende - 4, y - deck * 1.5, ende + 8, y - deck * 1.5 - 7, F.holz[5]); // Bugspriet
}
function schiff(name, gross) {
  const w = gross ? 116 : 96, h = w, L = leinen(w * 2, h), l = gross ? 46 : 36;
  for (let f = 0; f < 2; f++) {
    L.feld(f * w, w); const x = w / 2 - 2, y = h - 6, deck = 14, heck = gross ? 26 : 24, mx = x + 2, oben = gross ? 10 : 8;
    L.linie(mx, oben + 6, x - l + 5, y - heck - 2, TAU); L.linie(mx, oben + 6, x + l + 7, y - 27, TAU); wanten(L, mx, oben + 12, 13, y - deck);
    if (gross) { mast(L, x - 24, y - 64, y - deck); wanten(L, x - 24, y - 58, 9, y - heck + 4); L.linie(x - 24, y - 60, mx, oben + 20, TAU); }
    mast(L, mx, oben, y - deck);
    if (f) vieleck(L, [[mx + (gross ? 25 : 21), oben + 20], [x + l + 6, y - 27], [mx + (gross ? 27 : 22), y - 21]], F.putz, (a, b) => 0.85 - ((a + b) % 9 === 0 ? 0.2 : 0) - klemme((b - y + 40) / 40) * 0.25, 0.4); // Klüver
    if (gross) segel(L, f, x - 25, y - 58, 11, 33, true);
    segel(L, f, mx, oben + 15, gross ? 21 : 18, y - deck - 5 - oben - 15, true);
    wimpel(L, mx + 2, oben - 2, BLAU, f); if (gross) wimpel(L, x - 22, y - 66, F.ziegel, f, 10);
    for (const k of gross ? [-14, 22] : [-14, 14]) kiste(L, x + k, y - deck + 1, 10); fass(L, x + (gross ? 4 : -2), y - deck + 1); if (gross) kiste(L, x - 5, y - deck + 1, 8);
    rumpf(L, x, y, l, heck, deck, false);
  }
  L.sichern(name);
}
function dreimaster() {
  const w = 128, h = 124, L = leinen(w * 2, h);
  for (let f = 0; f < 2; f++) {
    L.feld(f * w, w); const x = 58, y = h - 6, l = 53, deck = 17, heck = 34;
    const masten = [[x - 33, 38, 10], [x + 33, 28, 12], [x, 10, 16]]; // Besan, Fock, Großmast: Ort, Höhe, halbe Rahbreite
    L.linie(x, 14, x - 33, 44, TAU); L.linie(x, 14, x + 33, 34, TAU); L.linie(x + 33, 32, x + l + 8, y - 32, TAU); L.linie(x - 33, 42, x - l + 1, y - heck - 2, TAU);
    for (const [mx, o] of masten) { mast(L, mx, o, y - deck + 1); wanten(L, mx, o + 14, 11, y - deck); }
    if (f) vieleck(L, [[x + 47, 50], [x + l + 7, y - 32], [x + 48, y - 26]], F.putz, (a, b) => 0.85 - ((a + b) % 8 === 0 ? 0.2 : 0), 0.4);
    for (const [mx, o, b] of masten) {
      const a = o + 12, lang = y - (mx < x ? heck + 3 : deck + 6) - a, t = Math.round(lang * 0.4);
      segel(L, f, mx, a, b - 3, t, false); segel(L, f, mx, a + t + 4, b, lang - t - 4, true);
      L.r(mx - 4, a - 6, 9, 3, K); L.r(mx - 3, a - 5, 7, 1, F.holz[5]); // Mars
      wimpel(L, mx + 2, o - 2, mx === x ? F.ziegel : BLAU, f, mx === x ? 15 : 11);
    }
    for (const k of [-18, 9, 20]) kiste(L, x + k, y - deck + 1, 9); fass(L, x - 7, y - deck + 1);
    rumpf(L, x, y, l, heck, deck, true);
    L.r(x - l - 2, y - heck - 11, 6, 8, K); L.r(x - l - 1, y - heck - 10, 4, 6, '#ffd36b'); L.r(x - l, y - heck - 9, 1, 4, '#fffdf6'); // Hecklaterne
  }
  L.sichern('schiff-dreimaster.png');
}
export const alle = [() => schiff('schiff.png', false), () => schiff('schiff-gross.png', true), dreimaster];
