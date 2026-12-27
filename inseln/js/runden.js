// Prototyp: Was eine Runde von der anderen unterscheidet. Drei Bausteine, einzeln oder zusammen einschaltbar:
//   a = Eigenheiten der Inseln, b = Besuch am Kai, c = großes Ziel zur Wahl
// Ohne Baustein (s.runde = null) läuft das Spiel genau wie bisher. Läuft auch in Node (siehe tests/inseln-runden.test.js).
import * as D from './daten.js';
import * as M from './modell.js';

// ---------- a: Eigenheiten ----------
// plus wirkt wie ein Nachbar auf jeden Betrieb dieser Art, start liegt beim Gründen (auf Tannhorn zu Beginn) im Lager
export const EIGENHEITEN = {
  tannhorn: {
    hochwald: { name: 'Alter Hochwald', text: 'Dicke Stämme, aber die Heringe machen einen Bogen.', plus: { holzfaeller: 0.4, fischerei: -0.2 } },
    heringe: { name: 'Heringsjahr', text: 'Die Netze reißen fast. Der Wald ist dafür dünn.', plus: { fischerei: 0.5, holzfaeller: -0.15 } },
    windbruch: { name: 'Windbruch', text: 'Ein Sturm hat schon Holz gefällt. Der Rest wächst langsam nach.', plus: { holzfaeller: -0.15 }, start: { holz: 12 } },
  },
  witthall: {
    kreide: { name: 'Weiche Kreide', text: 'Stein bricht hier fast von allein. Gras wächst kaum.', plus: { steinbruch: 0.4, schaeferei: -0.2 } },
    bergwiesen: { name: 'Fette Bergwiesen', text: 'Runde Schafe, harter Fels.', plus: { schaeferei: 0.4, steinbruch: -0.2 } },
    ruine: { name: 'Alte Ruine', text: 'Jemand hat hier schon gebaut. Die Steine liegen noch da.', plus: {}, start: { stein: 15 } },
  },
  halmerau: {
    sonnenhang: { name: 'Sonnenhang', text: 'Hier wächst Korn sogar im Winter, nur etwas langsamer.', plus: { kornfeld: -0.1 }, ohneWinterruhe: true },
    backofen: { name: 'Uralter Backofen', text: 'Bäckereien backen hier viel schneller.', plus: { baeckerei: 0.35 } },
    marsch: { name: 'Fette Marsch', text: 'Riesige Ernten, dafür fischt es sich schlecht im Schlick.', plus: { kornfeld: 0.4, fischerei: -0.25 } },
  },
};
export const eigenheit = (i) => (i.eigen ? Object.values(EIGENHEITEN).find((x) => x[i.eigen])?.[i.eigen] : null) || null;

// ---------- c: große Ziele ----------
const alle = (s) => Object.values(s.inseln);
const zahl = (s, typ) => alle(s).reduce((n, i) => n + i.plaetze.filter((b) => b?.typ === typ).length, 0);
const froh = (s) => D.INSEL_IDS.every((id) => s.inseln[id].besiedelt && M.lage(s, id).fischer + M.lage(s, id).meister >= 8 && M.stimmung(s, id) > 0.8);
const FEST_LEUTE = 45;
export const ZIELE = {
  leuchtturm: { name: 'Der Leuchtturm', text: 'Viele Handwerker, viel Stein. Ein Licht für alle drei Küsten.', etappen: [
    { titel: 'Baue ein Lagerhaus', tipp: 'Für den Leuchtturm müssen je 50 Holz und Stein auf einer Insel liegen. Ohne Lagerhaus passen nur 40.', fertig: (s) => zahl(s, 'lager') > 0 },
    { titel: 'Gewinne 12 Handwerker', tipp: 'Zwei Handwerkerhäuser reichen. Sie brauchen Fisch, Wolle und Brot.', fertig: (s) => M.meisterGesamt(s) >= 12 },
    { titel: 'Baue den Leuchtturm', tipp: 'Auf einem Gipfel: je 50 Holz und Stein, je 30 Brot und Wolle, dazu 18 Handwerker im ganzen Reich.', fertig: (s) => s.gewonnen > 0 },
  ], ende: 'Das Licht brennt. Man sieht es von allen drei Küsten.' },
  fest: { name: 'Das Inselfest', text: 'Volle Häuser, volle Bäuche. Alle drei Inseln sollen feiern.', knopf: 'Das Fest ausrichten', kosten: { fisch: 30, brot: 30, wolle: 20 }, etappen: [
    { titel: 'Mach alle drei Inseln froh', tipp: 'Auf jeder Insel mindestens 8 Leute und ein lachendes Gesicht auf der Seekarte.', fertig: froh },
    { titel: `Hol ${FEST_LEUTE} Leute auf die Inseln`, tipp: 'Mehr Wohnhäuser, mehr Fisch. In Handwerkerhäusern wohnen sechs statt vier.', fertig: (s) => M.leuteGesamt(s) >= FEST_LEUTE },
    { titel: 'Richte das Fest aus', tipp: 'Im Kontor der Insel, auf der gefeiert wird. Dort müssen 30 Fisch, 30 Brot und 20 Wolle liegen.', fertig: (s) => s.gewonnen > 0 },
  ], darf: (s) => (M.leuteGesamt(s) < FEST_LEUTE ? `Erst ${M.leuteGesamt(s)} von ${FEST_LEUTE} Gästen.` : ''), ende: 'Bis zum Morgen wurde getanzt. Gesche auch, aber das hat angeblich niemand gesehen.' },
  fahrt: { name: 'Die weite Fahrt', text: 'Ein großes Schiff und volle Vorräte. Was liegt hinter dem Horizont?', knopf: 'In See stechen', kosten: { holz: 30, fisch: 30, brot: 30 }, etappen: [
    { titel: 'Bau das Schiff zur Kogge aus', tipp: 'Im Kontor der Insel, vor der es liegt: 30 Holz und 20 Stein.', fertig: (s) => s.schiff.ausbau > 1 },
    { titel: 'Bau das Schiff zum Dreimaster aus', tipp: 'Noch einmal im Kontor: 40 Holz, 30 Stein und 20 Wolle.', fertig: (s) => s.schiff.ausbau > 2 },
    { titel: 'Stich in See', tipp: 'Lege 30 Holz, 30 Fisch und 30 Brot auf eine Insel. Liegt das Schiff dort, geht es im Kontor los.', fertig: (s) => s.gewonnen > 0 },
  ], darf: (s, id) => (s.schiff.ausbau < 3 ? 'Dafür braucht es den Dreimaster.' : s.schiff.ort !== id ? 'Dafür muss das Schiff hier im Hafen liegen.' : ''), ende: 'Nach Tagen auf See kam eine vierte Küste in Sicht. Aber das ist eine andere Geschichte.' },
};
const WAHL = { titel: 'Such dir ein großes Ziel aus', tipp: '', fertig: (s) => !!s.runde.ziel, wahl: true };
export function auftraege(s) { // nach dem Fahrplan wird gewählt, am Ende stehen die Etappen des Ziels
  const a = M.AUFTRAEGE;
  if (!s.runde?.ziele) return a;
  return [...a.slice(0, 9), WAHL, ...a.slice(9, -1), ...(s.runde.ziel ? ZIELE[s.runde.ziel].etappen : [])];
}
export const zielAufKontor = (s) => (s.runde?.ziel && ZIELE[s.runde.ziel].kosten ? ZIELE[s.runde.ziel] : null);
export function zielReif(s, id) {
  const z = zielAufKontor(s), { lager } = s.inseln[id];
  if (!z || s.gewonnen) return { ok: false, grund: 'Das ist schon geschafft.' };
  const grund = z.darf(s, id) || (M.reicht(lager, z.kosten) ? '' : `Es fehlen ${M.fehlt(lager, z.kosten)}.`);
  return { ok: !grund, grund };
}
export function erreiche(s, id) {
  const r = zielReif(s, id);
  if (r.ok) { M.zahle(s.inseln[id].lager, zielAufKontor(s).kosten); s.gewonnen = s.t || 1; }
  return r;
}

// ---------- b: Besuch am Kai ----------
// Ein Besuch wird beim Eintreffen festgelegt und als reine Daten gespeichert: { wer, insel, text, wahl: [{ text, nimmt, gibt, ... }] }
// Wirkungen: gibt (Waren), gaeste (Leute ziehen ein), schub ({ typ, plus, rest }), wind (Fahrplan bekommt Rückenwind), froh
const PAUSE = [100, 60]; // Sekunden bis zum nächsten Besuch: mindestens, dazu zufällig bis zu
const BLEIBT = 150;
const meiste = (l, ohne = []) => D.GUT_IDS.filter((g) => !ohne.includes(g)).reduce((a, b) => (l[b] > l[a] ? b : a));
const wenigste = (l, ohne = []) => D.GUT_IDS.filter((g) => g !== 'korn' && !ohne.includes(g)).reduce((a, b) => (l[b] < l[a] ? b : a));
const name = (g) => D.GUETER[g].name;
export const BESUCHE = {
  haendlerin: (s, id, i) => {
    const viel = meiste(i.lager), a = wenigste(i.lager, [viel]), b = wenigste(i.lager, [viel, a]);
    return i.lager[viel] < 12 ? null : { wer: 'Eine Händlerin', text: `„Von ${name(viel)} habt ihr ja reichlich. Tauschen wir?“`,
      wahl: [{ text: `Gegen ${name(a)}`, nimmt: { [viel]: 12 }, gibt: { [a]: 10 } }, { text: `Gegen ${name(b)}`, nimmt: { [viel]: 12 }, gibt: { [b]: 10 } }] };
  },
  gerettete: (s, id, i) => {
    const frei = i.plaetze.reduce((n, b) => n + (b?.typ === 'haus' ? D.HAUS_PLATZ[b.stufe] - b.leute : 0), 0);
    return i.lager.fisch < 6 ? null : { wer: 'Schiffbrüchige', text: '„Unser Boot ist hin. Habt ihr Platz für uns, oder etwas Holz für ein neues?“',
      wahl: [frei >= 2 ? { text: 'Bleibt doch bei uns', nimmt: { fisch: 6 }, gaeste: Math.min(4, frei) } : { text: 'Esst euch erst satt', nimmt: { fisch: 6 }, gibt: { wolle: 5 } }, { text: 'Hier ist Holz', nimmt: { holz: 8 }, gibt: { stein: 12 } }] };
  },
  geselle: (s, id, i) => {
    const typen = [...new Set(i.plaetze.filter((b) => b && D.GEBAEUDE[b.typ].zeit).map((b) => b.typ))].slice(0, 2);
    return typen.length < 2 ? null : { wer: 'Ein Wandergeselle', text: '„Drei Minuten fasse ich mit an. Für einen Teller Fisch. Wo?“',
      wahl: typen.map((typ) => ({ text: `${D.GEBAEUDE[typ].name}: +60 %`, nimmt: { fisch: 4 }, schub: { typ, plus: 0.6, rest: 180 } })) };
  },
  musikanten: (s, id, i) => (i.lager.fisch < 8 ? null : { wer: 'Musikanten', text: '„Wir spielen auf! Oder sollen wir lieber den Wind herbeisingen?“',
    wahl: [{ text: 'Spielt zum Tanz', nimmt: { fisch: 8 }, froh: 120 }, { text: 'Singt dem Wind', nimmt: { fisch: 5 }, wind: true }] }),
  baumeisterin: (s, id, i) => (i.lager.holz < 10 ? null : { wer: 'Eine Baumeisterin', text: `„Ich habe Steine übrig, und Wolle auch. Holz fehlt mir.“`,
    wahl: [{ text: 'Steine, bitte', nimmt: { holz: 10 }, gibt: { stein: 12 } }, { text: 'Lieber Wolle', nimmt: { holz: 10 }, gibt: { wolle: 9 } }] }),
};
function empfange(s, melde) {
  const b = s.runde.besuch, inseln = M.besiedelt(s), offen = [];
  for (const art in BESUCHE) if (!b.zuletzt.includes(art)) for (const id of inseln) { const v = BESUCHE[art](s, id, s.inseln[id]); if (v) offen.push({ art, insel: id, ...v }); }
  if (!offen.length) { b.in = 20; return; }
  b.da = { ...offen[Math.floor(M.zufall(s) * offen.length)], rest: BLEIBT };
  b.zuletzt = [...b.zuletzt, b.da.art].slice(-2);
  melde('besuch', b.da.insel);
}
const naechster = (s) => { s.runde.besuch.da = null; s.runde.besuch.in = PAUSE[0] + M.zufall(s) * PAUSE[1]; };
export function antworte(s, k) { // k < 0 heißt: freundlich weiterschicken
  const v = s.runde?.besuch?.da, w = v?.wahl[k];
  if (!v) return { ok: false, grund: 'Der Besuch ist schon abgereist.' };
  if (k < 0) { naechster(s); return { ok: true }; }
  const i = s.inseln[v.insel];
  if (!M.reicht(i.lager, w.nimmt)) return { ok: false, grund: `Es fehlen ${M.fehlt(i.lager, w.nimmt)}.` };
  M.zahle(i.lager, w.nimmt);
  for (const g in w.gibt || {}) i.lager[g] += w.gibt[g];
  let gaeste = w.gaeste || 0;
  for (const b of i.plaetze) while (gaeste && b?.typ === 'haus' && b.leute < D.HAUS_PLATZ[b.stufe]) { b.leute++; gaeste--; }
  if (w.schub) i.schub = { ...w.schub };
  if (w.froh) i.froh = w.froh;
  if (w.wind) guterWind(s);
  naechster(s);
  return { ok: true };
}
function guterWind(s) { // der Wind, bei dem eine Runde in der jetzigen Richtung am kürzesten ist
  const zeit = (w) => { s.wind = w; return M.rundzeit(s); };
  s.wind = Array.from({ length: 24 }, (_, k) => (k * Math.PI) / 12).reduce((a, b) => (zeit(b) < zeit(a) ? b : a));
}

// ---------- Gemeinsam ----------
export function wuerfle(s, teile) { // teile: 'a', 'bc', 'abc' …
  const zieh = (liste) => liste.splice(Math.floor(M.zufall(s) * liste.length), 1)[0];
  if (!teile) return s;
  s.runde = { teile, ziele: null, ziel: null, besuch: null };
  if (teile.includes('a')) for (const id of D.INSEL_IDS) { s.inseln[id].eigen = zieh(Object.keys(EIGENHEITEN[id])); if (id === 'tannhorn') anfang(s.inseln[id]); }
  if (teile.includes('b')) s.runde.besuch = { in: 60, da: null, zuletzt: [] };
  if (teile.includes('c')) { const l = Object.keys(ZIELE); s.runde.ziele = [zieh(l), zieh(l)]; }
  return s;
}
export function anfang(i) { for (const [g, n] of Object.entries(eigenheit(i)?.start || {})) i.lager[g] += n; }
export function waehleZiel(s, z) { if (s.runde?.ziele?.includes(z) && !s.runde.ziel) s.runde.ziel = z; }
export function boni(i, typ) {
  const liste = [], e = eigenheit(i), n = e?.plus[typ];
  if (n) liste.push({ plus: n, text: e.name });
  if (i.schub?.typ === typ) liste.push({ plus: i.schub.plus, text: 'Wandergeselle' });
  return liste;
}
export function tick(s, dt, melde) {
  for (const id of D.INSEL_IDS) {
    const i = s.inseln[id];
    if (i.schub && (i.schub.rest -= dt) <= 0) i.schub = null;
    if (i.froh > 0) { i.froh = Math.max(0, i.froh - dt); for (const g in i.satt) i.satt[g] = 1; }
  }
  const b = s.runde?.besuch;
  if (!b || M.besiedelt(s).length < 2 || s.lehre) return; // erst die Führung zu Ende, dann Besuch
  if (b.da) { if ((b.da.rest -= dt) <= 0) naechster(s); } else if ((b.in -= dt) <= 0) empfange(s, melde);
}
export function wandle(alt, s) { // Runde aus einem gespeicherten Stand übernehmen
  if (!alt.runde || typeof alt.runde !== 'object') return;
  const kopie = JSON.parse(JSON.stringify(alt.runde)), b = kopie.besuch;
  s.runde = { teile: String(kopie.teile || ''), ziele: Array.isArray(kopie.ziele) ? kopie.ziele.filter((z) => Object.hasOwn(ZIELE, z)) : null, ziel: Object.hasOwn(ZIELE, kopie.ziel) ? kopie.ziel : null,
    besuch: b ? { in: Number.isFinite(b.in) ? b.in : 60, da: Object.hasOwn(BESUCHE, b.da?.art) && s.inseln[b.da.insel] ? b.da : null, zuletzt: Array.isArray(b.zuletzt) ? b.zuletzt : [] } : null };
  for (const id of D.INSEL_IDS) {
    const a = alt.inseln[id] || {}, i = s.inseln[id];
    if (Object.hasOwn(EIGENHEITEN[id], a.eigen)) i.eigen = a.eigen;
    if (Object.hasOwn(D.GEBAEUDE, a.schub?.typ) && a.schub.rest > 0) i.schub = { typ: a.schub.typ, plus: a.schub.plus, rest: a.schub.rest };
    if (a.froh > 0) i.froh = a.froh;
  }
}
