// Spielkern ohne Oberfläche: läuft auch in Node (siehe tests/inseln.test.js).
import * as D from './daten.js';
const { GUT_IDS, INSEL_IDS, GEBAEUDE, PLAETZE, KOSTEN } = D;

const leer = () => Object.fromEntries(GUT_IDS.map((g) => [g, 0]));
const ja = { ok: true };
const nein = (grund) => ({ ok: false, grund });

export function neu(saat = 7) {
  const inseln = {};
  for (const id of INSEL_IDS) {
    inseln[id] = { besiedelt: false, lager: leer(), plaetze: PLAETZE.map(() => null), aufzug: false,
      satt: { fisch: 1, wolle: 0, brot: 0, holz: 1 }, treibgut: 0 };
  }
  inseln.tannhorn.besiedelt = true;
  Object.assign(inseln.tannhorn.lager, { holz: 28, fisch: 14 });
  return {
    v: 1, t: 0, saat, wind: D.WIND_BASIS[0], sturm: 0, sturmPlan: 0, inseln,
    schiff: { ort: 'tannhorn', von: null, ziel: null, p: 0, dauer: 0, ladung: leer(), gross: false, auto: false, warte: 0 },
    fahrplan: JSON.parse(JSON.stringify(D.FAHRPLAN_VORSCHLAG)),
    auftrag: 0, gewonnen: 0, fahrten: 0,
  };
}

function zufall(s) { // mulberry32, damit Tests wiederholbar sind
  s.saat = (s.saat + 0x6d2b79f5) | 0;
  let x = Math.imul(s.saat ^ (s.saat >>> 15), 1 | s.saat);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}

export const jahreszeit = (s) => Math.floor(s.t / D.JAHRESZEIT_DAUER) % 4;
export const jahr = (s) => Math.floor(s.t / (D.JAHRESZEIT_DAUER * 4)) + 1;
export const raum = (i) => D.LAGER_BASIS + D.LAGER_PLUS * i.plaetze.filter((b) => b?.typ === 'lager').length;
export const laderaum = (s) => (s.schiff.gross ? D.LADERAUM_GROSS : D.LADERAUM);
export const geladen = (s) => GUT_IDS.reduce((n, g) => n + s.schiff.ladung[g], 0);

export function reicht(lager, kosten) {
  return Object.entries(kosten).every(([g, n]) => lager[g] + 1e-6 >= n);
}
export function fehlt(lager, kosten) {
  return Object.entries(kosten).filter(([g, n]) => lager[g] + 1e-6 < n)
    .map(([g, n]) => `${Math.ceil(n - lager[g] - 1e-6)} ${D.GUETER[g].name}`).join(' und ');
}
function zahle(lager, kosten) { for (const [g, n] of Object.entries(kosten)) lager[g] = Math.max(0, lager[g] - n); }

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
export const tragezeit = (i, stufe) => 2 + stufe * (i.aufzug ? 0.8 : 3);

export function verbrauch(s, id, gut) { // pro Minute, nur Bewohner
  const l = lage(s, id);
  let n = l.fischer * (D.BEDARF.fischer[gut] || 0) + l.meister * (D.BEDARF.meister[gut] || 0);
  if (gut === 'holz' && jahreszeit(s) === 3) n += (l.fischer + l.meister) * D.BEDARF.winterholz;
  return n;
}
export function bilanz(s, id, gut) {
  const i = s.inseln[id], l = lage(s, id);
  let plus = 0, minus = verbrauch(s, id, gut);
  i.plaetze.forEach((b, n) => {
    if (!b) return;
    const g = GEBAEUDE[b.typ];
    if (!g.zeit || (b.halt && b.halt !== 'voll')) return;
    const tempo = tempoVon(l, g);
    if (!tempo) return;
    const takt = 60 / (g.zeit / tempo + tragezeit(i, PLAETZE[n][0]));
    plus += (g.gibt[gut] || 0) * takt;
    minus += (g.nimmt?.[gut] || 0) * takt;
  });
  return { plus, minus };
}

// ---------- Bauen ----------
export function baubar(s, id, n, typ) {
  const i = s.inseln[id], g = GEBAEUDE[typ];
  if (!i.besiedelt) return nein('Hier wohnt noch niemand.');
  if (i.plaetze[n]) return nein('Der Platz ist belegt.');
  if (!g.stufen.includes(PLAETZE[n][0])) return nein(`Geht hier nicht, nur: ${g.stufen.map((x) => D.STUFEN[x]).join(', ')}.`);
  if (g.braucht && !D.INSELN[id].kann.includes(g.braucht)) return nein(`${D.INSELN[id].name} gibt das nicht her.`);
  if (typ === 'leuchtturm') {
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
  const o = s.schiff.ort;
  if (s.schiff.gross) return nein('Größer wird sie nicht.');
  if (!o || !s.inseln[o].besiedelt) return nein('Das Schiff muss im Hafen liegen.');
  if (!reicht(s.inseln[o].lager, KOSTEN.schiff)) return nein(`Es fehlen ${fehlt(s.inseln[o].lager, KOSTEN.schiff)}.`);
  zahle(s.inseln[o].lager, KOSTEN.schiff); s.schiff.gross = true;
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
  return { sek: Math.hypot(bx - ax, by - ay) * 0.17 * (1 - 0.35 * mit) * (s.sturm > 0 ? 1.6 : 1), mit };
}
export function segle(s, ziel) {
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
  zahle(sch.ladung, KOSTEN.siedeln); i.besiedelt = true;
  for (const g of GUT_IDS) lade(s, g, -999); // der Rest geht gleich an Land
  return ja;
}
export const besiedelt = (s) => INSEL_IDS.filter((id) => s.inseln[id].besiedelt);
export function setzeAuto(s, an) {
  if (an && besiedelt(s).length < 2) return nein('Ein Fahrplan braucht zwei besiedelte Inseln.');
  s.schiff.auto = an; s.schiff.warte = 0;
  return ja;
}
const wunsch = (i) => raum(i) * 0.75;
function fahrplanHalt(s) {
  const o = s.schiff.ort, i = s.inseln[o], plan = s.fahrplan, alle = besiedelt(s);
  const andere = alle.filter((x) => x !== o);
  for (const g of GUT_IDS) { // abladen: gerecht auf die kommenden Abnehmer verteilt
    if (plan[o][g] !== 'bringt') continue;
    const weitere = andere.filter((x) => plan[x][g] === 'bringt' && s.inseln[x].lager[g] < wunsch(s.inseln[x])).length;
    lade(s, g, -Math.ceil(s.schiff.ladung[g] / (1 + weitere)));
  }
  // laden: reihum je eine Einheit, und nur so viel, wie anderswo gebraucht wird
  const offen = {};
  for (const g of GUT_IDS) {
    if (plan[o][g] !== 'holt') continue;
    const bedarf = andere.filter((x) => plan[x][g] === 'bringt').reduce((n, x) => n + Math.max(0, wunsch(s.inseln[x]) - s.inseln[x].lager[g]), 0);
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
    const alle = besiedelt(s);
    if (alle.length < 2) { sch.auto = false; return; }
    if (s.inseln[sch.ort].besiedelt) fahrplanHalt(s);
    segle(s, alle[(alle.indexOf(sch.ort) + 1) % alle.length]);
  }
}

// ---------- Zeit ----------
export function tick(s, dt, melde = () => {}) {
  const vorher = jahreszeit(s);
  s.t += dt;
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
  while (s.auftrag < AUFTRAEGE.length && AUFTRAEGE[s.auftrag].fertig(s)) { melde('auftrag', s.auftrag); s.auftrag++; }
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
    const tempo = tempoVon(l, g);
    b.halt = '';
    if (g.winterruhe && jz === 3) b.halt = 'winter';
    else if (i.lager[ware] >= max) b.halt = 'voll';
    else if (!tempo) b.halt = 'leute';
    else if (g.nimmt && !b.zutat) {
      const k = Object.keys(g.nimmt).find((x) => i.lager[x] < g.nimmt[x]);
      if (k) b.halt = k; else { zahle(i.lager, g.nimmt); b.zutat = true; }
    }
    if (b.halt) return;
    b.p += dt * tempo / g.zeit;
    if (b.p >= 1) { b.p = 0; b.phase = 'trage'; b.zutat = false; }
  });
}

// ---------- Aufträge der Hafenmeisterin ----------
const zahl = (s, typ, id) => (id ? [id] : INSEL_IDS).reduce((n, x) => n + s.inseln[x].plaetze.filter((b) => b?.typ === typ).length, 0);
export const AUFTRAEGE = [
  { titel: 'Baue eine Fischerei', tipp: 'Tippe auf einen freien Platz unten am Hafen von Tannhorn.', fertig: (s) => zahl(s, 'fischerei') > 0 },
  { titel: 'Baue einen Holzfäller', tipp: 'Am Unterhang ist der Weg zum Hafen kürzer als am Gipfel.', fertig: (s) => zahl(s, 'holzfaeller') > 0 },
  { titel: 'Baue ein Wohnhaus', tipp: 'Mehr Leute, mehr Hände. Jeder Betrieb braucht zwei davon.', fertig: (s) => zahl(s, 'haus') > 0 },
  { titel: 'Besiedle Witthall', tipp: 'Lade auf der Seekarte mindestens 18 Holz und etwas Fisch, dann setz Segel. 10 Holz kostet das Kontor, 8 der Steinbruch.', fertig: (s) => s.inseln.witthall.besiedelt },
  { titel: 'Baue einen Steinbruch', tipp: 'Auf Witthall wächst kein Baum. Das Holz dafür bringt das Schiff.', fertig: (s) => zahl(s, 'steinbruch') > 0 },
  { titel: 'Baue eine Schäferei', tipp: 'Schafe stehen auf Witthall, am Oberhang oder Gipfel.', fertig: (s) => zahl(s, 'schaeferei') > 0 },
  { titel: 'Besiedle Halmerau', tipp: 'Wieder 10 Holz für das Kontor, dazu 5 für das erste Kornfeld.', fertig: (s) => s.inseln.halmerau.besiedelt },
  { titel: 'Baue ein Kornfeld', tipp: 'Auf Halmerau. Denk dran: Im Winter ruht der Acker.', fertig: (s) => zahl(s, 'kornfeld') > 0 },
  { titel: 'Schalte den Fahrplan ein', tipp: 'Seekarte, dann Fahrplan. Das Schiff fährt ab da von allein im Kreis.', fertig: (s) => s.schiff.auto },
  { titel: 'Werte ein Wohnhaus auf', tipp: 'Ein volles Haus braucht dafür Holz, Stein und Wolle auf seiner Insel. Handwerker fischen nicht mehr.', fertig: (s) => meisterGesamt(s) > 0 },
  { titel: 'Backe Brot', tipp: 'Die Bäckerei braucht Korn und Holz auf derselben Insel, dazu 3 Handwerker.', fertig: (s) => INSEL_IDS.some((id) => s.inseln[id].lager.brot >= 1) },
  { titel: 'Baue den Leuchtturm', tipp: 'Auf einem Gipfel: je 50 Holz und Stein, je 30 Brot und Wolle. Dafür braucht die Insel ein Lagerhaus und das Reich 18 Handwerker.', fertig: (s) => s.gewonnen > 0 },
];
