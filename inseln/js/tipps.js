// Gesches Tipps: Jeder kommt einmal, und zwar dann, wenn er im Spiel gerade passt. Läuft auch in Node (siehe tests/inseln-tipps.test.js).
import * as D from './daten.js';
import * as M from './modell.js';

const ABSTAND = 60; // Sekunden Inselzeit zwischen zwei Tipps
const prozent = (w) => `${Math.round(w * 100)} %`;

// Erster Bauplatz auf einer besiedelten Insel, für den die Prüfung stimmt, als Knopf zum Hinsehen
function suche(s, pruefe) {
  for (const id of M.besiedelt(s)) for (let n = 0; n < D.PLAETZE.length; n++) if (pruefe(s.inseln[id], n, id)) return `sieh:${id}:${n}`;
  return null;
}

// wo(s) gibt null zurück, solange der Tipp nicht passt, sonst das data-a des Knopfs, der dorthin führt ('' = kein Knopf).
// Die Reihenfolge entscheidet, wenn mehrere passen: Was gerade drückt oder schnell vorbeigeht, steht oben.
export const TIPPS = [
  { id: 'winter', titel: 'Der erste Winter', wo: (s) => (M.jahreszeit(s) === 3 ? '' : null),
    text: ['Im Winter ruhen die Kornfelder, und alle Bewohner heizen mit Holz.', 'Fehlt das Holz, sinkt die Stimmung, und dann arbeiten alle langsamer. Achte auf den Holzvorrat jeder Insel.'] },
  { id: 'herbst', titel: 'Herbst ist Sturmzeit', wo: (s) => (M.jahreszeit(s) === 2 ? '' : null),
    text: ['Einmal im Herbst kommt ein Sturm auf. Wer währenddessen ablegt, braucht deutlich länger.', 'Danach kommt der Winter. Jetzt ist die Zeit, um Holz und Korn zu sammeln.'] },
  { id: 'warnung', titel: 'Da fehlt etwas', wo: (s) => (M.besiedelt(s).some((id) => M.warnungen(s, id).length) ? 'geh:karte' : null),
    text: ['Hat eine Insel ein Problem, steht es auf der Seekarte neben ihr. Tippst du die Warnung an, landest du direkt dort.', 'Mangel kostet nur Zeit. Weg zieht hier niemand.'] },
  { id: 'voll', titel: 'Das Lager ist voll', wo: (s) => suche(s, (i, n) => i.plaetze[n]?.halt === 'voll'),
    text: [`Ohne Lagerhaus passen ${D.LAGER_BASIS} von jeder Ware auf eine Insel. Ist es voll, steht der Betrieb still.`, 'Bring etwas mit dem Schiff weg oder bau ein Lagerhaus am Hafen oder Unterhang.'] },
  { id: 'wind', titel: 'Der Wind hat gedreht', wo: (s) => (s.schiff.auto && !s.nachBedarf && M.besiedelt(s).length > 2 && M.rundzeit(s) - M.rundzeit(s, -s.schiff.richtung) >= 5 ? 'fahrplan' : null),
    text: ['Gegen den Wind muss das Schiff kreuzen. Deshalb ist je nach Wind mal die eine, mal die andere Runde kürzer.', 'Die Fahrtrichtung wählst du im Fahrplan, auf der Seekarte geht es auch über „Wenden“.'] },
  { id: 'meisterei', titel: 'Ein Fahrplan, der mitdenkt', wo: (s) => { // Mangel trotz Fahrplan, und das Material liegt irgendwo bereit
    if (!s.schiff.auto || s.meisterei || !M.besiedelt(s).some((id) => M.warnungen(s, id).some((w) => w.art !== 'still'))) return null;
    const id = M.besiedelt(s).find((x) => M.meistereiBaubar(s, x).ok); return id ? `kontor:${id}` : null;
  },
  text: ['Das Schiff fährt nach Plan, und trotzdem fehlt irgendwo etwas? Bau ein Kontor zur Hafenmeisterei aus.', 'Dann schaue ich in alle Lager und lade, was am dringendsten gebraucht wird. Dreht der Wind, lasse ich wenden.'] },
  { id: 'handwerker', titel: 'Handwerker anlocken', wo: (s) => suche(s, (i, n) => i.plaetze[n]?.typ === 'haus' && i.plaetze[n].stufe === 1 && i.plaetze[n].leute >= D.HAUS_PLATZ[1] && i.lager.wolle >= 2),
    text: [`Ein volles Fischerhaus kannst du zum Handwerkerhaus ausbauen. Dann wohnen dort ${D.HAUS_PLATZ[2]} Handwerker, und die können backen.`, 'Dafür fischen und fällen sie nicht mehr. Außerdem wollen sie neben Fisch auch Wolle und Brot.'] },
  { id: 'ruf', titel: 'Deine Insel hat einen Ruf', wo: (s) => suche(s, (i, n) => M.ruf(i) && i.plaetze[n]?.typ === M.ruf(i)),
    text: [`Ab ${D.RUF.ab} gleichen Betrieben macht sich eine Insel einen Namen. Dann arbeiten diese Betriebe ${prozent(D.RUF.plus)} schneller.`, 'Es zählt nur der häufigste Betrieb. Welcher das ist, steht im Kontor der Insel.'] },
  { id: 'nachbarn', titel: 'Gute Nachbarn helfen sich', wo: (s) => suche(s, (i, n, id) => !i.plaetze[n] && M.nachbarn(n).some((k) => {
    const mit = D.NACHBARN[i.plaetze[k]?.typ]?.mit; // freier Platz neben einem Betrieb, der dort noch einen Helfer gebrauchen kann
    return mit && mit !== 'frei' && !M.helfer(i, k).length && M.baubar(s, id, n, mit).ok;
  })),
  text: ['Manche Betriebe arbeiten schneller, wenn direkt daneben auf derselben Höhe das Passende steht.',
    ...Object.entries(D.NACHBARN).map(([typ, r]) => `${D.GEBAEUDE[typ].name} neben ${r.mit === 'frei' ? 'freiem Platz' : D.GEBAEUDE[r.mit].name}: +${prozent(r.plus)}`)], stichpunkte: true },
];
export const tippMit = (id) => TIPPS.find((t) => t.id === id);

// Der nächste fällige Tipp oder null. Wer ihn zeigt, ruft danach merke() auf.
export function faellig(s) {
  if (!s.tipps.an || s.lehre || s.t < s.tipps.naechster) return null;
  return TIPPS.find((t) => !s.tipps.gesehen.includes(t.id) && t.wo(s) !== null) || null;
}
export function merke(s, id) { s.tipps.gesehen.push(id); s.tipps.naechster = s.t + ABSTAND; }
// Zum Nachschlagen: die schon gezeigten, ohne Tipps einfach alle
export const nachlesbar = (s) => TIPPS.filter((t) => !s.tipps.an || s.tipps.gesehen.includes(t.id));
export const nochOffen = (s) => TIPPS.length - nachlesbar(s).length;
