// ---------------------------------------------------------------------------
// Hier kommen echte Pixelbilder hinein. Fehlt ein Eintrag oder lädt eine Datei
// nicht, zeichnet der Code das Motiv selbst. Es muss sonst nichts geändert werden.
//
//   baeckerei: { datei: 'bilder/baeckerei.png' },
//
// Ein Bildpixel ist ein Szenenpixel, skaliert wird nie. Vorgaben: harte Kanten,
// nur Farben aus werkzeug/palette.mjs, Hintergrund ganz durchsichtig.
//
// Schlüssel
//   kontor, hafenmeisterei, haus1, haus2, fischerei, holzfaeller, steinbruch, schaeferei,
//   kornfeld, baeckerei, lager, leuchtturm   höchstens 38 breit, Mitte = Bauplatz
//   schiff, schiff-gross, schiff-dreimaster   Bug rechts, zwei Einzelbilder: Segel gerefft und gesetzt, 3 Pixel unter Wasser
//   insel-tannhorn, insel-witthall, insel-halmerau   216 × 330, nur die Insel ohne Himmel und Meer
//   karte-tannhorn, …    3 Einzelbilder nebeneinander: unbewohnt, Dorf, Stadt
//   figur                4 × 8, zwei Einzelbilder für die Schritte
//   ware-fisch, …        12 × 12
//
// Weitere Angaben, alle freiwillig
//   bilder: 2            so viele Einzelbilder liegen in der Datei nebeneinander
//   takt: 3              Einzelbilder pro Sekunde
//   nurAktiv: true       bewegt sich nur, wenn der Betrieb arbeitet, sonst steht Einzelbild 0
//   ruhebild: true       wie nurAktiv, aber Einzelbild 0 zeigt nur den Stillstand (etwa den kalten Ofen)
//   licht: [[x, y, b, h]]  leuchtende Fenster bei Winter und Sturm, gemessen von oben links
//   rauch: [x, y]        hier steigt Rauch auf, wenn der Betrieb arbeitet oder das Haus bewohnt ist
//   schnee: false        schaltet die Schneeschicht ab. Sonst legt der Code im Winter Schnee aufs Dach
//   jahr: { 2: {…}, 3: {…} }  tauscht Farben je Jahreszeit (0 Frühling bis 3 Winter)
// ---------------------------------------------------------------------------
import { leinwand } from './stift.js';

// Gemalt ist alles im Sommer, die anderen Jahreszeiten entstehen durch Farbtausch
const JAHR = {
  0: { '#446b2e': '#5c8a38', '#4f7a36': '#6f9440', '#6f9440': '#93b45a', '#375a29': '#446b2e' },
  2: { '#4f7a36': '#a8863a', '#446b2e': '#8a6f30', '#6f9440': '#c79a3a', '#93b45a': '#d9b67a', '#375a29': '#6b5628', '#3f6b3a': '#5a6b35', '#2c4f2d': '#424f28', '#1f3d2a': '#33402a', '#5a8648': '#7d7f3c' },
  3: { '#4f7a36': '#e6ecee', '#446b2e': '#b9c8d0', '#6f9440': '#f6f8f9', '#93b45a': '#ffffff', '#375a29': '#9fb1bb', '#a8957a': '#cfd6d8', '#dcae3c': '#e6ecee', '#b3821f': '#b9c8d0', '#3f6b3a': '#4a6a5a', '#2c4f2d': '#36524a', '#1f3d2a': '#28403a', '#5a8648': '#e6ecee', '#b5492e': '#e6ecee', '#a58a4e': '#e6ecee' },
};
const FELDJAHR = { // junges Grün, reif, abgeerntet, verschneit
  0: { '#b3821f': '#446b2e', '#dcae3c': '#6f9440', '#ffd36b': '#93b45a' },
  2: { '#ffd36b': '#c79a3a', '#dcae3c': '#b3821f', '#b3821f': '#94691f' },
  3: { '#ffd36b': '#ffffff', '#dcae3c': '#e6ecee', '#b3821f': '#7b5233', '#7b5233': '#cfd6d8' },
};
const INSELJAHR = { ...JAHR, 3: { ...JAHR[3], '#dcae3c': '#ffffff', '#ffd36b': '#ffffff', '#7d6636': '#b9c8d0' } };

export const BILDER = {
  kontor: { datei: 'bilder/kontor.png', bilder: 2, takt: 3, licht: [[6, 33, 4, 4], [27, 33, 4, 4], [18, 23, 2, 2]] },
  hafenmeisterei: { datei: 'bilder/hafenmeisterei.png', bilder: 2, takt: 2, licht: [[30, 34, 4, 4]] },
  haus1: { datei: 'bilder/haus1.png', licht: [[18, 19, 4, 4]], rauch: [22, 2] },
  haus2: { datei: 'bilder/haus2.png', licht: [[6, 27, 4, 4], [22, 27, 4, 4], [14, 18, 4, 4]], rauch: [24, 0] },
  fischerei: { datei: 'bilder/fischerei.png', bilder: 2, takt: 2, licht: [[16, 18, 4, 4]] },
  holzfaeller: { datei: 'bilder/holzfaeller.png', bilder: 2, takt: 2.5, nurAktiv: true, licht: [[15, 17, 4, 4]] },
  steinbruch: { datei: 'bilder/steinbruch.png', bilder: 4, takt: 1.5, nurAktiv: true },
  schaeferei: { datei: 'bilder/schaeferei.png', bilder: 2, takt: 0.5 },
  kornfeld: { datei: 'bilder/kornfeld.png', bilder: 2, takt: 1.2, jahr: FELDJAHR, schnee: false },
  baeckerei: { datei: 'bilder/baeckerei.png', bilder: 3, takt: 5, ruhebild: true, rauch: [30, 0] },
  lager: { datei: 'bilder/lager.png' },
  leuchtturm: { datei: 'bilder/leuchtturm.png' },
  schiff: { datei: 'bilder/schiff.png', bilder: 2, schnee: false },
  'schiff-gross': { datei: 'bilder/schiff-gross.png', bilder: 2, schnee: false },
  'schiff-dreimaster': { datei: 'bilder/schiff-dreimaster.png', bilder: 2, schnee: false },
  'insel-tannhorn': { datei: 'bilder/insel-tannhorn.png', jahr: INSELJAHR, schnee: false },
  'insel-witthall': { datei: 'bilder/insel-witthall.png', jahr: INSELJAHR, schnee: false },
  'insel-halmerau': { datei: 'bilder/insel-halmerau.png', jahr: INSELJAHR, schnee: false },
  'karte-tannhorn': { datei: 'bilder/karte-tannhorn.png', bilder: 3, jahr: JAHR, schnee: false },
  'karte-witthall': { datei: 'bilder/karte-witthall.png', bilder: 3, jahr: JAHR, schnee: false },
  'karte-halmerau': { datei: 'bilder/karte-halmerau.png', bilder: 3, jahr: JAHR, schnee: false },
};

const geladen = {};
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
function getauscht(img, karte) {
  const c = leinwand(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0);
  if (!karte) return c;
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, neu = new Map(Object.entries(karte).map(([a, b]) => { const [r, g, l] = hex(a); return [(r << 16) | (g << 8) | l, hex(b)]; }));
  for (let i = 0; i < p.length; i += 4) { const n = p[i + 3] && neu.get((p[i] << 16) | (p[i + 1] << 8) | p[i + 2]); if (n) [p[i], p[i + 1], p[i + 2]] = n; }
  x.putImageData(d, 0, 0); return c;
}
function schneeschicht(img, n) { // Schnee liegt auf der obersten Kante, im unteren Drittel bleibt es frei
  const c = leinwand(img.width, img.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const p = x.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height; x.clearRect(0, 0, w, h);
  const oben = (i) => { for (let y = 0; y < h; y++) if (p[(y * w + i) * 4 + 3]) return y; return h; }, dick = (i, y) => { let k = 0; while (y + k < h && p[((y + k) * w + i) * 4 + 3]) k++; return k; };
  for (let i = 0; i < w; i++) {
    const y = oben(i); if (y > h * 0.68 || dick(i, y) < 6) continue; // dünne Stangen und Fahnen bleiben frei
    x.fillStyle = '#f6f8f9'; x.fillRect(i, y, 1, 4 + ((i * 7) % 3)); x.fillStyle = '#b9c8d0'; x.fillRect(i, y + 4 + ((i * 7) % 3), 1, 1);
  }
  return c;
}
function lade([k, b]) {
  return new Promise((fertig) => {
    const img = new Image();
    img.onload = () => { try { geladen[k] = { ...b, n: b.bilder || 1, b: img.width / (b.bilder || 1), h: img.height, jz: [0, 1, 2, 3].map((j) => getauscht(img, b.jahr?.[j])), weiss: b.schnee === false ? null : schneeschicht(img) }; } catch { /* dann zeichnet der Code */ } fertig(); };
    img.onerror = fertig; img.src = b.datei;
  });
}
// Kurz auf die Bilder warten, aber nie das Spiel daran hängen lassen
export const bereit = Promise.race([Promise.all(Object.entries(BILDER).map(lade)), new Promise((r) => { setTimeout(r, 2500); })]);
export const hat = (k) => geladen[k];

// x = Mitte, y = Unterkante. o: { z, jz, licht, aktiv, b, stufe, links, rauch() }
export function bild(ctx, k, x, y, o = {}) {
  const B = geladen[k];
  if (!B) return false;
  const lebt = o.b?.typ === 'haus' ? o.b.leute > 0 : o.aktiv;
  const lauf = Math.floor((o.z || 0) * (B.takt || 0)), n = o.stufe ?? (!B.takt ? 0 : B.ruhebild ? (o.aktiv ? 1 + (lauf % (B.n - 1)) : 0) : o.aktiv || !B.nurAktiv ? lauf % B.n : 0), l = Math.round(x - B.b / 2), t = Math.round(y - B.h);
  const teil = (q) => ctx.drawImage(q, n * B.b, 0, B.b, B.h, l, t, B.b, B.h);
  if (o.links) { ctx.save(); ctx.translate(l + B.b, 0); ctx.scale(-1, 1); ctx.drawImage(B.jz[o.jz ?? 1], n * B.b, 0, B.b, B.h, 0, t, B.b, B.h); ctx.restore(); return true; } // gespiegelt, für das Schiff
  teil(B.jz[o.jz ?? 1]);
  if (o.licht && B.licht) for (const [a, c, w, h] of B.licht) { ctx.fillStyle = '#ffd36b'; ctx.fillRect(l + a, t + c, w, h); }
  if (o.jz === 3 && B.weiss) teil(B.weiss);
  if (B.rauch && lebt && !o.trueb) o.rauch?.(l + B.rauch[0], t + B.rauch[1]);
  return true;
}
