// Malt die Inseln der Seekarte, drei Einzelbilder nebeneinander: unbewohnt, Dorf, Stadt
import { wuerfel } from '../js/stift.js';
import { FEIN as F } from './palette.mjs';
import { leinen, form, vieleck, oval, kugel, klemme, rausch, wolke, K } from './stoffe.mjs';
import { tanne, obstbaum } from './inseln.mjs';

function haus(L, x, y, stadt) { // y = Boden
  const [b, h, d] = stadt ? [6, 9, 9] : [5, 7, 8];
  L.r(x - b - 1, y - h, b * 2 + 2, h, K); L.flaeche(x - b, y - h, b * 2, h, stadt ? F.putz : F.holz, (i, j) => (stadt ? 0.85 : 0.72) - (i / (b * 2)) * 0.35 - (j < 2 ? 0.25 : 0), 0.3);
  if (stadt) { L.r(x - b, y - 5, b * 2, 1, F.holz[3]); L.r(x - b, y - h, 1, h, F.holz[3]); L.r(x + b - 1, y - h, 1, h, F.holz[2]); }
  L.r(x - 1, y - 4, 3, 4, F.holz[0]); L.r(x - b + 2, y - 4, 2, 2, F.glas[1]); L.r(x + b - 4, y - 4, 2, 2, F.glas[1]);
  if (stadt) { L.r(x + 2, y - h - d + 1, 4, 6, K); L.r(x + 3, y - h - d + 2, 2, 4, F.ziegel[2]); }
  form(L, [x - b - 3, y - h - d + 1, x + b + 3, y - h + 1], (px, py) => { const j = y - h - py; return j >= 0 && j < d - 1 && Math.abs(px + 0.5 - x) < b + 2.5 - j * (stadt ? 0.55 : 0.75); }, stadt ? F.ziegel : F.reet, (px, py) => 0.74 - ((px - x) / b) * 0.2 + ((y - py) % 3 === 0 ? -0.24 : 0) + (rausch(px >> 1, py, 3) - 0.5) * 0.2, 0.3);
}
function schaf(L, x, y) { L.r(x - 2, y - 2, 1, 2, K); L.r(x + 2, y - 2, 1, 2, K); oval(L, x + 0.5, y - 4, 3.6, 2.6, F.putz, kugel(0.95, 0.15), 0.2); L.r(x + 4, y - 6, 2, 3, K); }
const ORTE = [[], [[-18, 57], [-6, 60], [14, 57], [-10, 43], [12, 43]], [[-29, 53], [-20, 58], [-10, 61], [12, 61], [22, 57], [30, 52], [-20, 43], [-11, 46], [9, 46], [18, 43], [-7, 31], [6, 32], [0, 20]]];
function karteninsel(id, k) {
  const w = 184, h = 152, L = leinen(w * 3, h), cx = 92, stein = { tannhorn: F.fels, witthall: F.kreide, halmerau: F.lehm }[id], hell = id === 'tannhorn' ? 0.42 : 0.6;
  for (let st = 0; st < 3; st++) {
    L.feld(st * w, w); const rnd = wuerfel(k * 13 + 4);
    const weit = (rad, a) => rad * (0.9 + 0.13 * Math.sin(a * 3 + k * 2) + 0.05 * Math.sin(a * 7 + k) + (wolke((a + 3.1416) * 5, k, 1, 7) - 0.5) * 0.07 * klemme((3.1 - Math.abs(a)) * 5));
    const drin = (x, y, rad, d = 0) => Math.hypot(x, y * 2) < weit(rad, Math.atan2(y * 2, x)) + d;
    for (let y = -46; y < 50; y++) for (let x = -90; x < 90; x++) { // Brandung
      if (drin(x, y, 76, 7 + wolke(x + 90, y + 60, 6, 3) * 5)) L.p(cx + x, 108 + y, '#7cc4cc'); if (drin(x, y, 76, 2 + wolke(x + 90, y + 60, 4, 4) * 5) && (x + y) % 2) L.p(cx + x, 108 + y, '#f6f1e6');
    }
    [[90, 74, 20], [68, 54, 22], [46, 34, 22]].forEach(([cy, rad, hoch], n) => {
      for (let x = -rad - 10; x <= rad + 10; x++) { // Felswand spaltenweise
        let y1 = -99; for (let y = -rad; y <= rad; y++) if (drin(x, y, rad)) y1 = y; if (y1 < -90) continue;
        const sicht = (a, b) => { const q = a + (wolke(a + 99, b, 7, 5) - 0.5) * 4; return id === 'halmerau' ? wolke(q + 99, b * 0.3, 9, k + 5) : wolke(q + 99, b * 0.15, 6, k + 5) * 1.2; };
        for (let j = 0; j < hoch; j++) {
          let t = 0.68 - (x / rad) * 0.2 - (sicht(x + 2, j) - sicht(x - 2, j)) * 0.7 - klemme(1 - j / 5) * 0.4 - klemme((j - hoch + 4) / 4) * 0.25 + (rausch(x + 99, j, 6) - 0.5) * 0.12;
          if (id === 'halmerau') t += [0.12, 0, 0.04, -0.2][Math.floor(j + Math.sin(x * 0.1) * 1.5 + 8) % 4]; if (id === 'tannhorn' && wolke(x + 99, j, 4, 8) > 0.72) t -= 0.25;
          L.ton(cx + x, cy + y1 + j, stein, t, 0.5);
        }
        L.p(cx + x, cy + y1 + hoch, n ? F.gras[0] : K); if (n) { L.p(cx + x, cy + y1 + hoch + 1, F.gras[0]); L.p(cx + x, cy + y1 + hoch + 2, F.gras[1]); }
      }
      for (let y = -rad; y <= rad; y++) for (let x = -rad - 10; x <= rad + 10; x++) if (drin(x, y, rad)) { // Wiese, vorn mit hellem Rand und Halmen
        const rand = !drin(x, y + 1, rad), innen = drin(x, y, rad, -4);
        L.ton(cx + x, cy + y, F.gras, hell + (innen ? 0 : 0.2) - (x / rad) * 0.08 + (wolke(x + 99, (y + 99) * 2, 9, 11 + n) - 0.5) * 0.5 + (rausch(x, y, 12) - 0.5) * 0.18, 0.6);
        if (rand) { const m = 1 + Math.floor(rausch(x, n, 13) * 4); for (let j = 1; j <= m; j++) L.p(cx + x, cy + y + j, F.gras[j === m ? 1 : 2]); }
      }
      for (let i = 0; i < rad * 0.35; i++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * (rad - 12); L.p(cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.5, ['#f6f1e6', '#dcae3c', '#c4532f'][i % 3]); }
    });
    const dinge = [], frei = (x, y) => !(st && ((x > -33 && x < 33 && y > 50) || (st > 1 && y > 38 && y < 46 && Math.abs(x) < 30))); // x, y in Szenenpixeln
    const nah = (x, y) => ORTE[st].some(([a, b]) => Math.abs(a - x) < 6 && y > b - 9 && y < b + 7);
    if (id === 'tannhorn') for (let i = 0; i < 50; i++) { const e = i % 3, [cy, rad] = [[48, 33], [36, 24], [21, 14]][e], a = rnd() * 6.28, x = Math.cos(a) * rad * (0.55 + rnd() * 0.4), y = cy + Math.sin(a) * rad * 0.42, g = 11 + rnd() * 6; if (frei(x, y) && !nah(x, y)) dinge.push([y, () => tanne(L, cx + x * 2, y * 2, g, rnd, 0.04)]); }
    if (id === 'witthall') for (let i = 0; i < 20; i++) { const e = i % 3, [cy, rad] = [[47, 30], [35, 22], [22, 12]][e], x = (rnd() - 0.5) * rad * 1.8, y = cy + (rnd() - 0.3) * 6, g = 5 + rnd() * 5; if (!frei(x, y) || nah(x, y)) continue; const a = cx + Math.round(x * 2), b = Math.round(y * 2); dinge.push([y, i % 3 ? () => schaf(L, a, b) : () => vieleck(L, [[a - 7, b], [a - 5, b - g * 0.6], [a - 1, b - g], [a + 3, b - g * 0.7], [a + 7, b]], F.fels, (p, q) => (p < a + (q - b + g) * 0.3 ? 1 : 0.62) - (b - q < 2 ? 0.15 : 0), 0.3)]); }
    if (id === 'halmerau') {
      for (const [x, y] of [[-22, 46], [18, 47], [-14, 35], [9, 34], [-3, 22]]) dinge.push([y - 9, () => { const a = cx + x * 2, b = y * 2; vieleck(L, [[a - 18, b + 7], [a - 14, b - 8], [a + 14, b - 8], [a + 18, b + 7]], F.korn, (p, q) => 0.85 - ((q - b + 9) % 4) * 0.17 + (rausch(p, q, 4) - 0.5) * 0.35, 0.3, F.gras[1]); }]);
      for (const [x, y, g] of [[-31, 52, 6], [29, 51, 6], [2, 48, 7], [-1, 38, 6], [23, 37, 5], [-24, 36, 5], [8, 24, 6], [-13, 24, 5]]) if (!nah(x, y)) dinge.push([y, () => obstbaum(L, cx + x * 2, y * 2, g, rnd)]);
    }
    ORTE[st].forEach(([x, y], i) => dinge.push([y, () => haus(L, cx + x * 2, y * 2, st > 1 ? i % 4 !== 1 : i === 1)]));
    if (st) dinge.push([62, () => { L.r(cx + 2, 92, 3, 32, K); L.r(cx + 3, 93, 1, 30, F.holz[5]); for (let i = 0; i < 14; i++) { const v = Math.round(Math.sin(i * 0.5)); for (let j = 0; j < 7; j++) L.ton(cx + 5 + i, 93 + v + j, j < 4 ? F.ziegel : F.putz, 0.7 + Math.cos(i * 0.5) * 0.25, 0); } }]);
    dinge.sort((a, b) => a[0] - b[0]).forEach((d) => d[1]());
    if (st) { for (const x of [48, 62, 76]) { L.r(cx + x, 128, 4, 11, K); L.r(cx + x + 1, 128, 1, 10, F.holz[4]); } L.r(cx + 43, 125, 38, 5, K); L.flaeche(cx + 44, 126, 36, 3, F.holz, (i, j) => (i % 5 === 4 ? 0.1 : 0.85 - j * 0.22), 0.2); } // Anleger
  }
  L.sichern(`karte-${id}.png`);
}
export const alle = ['tannhorn', 'witthall', 'halmerau'].map((id, k) => () => karteninsel(id, k));
