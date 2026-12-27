// ---------------------------------------------------------------------------
// Hier kommen echte Pixelbilder hinein. Fehlt ein Eintrag oder lädt eine Datei
// nicht, zeichnet der Code das Motiv selbst. Es muss sonst nichts geändert werden.
//
//   baeckerei: { datei: 'bilder/baeckerei.png' },
//
// Zwei Bildpixel sind ein Szenenpixel (fein: 2, ohne diese Angabe einer), skaliert wird nie. Vorgaben: harte Kanten,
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
//   fein: 2              doppelte Auflösung: zwei Bildpixel je Szenenpixel. Maße, licht und rauch zählen in Szenenpixeln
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
  0: { '#8a6118': '#375a29', '#b3821f': '#446b2e', '#c89730': '#4f7a36', '#dcae3c': '#6f9440', '#edc151': '#82a44e', '#ffd36b': '#93b45a' },
  2: { '#ffd36b': '#d0aa58', '#edc151': '#c79a3a', '#dcae3c': '#b3821f', '#c89730': '#a87a28', '#b3821f': '#94691f', '#8a6118': '#6b4f1c' },
  3: { '#ffd36b': '#ffffff', '#edc151': '#f6f8f9', '#dcae3c': '#e6ecee', '#c89730': '#cfd6d8', '#b3821f': '#b9c8d0', '#8a6118': '#7b5233' },
};
const zwischen = (j, paare) => ({ ...JAHR[j], ...paare });
const INSELJAHR = { // die Bilder haben mehr Grün- und Korntöne als die Grundpalette
  0: zwischen(0, { '#5f8739': '#82a44e', '#82a44e': '#a5c46a', '#2c4a22': '#375a29' }),
  2: zwischen(2, { '#5f8739': '#b7913a', '#82a44e': '#d0aa58', '#2c4a22': '#54431f', '#355d34': '#4e5c30', '#4d7841': '#6b7538', '#6f9a55': '#94924a' }),
  3: zwischen(3, { '#5f8739': '#eef2f4', '#82a44e': '#fafbfc', '#2c4a22': '#8399a5', '#355d34': '#40605a', '#4d7841': '#8fa9a6', '#6f9a55': '#ffffff', '#b5492e': '#b5492e', '#a58a4e': '#a58a4e', '#8a6118': '#9fb1bb', '#c89730': '#cfd6d8', '#edc151': '#f6f8f9', '#ffd36b': '#ffffff' }),
};
const KARTENJAHR = { ...INSELJAHR, 3: { ...INSELJAHR[3], '#b5492e': '#cfd6d8', '#c35937': '#e6ecee', '#d0693f': '#f6f8f9', '#e08a58': '#ffffff', '#a58a4e': '#cfd6d8', '#b79b5b': '#e6ecee', '#c8ad69': '#f6f8f9', '#dcc588': '#ffffff' } }; // hier liegt Schnee auf den Dächern

export const BILDER = {
  kontor: { datei: 'bilder/kontor.png', fein: 2, bilder: 2, takt: 3, licht: [[7, 32.5, 3.5, 4], [28, 32.5, 3.5, 4]] },
  hafenmeisterei: { datei: 'bilder/hafenmeisterei.png', fein: 2, bilder: 2, takt: 2, licht: [[30, 34, 4, 4], [15.5, 34, 3, 4]] },
  haus1: { datei: 'bilder/haus1.png', fein: 2, licht: [[18, 19, 4, 3.5]], rauch: [22, 2] },
  haus2: { datei: 'bilder/haus2.png', fein: 2, licht: [[6, 27.5, 3.5, 4], [22.5, 27.5, 3.5, 4], [14, 17.5, 4, 4]], rauch: [24, 0] },
  fischerei: { datei: 'bilder/fischerei.png', fein: 2, bilder: 2, takt: 2, licht: [[16, 17, 3.5, 3.5]] },
  holzfaeller: { datei: 'bilder/holzfaeller.png', fein: 2, bilder: 2, takt: 2.5, nurAktiv: true, licht: [[14.5, 17, 3.5, 3.5]] },
  steinbruch: { datei: 'bilder/steinbruch.png', fein: 2, bilder: 4, takt: 1.5, nurAktiv: true },
  schaeferei: { datei: 'bilder/schaeferei.png', fein: 2, bilder: 2, takt: 0.5 },
  kornfeld: { datei: 'bilder/kornfeld.png', fein: 2, bilder: 2, takt: 1.2, jahr: FELDJAHR, schnee: false },
  baeckerei: { datei: 'bilder/baeckerei.png', fein: 2, bilder: 3, takt: 5, ruhebild: true, rauch: [30, 0] },
  lager: { datei: 'bilder/lager.png', fein: 2 },
  leuchtturm: { datei: 'bilder/leuchtturm.png', fein: 2, licht: [[13.5, 34, 2.5, 3.5], [13.5, 22, 2.5, 3.5]] },
  schiff: { datei: 'bilder/schiff.png', fein: 2, bilder: 2, schnee: false },
  'schiff-gross': { datei: 'bilder/schiff-gross.png', fein: 2, bilder: 2, schnee: false },
  'schiff-dreimaster': { datei: 'bilder/schiff-dreimaster.png', fein: 2, bilder: 2, schnee: false },
  'insel-tannhorn': { datei: 'bilder/insel-tannhorn.png', fein: 2, jahr: INSELJAHR, schnee: false },
  'insel-witthall': { datei: 'bilder/insel-witthall.png', fein: 2, jahr: INSELJAHR, schnee: false },
  'insel-halmerau': { datei: 'bilder/insel-halmerau.png', fein: 2, jahr: INSELJAHR, schnee: false },
  'karte-tannhorn': { datei: 'bilder/karte-tannhorn.png', fein: 2, bilder: 3, jahr: KARTENJAHR, schnee: false },
  'karte-witthall': { datei: 'bilder/karte-witthall.png', fein: 2, bilder: 3, jahr: KARTENJAHR, schnee: false },
  'karte-halmerau': { datei: 'bilder/karte-halmerau.png', fein: 2, bilder: 3, jahr: KARTENJAHR, schnee: false },
  'ware-fisch': { datei: 'bilder/ware-fisch.png', fein: 2, schnee: false },
  'ware-holz': { datei: 'bilder/ware-holz.png', fein: 2, schnee: false },
  'ware-stein': { datei: 'bilder/ware-stein.png', fein: 2, schnee: false },
  'ware-korn': { datei: 'bilder/ware-korn.png', fein: 2, schnee: false },
  'ware-brot': { datei: 'bilder/ware-brot.png', fein: 2, schnee: false },
  'ware-wolle': { datei: 'bilder/ware-wolle.png', fein: 2, schnee: false },
  'ware-schuessel': { datei: 'bilder/ware-schuessel.png', fein: 2, schnee: false },
  'ware-froh': { datei: 'bilder/ware-froh.png', fein: 2, schnee: false },
  'ware-maessig': { datei: 'bilder/ware-maessig.png', fein: 2, schnee: false },
  'ware-traurig': { datei: 'bilder/ware-traurig.png', fein: 2, schnee: false },
  'ware-still': { datei: 'bilder/ware-still.png', fein: 2, schnee: false },
  'ware-leute': { datei: 'bilder/ware-leute.png', fein: 2, schnee: false },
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
function schneeschicht(img, f = 1) { // Schnee liegt auf der obersten Kante, im unteren Drittel bleibt es frei
  const c = leinwand(img.width, img.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const p = x.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height; x.clearRect(0, 0, w, h);
  const oben = (i) => { for (let y = 0; y < h; y++) if (p[(y * w + i) * 4 + 3]) return y; return h; }, dick = (i, y) => { let k = 0; while (y + k < h && p[((y + k) * w + i) * 4 + 3]) k++; return k; };
  for (let i = 0; i < w; i++) {
    const y = oben(i); if (y > h * 0.68 || dick(i, y) < 6 * f) continue; // dünne Stangen und Fahnen bleiben frei
    const t = f * 4 + (f > 1 ? Math.round(Math.sin(i * 0.7) * 1.5 + Math.sin(i * 0.29) * 2) : (i * 7) % 3); x.fillStyle = '#f6f8f9'; x.fillRect(i, y, 1, t); x.fillStyle = '#b9c8d0'; x.fillRect(i, y + t, 1, 1);
  }
  return c;
}
function lade([k, b]) {
  return new Promise((fertig) => {
    const img = new Image();
    img.onload = () => { try { geladen[k] = { ...b, n: b.bilder || 1, f: b.fein || 1, b: img.width / (b.bilder || 1) / (b.fein || 1), h: img.height / (b.fein || 1), jz: [0, 1, 2, 3].map((j) => getauscht(img, b.jahr?.[j])), weiss: b.schnee === false ? null : schneeschicht(img, b.fein) }; } catch { /* dann zeichnet der Code */ } fertig(); };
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
  const teil = (q) => ctx.drawImage(q, n * B.b * B.f, 0, B.b * B.f, B.h * B.f, l, t, B.b, B.h);
  if (o.links) { ctx.save(); ctx.translate(l + B.b, 0); ctx.scale(-1, 1); ctx.drawImage(B.jz[o.jz ?? 1], n * B.b * B.f, 0, B.b * B.f, B.h * B.f, 0, t, B.b, B.h); ctx.restore(); return true; } // gespiegelt, für das Schiff
  teil(B.jz[o.jz ?? 1]);
  if (o.licht && B.licht) for (const [a, c, w, h] of B.licht) { ctx.fillStyle = '#ffd36b'; ctx.fillRect(l + a, t + c, w, h); }
  if (o.jz === 3 && B.weiss) teil(B.weiss);
  if (B.rauch && lebt && !o.trueb) o.rauch?.(l + B.rauch[0], t + B.rauch[1]);
  return true;
}
