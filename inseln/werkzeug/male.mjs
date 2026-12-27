// Malt die Pixelbilder in inseln/bilder/. Aufruf: node inseln/werkzeug/male.mjs
// Wer ein Bild von Hand weitermalt, nimmt seinen Aufruf unten heraus, sonst wird es überschrieben.
import { writeFileSync, mkdirSync } from 'node:fs';
import { stift, wuerfel } from '../js/stift.js';
import { schreibe } from './png.mjs';
import { P } from './palette.mjs';
const ZIEL = new URL('../bilder/', import.meta.url);

function blatt(w, h) { // Leinwand mit genau dem, was der Pixelstift braucht
  const px = new Uint8Array(w * h * 4); let ox = 0, breit = [0, w];
  const ctx = { fillStyle: '#000000', fillRect(x, y, b, t) {
    const c = [1, 3, 5].map((k) => parseInt(this.fillStyle.slice(k, k + 2), 16));
    for (let j = Math.max(0, y); j < Math.min(h, y + t); j++) for (let i = Math.max(breit[0], x + ox); i < Math.min(breit[1], x + ox + b); i++) px.set([...c, 255], (j * w + i) * 4);
  } };
  return { S: stift(ctx), feld(x, b) { ox = x; breit = [x, x + b]; }, sichern(name) { writeFileSync(new URL(name, ZIEL), schreibe(w, h, px)); },
    ist: (x, y) => px[(y * w + x + ox) * 4 + 3] > 0 };
}

// ---------- Bausteine ----------
function ziegeldach(S, x, y, w, h, [tief, d, m, l]) { // x = Mitte, y = Traufe
  const ein = h * 0.5;
  S.poly([[x - w / 2 - 1, y + 1], [x - w / 2 + ein - 1, y - h - 1], [x + w / 2 - ein + 1, y - h - 1], [x + w / 2 + 1, y + 1]], P.umriss);
  for (let j = 0; j < h; j++) {
    const a = Math.round(x - w / 2 + ((j + 0.5) / h) * ein), b = Math.round(x + w / 2 - ((j + 0.5) / h) * ein), yy = y - 1 - j, reihe = Math.floor(j / 3);
    S.r(a, yy, b - a, 1, j % 3 === 0 ? d : m);
    for (let q = a + ((reihe % 2) * 2); q < b; q += 4) if (j % 3 !== 0) S.r(q, yy, 1, 1, j % 3 === 1 ? d : l);
    S.r(b - 3, yy, 3, 1, j % 3 === 0 ? tief : d); S.r(a, yy, 1, 1, l);
  }
  S.r(x - w / 2 + ein, y - h, w - ein * 2, 1, l);
}
const ZIEGEL = [P.ziegelTief, P.ziegelD, P.ziegel, P.ziegelH], REET = [P.holz, P.reetD, P.reet, P.reetH], HOLZ = [P.holzTief, P.holzD, P.holz, P.holzH];
function wand(S, x, y, w, h, c, d, l) { S.r(x - w / 2 - 1, y - h, w + 2, h, P.umriss); S.r(x - w / 2, y - h, w, h, c); S.r(x - w / 2, y - h, 1, h, l); S.r(x + w / 2 - 3, y - h, 3, h, d); S.r(x - w / 2, y - h, w, 1, d); }
function fenster(S, x, y) { S.r(x - 3, y - 3, 6, 6, P.umriss); S.r(x - 2, y - 2, 4, 4, P.glas); S.r(x - 2, y - 2, 1, 1, P.blauH); S.r(x - 3, y + 3, 6, 1, P.holzL); }
function tuer(S, x, y, h = 9) { S.r(x - 4, y - h, 8, h, P.umriss); S.r(x - 3, y - h + 1, 6, h - 1, P.holzD); S.r(x - 3, y - h + 1, 1, h - 1, P.holz); S.r(x, y - h + 1, 1, h - 1, P.holzTief); S.r(x + 1, y - 4, 1, 1, P.licht); }

// ---------- Gebäude ----------
// Alle stehen mit der Unterkante auf dem Boden, Mitte = halbe Bildbreite.
function kontor() { // zwei Einzelbilder: die Fahne weht
  const w = 38, h = 41, B = blatt(w * 2, h);
  for (let f = 0; f < 2; f++) {
    B.feld(f * w, w); const { S } = B, x = 19, y = h;
    S.r(x + 8, y - 33, 5, 9, P.umriss); S.r(x + 9, y - 32, 3, 8, P.ziegelD); S.r(x + 9, y - 32, 1, 8, P.ziegel);
    wand(S, x, y, 30, 16, P.putz, P.putzD, P.putzH);
    S.r(x - 15, y - 2, 30, 2, P.felsH); for (let k = -15; k < 15; k += 5) S.r(x + k, y - 2, 1, 2, P.felsD);
    for (const d of [-15, -7, 6, 14]) S.r(x + d, y - 16, 1, 14, P.holz); S.r(x - 15, y - 10, 30, 1, P.holz);
    S.linie(x - 14, y - 11, x - 8, y - 15, P.holz); S.linie(x + 7, y - 15, x + 13, y - 11, P.holz);
    ziegeldach(S, x, y - 16, 35, 11, ZIEGEL);
    S.poly([[x - 6, y - 15], [x, y - 23], [x + 6, y - 15]], P.umriss); S.poly([[x - 4, y - 15], [x, y - 21], [x + 4, y - 15]], P.putz); S.r(x - 1, y - 18, 2, 2, P.glas); // Giebel
    tuer(S, x, y, 10); fenster(S, x - 11, y - 6); fenster(S, x + 10, y - 6);
    S.r(x - 5, y - 13, 10, 3, P.umriss); S.r(x - 4, y - 12, 8, 1, P.licht); // Schild
    S.r(x - 8, y - 41, 1, 15, P.umriss);
    for (let k = 0; k < 9; k++) { const v = (k + f * 3) % 6 < 3 ? 0 : 1; S.r(x - 7 + k, y - 41 + v, 1, 3, P.rot); S.r(x - 7 + k, y - 38 + v, 1, 2, P.putz); }
  }
  B.sichern('kontor.png');
}
function haus1() {
  const B = blatt(32, 26), { S } = B, x = 15, y = 26;
  S.r(x + 5, y - 23, 5, 9, P.umriss); S.r(x + 6, y - 22, 3, 8, P.felsH); S.r(x + 8, y - 22, 1, 8, P.fels);
  wand(S, x, y, 22, 10, P.holzH, P.holz, P.holzL); for (let k = -8; k < 9; k += 4) S.r(x + k, y - 9, 1, 9, P.holz); S.r(x - 11, y - 1, 22, 1, P.felsH);
  ziegeldach(S, x, y - 10, 28, 11, REET); S.r(x - 7, y - 21, 14, 1, P.reetD); for (let k = -6; k < 7; k += 3) S.r(x + k, y - 20, 1, 1, P.reetD);
  for (let k = -13; k < 13; k += 2) S.r(x + k, y - 9, 1, 1, P.reetD); // Fransen
  tuer(S, x - 5, y, 8); fenster(S, x + 5, y - 5);
  S.r(x + 12, y - 4, 4, 4, P.umriss); S.r(x + 13, y - 3, 2, 3, P.holz); S.r(x + 12, y - 5, 4, 1, P.grasH); S.r(x + 13, y - 6, 1, 1, P.rot); S.r(x + 15, y - 6, 1, 1, P.licht);
  B.sichern('haus1.png');
}
function haus2() {
  const B = blatt(32, 35), { S } = B, x = 16, y = 35;
  S.r(x + 5, y - 35, 6, 11, P.umriss); S.r(x + 6, y - 34, 4, 10, P.ziegelD); S.r(x + 6, y - 34, 1, 10, P.ziegel); S.r(x + 5, y - 35, 6, 1, P.felsD);
  wand(S, x, y, 24, 20, P.putz, P.putzD, P.putzH); S.r(x - 12, y - 2, 24, 2, P.felsH); for (let k = -10; k < 12; k += 5) S.r(x + k, y - 2, 1, 2, P.felsD);
  S.r(x - 12, y - 11, 24, 2, P.holz); S.r(x - 12, y - 9, 24, 1, P.putzD); for (const d of [-12, -5, 4, 11]) S.r(x + d, y - 20, 1, 18, P.holz);
  S.linie(x - 11, y - 12, x - 6, y - 18, P.holz); S.linie(x + 5, y - 18, x + 10, y - 12, P.holz);
  ziegeldach(S, x, y - 20, 29, 11, ZIEGEL); tuer(S, x, y, 9);
  fenster(S, x - 8, y - 6); fenster(S, x + 8, y - 6); fenster(S, x, y - 15);
  S.r(x - 3, y - 12, 6, 1, P.grasH); S.r(x - 2, y - 13, 1, 1, P.rot); S.r(x + 1, y - 13, 1, 1, P.rot);
  B.sichern('haus2.png');
}
function fischerei() { // zwei Einzelbilder: die Fische am Trockengestell schaukeln
  const w = 34, h = 27, B = blatt(w * 2, h);
  for (let f = 0; f < 2; f++) {
    B.feld(f * w, w); const { S } = B, x = 17, y = h;
    S.r(0, y - 3, 34, 1, P.holzH); S.r(0, y - 2, 34, 1, P.holzD); for (const k of [2, 11, 20, 30]) S.r(k, y - 1, 2, 1, P.umriss);
    wand(S, x - 5, y - 3, 20, 10, P.blau, P.blauD, P.blauH); for (let j = 3; j < 10; j += 3) S.r(x - 15, y - 3 - j, 20, 1, P.blauD);
    ziegeldach(S, x - 5, y - 13, 24, 9, HOLZ);
    S.r(x - 13, y - 10, 9, 7, P.umriss); S.r(x - 12, y - 9, 7, 6, P.holzTief); S.r(x - 11, y - 5, 5, 2, P.rot); S.r(x - 11, y - 5, 5, 1, P.holzH); // Tor mit Boot
    fenster(S, x + 1, y - 7);
    S.r(x + 8, y - 17, 1, 14, P.holzD); S.r(x + 15, y - 17, 1, 14, P.holzD); S.r(x + 7, y - 17, 10, 1, P.holz);
    for (let k = 0; k < 3; k++) { const q = x + 9 + k * 2, v = (k + f) % 2; S.r(q, y - 16, 1, 1, P.umriss); S.r(q, y - 15 + v, 1, 3, P.blauH); S.r(q, y - 12 + v, 1, 1, P.blau); }
    S.raster(x + 9, y - 9, 6, 5, P.putzD, 2); S.r(x + 9, y - 4, 6, 1, P.holzL);
  }
  B.sichern('fischerei.png');
}

// ---------- Tannhorn ----------
const BODEN = [282, 224, 166, 108], LINKS = [6, 10, 22, 34], RECHTS = [212, 211, 206, 201], TREPPE = [0, 26, 36, 48]; // wie in szene.js
function tanne(S, x, y, h, rnd) {
  x = Math.round(x); y = Math.round(y); S.r(x - 1, y - 3, 2, 3, P.holzD);
  for (let j = 0; j < h; j++) {
    const stock = j % 5, w = Math.round(1 + stock * 0.75 + j * 0.24), yy = y - 2 - h + j;
    S.r(x - w, yy, w * 2, 1, P.tanne); S.r(x, yy, w, 1, P.tanneD); S.r(x + Math.ceil(w / 2), yy, Math.floor(w / 2), 1, stock > 2 ? P.tanneT : P.tanneD);
    if (stock > 1) S.r(x - w, yy, 1 + (rnd() > 0.5), 1, P.tanneH);
    if (stock === 4) S.r(x - w + 1, yy + 1, w * 2 - 2, 1, P.tanneT);
  }
  S.r(x - 1, y - 3 - h, 1, 2, P.tanneH);
}
function fels(S, kante, y0, y1, rnd) { // kante(y) liefert [links, rechts]. Unregelmäßige Brocken, Licht von links oben
  const l = kante(y1)[0] - 6, r = kante(y1)[1] + 6, kerne = [];
  for (let y = y0 - 4; y < y1 + 8; y += 11) for (let x = l; x < r; x += 13) kerne.push([x + rnd() * 12, y + rnd() * 10, rnd()]);
  const zelle = (x, y) => { let n = 0, d = 1e9; kerne.forEach(([a, b], k) => { const q = Math.abs(x - a) * 1.25 + Math.abs(y - b) + Math.hypot(x - a, y - b) * 0.6; if (q < d) { d = q; n = k; } }); return n; };
  for (let y = y0; y < y1; y++) {
    const [a, b] = kante(y);
    for (let x = a; x < b; x++) {
      const k = zelle(x, y), h = (x - l) / (r - l) + kerne[k][2] * 0.55, ton = h > 1.12 ? 2 : h < 0.36 ? 0 : 1;
      let c = [P.felsH, P.fels, P.felsD][ton];
      if (zelle(x, y - 1) !== k) c = [P.felsL, P.felsH, P.fels][ton];
      else if (zelle(x, y + 1) !== k || (zelle(x + 1, y) !== k && (y + k) % 3)) c = [P.fels, P.felsD, P.felsTief][ton];
      S.r(x, y, 1, 1, c);
    }
  }
}
function tannhorn() {
  const B = blatt(216, 330), { S } = B, rnd = wuerfel(77);
  // Kuppe mit Wald
  const kuppe = (x) => BODEN[3] - 15 - Math.sin(((x - 38) / 160) * Math.PI) * 11 - Math.sin(x * 0.21) * 2;
  for (let x = LINKS[3] + 6; x < RECHTS[3] - 6; x++) { const y = Math.round(kuppe(x)); S.r(x, y, 1, BODEN[3] - y, P.grasD); S.r(x, y, 1, 2, P.gras); }
  const wald = Array.from({ length: 34 }, () => [44 + rnd() * 148, rnd()]).sort((a, b) => a[1] - b[1]);
  for (const [x, t] of wald) tanne(S, x, kuppe(x) + 4 + t * 10, 13 + rnd() * 9, rnd);
  for (let e = 3; e >= 0; e--) {
    const y = BODEN[e], L = LINKS[e], R = RECHTS[e], unten = e ? BODEN[e - 1] - 4 : 292, w1 = rnd() * 6, w2 = rnd() * 6;
    const kante = (yy) => { const t = Math.max(0, (yy - y) / (unten - y)); return [Math.round(L + 1 - (e ? 6 : 2) * t + Math.sin(yy * 0.31 + w1) * 1.4 + Math.sin(yy * 0.9) * 0.7), Math.round(R - 1 + (e ? 4 : 1) * t + Math.sin(yy * 0.27 + w2) * 1.4 + Math.sin(yy * 1.1) * 0.7)]; };
    if (e) {
      fels(S, kante, y + 2, unten + 4, rnd);
      for (let x = L + 2; x < R - 2; x++) { const t = 3 + Math.round(Math.sin(x * 0.4) + rnd() * 2); S.r(x, y + 4, 1, t, P.felsTief); } // Schatten unter der Grasnarbe
      for (let k = 0; k < 7; k++) { const x = L + 24 + rnd() * (R - L - 50), yy = y + 18 + rnd() * 22, b = 5 + rnd() * 8; S.r(x, yy, b, 2, P.grasD); S.r(x, yy, b - 1, 1, P.gras); for (let q = 0; q < b; q += 2) S.r(x + q, yy + 2, 1, 1 + rnd() * 3, P.grasT); } // Moos auf Simsen
      for (let k = 0; k < 5; k++) { let x = L + 26 + rnd() * (R - L - 40); for (let j = 0; j < 8 + rnd() * 16; j++) { S.r(x, y + 5 + j, 1, 1, j % 3 ? P.grasT : P.grasH); if (rnd() > 0.75) x += rnd() > 0.5 ? 1 : -1; } } // Ranken
      const tx = TREPPE[e] - 14; // Steintreppe mit Geländer
      S.r(tx, y + 1, 13, unten - y + 3, P.felsTief);
      for (let j = 0; j < unten - y + 1; j += 4) { S.r(tx + 1, y + 2 + j, 10, 3, P.felsH); S.r(tx + 1, y + 2 + j, 10, 1, P.felsL); S.r(tx + 9, y + 3 + j, 2, 2, P.fels); }
      for (let j = 0; j < unten - y; j += 10) S.r(tx + 12, y - 2 + j, 1, 7, P.holz); S.r(tx + 11, y - 3, 1, unten - y + 3, P.holzD);
    } else {
      for (let j = 0; j < 12; j++) S.r(L - 2, y + 2 + j, R - L + 4, 1, j < 1 ? P.felsL : P.felsD);
      for (let j = 0; j < 3; j++) for (let x = L - 2 - (j % 2) * 5; x < R + 2; x += 10) { const a = Math.max(L - 2, x), b = Math.min(R + 2, x + 9); S.r(a, y + 3 + j * 4, b - a, 3, P.fels); S.r(a, y + 3 + j * 4, b - a, 1, P.felsH); }
      S.r(L - 2, y + 13, R - L + 4, 1, P.felsTief);
    }
    if (e) {
      S.r(L - 2, y - 6, R - L + 4, 9, P.gras); S.r(L - 2, y - 6, R - L + 4, 1, P.grasH); S.r(L - 2, y + 2, R - L + 4, 2, P.grasD);
      for (let x = L - 2; x < R + 2; x++) { const t = Math.floor(rnd() * 4); S.r(x, y + 4, 1, t, x % 3 ? P.grasD : P.grasT); if (rnd() > 0.72) S.r(x, y - 7, 1, 1, P.grasH); if (rnd() > 0.8) S.r(x, y - 4 + rnd() * 2, 2, 1, P.grasD); if (rnd() > 0.88) S.r(x, y - 5 + rnd() * 3, 1, 1, P.wiese); }
      for (let x = L + 4; x < R - 6; x++) { S.r(x, y - 1 + (Math.sin(x * 0.15) > 0.6 ? 1 : 0), 1, 2, P.felsL); if (rnd() > 0.7) S.r(x, y, 1, 1, P.felsH); } // Pfad
      for (let k = 0; k < 9; k++) S.r(L + 3 + rnd() * (R - L - 6), y - 5 + rnd() * 3, 1, 1, [P.korn, P.putzH, P.rot][k % 3]);
      tanne(S, L + 3, y - 2, 16, rnd); tanne(S, R - 3, y - 1, 14, rnd); if (e < 3) tanne(S, R - 9, y - 3, 9, rnd);
    } else {
      S.r(L - 2, y - 6, R - L + 4, 9, P.felsL);
      for (let j = 0; j < 3; j++) for (let x = L - 2 + (j % 2) * 3; x < R + 1; x += 6) { S.r(x, y - 5 + j * 3, 5, 2, rnd() > 0.75 ? P.putzD : P.felsH); S.r(x, y - 5 + j * 3, 5, 1, P.felsL); }
      for (const x of [32, 122, 154]) { S.r(x, y - 3, 3, 6, P.umriss); S.r(x, y - 3, 2, 1, P.schiefer); S.r(x + 1, y - 2, 1, 4, P.schieferD); } // Poller
    }
  }
  // Anleger
  const y = BODEN[0]; for (let x = 163; x < 216; x += 13) { S.r(x, y + 2, 3, 14, P.umriss); S.r(x, y + 2, 2, 14, P.holzD); S.r(x, y + 2, 1, 14, P.holz); }
  S.r(158, y - 2, 58, 5, P.umriss); S.r(158, y - 1, 58, 3, P.holz); S.r(158, y - 1, 58, 1, P.holzH); for (let x = 161; x < 216; x += 5) S.r(x, y - 1, 1, 3, P.holzD);
  B.sichern('insel-tannhorn.png');
}

// ---------- Inseln der Seekarte: unbewohnt, Dorf, Stadt ----------
function miniHaus(S, x, y, stadt) {
  S.r(x - 3, y - 4, 7, 4, P.umriss); S.r(x - 2, y - 4, 5, 4, stadt ? P.putz : P.holzL); S.r(x + 1, y - 4, 2, 4, stadt ? P.putzD : P.holzH); S.r(x - 1, y - 2, 1, 2, P.holzD);
  const [d, m] = stadt ? [P.ziegelD, P.ziegel] : [P.reetD, P.reet]; S.poly([[x - 5, y - 3], [x + 0.5, y - 9], [x + 6, y - 3]], P.umriss); S.poly([[x - 3, y - 4], [x + 0.5, y - 8], [x + 4, y - 4]], m); S.r(x + 1, y - 5, 3, 1, d);
}
function karteninsel(id, k) {
  const w = 92, h = 76, B = blatt(w * 3, h);
  const [fd, f, fh] = { tannhorn: [P.felsD, P.fels, P.felsH], witthall: [P.kreideD, P.kreide, P.kreideH], halmerau: [P.lehmD, P.lehm, P.lehmH] }[id];
  const [gd, g, gh] = { tannhorn: [P.grasD, P.gras, P.grasH], witthall: [P.gras, P.grasH, P.wiese], halmerau: [P.reetD, P.grasH, P.wiese] }[id];
  for (let st = 0; st < 3; st++) {
    B.feld(st * w, w); const { S } = B, rnd = wuerfel(k * 13 + 4), cx = 46;
    const rand = Array.from({ length: 40 }, () => rnd()), form = (rad, a) => rad * (0.9 + 0.13 * Math.sin(a * 3 + k * 2) + 0.05 * Math.sin(a * 7 + k) + rand[Math.floor(((a + 9.42) % 6.283) / 6.283 * 40) % 40] * 0.05);
    const scheibe = (cy, rad, hoch, c, d = 0) => { for (let x = -rad - 4; x <= rad + 4; x++) for (let y = -rad; y <= rad; y++) { const a = Math.atan2(y / 0.5, x); if (Math.hypot(x, y / 0.5) < form(rad, a) + d) S.r(cx + x, cy + y, 1, hoch, c); } };
    // Brandung, dann drei Terrassen, jede mit Felswand
    scheibe(53, 38, 1, P.schaum, 3); scheibe(54, 38, 1, P.schaum, 3);
    for (const [cy, rad, hoch] of [[45, 37, 10], [34, 27, 11], [23, 17, 11]]) {
      for (let x = -rad - 4; x <= rad + 4; x++) { // Felswand spaltenweise, Licht von links
        let y1 = -99; for (let y = -rad; y <= rad; y++) if (Math.hypot(x, y / 0.5) < form(rad, Math.atan2(y / 0.5, x))) y1 = y;
        if (y1 < -90) continue;
        const q = Math.sin(x * 0.9 + k) + Math.sin(x * 0.37) + x / rad;
        S.r(cx + x, cy + y1, 1, hoch, q > 0.9 ? fd : q < -0.8 ? fh : f); S.r(cx + x, cy + y1 + 1, 1, 2, fd); if (x % 5 === 0) S.r(cx + x, cy + y1 + 3, 1, hoch - 4, fd); if ((x + 50) % 7 < 3) S.r(cx + x, cy + y1 + 5, 1, 1, fh); S.r(cx + x, cy + y1 + hoch, 1, 1, P.umriss);
      }
      scheibe(cy, rad, 1, g); scheibe(cy - 1, rad, 1, gh, -1); scheibe(cy, rad, 1, g, -2);
      for (let i = 0; i < rad * 2; i++) { const a = rnd() * 6.28, t = Math.sqrt(rnd()) * (rad - 5); S.r(cx + Math.cos(a) * t, cy + Math.sin(a) * t * 0.5, 2, 1, rnd() > 0.5 ? gd : gh); }
    }
    const dinge = []; // nach Tiefe sortiert zeichnen
    const frei = (x, y) => !(st && ((x > -33 && x < 33 && y > 50) || (st > 1 && y > 38 && y < 46 && Math.abs(x) < 30)));
    if (id === 'tannhorn') { for (let i = 0; i < 46; i++) { const e = i % 3, [cy, rad] = [[48, 33], [36, 24], [21, 14]][e], a = rnd() * 6.28, x = Math.cos(a) * rad * (0.55 + rnd() * 0.4), y = cy + Math.sin(a) * rad * 0.42; if (frei(x, y) && !(st > 1 && i % 5 === 0)) dinge.push([y, () => tanne(S, cx + x, y, 7 + ((i * 7) % 4), rnd)]); } }
    if (id === 'witthall') { for (let i = 0; i < 14; i++) { const e = i % 3, [cy, rad] = [[47, 30], [35, 22], [22, 12]][e], x = (rnd() - 0.5) * rad * 1.8, y = cy + (rnd() - 0.3) * 6; if (!frei(x, y)) continue; if (i % 2) dinge.push([y, () => { S.r(cx + x - 2, y - 3, 5, 3, P.umriss); S.r(cx + x - 1, y - 3, 3, 2, P.putzH); S.r(cx + x + 2, y - 3, 1, 1, P.felsTief); }]); else dinge.push([y, () => { S.poly([[cx + x - 4, y], [cx + x - 1, y - 6], [cx + x + 4, y]], P.kreideD); S.poly([[cx + x - 4, y], [cx + x - 1, y - 6], [cx + x + 1, y]], P.kreideH); }]); } }
    if (id === 'halmerau') for (const [x, y] of [[-22, 46], [18, 47], [-14, 35], [9, 34], [-3, 22]]) dinge.push([y - 9, () => { S.poly([[cx + x - 9, y + 3], [cx + x - 7, y - 4], [cx + x + 7, y - 4], [cx + x + 9, y + 3]], P.kornD); for (let j = 0; j < 3; j++) S.r(cx + x - 6 - j, y - 3 + j * 2, 13 + j * 2, 1, P.korn); }]);
    const haeuser = [[], [[-18, 57], [-6, 60], [14, 57], [-10, 43], [12, 43]], [[-29, 53], [-20, 58], [-10, 61], [12, 61], [22, 57], [30, 52], [-20, 43], [-11, 46], [9, 46], [18, 43], [-7, 31], [6, 32], [0, 20]]][st];
    haeuser.forEach(([x, y], i) => dinge.push([y, () => miniHaus(S, cx + x, y, st > 1 ? i % 4 !== 1 : i === 1)]));
    if (st) dinge.push([62, () => { S.r(cx + 1, 47, 1, 14, P.umriss); S.r(cx + 2, 47, 6, 2, P.rot); S.r(cx + 2, 49, 6, 1, P.putz); }]);
    dinge.sort((a, b) => a[0] - b[0]).forEach((d) => d[1]());
    if (st) { S.r(cx + 22, 63, 18, 2, P.holzH); S.r(cx + 22, 65, 18, 1, P.holzD); for (const x of [25, 32, 38]) S.r(cx + x, 65, 1, 4, P.umriss); }
  }
  B.sichern(`karte-${id}.png`);
}

mkdirSync(ZIEL, { recursive: true });
kontor(); haus1(); haus2(); fischerei(); tannhorn();
['tannhorn', 'witthall', 'halmerau'].forEach(karteninsel);
