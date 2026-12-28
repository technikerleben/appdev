// Spielkern ohne Oberfläche: läuft auch in Node (siehe tests/inseln.test.js).
import * as D from './daten.js';
import * as R from './runden.js';
const { GUT_IDS, INSEL_IDS, GEBAEUDE, PLAETZE, KOSTEN } = D;

export const STAND = 3; // Fassung des Spielstands, siehe wandle()
const leer = () => Object.fromEntries(GUT_IDS.map((g) => [g, 0]));
const ja = { ok: true };
const nein = (grund) => ({ ok: false, grund });

export const LEHRE_ANFANG = { kapitel: 1, offen: false }; // Führung für den Anfang, siehe lehre.js
export function neu(saat = 7, mitLehre = false) {
  const inseln = {};
  for (const id of INSEL_IDS) {
    inseln[id] = { besiedelt: false, lager: leer(), plaetze: PLAETZE.map(() => null), aufzug: false,
      satt: { fisch: 1, wolle: 0, brot: 0, holz: 1 }, treibgut: 0 };
  }
  inseln.tannhorn.besiedelt = true;
  Object.assign(inseln.tannhorn.lager, { holz: 28, fisch: 14 });
  return {
    v: STAND, t: 0, saat, wind: D.WIND_BASIS[0], sturm: 0, sturmPlan: 0, inseln,
    schiff: { ort: 'tannhorn', von: null, ziel: null, p: 0, dauer: 0, ladung: leer(), ausbau: 1, auto: false, ruht: false, richtung: 1, warte: 0 },
    fahrplan: JSON.parse(JSON.stringify(D.FAHRPLAN_VORSCHLAG)),
    meisterei: null, nachBedarf: false, // Insel mit der Hafenmeisterei, und ob sie den Fahrplan macht
    auftrag: 0, gewonnen: 0, fahrten: 0,
    runde: null, // was diese Runde besonders macht, siehe runden.js
    lehre: mitLehre ? { ...LEHRE_ANFANG } : null,
    tipps: { an: mitLehre, gesehen: [], naechster: 0 }, // siehe tipps.js
  };
}

export function zufall(s) { // mulberry32, damit Tests wiederholbar sind
  s.saat = (s.saat + 0x6d2b79f5) | 0;
  let x = Math.imul(s.saat ^ (s.saat >>> 15), 1 | s.saat);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}

// Alte Spielstände auf die heutige Fassung bringen: Unbekanntes fliegt raus, Fehlendes kommt dazu.
// Gibt null zurück, wenn sich nichts retten lässt. Beim Umbenennen von Gebäuden hier eine Zeile ergänzen.
const UMBENANNT = {}; // { alterName: 'neuerName' }
export function wandle(alt) {
  if (!alt || typeof alt !== 'object' || !alt.inseln || !alt.schiff) return null;
  const s = neu(1), num = (x, sonst) => (Number.isFinite(x) ? x : sonst), menge = (x) => Math.max(0, num(x, 0));
  for (const k of ['t', 'saat', 'wind', 'sturm', 'sturmPlan', 'gewonnen', 'fahrten']) s[k] = num(alt[k], s[k]);
  R.wandle(alt, s);
  s.auftrag = Math.max(0, Math.min(R.auftraege(s).length, Math.floor(num(alt.auftrag, 0))));
  // Stände von vor der Führung bekommen sie nur, wenn noch kein Auftrag erledigt ist
  if (alt.lehre === undefined) s.lehre = s.auftrag ? null : { ...LEHRE_ANFANG };
  else if (alt.lehre && s.auftrag <= 8) s.lehre = { kapitel: Math.max(1, Math.floor(num(alt.lehre.kapitel, 1))), offen: !!alt.lehre.offen }; // ab dem Fahrplan gibt es nichts mehr zu zeigen
  // Ältere Stände: Tipps nur, wenn auch die Führung noch läuft. Einschalten geht im Menü
  const tp = alt.tipps || { an: !!s.lehre };
  s.tipps = { an: !!tp.an, gesehen: Array.isArray(tp.gesehen) ? [...new Set(tp.gesehen.filter((x) => typeof x === 'string'))] : [], naechster: menge(tp.naechster) };
  for (const id of INSEL_IDS) {
    const a = alt.inseln[id], i = s.inseln[id];
    if (!a) continue;
    i.besiedelt = !!a.besiedelt || id === 'tannhorn'; i.aufzug = !!a.aufzug; i.treibgut = menge(a.treibgut);
    for (const g of GUT_IDS) i.lager[g] = menge(a.lager?.[g]);
    for (const g in i.satt) i.satt[g] = Math.min(1, menge(a.satt?.[g] ?? i.satt[g]));
    i.plaetze = PLAETZE.map((_, n) => {
      const b = a.plaetze?.[n], typ = UMBENANNT[b?.typ] || b?.typ;
      if (!b || !Object.hasOwn(GEBAEUDE, typ)) return null;
      if (typ === 'haus') { const stufe = b.stufe === 2 ? 2 : 1; return { typ, stufe, leute: Math.min(D.HAUS_PLATZ[stufe], Math.floor(menge(b.leute))), p: menge(b.p) }; }
      return { typ, phase: b.phase === 'trage' ? 'trage' : 'arbeit', p: menge(b.p), halt: '', ...(b.zutat ? { zutat: true } : {}) };
    });
  }
  const z = alt.schiff, sch = s.schiff, insel = (x) => (INSEL_IDS.includes(x) ? x : null);
  for (const g of GUT_IDS) sch.ladung[g] = menge(z.ladung?.[g]);
  Object.assign(sch, { ausbau: Math.max(1, Math.min(D.SCHIFFE.length, Math.floor(num(z.ausbau, z.gross ? 2 : 1)))), auto: !!z.auto, ruht: !!z.ruht, richtung: z.richtung === -1 ? -1 : 1, warte: menge(z.warte), dauer: menge(z.dauer) });
  if (insel(z.von) && insel(z.ziel) && z.dauer > 0) Object.assign(sch, { ort: null, von: z.von, ziel: z.ziel, p: Math.min(1, menge(z.p)), dauer: z.dauer });
  else sch.ort = insel(z.ort) || 'tannhorn';
  if (insel(alt.meisterei) && s.inseln[alt.meisterei].besiedelt) { s.meisterei = alt.meisterei; s.nachBedarf = !!alt.nachBedarf; }
  for (const id of INSEL_IDS) if (alt.fahrplan?.[id]) {
    s.fahrplan[id] = Object.fromEntries(GUT_IDS.filter((g) => ['holt', 'bringt'].includes(alt.fahrplan[id][g])).map((g) => [g, alt.fahrplan[id][g]]));
  }
  return s;
}

export const jahreszeit = (s) => Math.floor(s.t / D.JAHRESZEIT_DAUER) % 4;
export const jahr = (s) => Math.floor(s.t / (D.JAHRESZEIT_DAUER * 4)) + 1;
export const raum = (i) => D.LAGER_BASIS + D.LAGER_PLUS * i.plaetze.filter((b) => b?.typ === 'lager').length;
export const laderaum = (s) => D.SCHIFFE[s.schiff.ausbau - 1].raum;
export const naechstesSchiff = (s) => D.SCHIFFE[s.schiff.ausbau]; // undefined, wenn es nicht größer geht
export const geladen = (s) => GUT_IDS.reduce((n, g) => n + s.schiff.ladung[g], 0);

export function reicht(lager, kosten) {
  return Object.entries(kosten).every(([g, n]) => lager[g] + 1e-6 >= n);
}
export function fehlt(lager, kosten) {
  return Object.entries(kosten).filter(([g, n]) => lager[g] + 1e-6 < n)
    .map(([g, n]) => `${Math.ceil(n - lager[g] - 1e-6)} ${D.GUETER[g].name}`).join(' und ');
}
export function zahle(lager, kosten) { for (const [g, n] of Object.entries(kosten)) lager[g] = Math.max(0, lager[g] - n); }

// Bewohner, Arbeitskräfte und Stimmung einer Insel
export function lage(s, id) {
  const i = s.inseln[id];
  let fischer = i.besiedelt ? D.KONTOR_LEUTE : 0, meister = 0, wollenF = 0, wollenM = 0;
  for (const b of i.plaetze) {
    if (!b) continue;
    if (b.typ === 'haus') { if (b.stufe === 2) meister += b.leute; else fischer += b.leute; }
    const g = GEBAEUDE[b.typ];
    if (g.leute) { if (g.meister) wollenM += g.leute; else wollenF += g.leute; }
  }
  const winter = jahreszeit(s) === 3;
  const laune = (liste) => liste.reduce((n, g) => n + i.satt[g], 0) / liste.length;
  const launeF = laune(winter ? ['fisch', 'holz'] : ['fisch']);
  const launeM = laune(winter ? ['fisch', 'wolle', 'brot', 'holz'] : ['fisch', 'wolle', 'brot']);
  return { fischer, meister, wollenF, wollenM, launeF, launeM,
    dichteF: wollenF ? Math.min(1, fischer / wollenF) : 1, dichteM: wollenM ? Math.min(1, meister / wollenM) : 1 };
}
export const meisterGesamt = (s) => INSEL_IDS.reduce((n, id) => n + lage(s, id).meister, 0);
export const leuteGesamt = (s) => INSEL_IDS.reduce((n, id) => { const l = lage(s, id); return n + l.fischer + l.meister; }, 0);

// Unzufriedene arbeiten langsamer, aber niemand zieht weg
const tempoVon = (l, g) => (g.meister ? l.dichteM * (0.6 + 0.5 * l.launeM) : l.dichteF * (0.6 + 0.5 * l.launeF));
export const tragezeit = (i, stufe) => D.TRAGEN.fest + stufe * (i.aufzug ? D.TRAGEN.aufzug : D.TRAGEN.stufe);

// ---------- Nachbarn und Ruf ----------
export function nachbarn(n) {
  const weg = D.WEGE[PLAETZE[n][0]], k = weg.indexOf(n);
  return [weg[k - 1], weg[k + 1]].filter(Number.isInteger);
}
export function helfer(i, n, typ = i.plaetze[n]?.typ) { // Nachbarplätze, die diesem Betrieb helfen
  const r = D.NACHBARN[typ];
  return r ? nachbarn(n).filter((k) => (r.mit === 'frei' ? !i.plaetze[k] : i.plaetze[k]?.typ === r.mit)) : [];
}
export function ruf(i) {
  const z = {};
  for (const b of i.plaetze) if (b && D.RUF.namen[b.typ]) z[b.typ] = (z[b.typ] || 0) + 1;
  const [a, b] = Object.entries(z).sort((x, y) => y[1] - x[1]);
  return a && a[1] >= D.RUF.ab && a[1] > (b?.[1] || 0) ? a[0] : null;
}
export function boni(i, n, typ = i.plaetze[n]?.typ) {
  const r = D.NACHBARN[typ], k = helfer(i, n, typ).length, liste = [];
  if (k) liste.push({ plus: r.plus * k, text: r.text });
  if (typ && ruf(i) === typ) liste.push({ plus: D.RUF.plus, text: `Ruf als ${D.RUF.namen[typ]}` });
  if (typ) liste.push(...R.boni(i, typ));
  return liste;
}
const bonus = (i, n, typ) => 1 + boni(i, n, typ).reduce((m, b) => m + b.plus, 0);
export function proMinute(s, id, n, typ = s.inseln[id].plaetze[n]?.typ) { // Durchgänge pro Minute bei jetziger Stimmung
  const i = s.inseln[id], g = GEBAEUDE[typ], tempo = tempoVon(lage(s, id), g) * bonus(i, n, typ);
  return tempo ? 60 / (g.zeit / tempo + tragezeit(i, PLAETZE[n][0])) : 0;
}

export function verbrauch(s, id, gut) { // pro Minute, nur Bewohner
  const l = lage(s, id);
  let n = l.fischer * (D.BEDARF.fischer[gut] || 0) + l.meister * (D.BEDARF.meister[gut] || 0);
  if (gut === 'holz' && jahreszeit(s) === 3) n += (l.fischer + l.meister) * D.BEDARF.winterholz;
  return n;
}
export function bilanz(s, id, gut) {
  const i = s.inseln[id];
  let plus = 0, minus = verbrauch(s, id, gut);
  i.plaetze.forEach((b, n) => {
    if (!b) return;
    const g = GEBAEUDE[b.typ];
    if (!g.zeit || (b.halt && b.halt !== 'voll')) return;
    const takt = proMinute(s, id, n);
    plus += (g.gibt[gut] || 0) * takt;
    minus += (g.nimmt?.[gut] || 0) * takt;
  });
  return { plus, minus };
}

// ---------- Überblick ----------
// Was auf einer Insel Aufmerksamkeit braucht, Dringendes zuerst
const STEHT_AB = 8; // so lange steht ein Betrieb still, bevor er gemeldet wird
export function warnungen(s, id) {
  const i = s.inseln[id], liste = [];
  if (!i.besiedelt) return liste;
  for (const gut of GUT_IDS) {
    if (!(gut in i.satt)) continue;
    const will = verbrauch(s, id, gut);
    if (!will) continue;
    if (i.satt[gut] < 0.6 && i.lager[gut] < 1) { liste.push({ art: 'fehlt', gut, rang: i.satt[gut] }); continue; }
    const b = bilanz(s, id, gut), netto = b.minus - b.plus;
    if (netto > 0 && i.lager[gut] / netto < 0.75) liste.push({ art: 'knapp', gut, rang: 2 + i.lager[gut] / netto });
  }
  const still = i.plaetze.map((b, n) => [b, n]).filter(([b]) => b?.halt && b.halt !== 'winter' && b.steht >= STEHT_AB);
  if (still.length) liste.push({ art: 'still', anzahl: still.length, platz: still[0][1], grund: still[0][0].halt, rang: 1.5 });
  return liste.sort((a, b) => a.rang - b.rang);
}
export function stimmung(s, id) { // 0 bis 1, nach Köpfen gewichtet
  const l = lage(s, id), n = l.fischer + l.meister;
  return n ? (l.fischer * l.launeF + l.meister * l.launeM) / n : 1;
}
export const stimmungswort = (w) => (w > 0.8 ? 'froh' : w > 0.45 ? 'maessig' : 'traurig');

// ---------- Bauen ----------
export function baubar(s, id, n, typ) {
  const i = s.inseln[id], g = GEBAEUDE[typ];
  if (!i.besiedelt) return nein('Hier wohnt noch niemand.');
  if (i.plaetze[n]) return nein('Der Platz ist belegt.');
  if (!g.stufen.includes(PLAETZE[n][0])) return nein(`Geht hier nicht, nur: ${g.stufen.map((x) => D.STUFEN[x]).join(', ')}.`);
  if (g.braucht && !D.INSELN[id].kann.includes(g.braucht)) return nein(`${D.INSELN[id].name} gibt das nicht her.`);
  if (typ === 'leuchtturm') {
    if (s.runde && s.runde.ziel !== 'leuchtturm') return nein(s.runde.ziel ? 'In dieser Runde geht es um etwas anderes.' : 'Wähle erst euer großes Ziel.');
    if (s.gewonnen) return nein('Ein Leuchtturm genügt.');
    const m = meisterGesamt(s);
    if (m < D.LEUCHTTURM_MEISTER) return nein(`Erst ${m} von ${D.LEUCHTTURM_MEISTER} Handwerkern.`);
  }
  if (!reicht(i.lager, g.kosten)) {
    const anBord = s.schiff.ort === id && Object.keys(g.kosten).some((x) => i.lager[x] < g.kosten[x] && s.schiff.ladung[x]);
    return nein(`Es fehlen ${fehlt(i.lager, g.kosten)}.${anBord ? ' An Bord liegt noch etwas davon.' : ''}`);
  }
  return ja;
}
export function baue(s, id, n, typ) {
  const r = baubar(s, id, n, typ);
  if (!r.ok) return r;
  zahle(s.inseln[id].lager, GEBAEUDE[typ].kosten);
  s.inseln[id].plaetze[n] = typ === 'haus' ? { typ, stufe: 1, leute: 1, p: 0 } : { typ, phase: 'arbeit', p: 0, halt: '' };
  if (typ === 'leuchtturm') s.gewonnen = s.t || 1;
  return ja;
}
export function reisseAb(s, id, n) {
  const i = s.inseln[id], b = i.plaetze[n];
  if (!b) return nein('Da steht nichts.');
  if (b.typ === 'leuchtturm') return nein('Der bleibt stehen.');
  const zurueck = { ...GEBAEUDE[b.typ].kosten };
  if (b.stufe === 2) for (const [g, m] of Object.entries(KOSTEN.aufwerten)) zurueck[g] = (zurueck[g] || 0) + m;
  i.plaetze[n] = null;
  // Voller Ersatz, auch über die Lagergrenze hinaus: Umbauen soll nichts kosten
  for (const [g, m] of Object.entries(zurueck)) i.lager[g] += m;
  return ja;
}
export function aufwertbar(s, id, n) {
  const i = s.inseln[id], b = i.plaetze[n];
  if (b?.typ !== 'haus' || b.stufe !== 1) return nein('Nur Wohnhäuser steigen auf.');
  if (b.leute < 4) return nein('Das Haus ist noch nicht voll.');
  if (i.satt.fisch < 0.5) return nein('Erst muss genug Fisch da sein.');
  if (i.lager.wolle < 2) return nein('Dafür wollen sie 2 Wolle im Lager sehen.');
  if (!reicht(i.lager, KOSTEN.aufwerten)) return nein(`Es fehlen ${fehlt(i.lager, KOSTEN.aufwerten)}.`);
  return ja;
}
export function werteAuf(s, id, n) {
  const r = aufwertbar(s, id, n);
  if (!r.ok) return r;
  zahle(s.inseln[id].lager, KOSTEN.aufwerten);
  s.inseln[id].plaetze[n].stufe = 2;
  return ja;
}
export function baueAufzug(s, id) {
  const i = s.inseln[id];
  if (i.aufzug) return nein('Der Aufzug steht schon.');
  if (!reicht(i.lager, KOSTEN.aufzug)) return nein(`Es fehlen ${fehlt(i.lager, KOSTEN.aufzug)}.`);
  zahle(i.lager, KOSTEN.aufzug); i.aufzug = true;
  return ja;
}
export function vergroessereSchiff(s) {
  const o = s.schiff.ort, neues = naechstesSchiff(s);
  if (!neues) return nein('Größer wird sie nicht.');
  if (!o || !s.inseln[o].besiedelt) return nein('Das Schiff muss im Hafen liegen.');
  if (!reicht(s.inseln[o].lager, neues.kosten)) return nein(`Es fehlen ${fehlt(s.inseln[o].lager, neues.kosten)}.`);
  zahle(s.inseln[o].lager, neues.kosten); s.schiff.ausbau++;
  return ja;
}
export function meistereiBaubar(s, id) {
  const { lager } = s.inseln[id];
  if (s.meisterei) return nein(s.meisterei === id ? 'Die Hafenmeisterei steht schon.' : `Eine genügt, sie steht auf ${D.INSELN[s.meisterei].name}.`);
  if (besiedelt(s).length < 2) return nein('Lohnt sich erst ab zwei besiedelten Inseln.');
  if (!reicht(lager, KOSTEN.meisterei)) return nein(`Es fehlen ${fehlt(lager, KOSTEN.meisterei)}.`);
  return ja;
}
export function baueMeisterei(s, id) { // übernimmt den Fahrplan gleich, von Hand geht es weiter über den Schalter
  const r = meistereiBaubar(s, id);
  if (!r.ok) return r;
  zahle(s.inseln[id].lager, KOSTEN.meisterei); s.meisterei = id; s.nachBedarf = true;
  return ja;
}

// ---------- Schiff ----------
export function lade(s, gut, n) { // n > 0 an Bord, n < 0 an Land
  const sch = s.schiff, i = s.inseln[sch.ort];
  if (!i?.besiedelt) return 0;
  const m = n > 0
    ? Math.min(n, Math.floor(i.lager[gut] + 1e-6), laderaum(s) - geladen(s))
    : -Math.min(-n, sch.ladung[gut], Math.max(0, Math.floor(raum(i) - i.lager[gut])));
  if (!m) return 0;
  i.lager[gut] = Math.max(0, i.lager[gut] - m); sch.ladung[gut] += m;
  return m;
}
export function fahrzeit(s, a, b) {
  const [ax, ay] = D.INSELN[a].karte, [bx, by] = D.INSELN[b].karte;
  const mit = Math.cos(Math.atan2(by - ay, bx - ax) - s.wind); // 1 = Rückenwind
  return { sek: Math.hypot(bx - ax, by - ay) * 0.15 / D.SCHIFFE[s.schiff.ausbau - 1].tempo * (mit > 0 ? 1 - D.WIND.schub * mit : 1 + D.WIND.kreuzen * mit * mit) * (s.sturm > 0 ? 1.6 : 1), mit };
}
export function segle(s, ziel) { // von Hand: der Fahrplan ruht, bis man ihn wieder startet
  const r = legeAb(s, ziel), sch = s.schiff;
  if (r.ok && sch.auto) { sch.auto = false; sch.ruht = true; return { ok: true, ruht: true }; }
  return r;
}
function legeAb(s, ziel) {
  const sch = s.schiff;
  if (!sch.ort) return nein('Das Schiff ist schon unterwegs.');
  if (sch.ort === ziel) return nein('Da liegt es bereits.');
  Object.assign(sch, { von: sch.ort, ziel, ort: null, p: 0, dauer: fahrzeit(s, sch.ort, ziel).sek });
  return ja;
}
export function siedle(s) {
  const sch = s.schiff, i = s.inseln[sch.ort];
  if (!i || i.besiedelt) return nein('Hier gibt es nichts zu besiedeln.');
  if (!reicht(sch.ladung, KOSTEN.siedeln)) return nein(`An Bord fehlen ${fehlt(sch.ladung, KOSTEN.siedeln)}.`);
  zahle(sch.ladung, KOSTEN.siedeln); i.besiedelt = true; R.anfang(i);
  for (const g of GUT_IDS) lade(s, g, -999); // der Rest geht gleich an Land
  return ja;
}
export const besiedelt = (s) => INSEL_IDS.filter((id) => s.inseln[id].besiedelt);
export function setzeAuto(s, an) {
  if (an && besiedelt(s).length < 2) return nein('Ein Fahrplan braucht zwei besiedelte Inseln.');
  s.schiff.auto = an; s.schiff.warte = 0; s.schiff.ruht = false;
  return ja;
}
const runde = (s, richtung) => { const r = besiedelt(s); return richtung < 0 ? r.reverse() : r; };
export function rundzeit(s, richtung = s.schiff.richtung) { // reine Fahrzeit einer Runde beim jetzigen Wind
  const r = runde(s, richtung);
  return r.reduce((n, id, k) => n + (r.length > 1 ? fahrzeit(s, id, r[(k + 1) % r.length]).sek : 0), 0);
}
export function wende(s) {
  if (besiedelt(s).length < 3) return nein('Bei zwei Inseln gibt es nur einen Weg.');
  s.schiff.richtung = -s.schiff.richtung;
  return ja;
}
const wunsch = (i) => raum(i) * 0.75;
// Wie viel der Fahrplan von Hand anliefert. Zutaten wie Korn nur dorthin, wo ein Betrieb sie verarbeitet, sonst läge der Laderaum voll damit
const abnahme = (i, gut) => (VORRATSWAREN.has(gut) || i.plaetze.some((b) => b && GEBAEUDE[b.typ].nimmt?.[gut]) ? wunsch(i) : 0);

// ---------- Fahrplan nach Bedarf (Hafenmeisterei) ----------
// Waren, die jede Insel auf Vorrat gebrauchen kann: zum Bauen oder für die Bewohner. Korn braucht nur, wer es verarbeitet.
const VORRATSWAREN = new Set([...Object.values(GEBAEUDE).map((g) => g.kosten), ...Object.values(KOSTEN), D.BEDARF.fischer, D.BEDARF.meister].flatMap(Object.keys));
// Was eine Insel von einer Ware will: not = bis der Vorrat die nächsten Minuten reicht, vorrat = darüber hinaus bis zum üblichen Lagerstand.
// ueber = so viel kann sie von sich aus abgeben, notfalls = so viel, wenn anderswo Not ist: Dann zählt der eigene Vorrat nicht.
export function bedarf(s, id, gut) {
  const i = s.inseln[id];
  let netto = verbrauch(s, id, gut), stelltHer = false, verarbeitet = false;
  i.plaetze.forEach((b, n) => {
    const g = b && GEBAEUDE[b.typ];
    if (!g?.zeit) return;
    if (g.nimmt?.[gut]) { verarbeitet = true; netto += g.nimmt[gut] * proMinute(s, id, n); } // auch wenn der Betrieb gerade darauf wartet
    if (g.gibt[gut]) { stelltHer = true; if (!b.halt || b.halt === 'voll') netto -= g.gibt[gut] * proMinute(s, id, n); }
  });
  const da = i.lager[gut], mindest = Math.min(raum(i) * 0.9, Math.max(0, netto) * D.MEISTEREI.minuten);
  const ziel = !stelltHer && (verarbeitet || VORRATSWAREN.has(gut)) ? Math.max(mindest, wunsch(i)) : mindest;
  return { netto, not: Math.max(0, mindest - da), vorrat: Math.max(0, ziel - Math.max(da, mindest)), ueber: Math.max(0, Math.floor(da - Math.max(6, ziel))), notfalls: Math.max(0, Math.floor(da - Math.max(6, mindest))) };
}
function haltNachBedarf(s) {
  const o = s.schiff.ort, sch = s.schiff, andere = besiedelt(s).filter((x) => x !== o), not = {}, vorrat = {};
  for (const g of GUT_IDS) {
    const hier = bedarf(s, o, g), dort = andere.map((x) => bedarf(s, x, g)), l = sch.ladung[g];
    not[g] = dort.reduce((n, b) => n + b.not, 0); vorrat[g] = dort.reduce((n, b) => n + b.vorrat, 0);
    // abladen: erst teilen sich alle Inseln in Not die Ladung, dann geht der Rest anteilig in die Vorräte. Was keiner will, kommt an Land
    const alleNot = hier.not + not[g], alleVorrat = hier.vorrat + vorrat[g], rest = l - alleNot;
    const anteil = rest <= 0 ? (l * hier.not) / (alleNot || 1) : hier.not + (rest >= alleVorrat ? rest - vorrat[g] : (rest * hier.vorrat) / alleVorrat);
    lade(s, g, -Math.min(l, Math.ceil(anteil - 1e-6)));
  }
  // laden: immer die Ware, von der im Verhältnis am meisten fehlt. Erst gegen die Not, dann für die Vorräte
  const fuelle = (ziel, art, platz) => {
    const frei = Object.fromEntries(GUT_IDS.map((g) => [g, bedarf(s, o, g)[art]]));
    const offen = (g) => (frei[g] > 0 && sch.ladung[g] < ziel[g] ? 1 - sch.ladung[g] / ziel[g] : 0);
    for (;;) {
      const g = GUT_IDS.reduce((a, b) => (offen(b) > offen(a) ? b : a));
      if (!offen(g)) return;
      if (geladen(s) >= laderaum(s) && !platz()) return;
      if (!lade(s, g, 1)) return;
      frei[g]--;
    }
  };
  fuelle(not, 'notfalls', () => { // voll: Vorräte müssen der Not weichen
    const g = GUT_IDS.reduce((a, b) => (sch.ladung[b] - not[b] > sch.ladung[a] - not[a] ? b : a));
    return sch.ladung[g] - not[g] >= 1 && lade(s, g, -1) < 0;
  });
  fuelle(Object.fromEntries(GUT_IDS.map((g) => [g, not[g] + vorrat[g]])), 'ueber', () => false);
}
function fahrplanHalt(s) {
  if (s.nachBedarf) return haltNachBedarf(s);
  const o = s.schiff.ort, i = s.inseln[o], plan = s.fahrplan, alle = besiedelt(s);
  const andere = alle.filter((x) => x !== o);
  for (const g of GUT_IDS) { // abladen: gerecht auf die kommenden Abnehmer verteilt
    if (plan[o][g] !== 'bringt') continue;
    const weitere = andere.filter((x) => plan[x][g] === 'bringt' && s.inseln[x].lager[g] < abnahme(s.inseln[x], g)).length;
    lade(s, g, -Math.ceil(s.schiff.ladung[g] / (1 + weitere)));
  }
  // laden: reihum je eine Einheit, und nur so viel, wie anderswo gebraucht wird
  const offen = {};
  for (const g of GUT_IDS) {
    if (plan[o][g] !== 'holt') continue;
    const bedarf = andere.filter((x) => plan[x][g] === 'bringt').reduce((n, x) => n + Math.max(0, abnahme(s.inseln[x], g) - s.inseln[x].lager[g]), 0);
    offen[g] = Math.min(Math.floor(bedarf - s.schiff.ladung[g]), Math.floor(i.lager[g]) - 6);
  }
  for (let weiter = true; weiter;) {
    weiter = false;
    for (const g in offen) if (offen[g] > 0 && lade(s, g, 1)) { offen[g]--; weiter = true; }
  }
}

function schiffTick(s, dt, melde) {
  const sch = s.schiff;
  if (sch.ziel) {
    sch.p += dt / sch.dauer;
    if (sch.p < 1) return;
    Object.assign(sch, { ort: sch.ziel, ziel: null, von: null, p: 0, warte: 5 });
    s.fahrten++;
    if (sch.auto && s.inseln[sch.ort].besiedelt) fahrplanHalt(s);
    melde('ankunft', sch.ort);
  } else if (sch.auto) {
    sch.warte -= dt;
    if (sch.warte > 0) return;
    if (s.nachBedarf && besiedelt(s).length > 2 && rundzeit(s) - rundzeit(s, -sch.richtung) >= D.MEISTEREI.wendenAb) wende(s);
    const alle = runde(s, sch.richtung);
    if (alle.length < 2) { sch.auto = false; return; }
    if (s.inseln[sch.ort].besiedelt) fahrplanHalt(s);
    legeAb(s, alle[(alle.indexOf(sch.ort) + 1) % alle.length]);
  }
}

// ---------- Zeit ----------
// In den ersten beiden Kapiteln der Führung bleibt es Frühling: kein Sturm auf der ersten Fahrt, kein Winter vor dem ersten Korn
export const kalenderWartet = (s) => !!s.lehre && s.lehre.kapitel <= 2;
export function tick(s, dt, melde = () => {}) {
  const vorher = jahreszeit(s);
  if (!kalenderWartet(s)) s.t += dt;
  const jz = jahreszeit(s);
  if (jz !== vorher) {
    s.wind = (D.WIND_BASIS[jz] + (zufall(s) - 0.5) * 1.6 + Math.PI * 2) % (Math.PI * 2);
    if (jz === 2) s.sturmPlan = s.t + 15 + zufall(s) * 30;
    melde('jahreszeit', jz);
  }
  if (s.sturmPlan && s.t >= s.sturmPlan) { s.sturmPlan = 0; s.sturm = 25; melde('sturm'); }
  if (s.sturm > 0) s.sturm = Math.max(0, s.sturm - dt);
  for (const id of INSEL_IDS) if (s.inseln[id].besiedelt) inselTick(s, id, dt, melde);
  schiffTick(s, dt, melde);
  R.tick(s, dt, melde);
  const geschafft = (a) => a.fertig(s) || (s.gewonnen && s.runde?.ziel); // mit dem großen Ziel ist auch alles davor erledigt
  while (R.auftraege(s)[s.auftrag] && geschafft(R.auftraege(s)[s.auftrag])) { melde('auftrag', s.auftrag); s.auftrag++; }
}

function inselTick(s, id, dt, melde) {
  const i = s.inseln[id], l = lage(s, id), jz = jahreszeit(s), max = raum(i);
  for (const g of ['fisch', 'wolle', 'brot', 'holz']) {
    const will = verbrauch(s, id, g) * dt / 60;
    let da = true;
    if (will > 0) { da = i.lager[g] >= will; i.lager[g] = Math.max(0, i.lager[g] - will); }
    else if (g !== 'holz') da = i.lager[g] >= 1;
    i.satt[g] = Math.max(0, Math.min(1, i.satt[g] + (da ? dt / 10 : -dt / 30)));
  }
  // Treibholz: damit man sich nie festbaut
  if (i.lager.holz < 8) { i.treibgut += dt; if (i.treibgut > 12) { i.treibgut = 0; i.lager.holz += 1; } }

  i.plaetze.forEach((b, n) => {
    if (!b) return;
    if (b.typ === 'haus') {
      const platz = D.HAUS_PLATZ[b.stufe];
      if (b.leute < platz && i.satt.fisch > 0.5) { b.p += dt / 7; if (b.p >= 1) { b.p = 0; b.leute++; } }
      return;
    }
    const g = GEBAEUDE[b.typ];
    if (!g.zeit) return;
    const ware = Object.keys(g.gibt)[0];
    if (b.phase === 'trage') {
      b.p += dt / tragezeit(i, PLAETZE[n][0]);
      if (b.p >= 1) { i.lager[ware] = Math.max(i.lager[ware], Math.min(max, i.lager[ware] + g.gibt[ware])); b.phase = 'arbeit'; b.p = 0; melde('lieferung', id, ware); }
      return;
    }
    const tempo = tempoVon(l, g) * bonus(i, n), vorher = b.halt;
    b.halt = '';
    if (g.winterruhe && jz === 3 && !R.eigenheit(i)?.ohneWinterruhe) b.halt = 'winter';
    else if (i.lager[ware] >= max) b.halt = 'voll';
    else if (!tempo) b.halt = 'leute';
    else if (g.nimmt && !b.zutat) {
      const k = Object.keys(g.nimmt).find((x) => i.lager[x] < g.nimmt[x]);
      if (k) b.halt = k; else { zahle(i.lager, g.nimmt); b.zutat = true; }
    }
    b.steht = b.halt && b.halt === vorher ? (b.steht || 0) + dt : 0;
    if (b.halt) return;
    b.p += dt * tempo / g.zeit;
    if (b.p >= 1) { b.p = 0; b.phase = 'trage'; b.zutat = false; }
  });
}

// ---------- Aufträge der Hafenmeisterin ----------
const zahl = (s, typ, id) => (id ? [id] : INSEL_IDS).reduce((n, x) => n + s.inseln[x].plaetze.filter((b) => b?.typ === typ).length, 0);
export const AUFTRAEGE = [
  { titel: 'Baue eine Fischerei', tipp: 'Tippe auf der Seekarte auf Tannhorn, dann auf einen freien Platz unten am Hafen.', fertig: (s) => zahl(s, 'fischerei') > 0 },
  { titel: 'Baue einen Holzfäller', tipp: 'Am Unterhang ist der Weg zum Hafen kürzer als am Gipfel. Zwei Holzfäller nebeneinander helfen sich.', fertig: (s) => zahl(s, 'holzfaeller') > 0 },
  { titel: 'Baue ein Wohnhaus', tipp: 'Mehr Leute, mehr Hände. Jeder Betrieb braucht zwei davon.', fertig: (s) => zahl(s, 'haus') > 0 },
  { titel: 'Besiedle Witthall', tipp: 'Lade auf der Seekarte mindestens 18 Holz und etwas Fisch, dann setz Segel. 10 Holz kostet das Kontor, 8 der Steinbruch.', fertig: (s) => s.inseln.witthall.besiedelt },
  { titel: 'Baue einen Steinbruch', tipp: 'Auf Witthall wächst kein Baum. Das Holz dafür bringt das Schiff.', fertig: (s) => zahl(s, 'steinbruch') > 0 },
  { titel: 'Baue eine Schäferei', tipp: 'Schafe stehen auf Witthall, am Oberhang oder Gipfel.', fertig: (s) => zahl(s, 'schaeferei') > 0 },
  { titel: 'Besiedle Halmerau', tipp: 'Wieder 10 Holz für das Kontor, dazu 5 für das erste Kornfeld.', fertig: (s) => s.inseln.halmerau.besiedelt },
  { titel: 'Baue ein Kornfeld', tipp: 'Auf Halmerau. Denk dran: Im Winter ruht der Acker.', fertig: (s) => zahl(s, 'kornfeld') > 0 },
  { titel: 'Schalte den Fahrplan ein', tipp: 'Seekarte, dann Fahrplan. Das Schiff fährt ab da von allein im Kreis. Dreht der Wind, lohnt es sich, andersherum zu fahren.', fertig: (s) => s.schiff.auto },
  { titel: 'Werte ein Wohnhaus auf', tipp: 'Ein volles Haus braucht dafür Holz, Stein und Wolle auf seiner Insel. Handwerker fischen nicht mehr.', fertig: (s) => meisterGesamt(s) > 0 },
  { titel: 'Backe Brot', tipp: 'Die Bäckerei braucht Korn und Holz auf derselben Insel, dazu 3 Handwerker. Neben einem Kornfeld backt sie schneller.', fertig: (s) => INSEL_IDS.some((id) => s.inseln[id].lager.brot >= 1) },
  { titel: 'Baue den Leuchtturm', tipp: 'Auf einem Gipfel: je 50 Holz und Stein, je 30 Brot und Wolle. Dafür braucht die Insel ein Lagerhaus und das Reich 18 Handwerker.', fertig: (s) => s.gewonnen > 0 },
];
