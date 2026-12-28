// Alle Gebäude aus Code. x = Mitte, y = Bodenlinie, z = Laufzeit in Sekunden.
import { bild } from './bilder.js';
import { leinwand } from './stift.js';
const K = '#2a1f1a', HOLZ = '#7b5233', HOLZD = '#553620', HOLZH = '#a5754a', PUTZ = '#e9dcbd', PUTZD = '#c9b78f', REET = '#a58a4e', REETD = '#7d6636', ZIEGEL = '#b5492e', ZIEGELD = '#85301f', LICHT = '#ffd36b', GLAS = '#3d5565';

function dach(S, x, y, w, h, c, d, schnee) {
  S.poly([[x - w / 2 - 1, y + 1], [x - w / 2 + h * 0.55, y - h - 1], [x + w / 2 - h * 0.55, y - h - 1], [x + w / 2 + 1, y + 1]], K);
  S.poly([[x - w / 2 + 1, y], [x - w / 2 + h * 0.55 + 1, y - h], [x + w / 2 - h * 0.55 - 1, y - h], [x + w / 2 - 1, y]], c);
  for (let j = 2; j < h; j += 3) S.r(x - w / 2 + 3 + j * 0.5, y - j, w - 6 - j, 1, d);
  if (schnee) S.poly([[x - w / 2 + h * 0.3, y - h * 0.45], [x - w / 2 + h * 0.55, y - h - 1], [x + w / 2 - h * 0.55, y - h - 1], [x + w / 2 - h * 0.3, y - h * 0.45]], '#f3f6f8');
}
function wand(S, x, y, w, h, c, d) { S.r(x - w / 2 - 1, y - h, w + 2, h, K); S.r(x - w / 2, y - h, w, h, c); S.r(x + w / 2 - 3, y - h, 3, h, d); }
function fenster(S, x, y, an) { S.r(x - 2, y - 2, 4, 5, K); S.r(x - 1, y - 1, 2, 3, an ? LICHT : GLAS); }
const tuer = (S, x, y) => { S.r(x - 3, y - 8, 6, 8, K); S.r(x - 2, y - 7, 4, 7, HOLZD); };
function rauch(S, x, y, z) {
  for (let i = 0; i < 4; i++) { const t = (z * 0.35 + i / 4) % 1; const a = x + Math.sin(t * 5 + i) * 2 + t * 5, b = y - t * 18, r = 1 + t * 2.2; S.kreis(a, b, r, t < 0.55 ? '#d6d2ca' : '#bcc2c4'); S.kreis(a - 0.5, b - 0.5, r - 0.5, t < 0.55 ? '#efece4' : '#d8dbdb'); }
}
function schaf(S, x, y, links) { S.r(x - 3, y - 5, 7, 4, '#f6f1e6'); S.r(x - 2, y - 6, 5, 1, '#fff'); S.r(x + (links ? -5 : 4), y - 5, 2, 3, K); S.r(x - 2, y - 1, 1, 1, K); S.r(x + 2, y - 1, 1, 1, K); }

const M = {
  kontor(S, x, y, o) {
    wand(S, x, y, 30, 15, PUTZ, PUTZD); S.r(x - 15, y - 9, 30, 1, HOLZ);
    for (const d of [-15, -5, 5, 14]) S.r(x + d, y - 15, 1, 15, HOLZ);
    dach(S, x, y - 15, 34, 10, ZIEGEL, ZIEGELD, o.winter); tuer(S, x, y);
    fenster(S, x - 10, y - 5, o.licht); fenster(S, x + 10, y - 5, o.licht);
    S.r(x, y - 38, 1, 13, K); const w = Math.sin(o.z * 4) > 0 ? 1 : 0;
    S.r(x + 1, y - 38, 9, 3, '#c4532f'); S.r(x + 1, y - 35 + w, 9, 2, '#f0e6cc');
  },
  hafenmeisterei(S, x, y, o) { // Kontor mit Signalturm
    M.kontor(S, x + 3, y, o); wand(S, x - 13, y, 9, 28, PUTZ, PUTZD); S.r(x - 17, y - 14, 9, 1, HOLZ);
    dach(S, x - 13, y - 28, 13, 6, '#66727a', '#4a555c', o.winter); fenster(S, x - 13, y - 22, true);
  },
  haus1(S, x, y, o) {
    wand(S, x, y, 20, 9, HOLZH, HOLZ); for (let i = -8; i < 9; i += 4) S.r(x + i, y - 9, 1, 9, HOLZ);
    dach(S, x, y - 9, 25, 10, REET, REETD, o.winter); tuer(S, x - 4, y); fenster(S, x + 5, y - 4, o.licht);
    if (o.b.leute && !o.trueb) rauch(S, x + 7, y - 19, o.z);
  },
  haus2(S, x, y, o) {
    wand(S, x, y, 22, 19, PUTZ, PUTZD); S.r(x - 11, y - 10, 22, 1, HOLZ); S.r(x - 11, y - 19, 22, 1, HOLZ);
    for (const d of [-11, -4, 3, 10]) S.r(x + d, y - 19, 1, 19, HOLZ);
    S.linie(x - 10, y - 11, x - 5, y - 18, HOLZ); S.linie(x + 4, y - 18, x + 9, y - 11, HOLZ);
    S.r(x + 5, y - 32, 4, 8, K); S.r(x + 6, y - 31, 2, 7, ZIEGELD);
    dach(S, x, y - 19, 27, 11, ZIEGEL, ZIEGELD, o.winter); tuer(S, x, y);
    fenster(S, x - 7, y - 5, o.licht); fenster(S, x + 7, y - 5, o.licht); fenster(S, x, y - 14, o.licht); if (!o.trueb) rauch(S, x + 7, y - 33, o.z);
  },
  fischerei(S, x, y, o) {
    S.r(x - 16, y - 1, 32, 2, HOLZ); wand(S, x - 4, y - 1, 18, 9, '#6f8a92', '#546d76'); for (let j = 3; j < 9; j += 3) S.r(x - 13, y - 1 - j, 18, 1, '#546d76');
    dach(S, x - 4, y - 10, 22, 8, HOLZH, HOLZD, o.winter); tuer(S, x - 7, y - 1); fenster(S, x + 1, y - 5, o.licht);
    S.r(x + 9, y - 13, 1, 12, HOLZD); S.r(x + 16, y - 13, 1, 12, HOLZD); S.r(x + 9, y - 13, 8, 1, HOLZD);
    for (let i = 0; i < 3; i++) { S.r(x + 10 + i * 2, y - 12, 1, 4 + (i % 2), '#9cc4d2'); }
    S.raster(x + 10, y - 6, 6, 5, '#d9cfae', 2);
  },
  holzfaeller(S, x, y, o) {
    wand(S, x - 5, y, 15, 8, HOLZ, HOLZD); for (let j = 2; j < 8; j += 2) S.r(x - 12, y - j, 15, 1, HOLZD);
    dach(S, x - 5, y - 8, 20, 8, '#5d6b3a', '#454f2a', o.winter); tuer(S, x - 5, y);
    for (const [a, b] of [[7, 3], [12, 3], [9.5, 7]]) { S.kreis(x + a, y - b, 3, K); S.kreis(x + a, y - b, 2, '#e0b070'); S.r(x + a - 0.5, y - b - 0.5, 1, 1, HOLZ); }
    if (o.aktiv) { const h = Math.sin(o.z * 6); figur(S, x + 3, y, '#7d9a4a', 0); S.linie(x + 5, y - 5, x + 8, y - 6 - Math.round(h * 3), K); }
  },
  steinbruch(S, x, y, o) {
    S.poly([[x - 17, y], [x - 13, y - 16], [x - 5, y - 22], [x + 5, y - 18], [x + 8, y]], '#8d8f8a'); S.poly([[x - 14, y], [x - 11, y - 14], [x - 5, y - 19], [x + 2, y - 15], [x + 4, y]], '#dcd9cd');
    S.r(x - 9, y - 13, 9, 1, '#b3b1a6'); S.r(x - 11, y - 7, 13, 1, '#b3b1a6'); S.r(x - 5, y - 13, 1, 6, '#b3b1a6');
    if (o.winter) S.r(x - 9, y - 19, 8, 2, '#fff');
    S.r(x + 9, y - 24, 2, 24, HOLZD); S.linie(x + 10, y - 24, x - 1, y - 27, HOLZD); S.linie(x + 10, y - 25, x - 1, y - 28, HOLZ);
    const s = o.aktiv ? Math.round((Math.sin(o.z * 1.6) + 1) * 5) : 8; S.linie(x, y - 26, x, y - 20 + s, K); S.r(x - 3, y - 20 + s, 6, 5, K); S.r(x - 2, y - 19 + s, 4, 3, '#f4efe2');
    S.r(x + 11, y - 5, 6, 5, K); S.r(x + 12, y - 4, 4, 3, '#f4efe2');
  },
  schaeferei(S, x, y, o) {
    wand(S, x - 8, y, 13, 7, HOLZH, HOLZ); dach(S, x - 8, y - 7, 17, 7, REET, REETD, o.winter); tuer(S, x - 8, y);
    for (const [a, v] of [[3, 0.5], [9, 0.33]]) { const w = Math.sin(o.z * v + a); schaf(S, x + a + w * 2, y - (a > 5 ? 0 : 3), Math.cos(o.z * v + a) < 0); }
    for (let i = 0; i < 18; i += 4) S.r(x - 1 + i, y - 2, 1, 4, HOLZD); S.r(x - 1, y - 1, 17, 1, HOLZ);
  },
  kornfeld(S, x, y, o) {
    const f = [['#7d9b3e', '#5c7a2e'], ['#dcae3c', '#b3821f'], ['#c79a3a', '#94691f'], ['#8a6a48', '#6b4f34']][o.jz];
    S.poly([[x - 16, y + 2], [x - 13, y - 9], [x + 13, y - 9], [x + 16, y + 2]], '#6b4a2f');
    for (let j = 0; j < 4; j++) for (let i = -13 + (3 - j); i < 14 - (3 - j); i += 2) {
      const h = o.jz === 3 ? 1 : o.jz === 0 ? 3 : 5, w = o.jz === 3 ? 0 : Math.round(Math.sin(o.z * 1.5 + i * 0.3 + j) * 0.7);
      S.r(x + i, y - 8 + j * 3 - h + 2, 1, h, f[1]); if (o.jz !== 3) S.r(x + i + w, y - 8 + j * 3 - h + 1, 1, 2, f[0]); else S.r(x + i, y - 7 + j * 3, 1, 1, '#eef2f4');
    }
    S.r(x + 8, y - 17, 1, 10, HOLZD); S.r(x + 5, y - 14, 7, 1, HOLZD); S.r(x + 7, y - 19, 3, 3, '#e0b070'); S.r(x + 6, y - 20, 5, 1, K);
  },
  baeckerei(S, x, y, o) {
    S.r(x + 7, y - 28, 6, 28, K); S.r(x + 8, y - 27, 4, 27, '#a4553d'); for (let j = 3; j < 27; j += 4) S.r(x + 8, y - j, 4, 1, '#7c3b2a');
    wand(S, x - 3, y, 22, 12, '#dfb98a', '#bd9263'); dach(S, x - 3, y - 12, 26, 10, ZIEGEL, ZIEGELD, o.winter); tuer(S, x - 8, y);
    S.r(x, y - 8, 7, 6, K); S.r(x + 1, y - 7, 5, 4, o.aktiv ? (Math.sin(o.z * 9) > 0 ? '#ff9a3c' : '#ffb84d') : '#4a3a30');
    if (o.aktiv) rauch(S, x + 10, y - 29, o.z);
  },
  lager(S, x, y, o) {
    wand(S, x, y, 28, 14, HOLZ, HOLZD); for (let i = -12; i < 14; i += 4) S.r(x + i, y - 14, 1, 14, HOLZD);
    dach(S, x, y - 14, 32, 10, '#66727a', '#4a555c', o.winter); S.r(x - 6, y - 11, 12, 11, K); S.r(x - 5, y - 10, 10, 10, '#3a2a20');
    S.r(x - 4, y - 5, 4, 5, HOLZH); S.r(x + 1, y - 4, 3, 4, '#d8d3c6'); S.r(x - 2, y - 20, 4, 4, K);
  },
  leuchtturm(S, x, y, o) {
    S.poly([[x - 8, y], [x - 5, y - 42], [x + 5, y - 42], [x + 8, y]], K);
    for (let j = 0; j < 42; j++) { const w = 7 - j * 0.07; S.r(x - w, y - 1 - j, w * 2, 1, Math.floor(j / 8) % 2 ? ZIEGEL : '#f6f1e6'); S.r(x + w - 2, y - 1 - j, 2, 1, Math.floor(j / 8) % 2 ? ZIEGELD : '#cfc7b2'); }
    S.r(x - 8, y - 44, 16, 2, K); S.r(x - 5, y - 51, 10, 7, K); S.r(x - 4, y - 50, 8, 6, LICHT); S.poly([[x - 6, y - 51], [x, y - 57], [x + 6, y - 51]], ZIEGELD); tuer(S, x, y);
  },
};
// Figuren, 8 × 16 halbe Szenenpixel: h Haar, s Haut, l f d Jacke hell bis dunkel, b Hose, k Schuh
const KOPF = ['..hhhh..', '..hhhh..', '..hssS..', '..sssS..', '...sS...'], RUMPF = ['..lffd..', '.lfffdd.', '.lfffdd.', '.sfffds.', '..fffd..', '..bbbb..'];
const BEINE = [['.bbbbb..', '.bb..bb.', 'bb....b.', 'kk....b.', '......kk'], ['..bbbb..', '...bb...', '...bb...', '...bb...', '...kkk..']];
const figuren = {};
function figurbild(farbe, schritt, muede) {
  return (figuren[farbe + schritt + !!muede] ??= (() => {
    const c = leinwand(8, 16), x = c.getContext('2d'), n = [1, 3, 5].map((k) => parseInt(farbe.slice(k, k + 2), 16)), ton = (f) => `rgb(${n.map((v) => Math.min(255, Math.round(v * f)))})`;
    const T = { h: HOLZD, s: '#e8b98c', S: '#c98f66', l: ton(1.22), f: farbe, d: ton(0.72), b: '#3a434a', k: K };
    const zeile = (t, dx, y) => [...t].forEach((p, i) => { if (T[p]) { x.fillStyle = T[p]; x.fillRect(i + dx, y, 1, 1); } });
    [...RUMPF, ...BEINE[schritt]].forEach((t, j) => zeile(t, 0, j + 5)); KOPF.forEach((t, j) => zeile(t, muede ? -1 : 0, j + (muede ? 1 : 0)));
    return c;
  })());
}
export function figur(S, x, y, farbe, schritt, last, muede) { // muede: Kopf gesenkt
  const a = Math.round(x * 2) / 2, b = Math.round(y * 2) / 2;
  if (!bild(S.ctx, 'figur', x, y, { stufe: schritt % 1 > 0.5 ? 1 : 0 })) S.ctx.drawImage(figurbild(farbe, schritt % 1 > 0.5 ? 1 : 0, muede), a - 2, b - 8, 4, 8);
  if (last) { const g = S.ctx.imageSmoothingEnabled; S.ctx.imageSmoothingEnabled = true; S.ctx.drawImage(last, a - 3.5, b - 14.5, 7, 7); S.ctx.imageSmoothingEnabled = g; }
}
export function gebaeude(S, art, x, y, o) { if (!bild(S.ctx, art, x, y, { ...o, rauch: (a, b) => rauch(S, a, b, o.z) })) M[art](S, x, y, o); }

// Wimpelkette und Laternen, wenn es allen gut geht
export function kette(S, x0, x1, y, z) {
  const n = Math.round((x1 - x0) / 7), Y = (t) => y + Math.sin(t * Math.PI) * 5;
  for (const x of [x0, x1]) { S.r(x - 0.5, y - 2, 1.5, 35, K); S.r(x, y - 1.5, 0.5, 34.5, HOLZ); }
  for (let k = 0; k <= x1 - x0; k += 0.5) S.r(x0 + k, Y(k / (x1 - x0)), 0.5, 0.5, K);
  for (let k = 1; k < n; k++) { const x = x0 + ((x1 - x0) * k) / n, h = Y(k / n) + 0.5, w = Math.sin(z * 3 + k) * 0.8, c = ['#c4532f', '#f0e6cc', '#245a78', LICHT][k % 4]; S.poly([[x - 2, h], [x + 2, h], [x + w, h + 4.5]], c); S.r(x - 1.5, h, 3, 0.5, K); }
}
export function laterne(S, x, y, z) {
  S.r(x, y - 10, 1, 10, K); S.r(x, y - 9, 0.5, 9, '#66727a'); S.r(x - 0.5, y - 0.5, 2, 0.5, K);
  S.r(x - 1.5, y - 13.5, 4, 4.5, K); S.r(x - 0.5, y - 14.5, 2, 1, K); S.r(x - 1, y - 13, 3, 3.5, LICHT); S.r(x, y - 12, 1, 2, Math.sin(z * 5 + x) > -0.7 ? '#fffdf6' : '#ff9a3c');
}

export function schiff(S, x, y, o = {}) { // y = Wasserlinie
  if (bild(S.ctx, ['schiff', 'schiff-gross', 'schiff-dreimaster'][(o.ausbau || 1) - 1], x, y + 3, { stufe: o.segel ? 1 : 0, links: o.links })) return;
  const f = o.links ? -1 : 1, X = (a) => x + a * f, g = [1, 1.2, 1.35][(o.ausbau || 1) - 1];
  const P = (p, c) => S.poly(p.map(([a, b]) => [X(a * g), y + b * g]), c);
  P([[-19, -8], [-15, 4], [13, 4], [21, -7]], K); P([[-17, -7], [-14, 3], [12, 3], [18, -6]], HOLZ); P([[-17, -7], [-16, -4], [16, -4], [18, -6]], HOLZH);
  P([[-19, -13], [-19, -7], [-10, -7], [-10, -13]], K); P([[-18, -12], [-18, -8], [-11, -8], [-11, -12]], HOLZH);
  S.r(X(-1), y - 39 * g, 2, 34 * g, K);
  if (o.segel) {
    P([[-9, -35], [-12, -12], [11, -12], [8, -35]], K); P([[-8, -34], [-11, -13], [10, -13], [7, -34]], '#f0e6cc'); P([[-9, -27], [-10, -20], [9, -20], [8, -27]], '#c4532f');
    P([[10, -30], [21, -9], [10, -10]], '#e0d3b2');
  } else { S.r(x - 10, y - 35 * g, 20, 3, K); S.r(x - 9, y - 34 * g, 18, 1, '#f0e6cc'); }
  S.r(x, y - 43 * g, 6, 3, '#245a78');
}
