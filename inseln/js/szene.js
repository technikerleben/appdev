// Steilküste einer Insel und die Seekarte
import { PLAETZE, INSELN, INSEL_IDS, GEBAEUDE, NACHBARN } from './daten.js';
import { jahreszeit, tragezeit, helfer, ruf, stimmung, besiedelt } from './modell.js';
import { stift, wuerfel, leinwand, FEIN } from './stift.js';
import { gebaeude, figur, schiff, kette, laterne } from './gebaeude.js';
import { bild, hat } from './bilder.js';
import { BILD_VON } from './zeichen.js';

export const SB = 216, SH = 330; // Mindestmaß der Szene
export const BODEN = [282, 224, 166, 108];
const LINKS = [6, 10, 22, 34], RECHTS = [212, 211, 206, 201];
const TREPPE = [0, 26, 36, 48], AUFZUG_X = 190, KONTOR_X = 52;
const FARBEN = {
  tannhorn: { gras: ['#6f9440', '#4f7a36', '#a8863a', '#e6ecee'], tief: ['#4d6f2f', '#375a29', '#7d5f28', '#b9c8d0'], fels: '#6e5d4e', hell: '#8c7863', dunkel: '#4c3f37' },
  witthall: { gras: ['#93b45a', '#7da24c', '#b7a455', '#eef2f3'], tief: ['#6f8f43', '#5d803a', '#8c7a3b', '#c3d0d6'], fels: '#d9d5c6', hell: '#f3f0e4', dunkel: '#aeb0a6' },
  halmerau: { gras: ['#a3b14c', '#b9ad4a', '#c0983e', '#eaeeea'], tief: ['#7b8a38', '#8f8436', '#8e6b2c', '#bec9ca'], fels: '#b07a4c', hell: '#cd9963', dunkel: '#7f5335' },
};
const HIMMEL = [['#8fc3d6', '#b5d9dc', '#dcebda'], ['#69b1d8', '#9accdf', '#d8ecdf'], ['#d08f5c', '#e6b377', '#f3dba5'], ['#8d9fb4', '#b1bfcb', '#d8dee0']];
const MEER = [['#3f8290', '#2f6b7c', '#7fb8ba'], ['#2f85a0', '#216b88', '#7cc4cc'], ['#41707e', '#305a69', '#a9b99d'], ['#4f7285', '#3c5b6d', '#a5bcc6']];

function baum(S, x, y, h, jz, rnd) {
  const g = jz === 3 ? ['#3f5a4c', '#2f463c'] : jz === 2 ? ['#5a6b35', '#424f28'] : ['#3f6b3a', '#2c4f2d'];
  S.r(x, y - 3, 1, 3, '#4a3222');
  for (let j = 0; j < h; j++) { const w = 1 + ((j % 5) * 0.5 + j * 0.28); S.r(x - w, y - 2 - h + j, w, 1, g[0]); S.r(x, y - 2 - h + j, w + 1, 1, g[1]); }
  if (jz === 3) { S.r(x - 1, y - 2 - h, 2, 2, '#fff'); S.r(x - 2, y - h + 3, 2, 1, '#fff'); if (rnd() > 0.4) S.r(x - 3, y - h + 8, 3, 1, '#fff'); }
}
function gelaende(id, jz, W, H) {
  const c = leinwand(W * FEIN, H * FEIN), S = stift(c.getContext('2d'), FEIN), P = FARBEN[id], rnd = wuerfel(INSEL_IDS.indexOf(id) * 91 + 5);
  const ox = Math.round((W - SB) / 2), oy = H - SH;
  S.ctx.imageSmoothingEnabled = false; S.ctx.scale(FEIN, FEIN);
  const [h0, h1, h2] = HIMMEL[jz], meer = 286 + oy;
  S.r(0, 0, W, H, h0); const m = Math.round(meer * 0.42), u = Math.round(meer * 0.75);
  S.raster(0, m - 14, W, 7, h1, 4); S.raster(0, m - 7, W, 7, h1, 2); S.r(0, m, W, meer - m, h1);
  S.raster(0, u - 14, W, 7, h2, 4); S.raster(0, u - 7, W, 7, h2, 2); S.r(0, u, W, meer - u, h2);
  S.r(0, meer - 32, W, 32, MEER[jz][2]); S.raster(0, meer - 32, W, 3, h2, 3); S.raster(0, meer - 20, W, 20, MEER[jz][0], 3); // ferne See
  S.r(0, meer, W, H - meer, MEER[jz][0]); S.raster(0, meer + 14, W, 6, MEER[jz][1], 2); S.r(0, meer + 20, W, H, MEER[jz][1]);
  S.ctx.translate(ox, oy);
  if (bild(S.ctx, 'insel-' + id, SB / 2, SH, { jz })) return c;
  // Kuppe hinter dem Gipfel
  const kuppe = [[LINKS[3] + 4, BODEN[3]]]; for (let x = 50; x <= 190; x += 14) kuppe.push([x, BODEN[3] - 14 - Math.sin((x - 40) / 50) * 13 - rnd() * 7]); kuppe.push([RECHTS[3] - 4, BODEN[3]]);
  S.poly(kuppe, P.tief[jz]); S.poly(kuppe.map(([x, y]) => [x, Math.min(BODEN[3], y + 5)]), P.gras[jz]);
  if (id === 'tannhorn') for (let i = 0; i < 26; i++) { const x = 48 + rnd() * 140; baum(S, x, BODEN[3] - 4 - rnd() * 12, 12 + rnd() * 9, jz, rnd); }
  for (let e = 3; e >= 0; e--) {
    const y = BODEN[e], L = LINKS[e], R = RECHTS[e], unten = e ? BODEN[e - 1] : 292;
    const l2 = e ? L - 7 : L - 2, r2 = e ? R + 4 : R + 2, kl = [[L, y]], kr = [[R, y]];
    for (let k = 1; k <= 6; k++) { const t = k / 6; kl.push([L + (l2 - L) * t + (rnd() - 0.5) * 5, y + (unten - y) * t]); kr.push([R + (r2 - R) * t + (rnd() - 0.5) * 5, y + (unten - y) * t]); }
    S.poly([...kl, ...kr.reverse()], P.fels);
    if (e) {
      for (let k = 0; k < 34; k++) { // Schichten und Risse
        const x = L + 4 + rnd() * (R - L - 12), yy = y + 8 + rnd() * (unten - y - 14), w = 4 + rnd() * 14;
        S.r(x, yy, Math.min(w, R - x - 2), 1, rnd() > 0.5 ? P.hell : P.dunkel); if (rnd() > 0.6) S.r(x + 2, yy + 1, 1, 2 + rnd() * 6, P.dunkel);
      }
      S.raster(L + 2, y + 6, R - L - 4, 4, P.dunkel, 2); S.raster(R - 14, y + 8, 14, unten - y - 12, P.dunkel, 2);
      if (id === 'witthall') for (let k = 0; k < 6; k++) S.raster(L + 8, y + 16 + k * 6, R - L - 30, 1, '#c4c2b6', 3);
      // Treppe
      const tx = TREPPE[e] - 12; S.r(tx - 2, y + 2, 11, unten - y - 4, P.dunkel);
      for (let k = 0; k < unten - y - 4; k += 3) S.r(tx - 1 + ((k / 3) % 2), y + 2 + k, 8, 2, P.hell);
    } else { S.r(L, y + 4, R - L, 2, '#8d7a63'); for (let x = L; x < R; x += 9) { S.r(x, y + 6, 8, 5, '#6b5c4d'); S.r(x, y + 6, 8, 1, '#93826c'); } }
    // Grasnarbe
    S.r(L - 1, y - 6, R - L + 2, 10, P.gras[jz]); S.r(L - 1, y + 3, R - L + 2, 2, P.tief[jz]);
    for (let x = L; x < R; x += 2) if (rnd() > 0.45) S.r(x, y + 5, 2, 1 + rnd() * 3, P.tief[jz]);
    S.raster(L, y - 6, R - L, 2, P.tief[jz], 4);
    if (e) S.r(L + 6, y, R - L - 14, 1, jz === 3 ? '#cfd6d8' : '#b79a68');
    else S.r(L, y - 5, R - L, 8, jz === 3 ? '#d6dbdc' : '#a8957a'), S.raster(L, y - 5, R - L, 8, '#8d7a63', 4);
    if (jz < 2 && id !== 'halmerau') for (let k = 0; k < 9; k++) S.r(L + rnd() * (R - L), y - 5 + rnd() * 4, 1, 1, ['#f4e06a', '#f6f1e6', '#d8705a'][k % 3]);
    if (id === 'tannhorn' && e) { baum(S, L + 3, y - 3, 15, jz, rnd); baum(S, R - 3, y - 2, 13, jz, rnd); }
    if (id === 'halmerau' && e) for (let k = 0; k < 12; k++) { const x = L + rnd() * (R - L); S.r(x, y - 8, 1, 3, P.tief[jz]); S.r(x + 1, y - 9, 1, 2, P.gras[jz]); }
    if (id === 'witthall' && e) for (let k = 0; k < 4; k++) S.kreis(L + 6 + rnd() * (R - L - 12), y - 5, 2 + rnd() * 1.5, k % 2 ? P.fels : P.dunkel, 2);
  }
  // Anleger
  S.r(160, BODEN[0] - 1, 56, 3, '#8a6240'); S.r(160, BODEN[0] - 1, 56, 1, '#b58a5c'); for (let x = 163; x < 216; x += 10) S.r(x, BODEN[0] + 2, 2, 11, '#553620');
  return c;
}

let speicher = {}, masse = '';
function hintergrund(id, jz, W, H) {
  H = Math.max(H, SH);
  if (masse !== `${W}x${H}`) { speicher = {}; masse = `${W}x${H}`; }
  return (speicher[id + jz] ??= gelaende(id, jz, W, H));
}
function wellen(S, W, y0, y1, jz, z, sturm) {
  const n = Math.round((W * (y1 - y0)) / 260), hell = MEER[jz][2], rnd = wuerfel(3);
  for (let i = 0; i < n; i++) {
    const y = y0 + rnd() * (y1 - y0), v = 2 + rnd() * 5, x = (rnd() * W + z * v * (sturm ? 3 : 1)) % (W + 20) - 10, a = Math.sin(z * 1.3 + i * 2);
    if (a > -0.2) { const b = 3 + a * 5, c = sturm && i % 3 === 0 ? '#f0f4f4' : hell; S.r(x, y, b, 0.5, c); S.r(x + b * 0.2, y + 0.5, b * 0.55, 0.5, c); }
  }
}
function wetter(S, W, H, jz, z, sturm, ruhig) {
  if (ruhig) return;
  const rnd = wuerfel(9);
  if (jz === 3) for (let i = 0; i < 46; i++) { const v = 9 + rnd() * 10, x = (rnd() * W + Math.sin(z + i) * 5 + z * 4) % W, y = (rnd() * H + z * v) % H; S.r(x, y, 1, 1, '#fff'); }
  if (sturm) for (let i = 0; i < 60; i++) { const x = (rnd() * W + z * 90) % W, y = (rnd() * H + z * 210) % H; S.linie(x, y, x + 2, y + 5, '#b9cdd6'); }
}

// Weg vom Betrieb hinunter zum Kontor
function weg(i, e, x) {
  const p = [[x, BODEN[e]]];
  for (let k = e; k > 0; k--) { const tx = i.aufzug ? AUFZUG_X : TREPPE[k] - 9; p.push([tx, BODEN[k]], [tx, BODEN[k - 1]]); }
  p.push([KONTOR_X + 10, BODEN[0]]);
  return p;
}
function punkt(p, t) {
  const L = p.slice(1).map((q, n) => Math.hypot(q[0] - p[n][0], q[1] - p[n][1])); let r = t * L.reduce((a, b) => a + b, 0);
  for (let n = 0; n < L.length; n++) { if (r <= L[n]) return [p[n][0] + ((p[n + 1][0] - p[n][0]) * r) / (L[n] || 1), p[n][1] + ((p[n + 1][1] - p[n][1]) * r) / (L[n] || 1)]; r -= L[n]; }
  return p[p.length - 1];
}
const HALT = { voll: null, leute: 'leute', winter: null };

export function zeichneInsel(ctx, W, H, s, id, z, opt = {}) {
  const S = stift(ctx, FEIN), i = s.inseln[id], jz = jahreszeit(s), ox = Math.round((W - SB) / 2), oy = H - SH + (opt.schub || 0); // schub: so weit ist die Szene nach unten geschoben
  const laune = stimmung(s, id), muede = laune < 0.5, koepfe = i.plaetze.reduce((m, b) => m + (b?.leute || 0), 4), fest = laune > 0.85 && koepfe >= 8;
  ctx.setTransform(FEIN, 0, 0, FEIN, 0, 0);
  ctx.drawImage(hintergrund(id, jz, W, H), 0, Math.min(0, H - SH) + (opt.schub || 0), W, Math.max(H, SH));
  // Wolken und Möwen
  for (let k = 0; k < 3; k++) { const x = ((k * 97 + z * (2 + k)) % (W + 70)) - 35, y = 16 + k * 19 + Math.max(0, oy * 0.4); for (const [c, d] of [['#dfe3e0', 0.5], ['#f7f5ee', -0.5]]) for (const [a, b, r] of [[-11, 1, 4], [-5, -1.5, 5], [2, -3, 6.5], [9, -1, 5], [14, 1, 3.5]]) S.kreis(x + a + d, y + b + d, r, c, r * 0.8); S.r(x - 14, y + 2, 31, 2.5, '#dfe3e0'); }
  if (!opt.ruhig) for (let k = 0; k < 3; k++) { const x = ((k * 71 + z * 9) % (W + 30)) - 15, y = 46 + k * 13 + Math.sin(z * 0.8 + k) * 6 + Math.max(0, oy * 0.6), f = Math.sin(z * 7 + k) > 0 ? 1 : 0; for (const q of [-1, 1]) { S.feinlinie(x, y, x + q * 2, y - f * 1.5, '#fff'); S.feinlinie(x + q * 2, y - f * 1.5, x + q * 3.5, y - f, '#fff'); S.r(x + q * 3.5, y - f, 0.5, 0.5, '#5a6066'); } S.r(x - 0.5, y, 1.5, 1, '#fff'); }
  ctx.translate(ox, oy);
  if (i.besiedelt) {
    if (i.aufzug) {
      const oben = BODEN[3] - 12, korb = Math.round((BODEN[0] - ((Math.sin(z * 0.6) + 1) / 2) * (BODEN[0] - BODEN[3])) * 2) / 2;
      for (let y = oben; y < BODEN[0]; y += 14) { S.r(AUFZUG_X - 5, y, 11, 1.5, '#553620'); S.r(AUFZUG_X - 5, y, 11, 0.5, '#a5754a'); S.feinlinie(AUFZUG_X - 4, y + 13, AUFZUG_X + 5, y + 1, '#553620'); S.feinlinie(AUFZUG_X - 4, y + 12.5, AUFZUG_X + 5, y + 0.5, '#90633e'); }
      for (const x of [AUFZUG_X - 6, AUFZUG_X + 5]) { S.r(x, oben, 1.5, BODEN[0] - oben, '#2a1f1a'); S.r(x + 0.5, oben, 0.5, BODEN[0] - oben, '#a5754a'); }
      S.r(AUFZUG_X, oben - 2, 0.5, korb - BODEN[3] + 5, '#2a1f1a');
      S.r(AUFZUG_X - 4, korb - 9, 9, 9, '#2a1f1a'); S.r(AUFZUG_X - 3.5, korb - 8.5, 8, 8, '#7b5233'); for (let k = 0; k < 4; k++) S.r(AUFZUG_X - 3.5 + k * 2, korb - 5.5, 1.5, 5, k % 2 ? '#a5754a' : '#bf9660'); S.r(AUFZUG_X - 3.5, korb - 8.5, 8, 3, '#3a2a20'); S.r(AUFZUG_X - 4, korb - 6, 9, 0.5, '#d9b67a'); S.r(AUFZUG_X - 2, korb - 7.5, 3, 2, '#c9b78f');
      S.poly([[AUFZUG_X - 8, oben - 2], [AUFZUG_X - 4, oben - 6], [AUFZUG_X + 5, oben - 6], [AUFZUG_X + 9, oben - 2]], '#2a1f1a'); S.poly([[AUFZUG_X - 7, oben - 2.5], [AUFZUG_X - 3.5, oben - 5.5], [AUFZUG_X + 4.5, oben - 5.5], [AUFZUG_X + 8, oben - 2.5]], '#66727a'); S.r(AUFZUG_X - 3.5, oben - 5.5, 8, 0.5, '#8b979e'); S.kreis(AUFZUG_X + 0.5, oben, 2, '#2a1f1a'); S.kreis(AUFZUG_X + 0.5, oben, 1, '#8b979e'); // Dach und Seilrolle
    }
    const o = { z, jz, winter: jz === 3, licht: jz === 3 || s.sturm > 0 };
    for (let n = PLAETZE.length - 1; n >= 0; n--) {
      const [e, x] = PLAETZE[n], b = i.plaetze[n], y = BODEN[e];
      if (opt.wahl === n) { S.r(x - 17, y + 1, 34, 1, '#ffd36b'); S.r(x - 17, y - 4, 1, 5, '#ffd36b'); S.r(x + 16, y - 4, 1, 5, '#ffd36b'); }
      if (!b) { S.r(x - 13, y - 1, 2, 2, '#f0e6cc'); S.r(x + 11, y - 1, 2, 2, '#f0e6cc'); S.r(x - 13, y - 8, 2, 2, '#f0e6cc'); S.r(x + 11, y - 8, 2, 2, '#f0e6cc'); schild(S, x, y); continue; }
      const aktiv = GEBAEUDE[b.typ].zeit && !b.halt && b.phase === 'arbeit';
      const mangel = b.typ === 'haus' && b.leute ? ['fisch', ...(b.stufe === 2 ? ['brot', 'wolle'] : []), ...(jz === 3 ? ['holz'] : [])].find((g) => i.satt[g] < 0.5) : null;
      gebaeude(S, b.typ === 'haus' ? 'haus' + b.stufe : b.typ, x, y, { ...o, b, aktiv, trueb: !!mangel });
      if (fest && b.typ === 'haus') laterne(S, x - 15, y + 1, z);
      if (b.halt) blase(S, x, y - 34, b.halt, z);
      else if (mangel) blase(S, x, y - (b.stufe === 2 ? 46 : 37), mangel === 'fisch' || mangel === 'brot' ? 'schuessel' : mangel, z);
    }
    // Wer sich hilft, ist mit einem Weg verbunden, auf freien Weiden grasen Schafe
    i.plaetze.forEach((b, n) => {
      if (!b || b.typ === 'haus') return;
      const [e, x] = PLAETZE[n], y = BODEN[e];
      for (const k of helfer(i, n)) {
        const x2 = PLAETZE[k][1];
        if (NACHBARN[b.typ].mit === 'frei') { for (let q = 0; q < 2; q++) { const w = Math.sin(z * 0.3 + q * 2 + n) * 6; weideschaf(S, x2 + (q ? 7 : -8) + w * 0.5, y - 1 - q * 2, Math.cos(z * 0.3 + q * 2 + n) < 0); } continue; }
        if (NACHBARN[b.typ].mit === b.typ && k < n) continue; // gegenseitige Hilfe nur einmal zeichnen
        const m = Math.round((x + x2) / 2); S.r(Math.min(x, x2), y + 1, Math.abs(x2 - x), 1, '#f0e6cc');
        S.ctx.drawImage(BILD_VON[Object.keys(GEBAEUDE[b.typ].gibt)[0]], m - 6, y - 9, 12, 12);
      }
    });
    gebaeude(S, s.meisterei === id ? 'hafenmeisterei' : 'kontor', KONTOR_X, BODEN[0], o);
    const ruhm = ruf(i);
    if (ruhm) { // Ruf der Insel: Schild und Stapel am Kai
      const w = BILD_VON[Object.keys(GEBAEUDE[ruhm].gibt)[0]], y = BODEN[0];
      S.r(25.5, y - 22, 2, 24, '#2a1f1a'); S.r(26, y - 10, 0.5, 11.5, '#a5754a'); tafel(S, 18, y - 24, 16, 16, '#f0e6cc'); S.r(19, y - 23.5, 14, 1, '#ffd36b'); S.ctx.drawImage(w, 20, y - 22, 12, 12);
      S.ctx.drawImage(w, 8, y - 9, 12, 12); S.ctx.drawImage(w, 15, y - 8, 12, 12); S.ctx.drawImage(w, 11, y - 16, 12, 12);
    }
    if (fest) kette(S, 74, 156, BODEN[0] - 32, z);
    i.plaetze.forEach((b, n) => {
      if (b?.phase !== 'trage' || !tragezeit(i, 0)) return;
      const [e, x] = PLAETZE[n], [px, py] = punkt(weg(i, e, x), Math.min(1, b.p));
      figur(S, px, py + 2, GEBAEUDE[b.typ].meister ? '#c4532f' : '#3f7189', z * 4, BILD_VON[Object.keys(GEBAEUDE[b.typ].gibt)[0]]);
    });
    const n = i.plaetze.reduce((m, b) => m + (b?.leute || 0), 2); // Spaziergänger
    for (let k = 0; k < Math.min(9, 1 + (n >> 1)); k++) { const e = k % 4 && i.plaetze.some((b, q) => b && PLAETZE[q][0] === k % 4) ? k % 4 : 0, L = LINKS[e] + 16, w = 150 - e * 10; figur(S, L + ((Math.sin(z * (muede ? 0.05 : 0.09) * (1 + (k % 3) * 0.3) + k * 2.1) + 1) / 2) * w, BODEN[e] + 3, ['#8a4b5c', '#4d6b8a', '#6b7d3c', '#a8763a'][k % 4], z * (muede ? 1.5 : 3) + k, null, muede); }
  }
  // Schiff am Anleger, beim Ab- und Anlegen gleitet es aus dem Bild
  const sch = s.schiff; let sx = null;
  if (sch.ort === id) sx = 0; else if (sch.von === id && sch.p < 0.3) sx = (sch.p / 0.3) ** 1.5 * 150; else if (sch.ziel === id && sch.p > 0.7) sx = ((1 - sch.p) / 0.3) ** 1.5 * 150;
  ctx.setTransform(FEIN, 0, 0, FEIN, 0, 0);
  wellen(S, W, 292 + oy, H, jz, z, s.sturm > 0);
  if (sx !== null) { const y = 303 + oy + Math.round(Math.sin(z * 1.4) * 1.2); schiff(S, ox + 186 + sx, y, { segel: !sch.ort, ausbau: sch.ausbau, links: sch.ziel === id }); S.r(ox + 164 + sx, y + 5, 44, 1, MEER[jz][2]); }
  i.plaetze.forEach((b, n) => { // Leuchtfeuer
    if (b?.typ !== 'leuchtturm') return;
    const x = ox + PLAETZE[n][1], y = BODEN[3] - 47 + oy, a = z * 0.9, l = Math.cos(a) * 140;
    ctx.globalAlpha = 0.3; S.poly([[x, y - 1], [x + l, y - 14], [x + l, y + 14], [x, y + 1]], '#ffe9a0'); ctx.globalAlpha = 1;
  });
  wetter(S, W, H, jz, z, s.sturm > 0, opt.ruhig);
}
function weideschaf(S, x, y, links) {
  const v = links ? -1 : 1; for (const q of [-2, -0.5, 1.5, 2.5]) S.r(x + q, y - 2, 0.5, 2, '#2a1f1a');
  S.kreis(x + 0.5, y - 3.5, 3.5, '#c9b78f', 2.5); S.kreis(x + 0.5, y - 4, 3.5, '#f6f1e6', 2); S.kreis(x - 0.5, y - 5, 2, '#fffdf6', 1);
  S.r(x + 0.5 + v * 3.5 - 1, y - 5, 2, 2.5, '#2a1f1a'); S.r(x + 0.5 + v * 2.5 - 0.5, y - 5.5, 1.5, 1, '#f6f1e6');
}
function tafel(S, x, y, w, h, c) { S.r(x + 1, y, w - 2, h, '#2a1f1a'); S.r(x, y + 1, w, h - 2, '#2a1f1a'); S.r(x + 1, y + 0.5, w - 2, h - 1, c); S.r(x + 0.5, y + 1, w - 1, h - 2, c); S.r(x + 1, y + h - 1.5, w - 2, 0.5, '#c9b78f'); } // Schildfläche mit runden Ecken
function schild(S, x, y) { // freier Bauplatz
  S.r(x - 0.5, y - 9, 2, 9, '#2a1f1a'); S.r(x, y - 8, 0.5, 8, '#a5754a'); S.r(x + 0.5, y - 8, 0.5, 8, '#7b5233');
  S.r(x - 4.5, y - 13.5, 10, 7, '#2a1f1a'); S.r(x - 4, y - 13, 9, 6, '#d9b67a'); S.r(x - 4, y - 10.5, 9, 0.5, '#a5754a'); S.r(x - 4, y - 7.5, 9, 0.5, '#a5754a'); S.r(x + 4.5, y - 13, 0.5, 6, '#bf9660');
  S.r(x, y - 12, 1, 4, '#553620'); S.r(x - 1.5, y - 10.5, 4, 1, '#553620'); for (const a of [x - 3.5, x + 4]) S.r(a, y - 12.5, 0.5, 0.5, '#2a1f1a');
}
function blase(S, x, y, halt, z) {
  y += Math.sin(z * 3 + x) > 0 ? 0 : 1;
  tafel(S, x - 7, y - 7.5, 14, 14, '#f4ead0'); S.poly([[x - 2, y + 6], [x + 2.5, y + 6], [x, y + 9]], '#2a1f1a'); S.poly([[x - 1, y + 5.5], [x + 1.5, y + 5.5], [x, y + 7.5]], '#f4ead0');
  const b = BILD_VON[halt] || BILD_VON[HALT[halt]];
  if (b) S.ctx.drawImage(b, Math.round(x) - 6, Math.round(y) - 6.5, 12, 12);
  else if (halt === 'winter') { S.r(x - 4, y - 1, 9, 1, '#4f7f9c'); S.r(x, y - 5, 1, 9, '#4f7f9c'); S.linie(x - 3, y - 4, x + 3, y + 2, '#4f7f9c'); S.linie(x - 3, y + 2, x + 3, y - 4, '#4f7f9c'); }
  else for (let k = 0; k < 3; k++) S.r(x - 4, y + 2 - k * 3, 8, 2, '#b5492e');
}

// ---------- Seekarte ----------
export const KB = 216, KH = 236; // Mindestmaß der Karte. Ist mehr Platz da, rücken die Inseln auseinander
export function kartenlage(W, H) { // Bildschirmort der Inselmitten, unabhängig von der Fahrzeit
  const x0 = Math.max(48, W * 0.24), x1 = Math.min(W - 48, W * 0.76), y0 = Math.max(46, H * 0.19), y1 = Math.min(H - 50, H * 0.79);
  return { tannhorn: [Math.round(x0), Math.round(y0)], witthall: [Math.round(x1), Math.round((y0 + y1) / 2)], halmerau: [Math.round(x0), Math.round(y1)] };
}
export function schiffsort(s, lage) { // Mitte des Schiffs auf der Karte
  const sch = s.schiff;
  if (!sch.ziel) { const l = sch.ort === 'witthall', [x, y] = lage[sch.ort]; return { x: x + (l ? -48 : 48), y: y + 24, links: l }; }
  const [ax, ay] = lage[sch.von], [bx, by] = lage[sch.ziel], t = 0.24 + Math.min(1, sch.p) * 0.52;
  return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t + 8, links: bx < ax };
}
export const ortsstufe = (i) => (!i.besiedelt ? 0 : i.plaetze.filter(Boolean).length >= 7 ? 2 : 1); // unbewohnt, Dorf, Stadt
let meer = null, meerart = '';
function meerbild(jz, W, H) { // das Punktmuster nur einmal zeichnen
  if (meerart !== `${jz} ${W} ${H}`) { meerart = `${jz} ${W} ${H}`; meer = leinwand(W * FEIN, H * FEIN); const c = meer.getContext('2d'); c.scale(FEIN, FEIN); const S = stift(c, FEIN); S.r(0, 0, W, H, MEER[jz][1]); S.raster(0, 0, W, H, MEER[jz][0], 4); }
  return meer;
}
export function zeichneKarte(ctx, W, H, s, z, opt = {}) {
  const S = stift(ctx, FEIN), jz = jahreszeit(s), lage = opt.lage;
  ctx.setTransform(FEIN, 0, 0, FEIN, 0, 0);
  ctx.drawImage(meerbild(jz, W, H), 0, 0, W, H);
  wellen(S, W, 0, H, jz, z, s.sturm > 0);
  if (!opt.ruhig) for (let k = 0; k < 16; k++) { // Windstriche
    const t = (z * (s.sturm > 0 ? 0.5 : 0.2) + k * 0.37) % 1, q = wuerfel(k + 1), a = s.wind, L = 12 * Math.sin(t * Math.PI);
    const x = q() * W + Math.cos(a) * (t - 0.5) * 70, y = q() * H + Math.sin(a) * (t - 0.5) * 70; S.linie(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L, '#e9f3f1');
  }
  const sch = s.schiff, best = besiedelt(s);
  const strecke = (a, b, c) => { const [ax, ay] = lage[a], [bx, by] = lage[b], n = Math.hypot(bx - ax, by - ay) / 7; for (let k = 3; k < n - 2; k++) S.kreis(ax + ((bx - ax) * k) / n + 1, ay + ((by - ay) * k) / n + 9, 1.25, c); };
  if (sch.auto) best.forEach((id, n) => strecke(id, best[(n + 1) % best.length], '#a9d3d2'));
  if (sch.ziel) strecke(sch.von, sch.ziel, '#f0e6cc');
  if (opt.zielwahl && sch.ort) for (const id of INSEL_IDS) if (id !== sch.ort) strecke(sch.ort, id, Math.sin(z * 4) > 0 ? '#ffd36b' : '#f0e6cc');
  for (const id of INSEL_IDS) {
    const [x, y] = lage[id], i = s.inseln[id];
    if (!bild(ctx, 'karte-' + id, x, y + 38, { stufe: ortsstufe(i), jz })) inselAusCode(S, id, x, y, jz, i.besiedelt);
    if (ortsstufe(i) && hat('karte-' + id) && !opt.ruhig) for (let k = 0; k < ortsstufe(i) * 2; k++) for (let q = 0; q < 3; q++) { const t = (z * 0.3 + q / 3 + k * 0.4) % 1; S.r(x + [-16, 14, -26, 22][k] + t * 5, y + [2, 3, 9, 8][k] - t * 14, t > 0.5 ? 2 : 1, t > 0.5 ? 2 : 1, '#e8e4dc'); }
    if (i.plaetze.some((b) => b?.typ === 'leuchtturm')) { S.poly([[x - 3, y - 24], [x - 2, y - 43], [x + 3, y - 43], [x + 4, y - 24]], '#2a1f1a'); for (let j = 0; j < 18; j += 0.5) { const b = 2.8 - j * 0.045, rot = Math.floor(j / 4) % 2; S.r(x + 0.5 - b, y - 25 - j, b * 2, 0.5, rot ? '#b5492e' : '#f6f1e6'); S.r(x + 0.5 + b - 1.5, y - 25 - j, 1.5, 0.5, rot ? '#85301f' : '#c9b78f'); } S.kreis(x + 0.5, y - 45, 3 + Math.sin(z * 3), '#ffd36b'); S.kreis(x + 0.5, y - 45, 1.5, '#fffdf6'); S.r(x - 2, y - 43, 5, 0.5, '#2a1f1a'); S.poly([[x - 2.5, y - 47], [x + 0.5, y - 50], [x + 3.5, y - 47]], '#85301f'); }
  }
  const o = schiffsort(s, lage), y = o.y + Math.round(Math.sin(z * 1.6));
  S.r(o.x - 16, y + 4, 32, 1, MEER[jz][2]); schiff(S, o.x, y, { segel: !!sch.ziel, ausbau: sch.ausbau, links: o.links });
  wetter(S, W, H, jz, z, s.sturm > 0, opt.ruhig);
}
function inselAusCode(S, id, x, y, jz, bewohnt) {
  const P = FARBEN[id], q = wuerfel(INSEL_IDS.indexOf(id) + 20);
  const form = (r, dy = 0) => { const w = wuerfel(INSEL_IDS.indexOf(id) * 7 + 2); return Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * 6.283, f = r * (0.8 + w() * 0.35); return [x + Math.cos(a) * f, y + dy + Math.sin(a) * f * 0.72]; }); };
  S.poly(form(39, 3), MEER[jz][2]); S.poly(form(34, 4), P.dunkel); S.poly(form(34), P.fels); S.poly(form(31, -2), P.gras[jz]); S.poly(form(20, -7), P.dunkel); S.poly(form(20, -11), P.gras[jz]); S.poly(form(10, -15), P.dunkel); S.poly(form(10, -18), P.gras[jz]);
  if (id === 'tannhorn') for (let k = 0; k < 11; k++) baum(S, x - 21 + q() * 42, y - 8 + q() * 16, 7 + q() * 3, jz, q);
  if (id === 'witthall') for (let k = 0; k < 6; k++) S.r(x - 20 + q() * 38, y - 6 + q() * 14, 4, 2, P.hell);
  if (id === 'halmerau') for (let k = 0; k < 4; k++) { const a = x - 21 + k * 11; S.r(a, y + 1 + (k % 2) * 4, 9, 6, jz === 3 ? '#cdb58d' : '#dcae3c'); S.r(a, y + 3 + (k % 2) * 4, 9, 1, '#b3821f'); }
  if (bewohnt) { S.r(x + 6, y - 5, 9, 6, '#2a1f1a'); S.r(x + 7, y - 4, 7, 4, '#e9dcbd'); S.poly([[x + 5, y - 5], [x + 10.5, y - 10], [x + 16, y - 5]], '#b5492e'); S.r(x + 18, y - 14, 1, 15, '#2a1f1a'); S.r(x + 19, y - 14, 6, 4, '#c4532f'); }
}
