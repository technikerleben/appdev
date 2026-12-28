// Platzhalterbilder: ein Comic, in dem niemand ein Lineal besaß.
import { BILDER } from './bilder.js';
import { RAEUME } from './raeume.js';

let saat = 1;
const zufall = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
const j = n => (zufall() - .5) * 2 * n;
const r = n => Math.round(n * 10) / 10;
const TUSCHE = '#1d1626';

// Unruhige Linie durch Punkte
export function zug(p, zu = true, w = 4) {
  const q = p.map(([x, y]) => [x + j(w), y + j(w)]);
  let d = `M${r(q[0][0])} ${r(q[0][1])}`;
  const n = zu ? q.length : q.length - 1;
  for (let i = 0; i < n; i++) {
    const a = q[i], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(9, l * .035);
    d += `Q${r((a[0] + b[0]) / 2 + j(k))} ${r((a[1] + b[1]) / 2 + j(k))} ${r(b[0])} ${r(b[1])}`;
  }
  return d + (zu ? 'Z' : '');
}
const pf = (d, f = 'none', s = 5, c = TUSCHE) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round"/>`;
const form = (p, f, s = 5, w = 4) => pf(zug(p, true, w), f, s);
const linie = (p, s = 4, c = TUSCHE, w = 2) => pf(zug(p, false, w), 'none', s, c);
// Kasten mit Schräglage: v verschiebt die Oberkante, k kippt sie
const kasten = (x, y, b, h, f, v = 0, k = 0, s = 5) => form([[x + v, y + k], [x + b + v, y - k], [x + b, y + h], [x, y + h]], f, s, Math.min(4, b / 18));
const oval = (x, y, a, b, f, s = 5) => { let d = ''; const n = 8, q = []; for (let i = 0; i < n; i++) { const t = i / n * 6.2832; q.push([x + Math.cos(t) * a * (1 + j(.04)), y + Math.sin(t) * b * (1 + j(.04))]); }
  for (let i = 0; i < n; i++) { const [p0, p1, p2, p3] = [-1, 0, 1, 2].map(o => q[(i + o + n) % n]); if (!i) d = `M${r(p1[0])} ${r(p1[1])}`; d += `C${r(p1[0] + (p2[0] - p0[0]) / 6)} ${r(p1[1] + (p2[1] - p0[1]) / 6)} ${r(p2[0] - (p3[0] - p1[0]) / 6)} ${r(p2[1] - (p3[1] - p1[1]) / 6)} ${r(p2[0])} ${r(p2[1])}`; }
  return pf(d + 'Z', f, s); };
const punkt = (x, y, a, f = TUSCHE) => `<circle cx="${r(x)}" cy="${r(y)}" r="${a}" fill="${f}"/>`;
const wort = (x, y, t, g = 24, f = TUSCHE, dreh = 0, a = 'middle') => `<text x="${x}" y="${y}" font-size="${g}" fill="${f}" text-anchor="${a}" font-family="Bangers" letter-spacing="1" transform="rotate(${dreh} ${x} ${y})">${t}</text>`;
const raster = (p) => `<path d="${zug(p, true, 0)}" fill="url(#raster)" opacity=".28"/>`;
const DEFS = '<defs><pattern id="raster" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="4.5" cy="4.5" r="2.6" fill="#1d1626"/></pattern></defs>';

// --- Figuren ---
const HAUT = '#f3c39b';
const KOPF = {
  gerda: () => oval(0, -42, 46, 44, '#8a4b2a') + oval(0, 0, 38, 46, HAUT) + form([[-41, -28], [41, -34], [40, -20], [-40, -14]], '#e2453c', 4) + linie([[-18, 24], [0, 33], [20, 22]], 5, '#b3202b') + auge(-14, -4) + auge(15, -5) + nase(2, 10) + punkt(-24, 14, 6, '#ef9a86') + punkt(27, 13, 6, '#ef9a86'),
  leopold: () => oval(0, 0, 46, 48, HAUT) + form([[-46, -6], [-60, 34], [-34, 40], [-38, 0]], '#cfc6bb', 4) + form([[46, -8], [60, 32], [34, 40], [38, 0]], '#cfc6bb', 4) + auge(-16, -8) + auge(17, -8) + pf('M3 -8a15 15 0 1 0 30 0a15 15 0 1 0 -30 0', '#ffffff55', 4, '#c08a1c') + nase(0, 8, 13) + form([[0, 20], [-38, 14], [-44, 32], [0, 30], [44, 32], [38, 14]], '#cfc6bb', 4) + linie([[-20, -40], [0, -46], [18, -41]], 4),
  uwe: () => form([[-44, -30], [0, -58], [44, -32], [56, 60], [-54, 62]], '#9a5a24') + oval(0, 0, 36, 44, HAUT) + form([[-34, 14], [34, 12], [24, 72], [0, 92], [-26, 70]], '#8a4d1d') + brille(-15, -4) + brille(17, -5) + nase(1, 9) + linie([[-10, 30], [2, 34], [12, 29]], 4) + form([[-42, -32], [42, -36], [42, -24], [-42, -20]], '#59a86a', 3),
  lola: () => oval(0, -4, 46, 48, '#1f1b2c') + oval(0, 4, 34, 42, '#f7d6bd') + form([[-34, -30], [34, -38], [30, -86], [-34, -78]], '#26203a') + form([[-52, -28], [54, -40], [53, -30], [-50, -18]], '#26203a') + form([[-34, -44], [33, -52], [34, -40], [-34, -31]], '#d8b23a', 2) + auge(-13, 0) + auge(15, -1) + linie([[-22, -9], [-6, -11]], 3) + linie([[7, -11], [24, -10]], 3) + nase(1, 11, 7) + oval(1, 27, 11, 6, '#c61f3f', 3) + form([[34, 2], [50, -4], [50, 8]], '#ff6ec7', 3),
  nils: () => oval(0, 0, 42, 44, HAUT) + form([[-44, -8], [-40, -46], [-14, -40], [2, -56], [18, -40], [42, -46], [44, -6], [20, -22], [-18, -20]], '#e3b341') + auge(-14, 0) + auge(15, 0) + nase(1, 10, 8) + oval(0, 26, 15, 8, '#7a1f2c', 3) + `<rect x="-9" y="20" width="7" height="7" fill="#fff"/><rect x="3" y="20" width="7" height="7" fill="#fff"/>`,
  ilvy: () => form([[-42, -20], [-10, -54], [40, -34], [52, 40], [30, 44], [-34, 30]], '#3a7d86') + oval(0, 2, 36, 44, '#d99a6c') + auge(-13, -2) + auge(15, -3) + form([[-34, -16], [36, -20], [36, -10], [-34, -6]], '#7ff0e055', 2) + nase(1, 10, 8) + linie([[-10, 28], [12, 26]], 4) + punkt(-18, 14, 2) + punkt(20, 13, 2),
  kork: () => oval(0, 0, 40, 44, '#e9c9a9') + form([[-42, -20], [40, -26], [32, -52], [-34, -48]], '#4a5b78') + form([[-46, -18], [14, -26], [14, -14], [-46, -8]], '#36455e', 4) + linie([[-24, 0], [-14, 4], [-6, 0]], 4) + linie([[8, 0], [16, 4], [26, 0]], 4) + nase(0, 12, 12) + form([[-22, 24], [0, 18], [24, 23], [0, 32]], '#6b5a4c', 4),
  jetzt: () => oval(0, -6, 45, 46, '#c8452e') + oval(0, 2, 36, 43, '#f6cfae') + form([[-52, -22], [54, -30], [40, -40], [30, -68], [-28, -62], [-38, -36]], '#d6a64a') + auge(-13, 0) + auge(15, -1) + linie([[-24, -10], [-6, -13]], 4) + linie([[7, -13], [26, -14]], 4) + nase(1, 11, 9) + linie([[-9, 29], [12, 25]], 5),
  kuckuck: () => oval(0, 0, 42, 40, '#4d8fc4') + form([[26, -6], [66, 4], [28, 16]], '#f0a72c') + auge(6, -10) + linie([[-4, -26], [18, -20]], 5),
  mammut: () => oval(0, 0, 50, 50, '#8b5a3a') + form([[-14, 10], [14, 10], [18, 64], [-4, 66]], '#7a4c30') + auge(-20, -8) + auge(20, -8) + pf('M-26 26Q-52 60 -20 70', 'none', 9, '#fff3d6') + pf('M26 26Q52 60 24 72', 'none', 9, '#fff3d6'),
};
function auge(x, y) { return `<g class="auge"><ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="#fff" stroke="${TUSCHE}" stroke-width="3"/><circle cx="${x + 1}" cy="${y + 1}" r="3.6" fill="${TUSCHE}"/></g>`; }
function nase(x, y, g = 10) { return pf(`M${x - 3} ${y - g}Q${x + g + 6} ${y + 2} ${x - 2} ${y + 5}`, 'none', 4); }
function brille(x, y) { return auge(x, y) + `<circle cx="${x}" cy="${y}" r="15" fill="#f2c94c55" stroke="${TUSCHE}" stroke-width="4"/>`; }

export function kopf(wer) {
  if (BILDER['kopf/' + wer]) return `<img src="${BILDER['kopf/' + wer]}" alt="">`;
  if (!KOPF[wer]) return '';
  saat = 77; return `<svg viewBox="-70 -95 140 180" aria-hidden="true">${KOPF[wer]()}</svg>`;
}

// Derselbe Kopf als Teil eines größeren SVG
export const kopfTeil = wer => BILDER['kopf/' + wer] ? `<image href="${BILDER['kopf/' + wer]}" x="-70" y="-95" width="140" height="180"/>` : (saat = 77, KOPF[wer]());

const LEIB = { // Rumpf, Beine, Ärmel, Extras
  gerda: ['#2f9c95', HAUT, () => form([[-32, 86], [34, 82], [48, 214], [-46, 218]], '#fff6e4', 4) + punkt(0, 66, 8, '#f2b632') + `<circle cx="0" cy="66" r="8" fill="none" stroke="${TUSCHE}" stroke-width="3"/>`, 1],
  leopold: ['#5a3a2e', '#33262c', () => oval(0, 150, 58, 62, '#a33b32') + linie([[-40, 140], [0, 160], [44, 138]], 3, '#e8b93b') + form([[-20, 58], [0, 66], [20, 56], [16, 78], [-16, 78]], '#f4efe2', 3), 0],
  uwe: ['#c9a36b', '#7a4fa0', () => linie([[-40, 90], [-46, 210]], 7, '#efe0bb') + linie([[42, 90], [48, 210]], 7, '#efe0bb') + form([[-16, 70], [18, 70], [16, 210], [-16, 210]], '#e58b2b', 4), 0],
  lola: ['#b0215c', '#f7d6bd', () => pf('M-50 80Q0 118 52 74', 'none', 24, '#f2e34c') + [...Array(9)].map((_, i) => punkt(-30 + i * 8, 140 + (i * 37) % 70, 4, '#ffd9f0')).join(''), 1],
  nils: ['#e5532d', '#3b6fb5', () => wort(0, 130, '89', 36, '#fff', -6), 0],
  ilvy: ['#eef6f5', '#31474f', () => linie([[0, 66], [2, 214]], 5) + linie([[-42, 212], [44, 210]], 7, '#2fd6bd') , 0],
};
function figur(wer, h) {
  const [rumpf, bein, extra, rock] = LEIB[wer], arm = rumpf;
  const g = linie([[-22, 210], [-26, 300]], 17, TUSCHE) + linie([[-22, 210], [-26, 300]], 10, bein) + linie([[22, 210], [28, 300]], 17, TUSCHE) + linie([[22, 210], [28, 300]], 10, bein)
    + form([[-26, 296], [-54, 306], [-52, 316], [-16, 314]], TUSCHE, 3) + form([[28, 296], [58, 304], [58, 316], [18, 314]], TUSCHE, 3)
    + (rock ? form([[-38, 62], [40, 58], [62, 226], [-60, 230]], rumpf) : form([[-44, 62], [46, 58], [54, 224], [-52, 226]], rumpf))
    + extra() + linie([[-42, 78], [-70, 130], [-48, 172]], 26, TUSCHE) + linie([[-42, 78], [-70, 130], [-48, 172]], 17, arm) + punkt(-46, 176, 12, TUSCHE) + punkt(-46, 176, 9, wer === 'ilvy' ? '#d99a6c' : HAUT)
    + linie([[44, 74], [74, 112], [66, 60]], 26, TUSCHE) + linie([[44, 74], [74, 112], [66, 60]], 17, arm) + punkt(66, 54, 12, TUSCHE) + punkt(66, 54, 9, wer === 'ilvy' ? '#d99a6c' : HAUT)
    + `<g class="kopf">${KOPF[wer]()}</g>`;
  return (b, hh) => { const s = hh / 410; return `<g transform="translate(${b / 2} ${92 * s}) scale(${s})">${g}</g>`; };
}

// --- Dinge. Jede Funktion zeichnet in ein Feld b × h ab (0,0). ---
const tuerblatt = (f, extra = '', v = 12) => (b, h) => kasten(-8, -8, b + 16, h + 8, '#33233a', v, 8, 6) + kasten(4, 8, b - 8, h - 8, f, v, 8) + punkt(b - 24, h * .55, 8, '#f0c23c') + (typeof extra === 'function' ? extra(b, h) : extra);
const DING = {
  durchreiche: (b, h) => kasten(0, 0, b, h, '#956448', 5, 3) + kasten(12, 16, b - 24, h - 29, '#b88666', 4, 3) + punkt(b / 2, h / 2, 8, '#b25e40'),
  t_flur: tuerblatt('#7b5aa6', (b, h) => wort(b / 2 + 4, h * .3, 'FLUR', 30, '#ffe9a8', -7), -10),
  t_kueche: tuerblatt('#7fd0c0', (b, h) => oval(b / 2 + 8, h * .28, 36, 40, '#fff3b8')),
  t_herren: tuerblatt('#8a5227', (b, h) => [0, 1].map(i => kasten(28, 40 + i * 145, b - 56, 115, '#6e3d1b', 6, 4, 4)).join(''), -14),
  t_wohn: (b, h) => kasten(-8, -8, b + 16, h + 8, '#33233a', 10, -8, 6) + [...Array(9)].map((_, i) => linie([[14 + i * (b - 26) / 8, 8], [10 + i * (b - 22) / 8 + j(8), h - 6]], 9, ['#f2872c', '#f2c12c', '#c8452e'][i % 3], 5)).join(''),
  t_musik: (b, h) => tuerblatt('#b0215c', (bb, hh) => kasten(50, 70, 70, 60, '#e0b040', 4, 3, 4) + [0, 1, 2, 3, 4].map(i => linie([[60 + i * 12, 84], [60 + i * 12, 116]], 4)).join(''))(172, h) + [0, 1, 2, 3, 4].map(i => linie([[192 + i * 15, 30], [192 + i * 15, 110 + [30, 0, 60, 90, 45][i]]], 4) + punkt(192 + i * 15, 116 + [30, 0, 60, 90, 45][i], 8, '#f0c23c')).join(''),
  t_kind: tuerblatt('#f4d35e', (b, h) => wort(b / 2, 90, 'PAROLE?', 32, '#c8452e', -9) + form([[40, 130], [58, 165], [96, 165], [66, 190], [78, 226], [44, 204], [14, 226], [26, 190], [6, 165], [34, 165]].map(([x, y]) => [x + 40, y]), '#4d8fc4', 4) + kasten(50, h - 14, 56, 14, '#fff', 4, 2, 3), -12),
  t_labor: (b, h) => kasten(-8, -8, b + 16, h + 8, '#33233a', 14, -6, 6) + kasten(6, 8, b - 12, h - 8, '#bfe9e6', 14, -6) + linie([[b / 2 + 8, 14], [b / 2, h - 6]], 5) + kasten(34, 70, 104, 40, '#123c44', 3, 2, 4) + wort(86, 98, '2061?', 24, '#5ff0d8'),
  t_kammer: tuerblatt('#6d6a63', (b, h) => kasten(34, 70, 66, 30, '#e8dfca', 0, 0, 4) + wort(67, 94, '0000', 24) + wort(b / 2 + 4, 50, 'PRIVAT', 22, '#ffe9a8', -8)),
  kuckuck: (b, h) => form([[0, 60], [55, 0], [112, 54], [100, 130], [10, 134]], '#7c4a26') + oval(55, 84, 30, 30, '#fff1cf') + linie([[55, 84], [55, 62]]) + linie([[55, 84], [70, 90]]) + linie([[34, 134], [30, 184]], 4) + linie([[76, 132], [80, 168]], 4) + oval(30, 184, 8, 14, '#4e2d17', 3) + oval(80, 170, 8, 14, '#4e2d17', 3) + punkt(55, 34, 11, '#4d8fc4'),
  aufzug: (b, h) => kasten(0, 0, b, h, '#a9886a', 6, 4) + kasten(14, 16, b - 28, h - 34, '#2a2030', 4, 3) + linie([[b / 2, 18], [b / 2, 60]], 4, '#caa'),
  tapete: (b, h, S) => S.f.tapete ? kasten(38, -4, 160, h + 4, '#33233a', 10, 7, 6) + kasten(50, 12, 136, h - 12, '#a8dcf0', 10, 7) + [[80, 80], [140, 150], [100, 240], [150, 290]].map(([x, y]) => [0, 60, 120].map(a => { const c = Math.cos(a / 57.3) * 18, s = Math.sin(a / 57.3) * 18; return linie([[x - c, y - s], [x + c, y + s]], 4, '#fff', 0); }).join('')).join('') + (S.f.auf_draussen ? punkt(170, h * .55, 9, '#dff') + punkt(170, h * .55, 6, '#7ab') : punkt(170, h * .55, 5)) + form([[190, 10], [230, 40], [215, 170], [188, 150]], '#d9a441', 4)
    : [0, 1, 2, 3, 4].map(i => `<path d="M${i * 50} 0V${h}" stroke="#a8671f" stroke-width="2" opacity=".5"/>`).join('') + pf('M40 350q30 -16 60 0t60 0', 'none', 3, '#dff3ff') + pf('M70 335q30 -16 60 0t60 0', 'none', 3, '#dff3ff'),
  standuhr: (b, h, S) => form([[6, 120], [20, 40], [66, -10], [122, 34], [120, 122]], '#8c4f24') + kasten(22, 118, 86, 210, '#74401c', -8, 5) + kasten(4, 324, 122, 76, '#8c4f24', -6, 4) + oval(66, 72, 42, 42, '#fff1cf') + [...Array(13)].map((_, i) => punkt(66 + Math.sin(i / 13 * 6.283) * 33, 72 - Math.cos(i / 13 * 6.283) * 33, 2.5)).join('') + (S.f.u_zeiger ? linie([[66, 72], [84, 46]], 5) : '') + kasten(38, 142, 54, 160, '#2a2030', -4, 3) + (S.f.u_pendel ? `<g class="${S.f.uhr ? 'pendel' : ''}">${linie([[64, 146], [64, 250]], 5, '#f0c23c')}${oval(64, 262, 17, 17, '#f0c23c')}</g>` : '') + (S.f.u_schluessel ? punkt(88, 90, 6, '#c08a1c') : ''),
  kork: (b, h, S) => `<g transform="translate(275 52) rotate(82) scale(.92)">${linie([[-16, 200], [-20, 280]], 22) + linie([[18, 200], [30, 276]], 22) + form([[-42, 50], [42, 48], [44, 206], [-44, 204]], '#5f7396') + linie([[-40, 66], [-58, 150]], 20) + linie([[-40, 66], [-58, 150]], 13, '#5f7396') + punkt(-58, 154, 9, HAUT) + KOPF.kork()}</g>` + (S.f.kork ? '' : kasten(30, 66, 60, 34, '#fff1cf', 6, 4, 3)),
  pfuetze: (b, h) => oval(b / 2, h / 2, b / 2, h / 2.6, '#8fd3ee', 4) + linie([[40, 26], [80, 20]], 4, '#fff') + linie([[70, 40], [90, 30], [120, 38]], 2.5, '#5b3a22'),
  ahnen: (b, h) => [0, 1, 2, 3, 4, 5].map(i => kasten((i % 3) * 72 + j(4), (i / 3 | 0) * 120 + j(8), 58, 92, '#e0b040', j(5), j(5), 4) + kasten((i % 3) * 72 + 11, (i / 3 | 0) * 120 + 14, 36, 64, '#5b4470', 0, 0, 3)).join(''),
  kalender: (b, h) => kasten(0, 0, b, h, '#fff', 4, 4) + kasten(0, 0, b, 26, '#e2453c', 4, 4) + wort(b / 2 + 2, 70, '14', 42) + wort(b / 2, 91, 'SONNTAG', 15, '#c8452e'),
  kuehl: (b, h) => kasten(0, 0, b, h, '#fdf6e3', 10, 5) + linie([[8, 70], [b + 2, 66]]) + linie([[24, 90], [22, 130]], 8, '#9aa'),
  hochzeit: (b, h) => kasten(0, 0, b, h, '#e0b040', 4, -4) + kasten(12, 12, b - 24, h - 24, '#fff6e4', 2, -2, 3) + punkt(30, 40, 9, '#333') + punkt(50, 42, 9, '#fff') + linie([[30, 50], [30, 70]], 12, '#333') + linie([[50, 52], [50, 70]], 12, '#fff'),
  haken: (b, h, S) => kasten(0, 0, b, 18, '#9a6a3a', 4, 3, 4) + handschuh(34, 18) + (S.f.handschuh ? handschuh(94, 18) : linie([[94, 18], [94, 34], [104, 30]], 5)),
  herd: (b, h) => kasten(0, 74, b, h - 74, '#fdf6e3', 0, 4) + kasten(28, 124, b - 56, 80, '#3a3040', 0, 2, 4) + [30, 70, 110].map(x => punkt(x, 100, 7, '#c8452e')).join('') + kasten(26, 14, 104, 58, '#d3473d', -4, 3) + linie([[12, 30], [28, 34]], 8) + linie([[126, 28], [146, 24]], 8) + oval(54, 14, 17, 11, '#e7c57c', 4) + oval(88, 10, 17, 11, '#e7c57c', 4) + `<g class="dampf">${linie([[50, -10], [60, -30], [48, -52]], 5, '#fff')}${linie([[90, -12], [100, -34], [90, -56]], 5, '#fff')}</g>`,
  muehle: (b, h, S) => kasten(8, 44, 62, 54, '#a4642f', 4, 3) + oval(40, 40, 30, 14, '#caa15a', 4) + (S.f.kurbel ? '' : linie([[40, 34], [40, 12], [74, 6]], 6) + punkt(74, 6, 7, '#c8452e')),
  pudding: (b, h) => kasten(0, 0, b, h, '#f2c94c', -5, 4) + wort(b / 2, 40, 'PUD-', 24, '#c8452e', -6) + wort(b / 2, 64, 'DING', 24, '#c8452e', -6),
  glas: (b, h) => form([[4, 6], [50, 4], [44, 66], [10, 68]], '#d7f1f5cc', 4) + linie([[14, 18], [16, 48]], 4, '#fff'),
  zettel: (b, h) => kasten(0, 0, b, h, '#fff', -6, 4, 4) + wort(b / 2 - 4, 28, 'Milch', 19, '#345') + wort(b / 2 - 4, 48, 'Mehl', 19, '#345') + wort(b / 2 - 4, 68, 'Mut', 19, '#345'),
  visite: (b, h) => kasten(0, 0, b, h, '#fff6e4', 5, 5, 4) + punkt(24, 26, 11, '#a98') + linie([[44, 22], [74, 18]], 3) + linie([[44, 36], [70, 33]], 3),
  spieluhr: (b, h, S) => kasten(0, 42, b, 56, '#a4642f', 5, 3) + form([[4, 40], [100, 34], [92, 0], [14, 6]], '#c68238') + [0, 1, 2, 3, 4].map(i => linie([[20 + i * 15, 56], [20 + i * 15, 82]], 5, '#f0c23c')).join('') + (S.f.kurbel_drin ? linie([[100, 70], [118, 70], [118, 48]], 6) : punkt(100, 72, 6)),
  kamin: (b, h) => kasten(0, 40, b, h - 40, '#b7a89b', 6, 5) + kasten(-14, 14, b + 28, 34, '#7b4a2a', 4, 6) + form([[24, 62], [70, 52], [150, 54], [196, 66], [190, 122], [30, 124]], '#8d97a5') + `<svg x="62" y="54" width="100" height="26" viewBox="0 22 104 22">${ziffern('unten', '#2b2433')}</svg>` + form([[40, 290], [44, 176], [110, 136], [176, 174], [180, 288]], '#2a1c22') + `<g class="feuer">${form([[70, 284], [78, 220], [100, 244], [116, 196], [134, 246], [150, 226], [152, 284]], '#f2872c', 4)}${form([[92, 284], [104, 246], [118, 262], [130, 284]], '#f9dc5c', 3)}</g>`,
  post: (b, h, S) => [0, 1, 2].map(i => kasten(4 + i * 7, 26 - i * 9, 66, 34, ['#fff', '#ffeecb', '#fff6e4'][i], 3, 3, 3)).join('') + (S.f.zeiger ? '' : linie([[82, 52], [116, 6]], 7, '#caa13a')),
  bauplan: (b, h) => kasten(0, 0, b, h, '#5d8fc9', 8, 5) + linie([[24, 24], [110, 20], [106, 60], [22, 62], [24, 24]], 3, '#fff') + linie([[62, 22], [62, 60]], 3, '#fff'),
  eisschrank: (b, h) => kasten(0, 0, b, h, '#a87443', -8, 5) + kasten(14, 24, b - 34, 76, '#c48d57', -4, 3, 4) + kasten(14, 116, b - 32, 100, '#c48d57', -2, 3, 4) + wort(b / 2 - 8, 74, 'EIS', 32, '#e8fbff', -5),
  kleiderleine: (b, h) => pf(`M0 10Q${b / 2} 46 ${b} 4`, 'none', 4) + [0, 1, 2, 3, 4, 5, 6].map(i => form([[16 + i * 45, 24], [32 + i * 45, 25], [32 + i * 45, 66], [46 + i * 45, 74], [42 + i * 45, 84], [16 + i * 45, 80]], ['#c8452e', '#4d8fc4', '#f2c12c', '#59a86a'][i % 4], 3, 1)).join(''),
  plattenspieler: (b, h, S) => kasten(0, 40, b, 66, '#8c5a2e', 4, 4) + form([[6, 40], [144, 34], [128, 6], [24, 12]], '#d9b38c') + `<ellipse cx="66" cy="24" rx="46" ry="12" fill="${S.f.platte_auf ? '#1b1b22' : '#777'}" stroke="${TUSCHE}" stroke-width="4"/>` + linie([[130, 14], [92, 26]], 5, '#ddd') + ['33', '45', '78'].map((t, i) => wort(34 + i * 40, 82, t, 22, '#ffe9a8')).join(''),
  pass: (b, h) => kasten(0, 0, b, h, '#7e8f6c', 4, 3, 4) + kasten(8, 10, 22, 28, '#fff6e4', 0, 0, 2) + linie([[38, 18], [60, 17]], 3) + linie([[38, 30], [56, 29]], 3),
  halter: (b, h, S) => (S.f.klinke ? oval(40, 78, 30, 18, '#c79a5b') : linie([[14, 84], [60, 80], [60, 60]], 13) + linie([[14, 84], [60, 80], [60, 60]], 7, '#bfe6f5')) + linie([[36, 70], [44, 16]], 4, '#7a4c30') + `<g class="dampf">${linie([[44, 10], [54, -14], [40, -36]], 4, '#fff')}</g>`,
  muesli: (b, h) => kasten(0, 0, b, h, '#e5caa0', 5, -4) + wort(b / 2 + 2, 44, 'MÜSLI', 25, '#5a7a3a', -8) + linie([[20, 68], [36, 60], [50, 70], [64, 62]], 4, '#b98a3c'),
  triangel: (b, h, S) => linie([[44, 6], [8, 76], [80, 74], [52, 14]], 8, '#8b97a8') + (S.f.stab ? '' : linie([[60, 30], [88, 84]], 6)),
  zauberkasten: (b, h) => kasten(0, 0, b, h, '#3e2a78', -10, 6) + wort(b / 2 - 4, 90, '?', 90, '#f2c12c', 8) + [[30, 170], [110, 190], [60, 230], [120, 120]].map(([x, y]) => wort(x, y, '★', 26, '#f2c12c')).join(''),
  autogramm: (b, h) => kasten(0, 0, b, h, '#fff6e4', -4, 4, 4) + punkt(30, 34, 13, '#1f1b2c') + punkt(54, 48, 8, '#b87') + linie([[10, 80], [34, 70], [62, 80]], 3, '#b0215c'),
  grammophon: (b, h, S) => kasten(20, 104, 116, 80, '#7b3f22', 4, 4) + (S.f.platte ? oval(76, 100, 46, 10, '#777', 4) : oval(76, 100, 50, 12, '#1b1b22', 4)) + form([[80, 90], [58, 50], [0, 26], [40, -14], [112, -6], [120, 30], [96, 60]], '#e0b040') + oval(52, 6, 40, 24, '#8a6420', 4),
  fackel: (b, h) => linie([[30, 60], [26, 166]], 18) + linie([[30, 60], [26, 166]], 10, '#8c5a2e') + form([[8, 60], [54, 58], [44, 82], [16, 82]], '#c08a1c') + `<g class="feuer">${form([[12, 58], [8, 26], [24, 34], [32, 0], [44, 32], [54, 24], [50, 56]], '#f2872c', 4)}</g>`,
  koffer: (b, h) => kasten(0, 20, b, h - 20, '#9c6b3f', 5, 6) + pf('M60 20Q64 -8 100 -4Q120 0 114 18', 'none', 9) + linie([[28, 18], [24, 116]], 8, '#5d3a1c') + linie([[146, 14], [144, 116]], 8, '#5d3a1c') + kasten(62, 60, 50, 22, '#fff', 0, 0, 3) + form([[118, 24], [172, 40], [166, 64], [112, 46]], '#fff6e4', 3) + wort(142, 50, 'MONTAG', 13, '#c8452e', 17),
  flieger: (b, h) => form([[0, 40], [118, 6], [60, 56], [52, 38]], '#fff', 4) + linie([[52, 38], [118, 6]], 3),
  klassenfoto: (b, h) => kasten(0, 0, b, h, '#e8f0f5', 4, 5) + [0, 1, 2, 3, 4, 5].map(i => punkt(22 + (i % 3) * 36, 30 + (i / 3 | 0) * 28, 10, ['#e3b341', '#8a4b2a', '#333', '#c8452e', '#222', '#a87443'][i])).join(''),
  computer: (b, h) => kasten(20, 0, 112, 84, '#d8cfb8', 4, 4) + kasten(34, 14, 82, 54, '#26418f', 2, 2, 4) + wort(75, 48, 'LOAD …', 20, '#9fc4ff') + form([[0, 122], [10, 96], [140, 92], [150, 118]], '#c9bfa5'),
  lexikon: (b, h) => kasten(0, 30, b, 44, '#a33b32', 6, 3) + kasten(8, 4, b - 14, 28, '#3b6fb5', -4, 2) + wort(b / 2, 62, 'A bis Zisch', 20, '#ffe9a8'),
  sofortbild: (b, h) => kasten(0, 0, b, h, '#fff', 6, -5, 4) + kasten(12, 10, b - 24, h - 40, '#8fb6c9', 4, -4, 3),
  stuhl: (b, h) => linie([[10, 60], [84, 130]], 8, '#8c5a2e') + linie([[90, 60], [16, 130]], 8, '#8c5a2e') + form([[4, 52], [100, 50], [96, 66], [8, 68]], '#c8452e') + form([[4, 52], [0, 0], [30, 2], [30, 50]], '#c8452e') + kasten(60, 14, 22, 38, '#59a86a', 0, 0, 4),
  findling: (b, h) => form([[0, 160], [14, 60], [70, 6], [140, 14], [184, 80], [190, 164]], '#8d97a5') + `<svg x="42" y="74" width="116" height="62" viewBox="0 0 104 44" overflow="hidden">${ziffern('oben', '#2b2433')}</svg>` + form([[-14, 170], [20, 108], [100, 104], [176, 112], [206, 170]], '#fff', 4),
  mammut: (b, h, S) => `<g transform="translate(${S.f.mammut ? 40 : 0} 0)">` + form([[20, 160], [70, 60], [180, 30], [290, 70], [330, 180], [320, 340], [262, 342], [250, 260], [130, 262], [120, 344], [58, 342], [50, 240]], '#8b5a3a', 6, 8) + [...Array(12)].map((_, i) => linie([[80 + i * 19, 230 + (i % 3) * 8], [76 + i * 19, 270 + (i * 13) % 20]], 6, '#6d4329')).join('') + `<g transform="translate(70 150) scale(1.5)">${KOPF.mammut()}</g>` + kasten(150, 130, 110, 40, '#fff6e4', 4, 4, 4) + wort(206, 160, 'HERBERT', 26) + '</g>' + (S.f.mammut ? '' : oval(180, 346, 34, 22, '#fff', 4)),
  ball: (b, h) => oval(34, 32, 32, 24, '#fff') + form([[24, 24], [42, 22], [48, 36], [34, 44], [20, 36]], TUSCHE, 2),
  loch: (b, h, S) => form([[70, 14], [170, 6], [188, 48], [150, 70], [80, 64]], '#4a8fb5') + oval(36, 36, 34, 18, '#e9e2ee') + oval(36, 28, 26, 11, '#f7d9a8', 4) + (S.f.handschuh_da ? '' : form([[70, 14], [170, 6], [188, 48], [150, 70], [80, 64]], '#dcebf4') + form([[112, 22], [138, 20], [140, 48], [114, 50]], '#b4cadb', 3)),
  eiswand: (b, h) => form([[0, 200], [14, 60], [44, 0], [70, 44], [96, 20], [110, 200]], '#a8e0f5') + linie([[34, 60], [28, 150]], 5, '#fff') + linie([[76, 70], [80, 130]], 5, '#fff'),
  kraftfeld: (b, h) => [0, 1, 2].map(i => pf(`M${20 + i * 22} 10q14 ${h / 4} 0 ${h / 2}t0 ${h / 2 - 10}`, 'none', 3, '#ffffffaa')).join('') + [[30, 90], [50, 190], [36, 300], [62, 370]].map(([x, y]) => wort(x, y, '✳', 24, '#fff')).join(''),
  fenster: (b, h) => kasten(0, 0, b, h, '#ffd9a0', 8, 6) + form([[100, 140], [106, 70], [116, 70], [114, 140]], '#8c5a2e', 4) + [[60, 40], [70, 70], [150, 40], [156, 74], [110, 24]].map(([x, y]) => linie([[110, 68], [x, y]], 9, '#3a9a5a')).join('') + punkt(174, 34, 16, '#f2872c'),
  bohrkerne: (b, h) => kasten(0, 170, b, 26, '#5d7a80', 3, 2) + [0, 1, 2, 3].map(i => kasten(8 + i * 36, 10 + (i % 2) * 24, 24, 160 - (i % 2) * 24, '#bfeaf5', 5, 3) + linie([[12 + i * 36, 80], [32 + i * 36, 78]], 3, '#5b8ea0')).join(''),
  geraet: (b, h) => kasten(0, 60, b, h - 60, '#dfe9ec', -6, 5) + kasten(20, 80, b - 46, 66, '#123c44', -4, 3) + pf('M30 120l16 -20 14 26 14 -34 16 36 14 -18 20 10', 'none', 4, '#5ff0d8') + [0, 1, 2].map(i => kasten(26 + i * 46, 14 + j(5), 22, 48, '#a8e0f5aa', 0, 0, 4)).join('') + punkt(40, 184, 9, '#c8452e') + punkt(70, 184, 9, '#59a86a'),
  leerbild: (b, h) => kasten(0, 0, b, h, '#8c5a2e', 5, 4) + kasten(12, 12, b - 24, h - 26, '#d9e6ea', 3, 2, 3) + punkt(46, 44, 16, HAUT) + linie([[34, 30], [58, 30]], 7, '#ddd') + linie([[40, 52], [52, 52]], 3),
  mantel: (b, h) => linie([[60, 0], [60, 26]], 6) + form([[20, 40], [60, 18], [108, 38], [128, 280], [70, 290], [4, 284]], '#5f7396') + linie([[62, 40], [66, 280]], 4) + kasten(80, 170, 34, 40, '#50627f', 2, 2, 4),
  tagebuch: (b, h) => form([[0, 20], [70, 8], [76, 72], [6, 80]], '#fff6e4') + form([[70, 8], [148, 18], [146, 78], [76, 72]], '#fffdf3') + [0, 1, 2].map(i => linie([[16, 30 + i * 14], [60, 24 + i * 14]], 3, '#678') + linie([[88, 26 + i * 14], [132, 32 + i * 14]], 3, '#678')).join(''),
  glocke: (b, h) => form([[10, 90], [24, 40], [50, 24], [78, 40], [92, 88]], '#f0c23c') + linie([[50, 24], [50, 0]], 12, '#8c5a2e'),
  schluesselbrett: (b, h, S) => kasten(0, 0, b, h, '#a4642f', 6, 5) + [0, 1, 2].map(i => punkt(34 + i * 40, 40, 5)).join('') + (S.f.schluessel ? '' : linie([[74, 44], [74, 92], [90, 92]], 8, '#f0c23c') + `<circle cx="74" cy="50" r="11" fill="none" stroke="#f0c23c" stroke-width="7"/>`),
};
function handschuh(x, y) { return linie([[x, y], [x, y + 14]], 4) + form([[x - 20, y + 14], [x + 18, y + 12], [x + 22, y + 56], [x, y + 76], [x - 22, y + 58]], '#d3322b') + form([[x + 18, y + 34], [x + 36, y + 24], [x + 34, y + 44], [x + 20, y + 54]], '#d3322b', 4); }
const katze = f => (b, h) => { const s = b / 64; return `<g transform="scale(${s})">` + form([[4, 44], [8, 14], [10, 0], [22, 10], [34, 9], [46, 0], [48, 16], [60, 30], [58, 46]], f, 4, 1) + punkt(20, 22, 4, '#f2e34c') + punkt(37, 22, 4, '#f2e34c') + punkt(20, 22, 1.8) + punkt(37, 22, 1.8) + linie([[26, 31], [30, 31]], 3, '#e88', 0) + '</g>'; };
['#e58b2b', '#5a5260', '#3a3040', '#f0e4cf', '#b87333', '#7d7487', '#e8c98f'].forEach((f, i) => DING['katze' + (i + 1)] = katze(f));

// Vier Zeichen, 2 8 1 4, aus geraden Kerben. 'oben' und 'unten' zeigen je eine Hälfte.
export function ziffern(teil, farbe = '#2b2433') {
  const S = { 2: 'M3 8L10 2H18V20L3 42H19', 8: 'M4 2H18V42H4ZM4 22H18', 1: 'M5 12L14 2V42', 4: 'M15 42V2L2 28H20' };
  const id = 'z' + teil;
  const c = teil === 'oben' ? '<rect x="-4" y="-4" width="120" height="26"/>' : teil === 'unten' ? '<rect x="-4" y="22" width="120" height="26"/>' : '<rect x="-4" y="-4" width="120" height="52"/>';
  return `<clipPath id="${id}">${c}</clipPath><g clip-path="url(#${id})" fill="none" stroke="${farbe}" stroke-width="4" stroke-linecap="square">${[2, 8, 1, 4].map((z, i) => `<path transform="translate(${i * 26})" d="${S[z]}"/>`).join('')}</g>`;
}

// --- Hintergründe ---
const wand = (b, oben, f, boden, muster) => {
  let g = `<rect width="${b}" height="600" fill="${f}"/>` + muster();
  g += raster([[0, 0], [b, 0], [b, 40 + oben], [0, 90 - oben]]);
  g += form([[-20, 470 + oben], [b + 20, 455 - oben], [b + 20, 620], [-20, 620]], boden, 6);
  for (let x = -100; x < b + 200; x += 130) g += linie([[x + 60, 462], [x + j(20) - 20, 610]], 3, '#00000055');
  return g + form([[-20, 456 + oben], [b + 20, 441 - oben], [b + 20, 462 - oben], [-20, 478 + oben]], '#4a3050', 5);
};
const streifen = (b, f, w) => () => { let g = ''; for (let x = 0; x < b; x += w * 2) g += `<path d="${zug([[x, -10], [x + w, -10], [x + w + j(14), 470], [x + j(14), 470]], true, 5)}" fill="${f}"/>`; return g; };
const kreise = (b, f, w) => () => { let g = ''; for (let x = 0; x < b + w; x += w) for (let y = 0; y < 460; y += w) g += `<circle cx="${r(x + (y / w % 2) * w / 2 + j(8))}" cy="${r(y + j(8))}" r="${r(w * .28 + j(3))}" fill="${f}"/>`; return g; };
const tisch = (x, y, b, f) => kasten(x, y, b, 20, f, 6, 4) + linie([[x + 20, y + 18], [x + 12, 500]], 13) + linie([[x + b - 20, y + 18], [x + b - 10, 500]], 13);
const GRUND = {
  flur: () => wand(1700, 6, '#cfc2ae', '#5a2a44', streifen(1700, '#a89a8a', 50)),
  flur2: () => wand(1300, -6, '#cfc2ae', '#5a2a44', streifen(1300, '#a89a8a', 50)),
  kueche: () => wand(1000, -10, '#a8dfd2', '#e9d9b5', kreise(1000, '#8fd0c1', 90)) + kasten(736, 338, 250, 150, '#fdf6e3', 4, 4) + tischkante(730, 332, 264, '#e2453c'),
  herren: () => wand(1000, 12, '#7a3038', '#7c4a26', streifen(1000, '#6a2530', 46)) + tisch(160, 366, 120, '#5d3a1c') + tisch(690, 366, 170, '#5d3a1c'),
  wohn: () => wand(1000, -12, '#e08a3c', '#8a5a2c', kreise(1000, '#c8582a', 120)) + tisch(165, 432, 250, '#6b4320') + tisch(680, 408, 210, '#6b4320') + form([[880, 240], [1010, 228], [1010, 250], [884, 260]], '#6b4320'),
  musik: () => wand(1000, 10, '#3a2a66', '#59324e', streifen(1000, '#46327a', 60)) + form([[-10, -10], [90, -10], [60, 140], [-10, 220]], '#b0215c') + form([[1010, -10], [900, -10], [930, 150], [1010, 230]], '#b0215c') + `<ellipse cx="620" cy="530" rx="170" ry="36" fill="#f9e27d" opacity=".35"/>`,
  kind: () => wand(1000, -8, '#7ec0e8', '#c98f5a', kreise(1000, '#94cff2', 80)) + kasten(170, 145, 150, 345, '#d9a45f', 6, 6) + linie([[246, 150], [244, 486]], 4) + tisch(330, 418, 160, '#d9a45f') + tisch(700, 420, 260, '#c8452e') + wort(680, 150, 'HAUSARREST', 40, '#fff', -8),
  draussen: () => `<rect width="1200" height="600" fill="#8ecbe8"/>` + punkt(1000, 90, 44, '#fff3c4') + form([[-20, 380], [120, 210], [260, 330], [440, 160], [640, 340], [820, 200], [1010, 340], [1220, 230], [1220, 420], [-20, 420]], '#b8d6ea') + form([[-20, 420], [300, 400], [700, 424], [1220, 396], [1220, 620], [-20, 620]], '#f7fbff') + [...Array(46)].map(() => punkt(zufall() * 1200, zufall() * 580, 2 + zufall() * 3, '#fff')).join(''),
  labor: () => wand(1000, 14, '#cfe9ea', '#7d97a0', streifen(1000, '#bfdfe2', 70)) + tisch(780, 378, 190, '#5d7a80'),
  kammer: () => wand(1000, -14, '#8b7f6d', '#5a4a3c', streifen(1000, '#7f7362', 40)) + form([[-10, -10], [1010, -10], [1010, 60], [-10, 150]], '#4f4236') + tisch(370, 410, 380, '#6b4320'),
};
function tischkante(x, y, b, f) { return kasten(x, y, b, 18, f, 0, 4); }

const FIGUREN = ['gerda', 'leopold', 'uwe', 'lola', 'nils', 'ilvy'];
const bild = (k, b, h) => BILDER[k] ? `<image href="${BILDER[k]}" width="${b}" height="${h}" preserveAspectRatio="xMidYMax meet"/>` : '';

// Was das Spiel selbst auf fertige Raumbilder zeichnet: Schrift und alles, was sich ändert
const mitte = (x, y, zeichen, teil, h) => `<svg x="${x}" y="${y}" width="110" height="${h}" viewBox="0 ${teil === 'oben' ? 0 : 22} 104 22" opacity=".8">${ziffern(teil, zeichen)}</svg>`;
// Ein fertiges Bild als Teil eines Dings; ohne Bild bleibt die Zeichnung `sonst`
const teil = (k, x, y, b, h, dreh = 0, sonst = '') => BILDER[k] ? `<image href="${BILDER[k]}" x="${x}" y="${y}" width="${b}" height="${h}"${dreh ? ` transform="rotate(${dreh} ${x + b / 2} ${y + h / 2})"` : ''}/>` : sonst;
const liegend = (x, y, b, h) => BILDER['icon/platte'] ? `<image href="${BILDER['icon/platte']}" x="${x}" y="${y}" width="${b}" height="${h}" preserveAspectRatio="none"/>` : `<ellipse cx="${x + b / 2}" cy="${y + h / 2}" rx="${b / 2}" ry="${h / 2}" fill="#1b1b22"/>`;
// Dinge aus mehreren Bildern
const BAU = {
  // Die beiden Holzklappen haben dieselben Scharniere. Dahinter liegt
  // ein Ausschnitt des Speiseaufzugs aus dem Flur mit dem geknoteten Seil.
  durchreiche: { braucht: ['ding/aufzug', 'kueche/durchreiche', 'herren/durchreiche'], art: (S, b, h, k) =>
    `<svg width="${b}" height="${h}" viewBox="0 0 277 300">
      ${bild(k, 277, 300)}
      <g class="schacht">
        <clipPath id="klappenrand"><path d="M46 66 Q140 57 226 54 L227 263 L40 263 Z"/></clipPath>
        <g clip-path="url(#klappenrand)">
          ${teil('ding/aufzug', -26, 13, 410, 274)}
          <g class="klappenblatt" clip-path="url(#klappenrand)">${bild(k, 277, 300)}</g>
        </g>
      </g>
    </svg>` },
  // Die Tür ist gespiegelt: So sitzt das Loch links, und die Klinke zeigt wie gemalt nach rechts auf das Türblatt
  tapete: { braucht: ['teil/t_draussen', 'teil/tapete', 'raum/flur'], art: (S, b, h) => S.f.tapete
    ? `<g transform="matrix(-1 0 0 1 201 0)">${teil('teil/t_draussen', 0, 0, 201, h)}</g>` + (S.f.auf_draussen ? teil('icon/klinke', 37, 162, 62, 66) : '') + teil('teil/tapete', 160, 62, 112, 295, 3)
    : `<svg x="22" y="14" width="206" height="${h - 24}" viewBox="784 113 206 ${h - 24}"><image href="${BILDER['raum/flur']}" width="2600" height="600" preserveAspectRatio="xMidYMid slice" transform="matrix(1 0 0 -1 0 ${226 + h - 24})"/></svg>` + linie([[22, h - 10], [20, 130], [22, 14], [228, 14], [230, 200], [228, h - 10]], 2, '#5b4a4a77', 1) + [[60, h - 34], [84, h - 20]].map(([x, y]) => pf(`M${x} ${y}q22 -12 44 0t44 0`, 'none', 3, '#7fa9c4')).join('') },
  ahnen: { braucht: ['teil/rahmen'], art: () => [0, 1, 2, 3, 4, 5].map(i => teil('teil/rahmen', (i % 3) * 79, (i / 3 | 0) * 112 + [4, 16, 0][i % 3], 78, 88, [-9, 6, -4, 8, -7, 10][i])).join('') },
};
// Was hinter einem Bild liegt: beim Perlenvorhang ein dunkler Durchgang, unter Füßen und Pfoten ein Schatten
const schatten = (x, y, a, b = 11) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${TUSCHE}" opacity=".3"/>`;
const DAHINTER = { gerda: () => schatten(82, 366, 46), leopold: () => schatten(114, 386, 88), uwe: () => schatten(96, 386, 76), nils: () => schatten(74, 290, 72), ilvy: () => schatten(78, 386, 70), katze4: () => schatten(48, 88, 44, 7), katze7: () => schatten(50, 83, 46, 7),
  // Herbert sitzt auf dem Ball, nur ein Stück schaut hinten heraus
  mammut: S => S.f.mammut ? '' : teil('ding/ball', 312, 271, 74, 50, 0, `<g transform="translate(314 262)">${DING.ball()}</g>`),
  t_wohn: () => `<path d="M34 38L176 24L170 160L184 340L24 340L28 160Z" fill="#160d1a"/>` };
// Bilder, die gedreht werden, damit sie auf ihrer Unterlage sitzen: die Katze auf der Kante des Deckels, die Fackel in der Schale
const STELL = { katze3: 'rotate(-7.5 33 48)', fackel: 'translate(33 162) rotate(-14) scale(.94) translate(-10.3 -161.7)' };
const AUFDRUCK = {
  // Der vordere Rand der Schale verdeckt den Fuß der Fackel
  fackel: () => BILDER['raum/musik'] ? `<clipPath id="schale"><path d="M817.7 157.5L821.9 156.4Q828 159.3 840 159.5Q853 159.3 859.4 156.6L864 156.4Q861 170 840 171.4Q821 170 817.7 157.5Z"/></clipPath><g transform="translate(-808 -4)"><image href="${BILDER['raum/musik']}" width="1000" height="600" preserveAspectRatio="xMidYMid slice" clip-path="url(#schale)"/></g>` : '',
  kuckuck: () => linie([[75, 117], [75, 101]], 4) + linie([[75, 117], [85, 122]], 4),
  // Mitte und Halbmesser des Zifferblatts, Schlüsselloch und Uhrkasten sind am Bild standuhr.webp gemessen
  standuhr: S => [...Array(13)].map((_, i) => wort(r(104.3 + Math.sin(i / 13 * 6.283) * 33.5), r(110 - Math.cos(i / 13 * 6.283) * 35.5), i || 13, 11)).join('')
    + (S.f.u_zeiger ? (BILDER['icon/zeiger'] ? `<image href="${BILDER['icon/zeiger']}" width="291" height="300" transform="translate(104.3 106.2) rotate(-44) scale(.08) translate(-31 -267)"/>` : linie([[104, 106], [104, 79]], 5)) : '') + punkt(104.3, 106.2, 2.4)
    + (S.f.u_pendel ? `<clipPath id="uhrkasten"><path d="M79 185L107 178 138 182 134 215 130 255 136 300 141 350 66 350 69 270 74 215Z"/></clipPath><g clip-path="url(#uhrkasten)"><g class="${S.f.uhr ? 'pendel' : ''}">${teil('icon/pendel', 79, 172, 48, 96, 0, linie([[103, 178], [103, 262]], 5))}</g></g>` : '')
    // Der Schlüssel steckt: Man schaut von vorn auf den Griff, der Schaft ist im Schloss
    + (S.f.u_schluessel ? (BILDER['icon/schluessel'] ? `<clipPath id="griff"><path d="M0 0H300V118Q230 140 186 126L176 118H128L118 126Q70 140 0 118Z"/></clipPath><ellipse cx="156" cy="134" rx="8" ry="18" fill="${TUSCHE}" opacity=".45"/><g transform="translate(153.2 130.4) rotate(82) scale(.125) translate(-152 -84)"><image href="${BILDER['icon/schluessel']}" width="300" height="246" clip-path="url(#griff)"/></g>` : linie([[153, 114], [153, 147]], 9, '#c08a1c')) : ''),
  t_musik: () => `<g transform="rotate(-2 90 143)">` + form([[76, 140], [106, 140], [106, 156], [76, 156]], 'none', 2.5, 1) + [0, 1, 2, 3, 4].map(i => linie([[80 + i * 5.5, 144], [80 + i * 5.5, 152]], 2, TUSCHE, 0)).join('') + linie([[76, 138], [82, 130], [108, 130]], 2.5, TUSCHE, 1) + '</g>',
  t_kind: () => wort(97, 114, 'PAROLE?', 22, '#a8322a', -2) + form([[70, 338], [112, 336], [114, 352], [68, 353]], '#fff6e4', 1.5, 1),
  t_labor: () => wort(114, 74, '2061?', 23, '#5ff0d8', -7),
  t_kammer: () => wort(80, 101, 'PRIVAT', 20, '#3a2a33', -1) + [0, 1, 2, 3].map(i => wort(79 + i * 10.6, 164, '0', 13)).join(''),
  muehle: S => S.f.kurbel ? '' : teil('icon/kurbel', 33, -28, 46, 36, 0, linie([[36, 4], [36, -14], [66, -20]], 6)),
  sofortbild: () => `<rect x="9" y="10" width="70" height="66" fill="#7ec0e8" transform="rotate(-4 44 43)"/><g transform="translate(29 50) scale(.3)">${kopfTeil('nils')}</g><g transform="translate(56 47) scale(.3)">${kopfTeil('ilvy')}</g>`,
  kalender: () => wort(45, 72, '14', 34, TUSCHE, 2) + wort(45, 93, 'SONNTAG', 18, '#a8322a', 2),
  pudding: () => wort(31, 36, 'PUD-', 16.5, '#a8322a') + wort(31, 54, 'DING', 16.5, '#a8322a'),
  zettel: () => ['Milch', 'Mehl', 'Mut'].map((t, i) => wort(39, 34 + i * 17, t, 17, '#345', 7)).join(''),
  haken: S => S.f.handschuh ? (BILDER['icon/handschuh'] ? `<image href="${BILDER['icon/handschuh']}" x="69" y="35" width="61" height="100"/>` : handschuh(107, 40)) : '',
  spieluhr: S => S.f.kurbel_drin ? teil('icon/kurbel', 78, 6, 42, 33, 0, linie([[84, 36], [102, 36], [102, 14]], 6, '#4a4552')) : '',
  // Die Reihe beginnt an der Schnittkante: am Kamin unter einem Brett, am Findling hinter einer Schneewehe
  kamin: () => mitte(84, 79, '#2b2433', 'unten', 24) + (BILDER['raum/herren'] ? `<clipPath id="brett"><path d="M296 161L352 154 432 149 434 173 380 178 330 186 298 189Z"/></clipPath><path d="M50 70L221 58L222 70L158 78L98 86L51 90Z" fill="#1d1626" opacity=".4"/><g transform="translate(-337 -106) scale(1.29 1)"><image href="${BILDER['raum/herren']}" width="1000" height="600" preserveAspectRatio="xMidYMid slice" clip-path="url(#brett)"/></g>` : ''),
  post: S => S.f.zeiger ? '' : teil('icon/zeiger', 18, -18, 72, 74, 18, linie([[28, 44], [92, 4]], 7, '#8a5a44')),
  eisschrank: () => wort(84, 53, 'EIS', 30, '#3f5f7a', -3),
  plattenspieler: S => S.f.platte_auf ? liegend(36, 80, 88, 24) : '',
  muesli: () => wort(31, 66, 'MÜSLI', 18, '#5a7a3a', -3),
  triangel: S => S.f.stab ? '' : teil('icon/stab', 34, 32, 56, 58, 95, linie([[52, 34], [76, 86]], 5, '#9aa0a8')),
  grammophon: S => S.f.platte ? '' : liegend(34, 120, 92, 18),
  koffer: () => wort(184, 99, 'MONTAG', 16, '#a8322a', 68),
  computer: () => wort(80, 46, 'LOAD …', 18, '#9fc4ff', -2),
  lexikon: () => wort(38, 60, 'A bis Zisch', 13, '#f3dfc8', 3),
  findling: () => mitte(126, 166, '#2b2433', 'oben', 26) + (BILDER['raum/draussen'] ? `<clipPath id="wehe"><path d="M468 402L475 394 488 382.5 505 378 523 382.5 540 393.5 563 405 523 407 468 406Z"/></clipPath><path d="M112 197Q140 180 172 183Q215 182 236 191L272 199Z" fill="#1d1626" opacity=".22"/><g transform="translate(-700 -21.4) scale(1.73 .55)"><image href="${BILDER['raum/draussen']}" width="1200" height="600" preserveAspectRatio="xMidYMid slice" clip-path="url(#wehe)"/></g>` : ''),
  // Bis zum Auftauen liegt der Handschuh unter weißem Eis: Man sieht eine Form, aber nicht, was es ist
  // Die Schneewehe am Findling liegt hinter der Torte, deshalb kommt deren Oberkante noch einmal darüber
  loch: S => (BILDER['raum/draussen'] ? `<clipPath id="torte"><path d="M10.5 20 13.75 15.25 21.25 13.25 25 10.75 31.25 11.5 33.75 9 51.25 6 52.5 2.5 57.5 1.5 62.5 3 63.5 6.25 81.25 8.25 82.5 6 86.75 5.25 91 7 91.75 11.5 100 13.25 104.5 17.5 105 30 10.5 30Z"/></clipPath><g clip-path="url(#torte)"><image href="${BILDER['raum/draussen']}" x="-310" y="-400" width="1200" height="600" preserveAspectRatio="xMidYMid slice"/></g>` : '') + (S.f.handschuh_da ? '' : teil('teil/loch_eis', 120, 22, 140, 62)),
  geraet: () => pf('M62 165l16 -22 14 30 14 -40 16 42 14 -20 20 10', 'none', 4, '#5ff0d8'),
  mammut: () => wort(176, 222, 'HERBERT', 20, '#3a2a33', -1),
  schluesselbrett: S => S.f.schluessel ? '' : teil('icon/schluessel', 46, 40, 56, 46, 0, linie([[73, 44], [73, 92], [88, 92]], 8, '#b8714a')),
};
// Dinge, die je nach Spielstand ein anderes Bild zeigen
const ZUSTAND = { kork: S => S.f.kork && BILDER['ding/kork2'] ? 'kork2' : 'kork', mammut: S => S.f.mammut && BILDER['ding/mammut2'] ? 'mammut2' : 'mammut', halter: S => S.f.klinke && BILDER['ding/halter2'] ? 'halter2' : 'halter' };
// Die Schrift folgt dem gebogenen Spruchband
const SCHRIFT = { kind: () => `<path id="band" d="M518 122C543 112 566 106 592 106C632 106 645 119 676 121C697 121.5 709 122 728 129" fill="none"/><text font-size="33" fill="#a8322a" font-family="Bangers" letter-spacing="2" text-anchor="middle"><textPath href="#band" startOffset="51.5%">HAUSARREST</textPath></text>` };
// flur.webp ist 2600 breit und zeigt beide Wände nebeneinander
const FLURBILD = { flur: 0, flur2: -1300 };

export function szene(raum, S, knopf) {
  const R = RAEUME[raum], eigen = BILDER['raum/' + raum];
  saat = 4711 + raum.length * 97;
  let g = eigen ? `<image href="${eigen}" x="${FLURBILD[raum] ?? 0}" width="${raum in FLURBILD ? 2600 : R.breite}" height="600" preserveAspectRatio="xMidYMid slice"/>${SCHRIFT[raum]?.() || ''}` : GRUND[raum]();
  for (const [id, name, x, y, b, h, da] of R.dinge) {
    if (da && !da(S)) continue;
    saat = 1000 + [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 99991;
    const eigenes = raum + '/' + id, k = eigenes in BILDER ? eigenes : FIGUREN.includes(id) ? 'figur/' + id : 'ding/' + (ZUSTAND[id]?.(S) || id);
    const art = BAU[id]?.braucht.every(t => BILDER[t]) ? BAU[id].art(S, b, h, k) : BILDER[k] === '' ? AUFDRUCK[id]?.(S) || '' : (BILDER[k] ? `${DAHINTER[id]?.(S) || ''}<g class="bild"${STELL[id] ? ` transform="${STELL[id]}"` : ''}>${bild(k, b, h)}</g>${AUFDRUCK[id]?.(S) || ''}` : '') || (FIGUREN.includes(id) ? figur(id)(b, h) : DING[id](b, h, S));
    g += knopf(id, typeof name === 'function' ? name(S) : name, `<g transform="translate(${x} ${y})">${art}<rect class="feld" x="-4" y="-4" width="${b + 8}" height="${h + 8}"/></g>`);
  }
  return `<svg id="szene" viewBox="0 0 ${R.breite} 600" data-breite="${R.breite}" role="group" aria-label="Raum">${DEFS}${g}</svg>`;
}

// Kleine Bilder für das Inventar
const ICON = {
  kurbel: () => linie([[20, 80], [20, 30], [76, 24]], 11) + punkt(78, 24, 13, '#c8452e'), scheibe: () => oval(50, 50, 42, 42, '#f2c94c') + oval(50, 50, 24, 24, '#fff') + wort(50, 60, 'A', 30), kartoffel: () => oval(50, 54, 40, 28, '#d8ac62') + punkt(36, 46, 4) + punkt(62, 60, 4),
  klinke: () => linie([[24, 78], [24, 34], [82, 30]], 22) + linie([[24, 78], [24, 34], [82, 30]], 12, '#bfe6f5'), muesli: () => DING.muesli(80, 92), glas: () => `<g transform="translate(6 6) scale(1.5 1.2)">${DING.glas()}</g>`, probe: () => `<g transform="translate(6 6) scale(1.5 1.2)">${DING.glas()}${form([[7, 32], [47, 31], [43, 62], [11, 64]], '#5bb5dc', 3)}</g>`,
  zeiger: () => linie([[16, 86], [74, 26]], 9) + form([[88, 10], [84, 40], [60, 18]], TUSCHE), pendel: () => linie([[50, 4], [50, 60]], 6, '#c08a1c') + oval(50, 74, 21, 21, '#f0c23c'), schluessel: () => oval(50, 26, 20, 18, '#f0c23c') + linie([[50, 44], [50, 90], [68, 90]], 11, '#c08a1c'),
  skizze_o: () => skizze('oben'), skizze_u: () => skizze('unten'), stab: () => linie([[14, 86], [86, 14]], 12) + linie([[14, 86], [86, 14]], 6, '#b9c3d0'), fackel: () => `<g transform="translate(20 0) scale(1 .6)">${DING.fackel()}</g>`, platte: () => oval(50, 50, 43, 43, '#1b1b22') + oval(50, 50, 15, 15, '#c8452e', 3) + punkt(50, 50, 3, '#fff'),
  glocke: () => DING.glocke(), glocke_ok: () => DING.glocke() + punkt(50, 94, 9), flieger: () => `<g transform="translate(4 20) scale(.8)">${DING.flieger()}</g>`, ball: () => `<g transform="translate(12 14) scale(1.1)">${DING.ball()}</g>`, handschuh: () => `<g transform="translate(-2 -6) scale(1.2)">${handschuh(42, 6)}</g>`,
  ideenbrief: () => umschlag('#f7e3b5'), brief: () => umschlag('#fff') + wort(50, 88, 'FÜR UWE', 18),
};
const eisstueck = f => () => form([[14, 40], [46, 12], [86, 34], [80, 78], [30, 88]], f) + linie([[34, 44], [52, 30]], 5, '#fff');
ICON.eis_k = eisstueck('#dff3f0'); ICON.eis_h = eisstueck('#d9d2bd'); ICON.eis_d = eisstueck('#58b4e0');
function umschlag(f) { return kasten(6, 24, 88, 58, f, 3, 3) + linie([[10, 26], [50, 58], [92, 24]], 5); }
function skizze(t) { return kasten(4, 14, 92, 72, '#fffdf3', 4, 4) + `<svg x="12" y="30" width="76" height="40" viewBox="0 0 104 44">${ziffern(t)}</svg>`; }
// Bilder, auf die das Spiel noch etwas schreibt
const BESCHRIFTET = {
  skizze_o: ['teil/skizze', () => `<svg x="17" y="34" width="56" height="26" viewBox="0 0 104 44">${ziffern('oben')}</svg>`], skizze_u: ['teil/skizze', () => `<svg x="17" y="34" width="56" height="26" viewBox="0 0 104 44">${ziffern('unten')}</svg>`],
  scheibe: ['icon/scheibe', () => wort(50, 62, 'A', 36)], brief: ['icon/brief', () => wort(50, 82, 'FÜR UWE', 14)],
};
export function icon(id) { saat = 321; const [k, schrift] = BESCHRIFTET[id] || []; if (BILDER[k]) return `<svg viewBox="0 0 100 100" aria-hidden="true"><image href="${BILDER[k]}" width="100" height="100"/>${schrift()}</svg>`; return BILDER['icon/' + id] ? `<img src="${BILDER['icon/' + id]}" alt="">` : `<svg viewBox="0 0 100 100" aria-hidden="true">${ICON[id]()}</svg>`; }

// Titelbild
export function haus() {
  if (BILDER['titel/quer']) return `<picture>${BILDER['titel/hoch'] ? `<source media="(orientation: portrait)" srcset="${BILDER['titel/hoch']}">` : ''}<img src="${BILDER['titel/quer']}" alt=""></picture>`;
  saat = 99;
  const f = (x, y, c) => kasten(x, y, 54, 66, c, j(10), j(8));
  return `<svg viewBox="0 0 600 420" aria-hidden="true">${DEFS}${punkt(500, 80, 40, '#fff1cf')}${form([[120, 400], [96, 190], [470, 160], [500, 398]], '#d9783a', 7)}${raster([[380, 170], [470, 162], [498, 398], [400, 398]])}${form([[60, 206], [180, 70], [300, 20], [420, 60], [530, 170]], '#4b2f6b', 7)}${form([[380, 60], [376, 0], [420, 4], [424, 76]], '#8c4f24', 6)}${f(150, 220, '#7fd0c0')}${f(240, 210, '#f9e27d')}${f(400, 196, '#ff9ad5')}${f(150, 310, '#a8e0f5')}${f(404, 296, '#5ff0d8')}${oval(296, 116, 34, 34, '#fff1cf', 6)}${linie([[296, 116], [296, 94]], 5)}${linie([[296, 116], [314, 124]], 5)}${kasten(262, 286, 84, 114, '#7b5aa6', 14, 8, 6)}${punkt(336, 350, 6, '#f0c23c')}${linie([[20, 400], [580, 396]], 7)}</svg>`;
}
export const RASTERDEFS = DEFS;
