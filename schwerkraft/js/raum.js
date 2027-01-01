// Aufbau des Testraums: Wände, Plätze der Stationen, Labyrinth. Reine Daten, ohne Physik und ohne Grafik.
import { plus, mal, qBasis } from './mathe.js';

export const HALB = 5; // halbe Kantenlänge des Würfelraums in Metern

// Wände wie auf einem Würfel: Gegenüberliegende ergeben zusammen sieben.
// unten = Richtung der Schwerkraft, wenn diese Wand Boden ist. u zeigt von innen gesehen nach rechts, v nach oben.
const wand = (nr, name, farbe, unten, u, v) => ({ nr, name, farbe, unten, n: mal(unten, -1), u, v, dreh: qBasis(u, v, mal(unten, -1)) });
export const WAENDE = [null,
  wand(1, 'Blau', '#5b8db8', [0, -1, 0], [1, 0, 0], [0, 0, -1]),
  wand(2, 'Rot', '#b9503f', [-1, 0, 0], [0, 0, -1], [0, 1, 0]),
  wand(3, 'Violett', '#8468ab', [0, 0, -1], [1, 0, 0], [0, 1, 0]),
  wand(4, 'Orange', '#d5873a', [0, 0, 1], [-1, 0, 0], [0, 1, 0]),
  wand(5, 'Grün', '#5d9465', [1, 0, 0], [0, 0, 1], [0, 1, 0]),
  wand(6, 'Creme', '#e2d8c0', [0, 1, 0], [1, 0, 0], [0, 0, 1])];

// Punkt auf Wand nr: u nach rechts, v nach oben, h Abstand von der Wand in den Raum
export const ort = (nr, u, v, h = 0) => {
  const w = WAENDE[nr];
  return plus(plus(plus(mal(w.unten, HALB), mal(w.u, u)), mal(w.v, v)), mal(w.n, h));
};

export const STAERKEN = { mond: 1.62, erde: 9.81, jupiter: 24.8 };

export const STATIONEN = [
  { id: 'platte', name: 'Druckplatte', wand: 5, text: 'Auf der grünen Wand. Sie gibt erst nach, wenn mehr als etwa 120 kg darauf drücken. Der Metallwürfel wiegt 200 kg und lässt sich nur tragen, wenn er fast nichts wiegt.' },
  { id: 'labyrinth', name: 'Kugellabyrinth', wand: 3, text: 'Hinter Glas an der violetten Wand. Die Kugel rollt dorthin, wo gerade unten ist. Ziel ist das leuchtende Feld.' },
  { id: 'schalter', name: 'Schwere Schalter', wand: 4, text: 'Vier Schalter an der orangen Wand. Alle Gewichte müssen gleichzeitig nach außen zeigen. Was nach unten fallen kann, fällt.' },
  { id: 'korb', name: 'Kasten und Korb', wand: 6, text: 'Im Kasten an der roten Wand liegt eine goldene Kugel. Der Hebel entriegelt die Platte davor, schieben muss sie die Schwerkraft. Die Kugel gehört in den Korb an der cremefarbenen Wand.' },
  { id: 'ring', name: 'Schwebering', wand: 0, text: 'In der Raummitte. Ein Gegenstand muss drei Sekunden lang ruhig im Ring schweben. Der Ring zieht leicht zur Mitte.' },
  { id: 'knoepfe', name: 'Zwei Knöpfe', wand: 1, text: 'Einer auf der blauen, einer gegenüber auf der cremefarbenen Wand. Nach dem ersten Druck bleiben acht Sekunden für den zweiten.' },
];

// Labyrinth 6 × 6, Zeile 0 ist unten. Eine 1 heißt: Steg rechts neben der Zelle bzw. über ihr.
// Gesucht per Programm: kürzeste Lösung sieben Kippungen, von jedem Feld aus lösbar.
export const LABYRINTH = {
  n: 6, zelle: 0.5, start: [5, 0], ziel: [0, 4],
  rechts: [[0, 0, 0, 1, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 1, 0, 0, 1], [0, 1, 0, 0, 1, 1], [1, 0, 1, 0, 0, 0], [0, 1, 0, 0, 0, 1]],
  oben: [[0, 0, 0, 0, 1, 0], [1, 0, 1, 1, 0, 0], [0, 0, 0, 0, 1, 0], [0, 0, 1, 0, 0, 1], [1, 0, 0, 1, 0, 0], [0, 0, 1, 0, 0, 1]],
};
// Wohin rollt die Kugel, wenn die Schwerkraft nach r(echts), l(inks), o(ben) oder u(nten) zeigt?
export function rolle([r, c], d, lab = LABYRINTH) {
  const { n, rechts, oben } = lab;
  for (;;) {
    if (d === 'r') { if (c === n - 1 || rechts[r][c]) return [r, c]; c++; }
    else if (d === 'l') { if (c === 0 || rechts[r][c - 1]) return [r, c]; c--; }
    else if (d === 'o') { if (r === n - 1 || oben[r][c]) return [r, c]; r++; }
    else { if (r === 0 || oben[r - 1][c]) return [r, c]; r--; }
  }
}
// Zusammenhängende Stege als Strecken [u1,v1,u2,v2] in Zellen, damit die Kugel nicht an Stößen hängen bleibt
export function stege(lab = LABYRINTH) {
  const { n, rechts, oben } = lab, aus = [];
  for (let c = 0; c < n - 1; c++) for (let r = 0; r < n; r++) if (rechts[r][c]) { const a = r; while (r + 1 < n && rechts[r + 1][c]) r++; aus.push([c + 1, a, c + 1, r + 1]); }
  for (let r = 0; r < n - 1; r++) for (let c = 0; c < n; c++) if (oben[r][c]) { const a = c; while (c + 1 < n && oben[r][c + 1]) c++; aus.push([a, r + 1, c + 1, r + 1]); }
  return aus;
}
