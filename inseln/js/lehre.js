// Führung für den Anfang: Gesche zeigt, was als Nächstes dran ist. Läuft auch in Node (siehe tests/inseln-lehre.test.js).
// Es gibt keine feste Klickfolge: Schritt und Ziel ergeben sich jedes Mal neu aus Spielstand und Ansicht.
// Wer etwas anderes baut, bekommt also einfach von dort aus den nächsten Hinweis.
import * as D from './daten.js';
import * as M from './modell.js';

export const HOLZ_ZIEL = 20; // reicht für Kontor und Steinbruch auf Witthall
const HEIMAT = 'tannhorn';
const steht = (typ) => (s) => s.inseln[HEIMAT].plaetze.some((b) => b?.typ === typ);
const vorrat = (s) => Math.floor(s.inseln[HEIMAT].lager.holz + 1e-6) + s.schiff.ladung.holz;

// plaetze: Reihenfolge, in der freie Bauplätze vorgeschlagen werden
export const KAPITEL = {
  1: { name: 'Tannhorn', schritte: [
    { titel: 'Insel öffnen', fertig: (s) => s.lehre.offen, mehr: 'Die Seekarte zeigt alle drei Inseln und das Schiff. Tippst du eine Insel an, siehst du sie aus der Nähe und kannst dort bauen.' },
    { titel: 'Fischerei bauen', typ: 'fischerei', fertig: steht('fischerei'), plaetze: [0, 1],
      satz: 'Vier Leute, alle hungrig. Tipp auf den freien Platz am Hafen.', wahl: 'Nimm die Fischerei. Rechts steht, was sie kostet.',
      mehr: 'Schilder zeigen freie Bauplätze. Eine Fischerei geht nur unten am Hafen, denn sie braucht Wasser.' },
    { titel: 'Holzfäller bauen', typ: 'holzfaeller', fertig: steht('holzfaeller'), plaetze: [3, 4, 2, 5, 6, 7, 8, 9, 10, 11, 12],
      satz: 'Jetzt Holz. Weiter unten trägt es sich kürzer.', wahl: 'Den Holzfäller. Darunter steht, wie weit es zum Hafen ist.',
      mehr: 'Jede Ware wird zu Fuß zum Hafen getragen. Je höher der Betrieb steht, desto länger dauert das.' },
    { titel: 'Wohnhaus bauen', typ: 'haus', fertig: steht('haus'), plaetze: [2, 5, 4, 3, 6, 7, 8, 9, 10, 11, 12, 1, 0],
      satz: 'Alle vier haben zu tun. Für mehr Hände brauchst du ein Haus.', wahl: 'Ein Wohnhaus. Leute ziehen ein, solange es Fisch gibt.',
      mehr: 'Fischerei und Holzfäller brauchen je zwei Leute. Mit dem Wohnhaus kommen vier dazu, genug für zwei weitere Betriebe.' },
    { titel: 'Holz sammeln', fertig: (s) => vorrat(s) >= HOLZ_ZIEL, mehr: `Oben stehen die Waren der Insel. Ein Pfeil nach oben heißt, der Vorrat wächst. Für die erste Überfahrt brauchst du ${HOLZ_ZIEL} Holz.` },
  ] },
};

// Liefert null ohne Führung, { fertig: true } am Kapitelende, sonst
// { kapitel, nr, von, titel, mehr, satz, ziel }. ziel ist das data-a des Knopfs, der einen Rahmen bekommt.
export function lehre(s, { ansicht, blatt = null, tempo = 1 }) {
  const k = KAPITEL[s.lehre?.kapitel];
  if (!k) return null;
  const n = s.inseln.witthall.besiedelt ? -1 : k.schritte.findIndex((x) => !x.fertig(s)); // wer schon übersetzt, braucht Kapitel 1 nicht mehr
  if (n < 0) return { fertig: true };
  const x = k.schritte[n];
  return { kapitel: s.lehre.kapitel, nr: n + 1, von: k.schritte.length, titel: x.titel, mehr: x.mehr, ...(x.typ ? bauen(s, x, ansicht, blatt, tempo) : n ? sammeln(s, ansicht, blatt, tempo) : heim(ansicht, blatt)) };
}

function heim(ansicht, blatt) {
  if (blatt) return { satz: '', ziel: 'zu' };
  return ansicht === 'karte' ? { satz: 'Das da oben ist Tannhorn. Tipp drauf.', ziel: `insel:${HEIMAT}` } : { satz: 'Erst einmal nach Tannhorn. Tipp unten drauf.', ziel: `geh:${HEIMAT}` };
}
const WEITER = { satz: 'Die Zeit steht still. Tipp oben auf II.', ziel: 'tempo' };

function sammeln(s, ansicht, blatt, tempo) {
  if (blatt) return { satz: '', ziel: 'zu' };
  if (!tempo) return WEITER;
  if (tempo === 1) return { satz: `Für die Überfahrt brauchst du ${HOLZ_ZIEL} Holz. Zu langsam? Tipp auf 1×.`, ziel: 'tempo' };
  if (ansicht !== HEIMAT) return heim(ansicht, blatt);
  return { satz: `Gleich reicht es für die Überfahrt: ${vorrat(s)} von ${HOLZ_ZIEL} Holz.`, ziel: 'gut:holz' };
}

function bauen(s, x, ansicht, blatt, tempo) {
  const i = s.inseln[HEIMAT], kosten = D.GEBAEUDE[x.typ].kosten, frei = x.plaetze.find((n) => !i.plaetze[n]);
  if (blatt) {
    if (blatt.art === 'platz' && blatt.insel === HEIMAT) {
      if (M.baubar(s, HEIMAT, blatt.n, x.typ).ok) return { satz: x.wahl, ziel: `baue:${blatt.n}:${x.typ}` };
      if (frei === undefined && x.plaetze.includes(blatt.n)) return { satz: 'Abreißen kostet nichts, das Material kommt zurück.', ziel: `abriss:${blatt.n}` };
    }
    return { satz: '', ziel: 'zu' };
  }
  if (ansicht !== HEIMAT) return heim(ansicht, blatt);
  if (frei === undefined) return { satz: `Kein Platz mehr für ${x.typ === 'fischerei' ? 'die Fischerei' : x.typ === 'haus' ? 'ein Haus' : 'den Holzfäller'}. Reiß dafür etwas ab.`, ziel: `platz:${x.plaetze[0]}` };
  if (!M.reicht(i.lager, kosten)) {
    if (!tempo) return WEITER;
    return { satz: steht('holzfaeller')(s) ? 'Dafür fehlt noch Holz. Der Holzfäller ist schon dabei.' : 'Dafür fehlt Holz. Warte kurz, das Meer schwemmt welches an.', ziel: 'gut:holz' };
  }
  return { satz: x.satz, ziel: `platz:${frei}` };
}
