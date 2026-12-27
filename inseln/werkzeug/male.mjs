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

function mann(S, x, y, farbe) { S.r(x - 1, y - 8, 3, 1, P.holzTief); S.r(x - 1, y - 7, 2, 2, P.holzL); S.r(x - 1, y - 5, 3, 3, farbe); S.r(x - 1, y - 2, 1, 2, P.umriss); S.r(x + 1, y - 2, 1, 2, P.umriss); }
function stamm(S, x, y) { S.kreis(x, y, 3, P.umriss); S.kreis(x, y, 2, P.holzL); S.r(x - 1, y - 1, 1, 1, P.putz); S.r(x, y, 1, 1, P.holz); }
function holzfaeller() { // zwei Einzelbilder: ausholen, zuschlagen
  const w = 36, h = 24, B = blatt(w * 2, h);
  for (let f = 0; f < 2; f++) {
    B.feld(f * w, w); const { S } = B, x = 18, y = h;
    wand(S, x - 6, y, 18, 9, P.holz, P.holzD, P.holzH); for (let j = 3; j < 9; j += 3) S.r(x - 15, y - j, 18, 1, P.holzD); for (const k of [-16, 3]) for (let j = 1; j < 9; j += 3) S.r(x + k, y - j - 1, 1, 2, P.holzL); // Blockhaus
    ziegeldach(S, x - 6, y - 9, 23, 9, [P.tanneT, P.tanneD, P.tanne, P.tanneH]);
    tuer(S, x - 10, y, 8); fenster(S, x - 1, y - 5);
    for (const [a, b] of [[9.5, 3], [14.5, 3], [12, 8]]) stamm(S, x + a, y - b);
    mann(S, x + 5, y, P.rot);
    if (f) { S.linie(x + 7, y - 4, x + 10, y - 3, P.holzL); S.r(x + 10, y - 5, 2, 3, P.schiefer); } else { S.linie(x + 7, y - 5, x + 8, y - 11, P.holzL); S.r(x + 8, y - 13, 3, 2, P.schiefer); }
  }
  B.sichern('holzfaeller.png');
}
function steinbruch() { // vier Einzelbilder: der Kran hebt einen Block
  const w = 38, h = 32, B = blatt(w * 4, h);
  for (let f = 0; f < 4; f++) {
    B.feld(f * w, w); const { S } = B, y = h;
    S.poly([[0, y], [2, y - 11], [6, y - 19], [13, y - 23], [21, y - 20], [25, y - 9], [26, y]], P.umriss);
    S.poly([[1, y], [3, y - 11], [7, y - 18], [13, y - 22], [20, y - 19], [24, y - 9], [25, y]], P.kreide);
    S.poly([[1, y], [3, y - 11], [7, y - 18], [13, y - 22], [9, y - 13], [6, y - 5], [6, y]], P.kreideH); S.poly([[18, y], [19, y - 9], [17, y - 19], [20, y - 19], [24, y - 9], [25, y]], P.kreideD);
    S.r(7, y - 13, 12, 1, P.felsH); S.r(5, y - 7, 15, 1, P.felsH); S.r(12, y - 13, 1, 6, P.felsH); S.r(8, y - 7, 1, 7, P.felsH); S.r(15, y - 7, 1, 7, P.felsH); // gebrochene Stufen
    S.r(7, y - 12, 5, 1, P.kreideH); S.r(9, y - 6, 6, 1, P.kreideH); S.r(1, y - 1, 24, 1, P.kreideD);
    mann(S, 11, y - 13, P.blauD);
    const o = [0, 4, 8, 4][f]; // Kran
    S.r(28, y - 28, 3, 28, P.umriss); S.r(29, y - 27, 1, 27, P.holzH); S.linie(29, y - 28, 17, y - 31, P.umriss); S.linie(29, y - 27, 17, y - 30, P.holz); S.linie(29, y - 20, 23, y - 28, P.holzD); S.r(24, y - 1, 11, 1, P.holzD); S.linie(30, y - 9, 34, y, P.holzD);
    S.r(20, y - 29, 1, 13 - o, P.umriss); S.r(17, y - 17 - o, 7, 6, P.umriss); S.r(18, y - 16 - o, 5, 4, P.kreideH); S.r(18, y - 13 - o, 5, 1, P.kreideD);
    S.r(31, y - 5, 7, 5, P.umriss); S.r(32, y - 4, 5, 3, P.kreideH); S.r(35, y - 4, 2, 3, P.kreideD); S.r(33, y - 8, 5, 4, P.umriss); S.r(34, y - 7, 3, 2, P.kreide);
  }
  B.sichern('steinbruch.png');
}
function schafbild(S, x, y, grast) { S.r(x - 4, y - 7, 8, 5, P.umriss); S.r(x - 3, y - 6, 6, 4, P.putzH); S.r(x - 3, y - 3, 6, 1, P.putzD); S.r(x - 2, y - 7, 4, 1, P.putzH); S.r(x + 3, y - (grast ? 4 : 7), 3, 3, P.umriss); S.r(x + 4, y - (grast ? 3 : 6), 1, 1, P.felsL); S.r(x - 3, y - 2, 1, 2, P.umriss); S.r(x + 2, y - 2, 1, 2, P.umriss); }
function schaeferei() { // zwei Einzelbilder: die Schafe grasen abwechselnd
  const w = 38, h = 24, B = blatt(w * 2, h);
  for (let f = 0; f < 2; f++) {
    B.feld(f * w, w); const { S } = B, x = 19, y = h;
    wand(S, x - 9, y, 16, 9, P.felsH, P.fels, P.felsL); for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) S.r(x - 16 + k * 4 + (j % 2) * 2, y - 2 - j * 3, 1, 1, P.felsD);
    ziegeldach(S, x - 9, y - 9, 20, 10, REET); for (let k = -18; k < 1; k += 2) S.r(x + k, y - 8, 1, 1, P.reetD);
    S.r(x - 13, y - 7, 8, 7, P.umriss); S.r(x - 12, y - 6, 6, 6, P.holzTief); S.r(x - 12, y - 2, 6, 2, P.reetH); // offener Stall mit Stroh
    schafbild(S, x + 6, y - 3, !f); schafbild(S, x + 12, y, !!f);
    for (let k = 0; k < 19; k += 6) { S.r(x + k, y - 5, 1, 5, P.holzD); S.r(x + k, y - 6, 1, 1, P.holzL); } S.r(x, y - 2, 19, 1, P.holzH);
  }
  B.sichern('schaeferei.png');
}
function kornfeld() { // zwei Einzelbilder: der Wind geht durchs Korn
  const w = 38, h = 24, B = blatt(w * 2, h);
  for (let f = 0; f < 2; f++) {
    B.feld(f * w, w); const { S } = B, y = h;
    S.poly([[0, y], [4, y - 12], [34, y - 12], [38, y]], P.holzD); S.poly([[1, y - 1], [5, y - 11], [33, y - 11], [37, y - 1]], P.holz);
    for (let j = 0; j < 4; j++) for (let i = 4 - j; i < 34 + j; i += 2) {
      const v = Math.sin(i * 0.45 + j * 1.3 + f * 2.4) > 0.3 ? 1 : 0, b = y - 10 + j * 3;
      S.r(i, b - 4, 1, 5, P.kornD); S.r(i + v, b - 6, 1, 3, P.korn); S.r(i + v, b - 6, 1, 1, (i + j) % 3 ? P.licht : P.korn);
    }
    S.r(28, y - 23, 1, 14, P.holzD); S.r(24, y - 18, 9, 1, P.holzD); S.r(26, y - 18, 5, 5, P.blauD); S.r(26, y - 18, 1, 5, P.blau); S.r(24, y - 17, 2, 2, P.blauD); S.r(31, y - 17, 2, 2, P.blauD); // Vogelscheuche
    S.r(27, y - 22, 3, 3, P.holzL); S.r(25, y - 22, 7, 1, P.umriss); S.r(27, y - 24, 3, 2, P.umriss);
  }
  B.sichern('kornfeld.png');
}
function baeckerei() { // zwei Einzelbilder: das Feuer im Ofen flackert. Im Stillstand steht Bild 0
  const w = 36, h = 33, B = blatt(w * 3, h);
  for (let f = 0; f < 3; f++) {
    B.feld(f * w, w); const { S } = B, x = 16, y = h;
    S.r(x + 10, y - 33, 8, 33, P.umriss); S.r(x + 11, y - 32, 6, 32, P.ziegel); S.r(x + 15, y - 32, 2, 32, P.ziegelD); S.r(x + 11, y - 32, 1, 32, P.ziegelH); for (let j = 3; j < 32; j += 3) S.r(x + 11, y - j, 6, 1, P.ziegelD); S.r(x + 9, y - 33, 10, 2, P.umriss); S.r(x + 10, y - 33, 8, 1, P.felsH);
    wand(S, x - 2, y, 26, 13, P.putz, P.putzD, P.putzH); S.r(x - 15, y - 2, 26, 2, P.felsH); for (const d of [-15, -5, 10]) S.r(x + d, y - 13, 1, 11, P.holz);
    ziegeldach(S, x - 2, y - 13, 31, 11, ZIEGEL); tuer(S, x - 10, y, 9);
    S.r(x - 3, y - 10, 12, 8, P.umriss); S.r(x - 2, y - 9, 10, 6, f ? P.ziegelTief : P.holzTief); // Ofen hinter der Ladenluke
    if (f) { S.r(x - 1, y - 6, 8, 3, P.ziegelH); S.r(x + (f > 1 ? 0 : 1), y - 7, 5, 4, P.licht); S.r(x + (f > 1 ? 4 : 1), y - 8, 1, 2, P.licht); }
    S.r(x - 4, y - 3, 14, 2, P.holzL); S.r(x - 4, y - 2, 14, 1, P.holz); for (const k of [-2, 2, 6]) { S.r(x + k, y - 5, 3, 2, P.umriss); S.r(x + k, y - 5, 3, 1, P.holzH); } // Brote
    for (let k = 0; k < 12; k++) S.r(x - 3 + k, y - 12, 1, 2 + (k % 4 === 1), Math.floor(k / 2) % 2 ? P.putzH : P.rot); // Markise
  }
  B.sichern('baeckerei.png');
}
function lager() {
  const B = blatt(38, 31), { S } = B, x = 19, y = 31;
  wand(S, x, y, 30, 17, P.holz, P.holzD, P.holzH); for (let k = -12; k < 13; k += 3) S.r(x + k, y - 16, 1, 16, P.holzD); S.r(x - 15, y - 2, 30, 2, P.felsH); for (let k = -13; k < 14; k += 5) S.r(x + k, y - 2, 1, 2, P.felsD);
  ziegeldach(S, x, y - 17, 35, 11, [P.felsTief, P.schieferD, P.schiefer, P.blau]);
  S.poly([[x - 7, y - 16], [x, y - 27], [x + 7, y - 16]], P.umriss); S.poly([[x - 5, y - 16], [x, y - 25], [x + 5, y - 16]], P.holzH); S.r(x - 2, y - 21, 4, 4, P.umriss); S.r(x - 1, y - 20, 2, 3, P.holzTief); S.r(x - 1, y - 31, 2, 6, P.umriss); S.r(x, y - 30, 7, 2, P.umriss); S.r(x + 6, y - 28, 1, 6, P.umriss); // Giebel mit Lastbalken
  S.r(x - 8, y - 13, 16, 13, P.umriss); S.r(x - 7, y - 12, 14, 12, P.holzTief); S.r(x - 11, y - 12, 3, 12, P.holzH); S.r(x + 8, y - 12, 3, 12, P.holzH); S.r(x - 11, y - 7, 3, 1, P.umriss); S.r(x + 8, y - 7, 3, 1, P.umriss);
  S.r(x - 6, y - 6, 6, 6, P.umriss); S.r(x - 5, y - 5, 4, 5, P.holzL); S.linie(x - 5, y - 5, x - 2, y - 1, P.holzH); S.kreis(x + 3, y - 3, 3, P.umriss); S.r(x + 1, y - 5, 4, 4, P.putz); S.r(x + 4, y - 5, 1, 4, P.putzD); S.r(x + 2, y - 7, 2, 2, P.putzD); S.r(x - 5, y - 10, 5, 4, P.umriss); S.r(x - 4, y - 9, 3, 3, P.reetH);
  S.r(x + 12, y - 7, 6, 7, P.umriss); S.r(x + 13, y - 6, 4, 6, P.holzH); S.r(x + 13, y - 4, 4, 1, P.schiefer); S.r(x + 16, y - 6, 1, 6, P.holz); // Fass
  B.sichern('lager.png');
}
function leuchtturm() {
  const B = blatt(30, 58), { S } = B, x = 15, y = 58;
  S.poly([[x - 9, y - 2], [x - 6, y - 42], [x + 6, y - 42], [x + 9, y - 2]], P.umriss);
  for (let j = 0; j < 40; j++) {
    const w = 8 - j * 0.075, rot = Math.floor(j / 8) % 2, a = Math.round(x - w), b = Math.round(x + w);
    S.r(a, y - 3 - j, b - a, 1, rot ? P.ziegel : P.putzH); S.r(a, y - 3 - j, 2, 1, rot ? P.ziegelH : P.putzH); S.r(b - 5, y - 3 - j, 5, 1, rot ? P.ziegelD : P.putzD); S.r(b - 2, y - 3 - j, 2, 1, rot ? P.ziegelTief : P.felsL);
  }
  S.r(x - 11, y - 3, 22, 3, P.umriss); S.r(x - 10, y - 2, 20, 2, P.felsH); for (let k = -8; k < 10; k += 4) S.r(x + k, y - 2, 1, 2, P.felsD);
  tuer(S, x, y - 2, 10); for (const j of [20, 32]) { S.r(x - 2, y - j - 3, 4, 5, P.umriss); S.r(x - 1, y - j - 2, 2, 3, P.glas); }
  S.r(x - 9, y - 44, 18, 2, P.umriss); S.r(x - 8, y - 44, 16, 1, P.felsL); for (let k = -9; k < 10; k += 3) S.r(x + k, y - 47, 1, 3, P.umriss); S.r(x - 9, y - 47, 19, 1, P.umriss); // Umgang
  S.r(x - 5, y - 52, 10, 8, P.umriss); S.r(x - 4, y - 51, 8, 7, P.licht); S.r(x - 1, y - 51, 2, 7, P.putzH); S.r(x - 3, y - 51, 1, 7, P.holzL); S.r(x + 3, y - 51, 1, 7, P.holzL);
  S.poly([[x - 7, y - 51], [x - 3, y - 56], [x + 3, y - 56], [x + 7, y - 51]], P.umriss); S.poly([[x - 5, y - 52], [x - 2, y - 55], [x + 2, y - 55], [x + 5, y - 52]], P.ziegel); S.r(x + 1, y - 54, 2, 2, P.ziegelD); S.r(x - 1, y - 58, 2, 3, P.umriss);
  B.sichern('leuchtturm.png');
}
function schiff(name, gross) { // Bug rechts. Einzelbild 0 mit gerefften Segeln, 1 unter Segeln
  const w = gross ? 58 : 48, h = gross ? 58 : 48, B = blatt(w * 2, h), L = gross ? 23 : 18, mast = h - 14;
  for (let f = 0; f < 2; f++) {
    B.feld(f * w, w); const { S } = B, x = w / 2, y = h - 3; // y = Wasserlinie
    const segel = (mx, o, b, t) => { // gebauchtes Rahsegel mit rotem Streifen
      if (!f) { S.r(mx - b, o, b * 2 + 1, 4, P.umriss); S.r(mx - b + 1, o + 1, b * 2 - 1, 2, P.putz); for (let k = 2 - b; k < b; k += 4) S.r(mx + k, o + 1, 1, 2, P.holz); return; }
      for (let j = 0; j < t; j++) { const u = Math.round(Math.sin((j / t) * Math.PI) * 3), z = j / t, c = z > 0.34 && z < 0.62; S.r(mx - b - 1 + u, o + j, b * 2 + 3, 1, P.umriss); if (j && j < t - 1) { S.r(mx - b + u, o + j, b * 2 + 1, 1, c ? P.rot : P.putz); S.r(mx - b + u, o + j, 3, 1, c ? P.ziegelD : P.putzD); S.r(mx + b - 2 + u, o + j, 2, 1, c ? P.ziegelH : P.putzH); } }
      S.r(mx - b - 1, o - 1, b * 2 + 3, 2, P.holzD);
    };
    // Mast, Wanten, Wimpel
    const mx = x + 1, oben = y - mast + 3; S.linie(mx, oben + 4, x - L + 4, y - 9, P.holzTief); S.linie(mx, oben + 4, x + L, y - 9, P.holzTief);
    S.r(mx - 1, oben, 3, mast - 6, P.umriss); S.r(mx, oben, 1, mast - 6, P.holzH);
    if (gross) { S.r(x - 13, y - 32, 3, 26, P.umriss); S.r(x - 12, y - 32, 1, 26, P.holzH); segel(x - 12, y - 30, 6, 16); }
    segel(mx + (gross ? 3 : 0), oben + 6, gross ? 11 : 10, gross ? 26 : 20);
    if (f) { S.poly([[mx + 12, oben + 8], [x + L + 4, y - 9], [mx + 13, y - 10]], P.umriss); S.poly([[mx + 13, oben + 11], [x + L + 2, y - 10], [mx + 14, y - 11]], P.putz); }
    S.r(mx + 1, oben - 1, 7, 3, P.blauD); S.r(mx + 1, oben - 1, 7, 1, P.blau); S.r(mx + 7, oben, 1, 1, P.umriss);
    // Rumpf aus Planken, Heck links erhöht
    S.poly([[x - L - 2, y - 13], [x - L + 2, y + 3], [x + L - 6, y + 3], [x + L + 3, y - 9], [x + L - 2, y - 8], [x - L + 9, y - 7], [x - L + 9, y - 13]], P.umriss);
    S.poly([[x - L, y - 12], [x - L + 3, y + 2], [x + L - 7, y + 2], [x + L, y - 7], [x - L + 8, y - 6], [x - L + 8, y - 12]], P.holz);
    for (let j = -5; j < 2; j += 2) S.r(x - L + 3, y + j, L * 2 - 9 - (j + 5) * 0.6, 1, j === -5 ? P.holzL : P.holzD); S.r(x - L + 1, y - 11, 7, 1, P.holzL); S.r(x - L + 2, y - 9, 2, 2, P.licht); S.r(x - L + 5, y - 9, 2, 2, P.licht);
    S.r(x - L + 3, y + 1, L * 2 - 10, 1, P.ziegelD); S.linie(x + L, y - 9, x + L + 4, y - 12, P.holzD); // Bugspriet
    for (const k of gross ? [-5, 0, 11] : [-6, 8]) { S.r(x + k, y - 10, 5, 4, P.umriss); S.r(x + k + 1, y - 9, 3, 3, P.holzL); S.r(x + k + 1, y - 7, 3, 1, P.holzH); } // Kisten an Deck
  }
  B.sichern(name);
}
function hafenmeisterei() { // Kontor mit Signalturm, zwei Einzelbilder: Fahne und Signalflaggen wehen
  const w = 38, h = 42, B = blatt(w * 2, h);
  for (let f = 0; f < 2; f++) {
    B.feld(f * w, w); const { S } = B, x = 24, y = h;
    // Haupthaus mit Fachwerk
    wand(S, x, y, 25, 15, P.putz, P.putzD, P.putzH); S.r(x - 12, y - 2, 25, 2, P.felsH); for (let k = -10; k < 13; k += 5) S.r(x + k, y - 2, 1, 2, P.felsD);
    for (const d of [-4, 4, 12]) S.r(x + d, y - 15, 1, 13, P.holz); S.r(x - 12, y - 9, 25, 1, P.holz);
    ziegeldach(S, x, y - 15, 27, 10, ZIEGEL);
    tuer(S, x, y, 9); fenster(S, x + 8, y - 6);
    S.r(x - 4, y - 13, 9, 3, P.umriss); S.r(x - 3, y - 12, 7, 1, P.licht); // Schild
    // Signalturm: Steinsockel, Putz, Uhr, Ausguck mit Schieferhaube
    S.r(1, y - 30, 13, 30, P.umriss); S.r(2, y - 30, 11, 30, P.putz); S.r(2, y - 30, 1, 30, P.putzH); S.r(10, y - 30, 3, 30, P.putzD);
    S.r(2, y - 9, 11, 9, P.felsH); S.r(10, y - 9, 3, 9, P.fels); for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) S.r(3 + k * 4 - (j % 2), y - 2 - j * 3, 1, 1, P.felsD); S.r(2, y - 9, 11, 1, P.felsL);
    S.r(5, y - 6, 4, 6, P.umriss); S.r(6, y - 5, 2, 5, P.holzD);
    S.kreis(7.5, y - 15.5, 4, P.umriss); S.kreis(7.5, y - 15.5, 3, P.putzH); S.r(7, y - 18, 1, 3, P.umriss); S.r(7, y - 16, 3, 1, P.umriss); // Uhr
    S.r(0, y - 23, 15, 2, P.umriss); S.r(1, y - 23, 13, 1, P.holzH); // Umgang
    S.r(3, y - 29, 9, 6, P.umriss); S.r(4, y - 28, 7, 4, P.licht); S.r(7, y - 28, 1, 4, P.umriss); S.r(4, y - 28, 7, 1, P.holzL);
    S.poly([[0, y - 28], [5, y - 34], [10, y - 34], [15, y - 28]], P.umriss); S.poly([[2, y - 29], [5, y - 33], [10, y - 33], [13, y - 29]], P.schiefer); S.r(9, y - 32, 2, 3, P.schieferD); S.r(4, y - 31, 3, 1, P.blau);
    // Mast mit blauer Fahne, Leine mit Signalflaggen zum First
    S.r(7, y - 42, 1, 9, P.umriss);
    for (let k = 0; k < 8; k++) { const v = (k + f * 3) % 6 < 3 ? 0 : 1; S.r(8 + k, y - 42 + v, 1, 4, P.blauD); S.r(8 + k, y - 41 + v, 1, 1, P.putzH); }
    S.linie(8, y - 35, 30, y - 25, P.umriss);
    for (let k = 0; k < 4; k++) { const q = 15 + k * 4, v = y - 31 + Math.round(k * 1.8), s = (k + f) % 2; S.r(q, v, 3, 2, [P.rot, P.licht, P.blau, P.putzH][k]); S.r(q + s, v + 2, 2, 1, [P.rot, P.licht, P.blau, P.putzH][k]); }
  }
  B.sichern('hafenmeisterei.png');
}
function dreimaster() { // Bug rechts, wie schiff(): Einzelbild 0 gerefft, 1 unter Segeln
  const w = 64, h = 62, B = blatt(w * 2, h);
  for (let f = 0; f < 2; f++) {
    B.feld(f * w, w); const { S } = B, x = 30, y = h - 3, L = 27; // y = Wasserlinie
    const segel = (mx, o, b, t, streifen) => {
      if (!f) { S.r(mx - b, o, b * 2 + 1, 3, P.umriss); S.r(mx - b + 1, o + 1, b * 2 - 1, 1, P.putz); for (let k = 2 - b; k < b; k += 4) S.r(mx + k, o + 1, 1, 1, P.holz); return; }
      for (let j = 0; j < t; j++) {
        const z = j / t, u = Math.round(Math.sin(z * Math.PI) * 2), c = streifen && z > 0.34 && z < 0.66;
        S.r(mx - b - 1 + u, o + j, b * 2 + 3, 1, P.umriss); if (!j || j === t - 1) continue;
        S.r(mx - b + u, o + j, b * 2 + 1, 1, c ? P.rot : P.putz); S.r(mx - b + u, o + j, 2, 1, c ? P.ziegelD : P.putzD); S.r(mx + b - 1 + u, o + j, 2, 1, c ? P.ziegelH : P.putzH);
      }
      S.r(mx - b - 1, o - 1, b * 2 + 3, 1, P.holzD);
    };
    const masten = [[x - 17, 40, 5], [x + 17, 45, 6], [x, 54, 8]]; // Besan, Fock, Großmast
    S.linie(x, y - 52, x - L + 2, y - 13, P.holzTief); S.linie(x + 17, y - 44, x + L + 5, y - 13, P.holzTief); S.linie(x, y - 50, x + 17, y - 42, P.holzTief); S.linie(x - 17, y - 38, x, y - 46, P.holzTief);
    if (f) { S.poly([[x + 24, y - 34], [x + L + 6, y - 12], [x + 24, y - 13]], P.umriss); S.poly([[x + 25, y - 30], [x + L + 4, y - 13], [x + 25, y - 14]], P.putz); } // Klüver
    for (const [mx, hoch, b] of masten) {
      S.r(mx - 1, y - hoch, 3, hoch - 6, P.umriss); S.r(mx, y - hoch, 1, hoch - 6, P.holzH);
      const o = y - hoch + 5, unten = y - 13 - o, t = Math.round(unten * 0.4);
      segel(mx, o, b - 2, t, false); segel(mx, o + t + 1, b, unten - t - 1, true);
      S.r(mx + 1, y - hoch - 1, 6, 3, mx === x ? P.rot : P.blauD); S.r(mx + 1, y - hoch - 1, 6, 1, mx === x ? P.ziegelH : P.blau);
    }
    // Rumpf mit hohem Heck und Kanonendeck-Streifen
    S.poly([[x - L - 2, y - 17], [x - L + 2, y + 3], [x + L - 6, y + 3], [x + L + 3, y - 11], [x + L - 3, y - 9], [x - L + 13, y - 8], [x - L + 13, y - 12], [x - L + 9, y - 17]], P.umriss);
    S.poly([[x - L, y - 16], [x - L + 3, y + 2], [x + L - 7, y + 2], [x + L, y - 9], [x + L - 4, y - 8], [x - L + 12, y - 7], [x - L + 12, y - 11], [x - L + 8, y - 16]], P.holz);
    for (let j = -6; j < 2; j += 2) S.r(x - L + 3, y + j, L * 2 - 9 - (j + 6) * 0.6, 1, j === -6 ? P.holzL : P.holzD);
    S.r(x - L + 4, y - 3, L * 2 - 13, 1, P.putz); for (let k = x - L + 8; k < x + L - 10; k += 6) S.r(k, y - 4, 2, 2, P.umriss); // Luken
    S.r(x - L + 1, y - 15, 7, 1, P.holzL); S.r(x - L + 1, y - 11, 10, 1, P.holzH); for (const k of [2, 5, 8]) S.r(x - L + k, y - 14 + (k > 7 ? 5 : 0), 2, 2, P.licht); // Heckfenster
    S.r(x - L + 3, y + 1, L * 2 - 10, 1, P.ziegelD); S.linie(x + L, y - 11, x + L + 6, y - 15, P.holzD); // Bugspriet
    S.r(x - L - 1, y - 20, 1, 4, P.umriss); S.r(x - L - 2, y - 22, 3, 3, P.umriss); S.r(x - L - 1, y - 21, 1, 1, P.licht); // Hecklaterne
    for (const k of [-10, 5, 10]) { S.r(x + k, y - 11, 4, 4, P.umriss); S.r(x + k + 1, y - 10, 2, 3, P.holzL); }
  }
  B.sichern('schiff-dreimaster.png');
}

// ---------- Inseln ----------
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
const GRAU = [P.felsL, P.felsH, P.fels, P.felsD, P.felsTief];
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
function wandAusSchichten(S, kante, y0, y1, rnd, c, art) { // Kreide in senkrechten Pfeilern, Lehm in waagerechten Lagen
  const a = rnd() * 6, b = rnd() * 6, [l, r] = kante(y1);
  for (let y = y0; y < y1; y++) {
    const [li, re] = kante(y);
    for (let x = li; x < re; x++) {
      const q = x + Math.sin(y * 0.17 + a) * 2, pfeiler = Math.sin(q * 0.24 + a) + Math.sin(q * 0.55 + b) * 0.55, seite = (x - l) / (r - l);
      let k;
      if (art === 'kreide') {
        const v = pfeiler * 0.55 + seite * 1.1; k = v < 0.02 ? 1 : v < 1.0 ? 2 : 3;
        const lage = (y - y0 + Math.round(Math.sin(x * 0.07 + b) * 2)) % 11; if (lage === 6 && Math.sin(x * 1.7 + y) > -0.3) k = Math.min(3, k + 1); if (lage === 7 && k > 1 && Math.sin(x * 0.9) > 0.2) k -= 1;
      } else {
        const lage = (y - y0 + Math.round(Math.sin(x * 0.06 + a) * 3 + Math.sin(x * 0.21 + b))) % 13; k = lage < 1 ? 1 : lage < 5 ? 2 : lage < 6 ? 3 : lage < 9 ? 2 : lage < 10 ? 1 : 2;
        if (pfeiler + seite * 1.2 > 1.55) k += 1; if (pfeiler + seite < -0.75) k -= 1; k = Math.max(1, Math.min(4, k));
      }
      S.r(x, y, 1, 1, c[k]);
    }
  }
  for (let i = 0; i < 9; i++) { let x = l + 20 + rnd() * (r - l - 40); const o = y0 + 4 + rnd() * 24, n = 6 + rnd() * 16; for (let j = 0; j < n && o + j < y1; j++) { S.r(x, o + j, 1, 1, c[3]); if (rnd() > 0.65) x += rnd() > 0.5 ? 1 : -1; } } // Risse
  if (art === 'lehm') for (let i = 0; i < 12; i++) { const x = l + 18 + rnd() * (r - l - 36), y = y0 + 8 + rnd() * (y1 - y0 - 16), w = 3 + rnd() * 4; S.kreis(x, y, w / 2 + 1, c[4], 2); S.kreis(x, y, w / 2, P.felsL, 1.4); } // Steine
}
function busch(S, x, y, g, fruechte) { x = Math.round(x); S.kreis(x, y - g, g + 1, P.tanneT, g); S.kreis(x, y - g - 0.5, g, P.tanneD, g - 0.5); S.kreis(x - 1, y - g - 1, g - 1, P.tanne, g - 1.5); S.kreis(x - g * 0.35, y - g * 1.4, g * 0.45, P.tanneH, g * 0.35); if (fruechte) for (const [a, b] of [[-2, -1], [2, -3], [0, 1]]) S.r(x + a, y - g + b, 1, 1, P.rot); }
function obstbaum(S, x, y, g) { S.r(x - 1, y - 6, 3, 6, P.umriss); S.r(x - 1, y - 6, 1, 6, P.holz); busch(S, x, y - 4, g, true); }
const ART = {
  tannhorn: { ramp: GRAU, gras: [P.wiese, P.grasH, P.gras, P.grasD, P.grasT] },
  witthall: { ramp: [P.kreideH, P.kreideH, P.kreide, P.kreideD, P.felsL], gras: [P.putzH, P.wiese, P.grasH, P.gras, P.grasD], art: 'kreide' },
  halmerau: { ramp: [P.lehmH, P.lehmH, P.lehm, P.lehmD, P.holzD], gras: [P.licht, P.wiese, P.grasH, P.reetD, P.gras], art: 'lehm' },
};
function kuppeWitthall(S, rnd, G) { // Hügelrücken mit Steinkreis
  const kuppe = (x) => BODEN[3] - 13 - Math.sin(((x - 38) / 160) * Math.PI) * 14 - Math.sin(x * 0.06) * 3;
  for (let x = LINKS[3] + 6; x < RECHTS[3] - 6; x++) { const y = Math.round(kuppe(x)); S.r(x, y, 1, BODEN[3] - y, G[3]); S.r(x, y, 1, 7, G[2]); S.r(x, y, 1, 1, G[1]); if (Math.sin(x * 0.11) > 0.5) S.r(x, y + 9, 1, 2, G[2]); }
  for (let k = 0; k < 40; k++) { const x = 46 + rnd() * 146; S.r(x, kuppe(x) + 3 + rnd() * 9, 2, 1, rnd() > 0.5 ? G[1] : G[3]); }
  for (const [x, h] of [[94, 9], [102, 13], [111, 14], [121, 12], [130, 8]]) { const y = Math.round(kuppe(x)) + 4; S.r(x - 3, y - h, 6, h, P.umriss); S.r(x - 2, y - h + 1, 4, h - 1, P.felsL); S.r(x - 2, y - h + 1, 1, h - 1, P.kreide); S.r(x + 1, y - h + 1, 1, h - 1, P.felsH); S.r(x - 3, y, 7, 1, G[3]); }
  S.r(99, Math.round(kuppe(106)) - 11, 16, 4, P.umriss); S.r(100, Math.round(kuppe(106)) - 10, 14, 2, P.kreide); S.r(100, Math.round(kuppe(106)) - 9, 14, 1, P.felsL);
  for (const x of [58, 66, 158, 170, 178]) busch(S, x, kuppe(x) + 5, 3 + (x % 3));
}
function kuppeHalmerau(S, rnd, G) { // Felder im Hintergrund, Obstbäume und Garben
  const kuppe = (x) => BODEN[3] - 14 - Math.sin(((x - 38) / 160) * Math.PI) * 10 - Math.sin(x * 0.05 + 1) * 3;
  for (let x = LINKS[3] + 6; x < RECHTS[3] - 6; x++) {
    const y = Math.round(kuppe(x)); S.r(x, y, 1, BODEN[3] - y, G[2]); S.r(x, y, 1, 1, G[1]);
    if ((x > 62 && x < 104) || (x > 118 && x < 166)) for (let j = 2; j < 15; j++) S.r(x, y + j, 1, 1, (j + Math.floor(x / 9)) % 3 === 0 ? P.kornD : (x + j) % 5 ? P.korn : P.licht);
  }
  for (const x of [52, 111, 174, 186]) obstbaum(S, x, Math.round(kuppe(x)) + 5, x === 111 ? 8 : 6);
  for (const x of [70, 82, 94, 128, 141, 154]) { const y = Math.round(kuppe(x)) + 3; S.poly([[x - 4, y + 1], [x, y - 8], [x + 4, y + 1]], P.umriss); S.poly([[x - 3, y], [x, y - 7], [x + 3, y]], P.korn); S.r(x + 1, y - 4, 1, 4, P.kornD); S.r(x - 2, y - 3, 4, 1, P.rot); }
}
function insel(id) {
  const { ramp: [cL, cH, cM, cD, cT], gras: [gB, gH, gM, gD, gT], art } = ART[id], nadel = id === 'tannhorn';
  const B = blatt(216, 330), { S } = B, rnd = wuerfel(77);
  // Kuppe mit Wald
  if (id === 'witthall') kuppeWitthall(S, rnd, ART[id].gras);
  if (id === 'halmerau') kuppeHalmerau(S, rnd, ART[id].gras);
  if (nadel) {
  const kuppe = (x) => BODEN[3] - 15 - Math.sin(((x - 38) / 160) * Math.PI) * 11 - Math.sin(x * 0.21) * 2;
  for (let x = LINKS[3] + 6; x < RECHTS[3] - 6; x++) { const y = Math.round(kuppe(x)); S.r(x, y, 1, BODEN[3] - y, P.grasD); S.r(x, y, 1, 2, P.gras); }
  const wald = Array.from({ length: 34 }, () => [44 + rnd() * 148, rnd()]).sort((a, b) => a[1] - b[1]);
  for (const [x, t] of wald) tanne(S, x, kuppe(x) + 4 + t * 10, 13 + rnd() * 9, rnd);
  }
  for (let e = 3; e >= 0; e--) {
    const y = BODEN[e], L = LINKS[e], R = RECHTS[e], unten = e ? BODEN[e - 1] - 4 : 292, w1 = rnd() * 6, w2 = rnd() * 6;
    const kante = (yy) => { const t = Math.max(0, (yy - y) / (unten - y)); return [Math.round(L + 1 - (e ? 6 : 2) * t + Math.sin(yy * 0.31 + w1) * 1.4 + Math.sin(yy * 0.9) * 0.7), Math.round(R - 1 + (e ? 4 : 1) * t + Math.sin(yy * 0.27 + w2) * 1.4 + Math.sin(yy * 1.1) * 0.7)]; };
    if (e) {
      if (art) wandAusSchichten(S, kante, y + 2, unten + 4, rnd, ART[id].ramp, art); else fels(S, kante, y + 2, unten + 4, rnd);
      for (let x = L + 2; x < R - 2; x++) { const t = 3 + Math.round(Math.sin(x * 0.4) + rnd() * 2); S.r(x, y + 4, 1, t, cT); } // Schatten unter der Grasnarbe
      for (let k = 0; k < 7; k++) { const x = L + 24 + rnd() * (R - L - 50), yy = y + 18 + rnd() * 22, b = 5 + rnd() * 8; S.r(x, yy, b, 2, gD); S.r(x, yy, b - 1, 1, gM); for (let q = 0; q < b; q += 2) S.r(x + q, yy + 2, 1, 1 + rnd() * 3, gT); } // Moos auf Simsen
      for (let k = 0; k < 5; k++) { let x = L + 26 + rnd() * (R - L - 40); for (let j = 0; j < 8 + rnd() * 16; j++) { S.r(x, y + 5 + j, 1, 1, j % 3 ? gT : gH); if (rnd() > 0.75) x += rnd() > 0.5 ? 1 : -1; } } // Ranken
      const tx = TREPPE[e] - 14; // Steintreppe mit Geländer
      S.r(tx, y + 1, 13, unten - y + 3, cT);
      for (let j = 0; j < unten - y + 1; j += 4) { S.r(tx + 1, y + 2 + j, 10, 3, cH); S.r(tx + 1, y + 2 + j, 10, 1, cL); S.r(tx + 9, y + 3 + j, 2, 2, cM); }
      for (let j = 0; j < unten - y; j += 10) S.r(tx + 12, y - 2 + j, 1, 7, P.holz); S.r(tx + 11, y - 3, 1, unten - y + 3, P.holzD);
    } else {
      for (let j = 0; j < 12; j++) S.r(L - 2, y + 2 + j, R - L + 4, 1, j < 1 ? cL : cD);
      for (let j = 0; j < 3; j++) for (let x = L - 2 - (j % 2) * 5; x < R + 2; x += 10) { const a = Math.max(L - 2, x), b = Math.min(R + 2, x + 9); S.r(a, y + 3 + j * 4, b - a, 3, cM); S.r(a, y + 3 + j * 4, b - a, 1, cH); }
      S.r(L - 2, y + 13, R - L + 4, 1, cT);
    }
    if (e) {
      S.r(L - 2, y - 6, R - L + 4, 9, gM); S.r(L - 2, y - 6, R - L + 4, 1, gH); S.r(L - 2, y + 2, R - L + 4, 2, gD);
      for (let x = L - 2; x < R + 2; x++) { const t = Math.floor(rnd() * 4); S.r(x, y + 4, 1, t, x % 3 ? gD : gT); if (rnd() > 0.72) S.r(x, y - 7, 1, 1, gH); if (rnd() > 0.8) S.r(x, y - 4 + rnd() * 2, 2, 1, gD); if (rnd() > 0.88) S.r(x, y - 5 + rnd() * 3, 1, 1, gB); }
      for (let x = L + 4; x < R - 6; x++) { S.r(x, y - 1 + (Math.sin(x * 0.15) > 0.6 ? 1 : 0), 1, 2, P.felsL); if (rnd() > 0.7) S.r(x, y, 1, 1, P.felsH); } // Pfad
      for (let k = 0; k < 9; k++) S.r(L + 3 + rnd() * (R - L - 6), y - 5 + rnd() * 3, 1, 1, [P.korn, P.putzH, P.rot][k % 3]);
      if (nadel) { tanne(S, L + 3, y - 2, 16, rnd); tanne(S, R - 3, y - 1, 14, rnd); if (e < 3) tanne(S, R - 9, y - 3, 9, rnd); }
      else if (art === 'lehm') { obstbaum(S, L + 4, y - 1, 6); obstbaum(S, R - 4, y - 1, 5); }
      else { busch(S, L + 3, y - 1, 4); busch(S, R - 4, y - 1, 5); S.r(R - 13, y - 5, 6, 4, P.umriss); S.r(R - 12, y - 5, 4, 3, cM); S.r(R - 12, y - 5, 2, 1, cH); }
    } else {
      S.r(L - 2, y - 6, R - L + 4, 9, P.felsL);
      for (let j = 0; j < 3; j++) for (let x = L - 2 + (j % 2) * 3; x < R + 1; x += 6) { S.r(x, y - 5 + j * 3, 5, 2, rnd() > 0.75 ? P.putzD : P.felsH); S.r(x, y - 5 + j * 3, 5, 1, P.felsL); }
      for (const x of [32, 122, 154]) { S.r(x, y - 3, 3, 6, P.umriss); S.r(x, y - 3, 2, 1, P.schiefer); S.r(x + 1, y - 2, 1, 4, P.schieferD); } // Poller
    }
  }
  // Anleger
  const y = BODEN[0]; for (let x = 163; x < 216; x += 13) { S.r(x, y + 2, 3, 14, P.umriss); S.r(x, y + 2, 2, 14, P.holzD); S.r(x, y + 2, 1, 14, P.holz); }
  S.r(158, y - 2, 58, 5, P.umriss); S.r(158, y - 1, 58, 3, P.holz); S.r(158, y - 1, 58, 1, P.holzH); for (let x = 161; x < 216; x += 5) S.r(x, y - 1, 1, 3, P.holzD);
  B.sichern(`insel-${id}.png`);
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
kontor(); haus1(); haus2(); fischerei(); holzfaeller(); steinbruch(); schaeferei(); kornfeld(); baeckerei(); lager(); leuchtturm();
schiff('schiff.png', false); schiff('schiff-gross.png', true);
hafenmeisterei(); dreimaster();
['tannhorn', 'witthall', 'halmerau'].forEach(insel);
['tannhorn', 'witthall', 'halmerau'].forEach(karteninsel);
