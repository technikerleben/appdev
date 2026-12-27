// Malt die Gebäude
import { FEIN as F } from './palette.mjs';
import { leinen, form, vieleck, oval, kugel, mann, ziegel, reet, putzwand, balken, strebe, sockel, fenster, blumen, tuer, kamin, klemme, rausch, wolke, K } from './stoffe.mjs';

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
function holzfaeller() { // zwei Einzelbilder: ausholen, zuschlagen
  const w = 72, h = 48, L = leinen(w * 2, h);
  for (let f = 0; f < 2; f++) {
    L.feld(f * w, w); const x = 24, y = h;
    L.r(x - 19, y - 19, 38, 19, K); // Blockhaus aus Rundstämmen
    for (let k = 0; k < 4; k++) { const o = y - 5 - k * 5; L.flaeche(x - 18, o, 36, 4, F.holz, (i, j) => [0.72, 0.6, 0.42, 0.22][j] - (i / 36) * 0.16 + (rausch(i >> 2, k * 4 + j, 3) - 0.5) * 0.2 - (k === 3 ? 0.25 : 0), 0.3); for (const q of [x - 21, x + 17]) { L.r(q, o - 1, 5, 6, K); L.r(q + 1, o, 3, 4, F.holz[6]); L.r(q + 1, o + 3, 3, 1, F.holz[4]); L.p(q + 2, o + 1, F.holz[3]); } }
    sockel(L, x - 18, y - 2, 36, 2);
    ziegel(L, x, y - 18, 46, 18, F.tanne); // bemooste Schindeln
    for (let i = 0; i < 16; i++) { const q = x - 16 + rausch(i, 1) * 32, t = y - 21 - rausch(i, 2) * 12; L.p(q, t, F.gras[5]); L.p(q + 1, t, F.gras[4]); }
    tuer(L, x - 14, y - 1, 11, 15); fenster(L, x + 5, y - 14, 7, 7, false);
    for (const [a, b] of [[56, 6], [66, 6], [61, 15]]) { oval(L, a, y - b, 5.4, 5.4, F.holz, (u, v) => { const r = Math.hypot(u, v); return r > 0.82 ? 0.2 : 0.95 - (Math.floor(r * 5) % 2) * 0.22 - (u + v) * 0.08; }, 0.2); L.linie(a, y - b, a + 3, y - b - 2, F.holz[3]); }
    for (const [a, b] of [[49, 1], [52, 2], [70, 1]]) L.r(a, y - b, 2, 1, F.holz[6]); // Späne
    mann(L, 46, y, F.ziegel);
    if (f) { L.linie(49, y - 8, 56, y - 14, F.holz[6]); L.r(55, y - 18, 5, 6, K); L.r(56, y - 17, 3, 4, F.schiefer[2]); L.r(56, y - 14, 3, 1, F.schiefer[3]); L.r(48, y - 9, 2, 2, F.haut[2]); } else { L.linie(49, y - 9, 52, y - 23, F.holz[6]); L.r(50, y - 27, 8, 5, K); L.r(51, y - 26, 5, 3, F.schiefer[2]); L.r(56, y - 26, 1, 3, F.schiefer[3]); L.r(48, y - 11, 2, 2, F.haut[2]); }
  }
  L.sichern('holzfaeller.png');
}
function quader(L, x, y, b, t, o = 3) { // Kreideblock mit heller Oberseite
  L.r(x - 1, y - 1, b + 2, t + 2, K); L.flaeche(x, y, b, t, F.kreide, (i, j) => (j < o ? 0.98 : 0.68 - (i / b) * 0.3 - (i > b - 3 ? 0.2 : 0)) + (rausch(x + i, j, 4) - 0.5) * 0.12, 0.3);
}
function steinbruch() { // vier Einzelbilder: der Kran hebt einen Block
  const w = 76, h = 64, L = leinen(w * 4, h);
  for (let f = 0; f < 4; f++) {
    L.feld(f * w, w); const y = h;
    const relief = (x, yy) => { const g = (a, b) => wolke(a, b * 0.6, 9, 3) + wolke(a, b, 4, 5) * 0.5; return (g(x + 2, yy + 1) - g(x - 2, yy - 1)) * 0.5; };
    vieleck(L, [[1, y], [3, y - 14], [7, y - 26], [13, y - 37], [21, y - 44], [30, y - 45], [39, y - 40], [44, y - 30], [47, y - 16], [50, y]], F.kreide, (x, yy) => 0.8 - ((x - 2) / 50) * 0.5 - relief(x, yy) * 1.5 - (y - yy < 4 ? 0.2 : 0), 0.4);
    // abgebaute Stufen mit Fugen
    for (const [a, o, b, t] of [[15, 30, 24, 12], [10, 17, 31, 16]]) {
      for (let j = 0; j < t; j++) for (let i = 0; i < b; i++) { const lage = j >> 3, m = (i + lage * 5) % 11, v = j % 8; L.ton(a + i, y - o + j, F.kreide, j < 3 ? 0.98 : (v === 7 || m === 10 ? 0.04 : 0.56 - (i / b) * 0.34 + (v === 0 || m === 0 ? 0.16 : 0) + (rausch((i + lage * 5) / 11 | 0, lage, o) - 0.5) * 0.22), 0.4); }
      L.r(a, y - o + 3, b, 1, F.fels[6]);
    }
    for (let i = 0; i < 9; i++) L.p(8 + i * 5 + rausch(i, 4) * 3, y - 1 - (i % 2), F.kreide[i % 3 ? 5 : 1]); // Schutt
    for (const q of [20, 24, 28]) L.r(q, y - 14, 1, 2, F.holz[2]); // Keile
    mann(L, 23, y - 28, F.blau); L.linie(27, y - 34, 32, y - 38 + (f % 2) * 4, F.holz[6]); L.linie(30, y - 40 + (f % 2) * 4, 34, y - 37 + (f % 2) * 4, F.schiefer[1]);
    const o = [0, 8, 16, 8][f]; // Kran
    L.linie(59, y - 40, 46, y - 57, F.holz[2], 2); L.linie(60, y - 18, 68, y - 1, F.holz[2], 2); L.linie(58, y - 18, 51, y - 1, F.holz[2], 2);
    L.r(56, y - 57, 6, 57, K); L.flaeche(57, y - 56, 4, 56, F.holz, (i, j) => 0.72 - i * 0.16 + (rausch(i, j >> 2, 6) - 0.5) * 0.2, 0.2);
    for (let i = 0; i < 28; i++) { const yy = y - 57 - Math.round((27 - i) * 0.22); L.r(33 + i, yy - 1, 1, 5, K); L.ton(33 + i, yy, F.holz, 0.85, 0); L.ton(33 + i, yy + 1, F.holz, 0.6, 0.2); L.ton(33 + i, yy + 2, F.holz, 0.3, 0); }
    L.r(50, y - 3, 20, 3, K); L.r(51, y - 2, 18, 1, F.holz[5]); oval(L, 59, y - 22, 4.4, 4.4, F.holz, (u, v) => (Math.hypot(u, v) < 0.35 ? 0 : 0.75 - (u + v) * 0.2), 0.2); L.linie(59, y - 22, 59 + [3, 0, -3, 0][f], y - 22 + [0, 3, 0, -3][f], F.schiefer[3]);
    L.r(38, y - 58, 1, 24 - o, K); L.linie(38, y - 38 - o, 33, y - 34 - o, K); L.linie(38, y - 38 - o, 43, y - 34 - o, K); quader(L, 33, y - 34 - o, 12, 10); L.r(38, y - 34 - o, 1, 10, F.holz[2]); // Block am Seil
    quader(L, 63, y - 9, 12, 8); quader(L, 66, y - 17, 9, 7);
  }
  L.sichern('steinbruch.png');
}
function schaf(L, x, y, grast) { // y = Boden, Blick nach rechts
  for (const q of [-5, -2, 3, 5]) { L.r(x + q, y - 4, 2, 4, K); }
  oval(L, x, y - 8, 7.4, 4.8, F.putz, (u, v) => 0.95 - v * 0.35 - u * 0.1 + (rausch(Math.round(u * 4), Math.round(v * 3), 3) - 0.5) * 0.4, 0.5);
  const o = grast ? y - 6 : y - 14; L.r(x + 5, o, 6, 5, K); L.r(x + 7, o + 5, 4, 1, K); L.r(x + 6, o + 1, 4, 3, F.fels[2]); L.r(x + 8, o + 4, 2, 1, F.fels[3]); L.p(x + 8, o + 2, F.putz[4]); L.r(x + 5, o - 1, 3, 2, F.putz[4]); L.r(x + 3, o + 1, 3, 1, K); // Kopf mit Ohr
}
function schaeferei() { // zwei Einzelbilder: die Schafe grasen abwechselnd
  const w = 76, h = 48, L = leinen(w * 2, h);
  for (let f = 0; f < 2; f++) {
    L.feld(f * w, w); const x = 20, y = h;
    L.r(x - 17, y - 20, 34, 20, K); L.flaeche(x - 16, y - 20, 32, 20, F.fels, (i, j) => { const lage = j >> 2, q = i + (lage % 2) * 4 + rausch(lage, 2) * 3, m = Math.floor(q) % 8; return j % 4 === 3 || m === 7 ? 0.12 : 0.76 - (i / 32) * 0.26 + (rausch(q / 8 | 0, lage, 5) - 0.5) * 0.34 + (j % 4 === 0 ? 0.14 : 0) - (j < 5 ? 0.35 - j * 0.06 : 0); }, 0.4); // Feldsteinmauer
    reet(L, x, y - 18, 40, 20);
    L.r(x - 8, y - 14, 17, 14, K); L.flaeche(x - 7, y - 13, 15, 13, F.holz, (i, j) => 0.02 + j * 0.01, 0.2); balken(L, x - 9, y - 15, 19, 2); for (let i = 0; i < 15; i++) for (let j = 0; j < 3 + rausch(i, 3) * 3; j++) L.ton(x - 7 + i, y - 1 - j, F.reet, 0.55 + rausch(i, j, 2) * 0.45, 0.2); // Stall mit Stroh
    L.r(x - 5, y - 11, 5, 4, F.putz[2]); L.r(x - 1, y - 10, 3, 3, F.fels[2]); L.p(x, y - 9, F.putz[4]); // Schaf im Stall
    const zaun = (q) => { L.r(q - 1, y - 13, 4, 13, K); L.r(q, y - 12, 1, 12, F.holz[5]); L.r(q + 1, y - 12, 1, 12, F.holz[2]); };
    L.r(40, y - 10, 36, 2, F.holz[2]); L.r(40, y - 10, 36, 1, F.holz[4]);
    schaf(L, 50, y - 6, !f); schaf(L, 62, y - 1, !!f);
    for (const q of [39, 51, 63, 73]) zaun(q); L.r(40, y - 6, 36, 1, F.holz[6]); L.r(40, y - 5, 36, 1, F.holz[3]); L.r(40, y - 4, 36, 1, K);
  }
  L.sichern('schaeferei.png');
}
function kornfeld() { // zwei Einzelbilder: der Wind geht durchs Korn
  const w = 76, h = 48, L = leinen(w * 2, h), C = F.korn;
  for (let f = 0; f < 2; f++) {
    L.feld(f * w, w); const y = h;
    vieleck(L, [[1, y], [9, y - 23], [67, y - 23], [75, y]], F.holz, (x, yy) => 0.36 + (Math.floor((yy - y + 24) / 3) % 2) * 0.12 + (rausch(x >> 1, yy, 3) - 0.5) * 0.2, 0.3);
    const scheuche = () => {
      L.r(56, y - 44, 3, 30, K); L.r(57, y - 44, 1, 30, F.holz[4]); L.r(47, y - 36, 21, 3, K); L.r(48, y - 35, 19, 1, F.holz[5]);
      vieleck(L, [[50, y - 36], [65, y - 36], [64, y - 30], [62, y - 30], [63, y - 22], [52, y - 22], [53, y - 30], [50, y - 30]], F.blau, (x, yy) => 0.55 - (x - 50) * 0.035 + (yy % 4 === 0 ? -0.12 : 0), 0.4); L.r(56, y - 29, 3, 3, F.ziegel[3]); // Flicken
      oval(L, 57.5, y - 40, 3.6, 3.6, F.reet, kugel(0.8, 0.2), 0.3); L.p(56, y - 41, K); L.p(59, y - 41, K); L.r(51, y - 44, 13, 2, K); L.r(54, y - 48, 7, 5, K); L.r(55, y - 47, 5, 3, F.holz[2]); L.r(55, y - 44, 5, 1, F.ziegel[3]);
      for (const q of [47, 66]) for (let k = 0; k < 3; k++) L.p(q + (k % 2), y - 37 + k * 2, F.reet[5]);
    };
    for (let j = 0; j < 7; j++) {
      if (j === 1) L.r(14, y - 27, 48, 9, C[1]);
      if (j === 2) scheuche();
      const b = y - 20 + j * 3, e = Math.round(8 - j * 1.05);
      for (let i = e; i < w - e; i += 2) {
        const q = i + (j % 2), wind = Math.sin(q * 0.16 + j * 0.7 + f * 2.4), v = wind > 0.35 ? 1 : wind < -0.8 ? -1 : 0, hoch = 8 + Math.floor(rausch(q, j, 4) * 3);
        for (let k = 0; k < hoch; k++) L.ton(q + (k > hoch - 4 ? v : 0), b - k, C, 0.1 + (k / hoch) * 0.45 - (q / w) * 0.08, 0.3);
        for (let k = 0; k < 5; k++) { L.ton(q + v, b - hoch - k, C, 0.72 + wind * 0.2 + (k > 2 ? 0.1 : 0) - (q / w) * 0.15, 0.3); if (k % 2) L.ton(q + v + 1, b - hoch - k, C, 0.42 + wind * 0.15, 0.3); }
        if (rausch(q, j, 9) > 0.965) { L.p(q, b - hoch - 2, F.ziegel[4]); L.p(q + 1, b - hoch - 2, F.ziegel[3]); } // Mohn
      }
    }
  }
  L.sichern('kornfeld.png');
}
function baeckerei() { // Bild 0 mit kaltem Ofen, danach zwei Bilder mit flackerndem Feuer
  const w = 72, h = 66, L = leinen(w * 3, h);
  for (let f = 0; f < 3; f++) {
    L.feld(f * w, w); const x = 28, y = h;
    kamin(L, 53, y - 65, 13, 65, F.ziegel); L.r(50, y - 24, 19, 2, K); L.flaeche(51, y - 24, 17, 1, F.fels, 0.9, 0);
    putzwand(L, x - 26, y - 27, 52, 27, 5); sockel(L, x - 26, y - 5, 52, 5); for (const d of [-26, -9, 23]) balken(L, x + d, y - 26, 3, 21); strebe(L, x - 23, y - 20, x - 10, y - 26);
    ziegel(L, x, y - 26, 62, 22, F.ziegel);
    for (let j = 0; j < 9; j++) { const b = 8 - j * 0.85; L.r(x - 14 - b, y - 33 - j, b * 2, 1, K); if (b > 2) L.r(x - 14 - b + 2, y - 33 - j, b * 2 - 4, 1, F.putz[j > 4 ? 2 : 3]); } L.r(x - 16, y - 37, 4, 4, K); L.r(x - 15, y - 36, 2, 2, F.glas[2]); // Gaube
    tuer(L, x - 21, y - 1, 11, 16, true);
    L.r(x - 5, y - 20, 25, 15, K); L.flaeche(x - 4, y - 19, 23, 13, f ? F.ziegel : F.holz, (i, j) => (f ? 0.5 - Math.hypot(i - 11, j - 9) * 0.035 : 0.04), 0.4); // Ofenluke
    if (f) for (let i = 0; i < 15; i++) { const n = 3 + rausch(i, f, 8) * 5 * Math.sin((i + 1) / 16 * 3.14); for (let j = 0; j < n; j++) L.p(x + i, y - 9 - j, j < n * 0.45 ? '#fffdf6' : j < n * 0.8 ? '#ffd36b' : '#e08a58'); } else for (let i = 0; i < 6; i++) L.r(x + 1 + i * 2, y - 8 - (i % 2), 2, 1, F.schiefer[i % 2]);
    L.r(x - 8, y - 7, 31, 4, K); L.r(x - 7, y - 6, 29, 1, F.holz[7]); L.r(x - 7, y - 5, 29, 1, F.holz[4]); // Verkaufsbrett
    for (const q of [-3, 4, 11]) oval(L, x + q + 2.5, y - 8.5, 3.4, 2.3, F.holz, (u, v) => 0.85 - v * 0.25 - (Math.round(u * 3) % 2 ? 0.2 : 0), 0.2);
    for (let i = 0; i < 29; i++) { const rot = Math.floor(i / 4) % 2, t = i % 4 === 0 || i % 4 === 3 ? 6 : 7; for (let j = 0; j < t; j++) L.ton(x - 7 + i, y - 25 + j, rot ? F.ziegel : F.putz, 0.92 - j * 0.06 - (j === t - 1 ? 0.25 : 0), 0); L.p(x - 7 + i, y - 25 + t, K); } L.r(x - 8, y - 26, 31, 1, K); // Markise
    L.r(x + 21, y - 33, 1, 5, K); oval(L, x + 21, y - 30.5, 3.2, 2.2, F.korn, (u, v) => 0.7 - v * 0.3, 0.2); // Brezelschild
  }
  L.sichern('baeckerei.png');
}
function sack(L, x, y, reihe) { vieleck(L, [[x - 5, y], [x - 6, y - 5], [x - 3, y - 11], [x - 4, y - 14], [x + 4, y - 14], [x + 3, y - 11], [x + 6, y - 5], [x + 5, y]], reihe, (a, b) => 0.75 - (a - x) * 0.05 - (y - b < 3 ? 0.15 : 0) + ((a + b) % 4 === 0 ? -0.08 : 0), 0.3); L.r(x - 3, y - 11, 6, 1, F.ziegel[2]); }
function lager() {
  const L = leinen(76, 62), x = 38, y = 62;
  L.r(x - 31, y - 35, 62, 35, K); L.flaeche(x - 30, y - 35, 60, 35, F.holz, (i, j) => 0.6 - (i / 60) * 0.24 - (j < 6 ? 0.4 - j * 0.06 : 0) + (i % 6 === 0 ? -0.34 : i % 6 === 1 ? 0.12 : 0) + (rausch(i, j >> 2, 3) - 0.5) * 0.16, 0.3); sockel(L, x - 30, y - 5, 60, 5);
  for (const d of [-30, 27]) balken(L, x + d, y - 34, 3, 29); balken(L, x - 27, y - 18, 10, 3); balken(L, x + 17, y - 18, 10, 3);
  ziegel(L, x, y - 34, 70, 22, F.schiefer);
  for (let j = 0; j < 23; j++) { const b = 15 - j * 0.62; L.r(x - b - 1, y - 32 - j, b * 2 + 2, 1, K); for (let i = Math.ceil(-b + 3); i < b - 3; i++) L.ton(x + i, y - 32 - j, F.holz, 0.7 - (i + 15) * 0.012 + ((i + 60) % 5 === 0 ? -0.3 : 0), 0.3); L.r(x - b, y - 32 - j, 3, 1, F.holz[6]); L.r(x + b - 3, y - 32 - j, 3, 1, F.holz[3]); } // Giebel
  L.r(x - 5, y - 45, 10, 11, K); L.flaeche(x - 4, y - 44, 8, 10, F.holz, (i, j) => 0.04, 0); L.r(x - 4, y - 36, 4, 3, F.reet[4]); L.r(x, y - 35, 3, 2, F.putz[2]);
  L.r(x - 2, y - 61, 3, 8, K); L.r(x - 1, y - 60, 17, 4, K); L.r(x - 1, y - 59, 16, 1, F.holz[5]); L.r(x - 1, y - 58, 16, 1, F.holz[2]); L.r(x + 13, y - 56, 1, 12, F.putz[1]); L.r(x + 12, y - 44, 3, 1, K); L.r(x + 14, y - 43, 1, 2, K); L.r(x + 12, y - 41, 2, 1, K); // Lastbalken mit Haken
  L.r(x - 16, y - 27, 32, 27, K); L.flaeche(x - 15, y - 26, 30, 26, F.holz, (i, j) => 0.02 + klemme(j - 20) * 0.1, 0.2);
  for (const q of [x - 22, x + 16]) { L.r(q - 1, y - 26, 8, 26, K); L.flaeche(q, y - 25, 6, 24, F.holz, (i, j) => 0.76 - i * 0.05 + (i % 3 === 0 ? -0.2 : 0), 0.2); L.linie(q, y - 24, q + 5, y - 3, F.holz[2], 2); for (const j of [22, 5]) L.r(q, y - j, 6, 1, F.schiefer[1]); } // offene Torflügel
  const kiste = (a, b, g) => { L.r(a, b - g, g, g, K); L.flaeche(a + 1, b - g + 1, g - 2, g - 2, F.holz, (i, j) => (i === 0 || j === 0 || i === g - 3 || j === g - 3 ? 0.95 : 0.6) - (i === j ? 0.25 : 0), 0.1); };
  kiste(x - 14, y, 13); kiste(x - 12, y - 12, 10); sack(L, x + 9, y - 1, F.reet); sack(L, x + 4, y, F.putz);
  L.r(x + 24, y - 14, 12, 14, K); L.flaeche(x + 25, y - 13, 10, 13, F.holz, (i, j) => 0.85 - Math.abs(i - 3) * 0.09 - (i % 3 === 2 ? 0.14 : 0), 0.2); for (const j of [11, 4]) L.flaeche(x + 25, y - j, 10, 1, F.schiefer, (i) => 0.9 - i * 0.07, 0); // Fass
  L.sichern('lager.png');
}
function leuchtturm() {
  const L = leinen(60, 116), x = 30, y = 116, breit = (j) => 16.5 - j * 0.075;
  form(L, [8, y - 86, 52, y - 5], (px, py) => { const j = y - 5 - py; return j >= 0 && j < 80 && Math.abs(px + 0.5 - x) < breit(j); }, F.putz, (px, py) => 0.95, 0);
  for (let j = 0; j < 80; j++) { const b = breit(j), rot = Math.floor(j / 16) % 2; for (let i = -17; i < 17; i++) { if (Math.abs(i + 0.5) >= b) continue; const u = i / b, lage = j >> 2, fuge = j % 4 === 3 || (i + 60 + (lage % 2) * 4) % 8 === 7; L.ton(x + i, y - 5 - j, rot ? F.ziegel : F.putz, 0.9 - (u + 0.45) ** 2 * 0.42 - (fuge ? (rot ? 0.16 : 0.12) : 0) + (rausch((i + 60 + (lage % 2) * 4) >> 3, lage, 6) - 0.5) * 0.12, 0.4); } }
  L.r(x - 22, y - 7, 44, 7, K); sockel(L, x - 21, y - 6, 42, 6); L.r(x - 21, y - 6, 42, 1, F.fels[7]);
  tuer(L, x - 6, y - 5, 12, 18, true); for (const [d, j] of [[0, 42], [0, 66]]) { fenster(L, x - 3 + d, y - j - 6, 5, 7, false); }
  L.r(x - 18, y - 88, 36, 4, K); L.flaeche(x - 17, y - 87, 34, 2, F.fels, (i, j) => 1 - i * 0.015 - j * 0.4, 0.2); for (let i = -12; i < 13; i += 6) L.r(x + i - 1, y - 84, 2, 3, K); // Umgang auf Konsolen
  L.r(x - 11, y - 105, 22, 18, K); for (let j = 0; j < 16; j++) for (let i = -10; i < 10; i++) L.p(x + i, y - 104 + j, [-10, -4, 3, 9].includes(i) ? F.holz[3] : Math.hypot(i / 1.3, j - 8) < 3.4 ? '#fffdf6' : j < 2 || (i + j) % 7 === 0 ? F.korn[4] : '#ffd36b');
  for (let i = -18; i <= 17; i += 5) L.r(x + i, y - 95, 1, 8, K); L.r(x - 18, y - 95, 36, 1, K); L.r(x - 18, y - 91, 36, 1, F.schiefer[1]);
  form(L, [x - 15, y - 113, x + 15, y - 104], (px, py) => { const j = y - 104 - py; return j >= 0 && j < 9 && Math.abs(px + 0.5 - x) < 14 - j * 1.25 + (j < 1 ? 1 : 0); }, F.ziegel, (px, py) => 0.7 - ((px - x) / 14) * 0.4 + ((px - x + 60) % 5 === 0 ? -0.15 : 0), 0.3); L.r(x - 1, y - 116, 2, 4, K); L.p(x - 1, y - 115, '#ffd36b');
  L.sichern('leuchtturm.png');
}
function hafenmeisterei() { // Kontor mit Signalturm, zwei Einzelbilder: Fahne und Signalflaggen wehen
  const w = 76, h = 84, L = leinen(w * 2, h);
  for (let f = 0; f < 2; f++) {
    L.feld(f * w, w); const x = 49, y = h;
    putzwand(L, x - 24, y - 31, 48, 31, 6); sockel(L, x - 24, y - 5, 48, 5); balken(L, x - 24, y - 20, 48, 3); for (const d of [-9, 7, 21]) balken(L, x + d, y - 30, 3, 25);
    ziegel(L, x, y - 30, 53, 20, F.ziegel); kamin(L, x + 12, y - 57, 7, 11, F.ziegel);
    tuer(L, x - 6, y - 1, 12, 18, true); fenster(L, x + 11, y - 16, 8, 8, false); blumen(L, x + 10, y - 6, 10); fenster(L, x - 18, y - 16, 6, 8, false);
    L.r(x - 10, y - 27, 20, 6, K); L.flaeche(x - 9, y - 26, 18, 4, F.holz, 0.55, 0.3); for (let i = -7; i < 7; i++) if (![-3, 2].includes(i)) L.p(x + i, y - 25 + (rausch(i, 5) > 0.5), '#ffd36b'); // Schild
    // Signalturm: Steinsockel, Putz, Uhr, Ausguck mit Schieferhaube
    putzwand(L, 4, y - 60, 22, 60, 16); L.flaeche(4, y - 20, 22, 20, F.fels, (i, j) => { const lage = j >> 2, m = (i + (lage % 2) * 4) % 8; return j % 4 === 3 || m === 7 ? 0.15 : 0.82 - (i / 22) * 0.34 + (rausch((i + (lage % 2) * 4) >> 3, lage, 9) - 0.5) * 0.3; }, 0.4); L.r(3, y - 21, 24, 1, F.fels[7]);
    tuer(L, 11, y - 1, 8, 12, true);
    oval(L, 15, y - 31, 7, 7, F.putz, (u, v) => 0.98 - Math.max(0, Math.hypot(u, v) - 0.75) * 1.4, 0.2); for (const [a, b] of [[0, -5], [5, 0], [0, 5], [-5, 0]]) L.p(14.5 + a, y - 31.5 + b, K); L.r(14, y - 35, 1, 5, K); L.r(14, y - 31, 4, 1, K); L.p(14, y - 31, F.ziegel[3]); // Uhr
    L.r(0, y - 47, 30, 4, K); L.r(1, y - 46, 28, 1, F.holz[6]); L.r(1, y - 45, 28, 1, F.holz[3]); // Umgang
    L.r(5, y - 58, 20, 12, K); L.flaeche(6, y - 57, 18, 10, F.korn, (i, j) => 1 - j * 0.03, 0.3); for (const q of [11, 17]) L.r(q, y - 57, 2, 10, F.holz[2]); L.r(6, y - 52, 18, 1, F.holz[3]);
    for (let i = 0; i < 30; i += 4) L.r(i + 1, y - 52, 1, 5, K); L.r(0, y - 52, 30, 1, F.holz[4]);
    form(L, [1, y - 68, 29, y - 57], (px, py) => { const j = y - 58 - py; return j >= 0 && j < 10 && Math.abs(px + 0.5 - 15) < 14.5 - j * 1; }, F.schiefer, (px, py) => 0.8 - ((px - 1) / 28) * 0.55 + ((y - 58 - py) % 3 === 0 ? -0.2 : 0) + ((px + (py % 2)) % 4 === 0 ? -0.1 : 0), 0.3);
    L.r(14, y - 84, 1, 16, K); L.r(15, y - 84, 1, 16, F.holz[5]);
    for (let i = 0; i < 17; i++) { const v = Math.round(Math.sin(i * 0.5 + f * 2.6) * 1.2 * klemme(i / 6)), hell = Math.cos(i * 0.5 + f * 2.6) * 0.3; for (let j = 0; j < 9; j++) L.ton(16 + i, y - 83 + v + j, j > 2 && j < 6 ? F.putz : F.blau, j > 2 && j < 6 ? 0.85 + hell * 0.5 : 0.35 + hell, 0); }
    const seil = (t) => [16 + t * 45, y - 70 + t * 18 + Math.sin(t * 3.14) * 4]; for (let t = 0; t <= 1; t += 0.02) L.p(...seil(t), K);
    for (let k = 0; k < 5; k++) { const [a, b] = seil(0.24 + k * 0.155), c = [F.ziegel, F.korn, F.blau, F.putz, F.ziegel][k], s = (k + f) % 2; for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) L.ton(a + i + (j > 2 ? s : 0), b + 1 + j, c, 0.75 - i * 0.08 - (k === 3 && (i + j) % 4 < 2 ? 0.6 : 0), 0); }
  }
  L.sichern('hafenmeisterei.png');
}
export const alle = [kontor, hafenmeisterei, haus1, haus2, fischerei, holzfaeller, steinbruch, schaeferei, kornfeld, baeckerei, lager, leuchtturm];
