// Spielregeln ohne Oberfläche. Jede Aktion verändert den Zustand S und liefert
// eine Liste von Ereignissen: {sag}, {zeig}, {ton}, {geh}, {ende}.
import { AKTION, GIB, KOMBI } from './handlung.js';

export const PAROLE = 'MAMMUT', VERSATZ = 7, MELODIE = [3, 1, 4, 4, 2];
export const KAMMERCODE = '2814', KOFFERCODE = '159', TAPETENBAHN = 3;
export const AHNEN = ['leopold', 'lola', 'horst', 'uwe', 'nils'];
export const FRAGEN = ['Sieht die Türen', 'Kam an das Eis', 'Hatte ein Motiv'];
// Die Verdachtstafel verrät nichts: Eine Frage erscheint erst mit dem Hinweis, der sie aufwirft.
export const fragen = S => [
  S.f.tagebuch || S.f.gelaeutet || S.gefragt.includes('m3') || S.gefragt.includes('i4'),
  S.f.wasser,
  true,
].flatMap((da, i) => da ? [i] : []);
// Aus jeder Antwort landet etwas im Notizbuch, auch Belangloses: die mit * markierten Sätze, sonst der erste.
export const gemerkt = zeilen => { const m = zeilen.filter(z => z[1][0] === '*'); return m.length ? m : zeilen.filter(z => z[0] !== 'jetzt').slice(0, 1); };
export const TAETERIN = 'gerda';

export const geheim = (t, n = VERSATZ) => [...t].map(c => String.fromCharCode((c.charCodeAt(0) - 65 + n + 26) % 26 + 65)).join('');

export const TAGEBUCH = [
  'Im Flur vergeht keine Zeit. Wer hier hinfällt, steht irgendwann wieder auf. Hoffe ich.',
  'Eine Tür sieht nur, wer etwas aus fremder Zeit am Körper trägt. Alle anderen sehen eine Wand. Im Flur gibt es keine eigene Zeit. Wer von draußen kommt, trägt schon die Gegenwart am Leib.',
  'Die Standuhr darf nie richtig gehen. Sonst wird überall Montag und das Haus fällt zusammen. Notfalls halte ich sie an.',
  'Jemand schickt Zettel durch den Speiseaufzug. Heute roch einer nach Vanille. Oben kommt Gold zurück. Wer bekommt es?',
  'Sie hat geweint. Ich habe keinen Schlaf mehr. Zeiger und Pendel sind verteilt. Es bleibt nur ein Handgriff an der alten Uhr.',
];
export const woerter = s => s.replace(/[.,?!]/g, '').split(' ');
const BOTSCHAFT = [[4, 'Heute'], [3, 'halte'], [1, 'ich'], [3, 'Die'], [5, 'Uhr'], [3, 'an'], [5, 'Sie'], [4, 'bekommt'], [5, 'keinen'], [3, 'Montag']];
export const BUCHCODE = BOTSCHAFT.map(([s, w]) => [s, woerter(TAGEBUCH[s - 1]).indexOf(w) + 1]);

export const ORTE = {
  flur: 'Flur', kueche: 'Küche', herren: 'Herrenzimmer', wohn: 'Wohnzimmer', musik: 'Musikzimmer',
  kind: 'Kinderzimmer', draussen: 'Draußen', labor: 'Labor', kammer: 'Hausmeisterkammer',
};
export const JAHR = { flur: 'keine Zeit', kueche: 'Sonntag, 14.9.1958', herren: '1893', wohn: '1977', musik: '1926', kind: '1989', draussen: 'vor 16.000 Jahren', labor: '2061', kammer: 'keine Zeit' };
export const PERSONEN = { leopold: 'Leopold', lola: 'Lola Lametta', gerda: 'Gerda', uwe: 'Uwe „Saturn“', ilvy: 'Dr. Ilvy', nils: 'Nils' };

export function neu(modus = 'leicht') {
  return { v: 1, modus, raum: 'flur', inv: [], fotos: [], f: {}, orte: { flur: 'bekannt', kueche: 'umriss', herren: 'umriss', wohn: 'umriss' },
    getroffen: [], gehoert: [], gefragt: [], notizen: [], tafel: {}, tipps: {}, sued: false, verlauf: [], rahmen: [null, null, null, null, null], zuege: 0 };
}

export const hat = (S, i) => S.inv.includes(i);
export const offen = (S, r) => ['flur', 'kueche', 'herren', 'wohn'].includes(r) || !!S.f['auf_' + r];

export function kontext(S) {
  const out = [];
  const z = {
    out,
    sag(wer, text, merke) {
      out.push({ sag: [wer, text] });
      if (merke && !S.gehoert.some(g => g.text === text)) S.gehoert.push({ wer, text, ort: S.raum });
      return z;
    },
    ich: t => z.sag('jetzt', t),
    zeig: (was, x) => (out.push({ zeig: was, x }), z),
    ton: t => (out.push({ ton: t }), z),
    nimm(i) { if (!S.inv.includes(i)) S.inv.push(i); out.push({ ton: 'nimm' }); return z; },
    weg(i) { S.inv = S.inv.filter(x => x !== i); return z; },
    foto(p) { if (!S.fotos.includes(p)) S.fotos.push(p); out.push({ ton: 'nimm' }); return z; },
    oeffne(r, klang = 'tuer') { S.f['auf_' + r] = true; S.orte[r] = S.orte[r] === 'bekannt' ? 'bekannt' : 'umriss'; out.push({ ton: klang }); return z; },
    geh(r) { betritt(S, r); out.push({ geh: r }); return z; },
    bemerke(r) { S.orte[r] ||= 'umriss'; return z; },
  };
  return z;
}

const SUED = ['kind', 'labor', 'kammer'];
export function umdrehen(S) { S.sued = !S.sued; }

const BEWOHNER = { kueche: 'gerda', herren: 'leopold', wohn: 'uwe', musik: 'lola', kind: 'nils', labor: 'ilvy' };
function betritt(S, r) {
  // Zurück im Flur steht man vor der Tür, aus der man kommt
  if (r === 'flur' && S.raum !== 'flur') S.sued = SUED.includes(S.raum);
  S.raum = r; S.orte[r] = 'bekannt';
  const p = BEWOHNER[r];
  if (p && !S.getroffen.includes(p)) S.getroffen.push(p);
}

export function reise(S, r) {
  if (!offen(S, r) || S.orte[r] !== 'bekannt' && !['kueche', 'herren', 'wohn'].includes(r)) return false;
  betritt(S, r); return true;
}

export const verben = id => Object.keys(AKTION[id] || {});

export function tu(S, id, verb) {
  const z = kontext(S), a = AKTION[id]?.[verb];
  S.zuege++;
  if (a) a(S, z); else z.ich('Das bringt mich nicht weiter.');
  return z.out;
}

const DANEBEN = ['Passt nicht. Andersherum auch nicht.', 'Das müsste ich hinterher im Bericht erklären. Lieber nicht.', 'Ich notiere: hat nicht funktioniert.', 'Irgendwo im Haus kichert ein Kuckuck.'];

export function gib(S, item, ziel) {
  const z = kontext(S), g = GIB[item]?.[ziel];
  S.zuege++;
  if (!hat(S, item)) return z.out;
  if (g) g(S, z); else z.ich(DANEBEN[S.zuege % DANEBEN.length]);
  return z.out;
}

export function kombiniere(S, a, b) {
  const z = kontext(S), k = KOMBI[[a, b].sort().join('+')];
  S.zuege++;
  if (hat(S, a) && hat(S, b) && k) k(S, z); else z.ich('Die beiden Sachen gehören nicht zusammen.');
  return z.out;
}

// --- Rätseleingaben aus den Nahaufnahmen. Jede liefert {ok, out}. ---
const antwort = (S, ok, ja, nein) => { const z = kontext(S); (ok ? ja : nein)(z); return { ok, out: z.out }; };

export const RAETSEL = {
  klingel: (S, folge) => antwort(S, folge.join() === MELODIE.join(),
    z => z.oeffne('musik').ich('Fünf Züge, fünf Töne. Die Tür verbeugt sich ein wenig und geht auf.'),
    z => z.ich('Die Tür räuspert sich. Falsche Melodie.')),
  parole: (S, t) => antwort(S, t.trim().toUpperCase() === PAROLE,
    z => z.weg('scheibe').oeffne('kind').sag('nils', 'Okay, reinkommen. Aber Schuhe aus. Oder an. Mir doch egal, ich hab Hausarrest.'),
    z => z.sag('nils', 'Falsch! Einbrecher sagen immer was Falsches.')),
  tapete: (S, n) => antwort(S, n === TAPETENBAHN,
    z => { S.f.tapete = true; z.bemerke('draussen').ton('riss').ich('Das Muster steht hier auf dem Kopf. Dahinter: eine Tür. Ohne Klinke, dafür mit Eisblumen.'); },
    z => z.ich('Klingt massiv, und das Muster stimmt. Hier ist nur Wand.')),
  ahnen: (S, r) => antwort(S, r.join() === AHNEN.join(),
    z => { S.rahmen = [...r]; z.oeffne('labor').ich('Das ist alles eine Familie: Vater, Tochter, Sohn, Enkel, Urenkel. Sie wohnen Tür an Tür und wissen nichts voneinander. Der letzte Rahmen bleibt leer. Die Tür daneben surrt.'); },
    z => z.ich('Die Rahmen hängen sofort wieder schief. So stammt hier niemand von niemandem ab.')),
  kammer: (S, c) => antwort(S, c === KAMMERCODE,
    z => z.weg('skizze_o').weg('skizze_u').oeffne('kammer', 'schloss').ich('Klick. Korks Kammer. Es riecht nach Maschinenöl und kaltem Kaffee.'),
    z => z.ich('Das Schloss rührt sich nicht.')),
  koffer: (S, c) => antwort(S, c === KOFFERCODE,
    z => { S.f.koffer = true; z.ton('schloss').nimm('brief').ich('Der fünfzehnte neunte. Montag. Der Koffer springt auf.')
      .sag('', 'Goldmark aus dem Kaiserreich, blank wie frisch geprägt. Ein Reisekleid, Schnitt fünfziger Jahre. Eine Kinderzeichnung: „Mama, Papa Horst und Uwe“. Und ein Brief: „Für Uwe“.', true)
      .ich('Hier will jemand verreisen, und zwar in einen Montag.'); },
    z => z.ich('Die Rädchen drehen sich, sonst nichts.')),
  platte: (S, u) => antwort(S, u === 78,
    z => { S.f.lola_alibi = true; z.weg('platte').ton('dreizehn').sag('lola', '♪ Ich bin von Kopf bis Fuß auf Pause eingestellt … ♪')
      .sag('', 'Hinter dem Gesang schlägt eine Uhr. Dreizehnmal. Lola singt weiter, ohne Luft zu holen.', true)
      .ich('Um dreizehn Uhr stand Lola also am Aufnahmetrichter. Ein Alibi zum Auflegen hatte ich auch noch nie.'); },
    z => z.ton('leier').sag('uwe', u === 33 ? 'Klingt wie unser Bulli am Berg. Zu langsam, Mann.' : 'Besser. Aber immer noch zu langsam, die Dame klingt ja wie ein Kerl.')),
  spiegel: (S, h) => antwort(S, h === 1,
    z => { S.f.ilvy_alibi = true; z.ich('Im Spiegel ist alles verkehrt herum. Die Uhr stand auf eins.')
      .sag('nils', 'Ja, und dann hat es dreizehnmal geschlagen! Tante Ilvy saß die ganze Zeit neben mir. Bruchrechnen.', true); },
    z => z.ich('Moment. Das ist ein Spiegel, da steht die Uhr seitenverkehrt.')),
  probe: (S, n) => antwort(S, n === 'eis_d',
    z => { S.f.wasser = true; z.sag('ilvy', 'Treffer. Das Wasser aus dem Flur ist sechzehntausend Jahre alt. Und dieses Haar stammt von einem Mammut, nicht von einer Ziege.', true)
      .ich('Die Tatwaffe war ein Eisblock aus der Eiszeit. Sie ist einfach geschmolzen.'); },
    z => z.sag('ilvy', 'Nein. Die Linien passen nicht.')),
  buch: S => antwort(S, true, z => { S.f.flieger = true; z.weg('flieger');
    z.sag('', '„Heute halte ich die Uhr an. Sie bekommt keinen Montag.“', true).ich('Kork wollte die Türen für immer schließen. Und irgendeine „Sie“ hatte etwas dagegen.'); }),
  idee: (S, i) => antwort(S, i === 'filter',
    z => { S.f.idee = true; z.nimm('ideenbrief').sag('leopold', 'Kaffee durch Löschpapier! Mein Vetter wird mich auslachen, und ich werde reich! Hier, nehmen Sie den letzten Brief meiner Muse. Ich habe ja jetzt Sie.'); },
    z => z.sag('leopold', 'Das hat mein Vetter längst im Salon stehen. Etwas NEUES, Fräulein!')),
};

// Die gleichen 14 Abschlüsse zählen im Notizbuch, beim Verdacht und an der Uhr.
// Bestehende Spielstände enthalten die Merkmale schon, auch für frühere Nebenrätsel.
export const GRUPPEN = [
  ['Die Türen des Hauses', ['musik', 'kind', 'draussen', 'labor', 'kammer']],
  ['Die Tat und die Tatwaffe', ['glocke', 'wasser', 'rot']],
  ['Alibis und Motiv', ['koffer', 'platte', 'ball', 'muse', 'flieger']],
  ['Die Standuhr', ['uhr']],
];
const raetselIds = GRUPPEN.flatMap(([, ids]) => ids);
const merkmale = {
  musik: 'auf_musik', kind: 'auf_kind', draussen: 'auf_draussen', labor: 'auf_labor', kammer: 'auf_kammer',
  glocke: 'gelaeutet', wasser: 'wasser', rot: 'handschuh', koffer: 'koffer', platte: 'lola_alibi',
  ball: 'ilvy_alibi', muse: 'schrift', flieger: 'flieger', uhr: 'uhr',
};
export const ANZAHL = raetselIds.length;
export const geloest = (S, id) => !!S.f[merkmale[id]];
export const fortschritt = S => raetselIds.filter(id => geloest(S, id)).length;
export const vollstaendig = S => fortschritt(S) === ANZAHL;
export const tippLimit = S => S.modus === 'schwer' ? 1 : 3;

// Ein leerer Name hebt den Verdacht auf. Nur ein echter Wechsel zählt.
export function vormerken(S, person) {
  if (person !== '' && (!Object.hasOwn(PERSONEN, person) || !S.getroffen.includes(person))) return false;
  if ((S.verlauf.at(-1)?.person ?? '') === person) return false;
  S.verlauf.push({ person, stand: fortschritt(S) });
  return true;
}

export function bilanz(S) {
  const letzter = S.verlauf.at(-1);
  if (!letzter?.person) return { art: 'offen' };
  if (letzter.person !== TAETERIN) return { art: 'anders', person: letzter.person };
  return { art: 'richtig', stand: letzter.stand };
}

// Alte oder beschädigte Spielstände führen nie in einen kaputten Zustand.
export function lade(text) {
  try {
    const d = JSON.parse(text), S = neu();
    if (!d || d.v !== 1 || !ORTE[d.raum]) return null;
    for (const k of Object.keys(S)) if (d[k] !== undefined && typeof d[k] === typeof S[k] && Array.isArray(d[k]) === Array.isArray(S[k])) S[k] = d[k];
    S.verlauf = S.verlauf.filter(e => e && (e.person === '' || (Object.hasOwn(PERSONEN, e.person) && S.getroffen.includes(e.person))) &&
      Number.isInteger(e.stand) && e.stand >= 0 && e.stand <= fortschritt(S));
    return S;
  } catch { return null; }
}
