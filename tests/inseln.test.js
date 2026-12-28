const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const lade = () => import(pathToFileURL(path.join(__dirname, '../inseln/js/modell.js')).href);
const laeuft = (M, s, sek) => { for (let k = 0; k < sek * 5; k++) M.tick(s, 0.2); };

test('Inseln: keine Insel bekommt, was sie nicht hergibt', async () => {
  const M = await lade(), s = M.neu();
  assert.equal(M.baubar(s, 'tannhorn', 2, 'steinbruch').ok, false);
  assert.equal(M.baubar(s, 'tannhorn', 2, 'fischerei').ok, false);
  assert.equal(M.baubar(s, 'tannhorn', 0, 'fischerei').ok, true);
  assert.equal(M.baubar(s, 'witthall', 2, 'steinbruch').ok, false);
});

test('Inseln: Abriss erstattet alles, Verladen verliert nichts', async () => {
  const M = await lade(), s = M.neu();
  M.baue(s, 'tannhorn', 0, 'fischerei'); M.reisseAb(s, 'tannhorn', 0);
  assert.equal(s.inseln.tannhorn.lager.holz, 28);
  assert.equal(M.lade(s, 'holz', 50), 24);
  assert.equal(M.lade(s, 'holz', -50), -24);
  assert.equal(s.inseln.tannhorn.lager.holz, 28);
});

test('Inseln: wer alles verbaut, kommt durch Treibholz weiter', async () => {
  const M = await lade(), s = M.neu();
  s.inseln.tannhorn.lager.holz = 0; s.inseln.tannhorn.lager.fisch = 0;
  laeuft(M, s, 60);
  assert.ok(s.inseln.tannhorn.lager.holz >= 4);
  assert.equal(M.lage(s, 'tannhorn').fischer, 4);
});

test('Inseln: Aufzug verkürzt den Weg, Rückenwind die Fahrt', async () => {
  const M = await lade(), s = M.neu();
  assert.ok(M.tragezeit({ aufzug: true }, 3) < M.tragezeit({ aufzug: false }, 3));
  s.wind = Math.atan2(74, 102);
  assert.ok(M.fahrzeit(s, 'tannhorn', 'witthall').sek < M.fahrzeit(s, 'witthall', 'tannhorn').sek);
});

const alleBesiedelt = (s) => { for (const i of Object.values(s.inseln)) { i.besiedelt = true; for (const g in i.lager) i.lager[g] = 30; } return s; };
const betrieb = (typ) => ({ typ, phase: 'arbeit', p: 0, halt: '' });

test('Inseln, Fund 3: eine Fahrt von Hand hält den Fahrplan an', async () => {
  const M = await lade(), s = M.neu();
  s.inseln.witthall.besiedelt = true; M.setzeAuto(s, true);
  M.lade(s, 'holz', 18);
  assert.equal(M.segle(s, 'halmerau').ruht, true);
  laeuft(M, s, 120);
  assert.equal(s.schiff.ort, 'halmerau');
  assert.equal(M.siedle(s).ok, true);
  assert.ok(s.schiff.ruht && !s.schiff.auto);
  M.setzeAuto(s, true); laeuft(M, s, 10);
  assert.equal(s.schiff.ort, null, 'nach dem Neustart fährt es wieder');
});

test('Inseln, Fund 4: der Wind entscheidet, welche Richtung schneller ist', async () => {
  const M = await lade(), s = alleBesiedelt(M.neu());
  const vorteil = Array.from({ length: 24 }, (_, k) => { s.wind = (k * Math.PI) / 12; return M.rundzeit(s, 1) / M.rundzeit(s, -1); });
  assert.ok(Math.min(...vorteil) < 0.88 && Math.max(...vorteil) > 1.12, String(vorteil));
  s.wind = (vorteil.indexOf(Math.max(...vorteil)) * Math.PI) / 12;
  M.setzeAuto(s, true); assert.equal(M.wende(s).ok, true); laeuft(M, s, 6);
  assert.equal(s.schiff.ziel, 'halmerau');
});

test('Inseln, Fund 2 und 5: Mangel und Stillstand werden gemeldet, höchstens das Nötige', async () => {
  const M = await lade(), s = alleBesiedelt(M.neu());
  assert.deepEqual(M.warnungen(s, 'witthall'), []);
  s.inseln.witthall.lager.fisch = 0; s.inseln.witthall.plaetze[2] = betrieb('baeckerei');
  laeuft(M, s, 40);
  const w = M.warnungen(s, 'witthall');
  assert.deepEqual([w[0].art, w[0].gut], ['fehlt', 'fisch']);
  assert.deepEqual([w[1].art, w[1].anzahl, w[1].platz, w[1].grund], ['still', 1, 2, 'leute']);
  assert.equal(M.stimmungswort(M.stimmung(s, 'witthall')), 'traurig');
  assert.equal(M.stimmungswort(M.stimmung(s, 'tannhorn')), 'froh');
});

test('Inseln, Fund 6: Nachbarn, Ruf und Höhe zählen', async () => {
  const M = await lade(), s = alleBesiedelt(M.neu()), i = s.inseln.halmerau;
  const allein = M.proMinute(s, 'halmerau', 3, 'kornfeld');
  i.plaetze[2] = { typ: 'haus', stufe: 1, leute: 4, p: 0 };
  assert.ok(M.proMinute(s, 'halmerau', 3, 'kornfeld') > allein);
  assert.equal(M.boni(i, 6, 'kornfeld').length, 0, 'andere Höhenstufe ist kein Nachbar');
  const w = s.inseln.witthall; w.plaetze[6] = betrieb('schaeferei');
  const mitWeide = M.proMinute(s, 'witthall', 6); w.plaetze[7] = betrieb('steinbruch');
  assert.ok(M.proMinute(s, 'witthall', 6) < mitWeide);
  for (const n of [2, 4, 11]) w.plaetze[n] = betrieb('steinbruch');
  assert.equal(M.ruf(w), 'steinbruch');
  for (const n of [8, 9, 10]) w.plaetze[n] = betrieb('schaeferei');
  assert.equal(M.ruf(w), null, 'Gleichstand gibt keinen Ruf');
  const t = M.neu(), unten = M.proMinute(t, 'tannhorn', 2, 'holzfaeller'), oben = M.proMinute(t, 'tannhorn', 10, 'holzfaeller');
  assert.ok(oben < unten * 0.75, `${oben} gegen ${unten}`);
});

test('Inseln, Fund 10: alte und kaputte Spielstände werden gerettet', async () => {
  const M = await lade(), alt = JSON.parse(JSON.stringify(M.neu()));
  alt.v = 1; alt.t = 500; alt.inseln.tannhorn.lager.gold = 5; delete alt.inseln.tannhorn.lager.wolle;
  delete alt.schiff.ruht; delete alt.schiff.richtung;
  alt.inseln.tannhorn.plaetze[0] = betrieb('zauberturm'); alt.inseln.tannhorn.plaetze[2] = betrieb('holzfaeller');
  const s = M.wandle(alt);
  assert.equal(s.v, M.STAND); assert.equal(s.t, 500); assert.equal(s.schiff.richtung, 1);
  assert.equal(s.inseln.tannhorn.plaetze[0], null); assert.equal(s.inseln.tannhorn.plaetze[2].typ, 'holzfaeller');
  assert.equal(s.inseln.tannhorn.lager.wolle, 0); assert.ok(!('gold' in s.inseln.tannhorn.lager));
  laeuft(M, s, 60);
  for (const kaputt of [null, 7, {}, { inseln: {} }]) assert.equal(M.wandle(kaputt), null);
  const mitten = alleBesiedelt(M.neu()); M.setzeAuto(mitten, true); laeuft(M, mitten, 47);
  const ohneSteht = (x) => JSON.parse(JSON.stringify(x, (k, v) => (k === 'steht' ? undefined : v)));
  assert.deepEqual(ohneSteht(M.wandle(JSON.parse(JSON.stringify(mitten)))), ohneSteht(mitten), 'ein heutiger Stand bleibt unverändert');
});

test('Inseln: die Fischerei geht auf jeder Insel und bringt dort Fisch', async () => {
  const M = await lade();
  for (const id of ['tannhorn', 'witthall', 'halmerau']) {
    const s = alleBesiedelt(M.neu()); s.inseln[id].lager.fisch = 5;
    assert.equal(M.baue(s, id, 0, 'fischerei').ok, true, id);
    laeuft(M, s, 120);
    assert.ok(s.inseln[id].lager.fisch > 12, `${id}: ${s.inseln[id].lager.fisch}`);
    assert.equal(M.baubar(s, id, 2, 'fischerei').ok, false, 'nur am Hafen');
  }
});

test('Inseln: das Schiff hat drei Stufen, die letzte trägt mehr und ist schneller', async () => {
  const M = await lade(), s = alleBesiedelt(M.neu()), l = s.inseln.tannhorn.lager;
  const dauer = () => M.fahrzeit(s, 'tannhorn', 'witthall').sek, vorher = dauer();
  assert.equal(M.laderaum(s), 24);
  assert.equal(M.vergroessereSchiff(s).ok, true); assert.equal(M.laderaum(s), 48); assert.equal(dauer(), vorher);
  assert.equal(M.vergroessereSchiff(s).ok, false, 'Material fehlt');
  Object.assign(l, { holz: 40, stein: 40, wolle: 20 });
  assert.equal(M.vergroessereSchiff(s).ok, true); assert.equal(M.laderaum(s), 72); assert.ok(dauer() < vorher);
  assert.deepEqual([l.holz, l.stein, l.wolle], [0, 10, 0]);
  assert.equal(M.vergroessereSchiff(s).ok, false); assert.equal(M.naechstesSchiff(s), undefined);
  const alt = JSON.parse(JSON.stringify(s)); delete alt.schiff.ausbau; alt.schiff.gross = true;
  assert.equal(M.wandle(alt).schiff.ausbau, 2, 'das große Schiff aus alten Ständen bleibt groß');
});

test('Inseln: eine Hafenmeisterei fürs ganze Reich, der Spielstand merkt sie sich', async () => {
  const M = await lade(), s = M.neu(); Object.assign(s.inseln.tannhorn.lager, { holz: 40, stein: 40 });
  assert.equal(M.baueMeisterei(s, 'tannhorn').ok, false, 'erst ab zwei Inseln');
  alleBesiedelt(s); assert.equal(M.baueMeisterei(s, 'witthall').ok, true);
  assert.ok(s.nachBedarf); assert.equal(M.baueMeisterei(s, 'tannhorn').ok, false);
  const neu = M.wandle(JSON.parse(JSON.stringify(s))); assert.equal(neu.meisterei, 'witthall'); assert.equal(neu.nachBedarf, true);
  delete neu.meisterei; assert.equal(M.wandle(neu).nachBedarf, false);
});

test('Inseln: nach Bedarf kommt zuerst an Bord, was anderswo knapp wird', async () => {
  const M = await lade(), s = alleBesiedelt(M.neu()), w = s.inseln.witthall;
  M.baue(s, 'tannhorn', 0, 'fischerei'); M.baue(s, 'tannhorn', 2, 'holzfaeller');
  for (const n of [2, 3, 4]) w.plaetze[n] = { typ: 'haus', stufe: 1, leute: 4, p: 0 };
  w.lager.fisch = 0; w.lager.holz = 0; s.inseln.tannhorn.lager.fisch = 40; s.inseln.tannhorn.lager.holz = 40;
  s.meisterei = 'tannhorn'; s.nachBedarf = true; M.setzeAuto(s, true); laeuft(M, s, 1);
  assert.equal(M.geladen(s), 24, 'das Schiff fährt voll');
  assert.equal(s.schiff.ladung.fisch, 24, '16 Leute ohne Fisch gehen vor Holz auf Vorrat');
  s.schiff.ladung.fisch = 0; s.schiff.ladung.holz = 24; Object.assign(s.schiff, { ort: 'tannhorn', ziel: null, von: null, warte: 0 }); Object.assign(s.inseln.tannhorn.lager, { fisch: 40, holz: 10 });
  laeuft(M, s, 0.2);
  assert.ok(s.schiff.ladung.fisch >= 20, 'ein voller Laderaum macht dem Fisch Platz');
  s.inseln.tannhorn.plaetze[0] = null; s.inseln.tannhorn.lager.fisch = 25; // kein Fischer mehr, der Vorrat dort hilft trotzdem
  const b = M.bedarf(s, 'tannhorn', 'fisch'); assert.equal(b.ueber, 0); assert.ok(b.notfalls > 10);
});

test('Inseln: mit Hafenmeisterei fehlt weniger, und unterwegs geht nichts verloren', async () => {
  const M = await lade();
  const mangel = (nachBedarf) => {
    const s = alleBesiedelt(M.neu(1)), haus = (stufe) => ({ typ: 'haus', stufe, leute: stufe === 2 ? 6 : 4, p: 0 });
    const setze = (id, liste) => liste.forEach((x, n) => { s.inseln[id].plaetze[n] = typeof x === 'number' ? haus(x) : x && betrieb(x); });
    setze('tannhorn', ['fischerei', 'fischerei', 'holzfaeller', 'holzfaeller', 1, 'lager', 1, 1, 2, 2]);
    setze('witthall', [null, null, 'steinbruch', 1, 1, null, 'schaeferei', null, 'schaeferei', 2]);
    setze('halmerau', ['fischerei', null, 'kornfeld', 'kornfeld', 2, 2, 'baeckerei', 1, 'kornfeld']);
    for (const i of Object.values(s.inseln)) for (const g in i.lager) i.lager[g] = 12;
    s.meisterei = 'tannhorn'; s.nachBedarf = nachBedarf; M.setzeAuto(s, true);
    let n = 0;
    for (let k = 0; k < 360; k++) { laeuft(M, s, 5); for (const id in s.inseln) n += M.warnungen(s, id).filter((w) => w.art === 'fehlt').length; assert.ok(M.geladen(s) <= M.laderaum(s)); }
    return n;
  };
  const tabelle = mangel(false), bedarf = mangel(true);
  assert.ok(bedarf < tabelle / 2, `${bedarf} gegen ${tabelle}`);

  const s = alleBesiedelt(M.neu()); s.meisterei = 'tannhorn'; s.nachBedarf = true; M.baue(s, 'witthall', 2, 'steinbruch');
  s.inseln.witthall.lager.stein = 39; s.inseln.tannhorn.lager.stein = 0; M.setzeAuto(s, true);
  const summe = () => Object.values(s.inseln).reduce((n, i) => n + i.lager.wolle + i.lager.korn, 0) + s.schiff.ladung.wolle + s.schiff.ladung.korn, vorher = summe();
  laeuft(M, s, 200); assert.ok(Math.abs(summe() - vorher) < 1e-6);
});

test('Inseln: die Hafenmeisterei wendet das Schiff, wenn der Wind dreht', async () => {
  const M = await lade(), s = alleBesiedelt(M.neu()); s.meisterei = 'tannhorn'; s.nachBedarf = true; M.setzeAuto(s, true);
  s.wind = Array.from({ length: 24 }, (_, k) => (k * Math.PI) / 12).reduce((a, b) => { const v = (w) => { s.wind = w; return M.rundzeit(s, 1) - M.rundzeit(s, -1); }; return v(b) > v(a) ? b : a; });
  laeuft(M, s, 1); assert.equal(s.schiff.richtung, -1); assert.equal(s.schiff.ziel, 'halmerau');
});

// Ein geduldiger Bot spielt bis zum Leuchtturm
async function spiele(saat, protokoll, meisterei) {
  const M = await lade(), s = M.neu(saat);
  const plan = [
    ['tannhorn', 0, 'fischerei'], ['tannhorn', 2, 'holzfaeller'], ['tannhorn', 3, 'haus'], ['tannhorn', 4, 'holzfaeller'],
    ['siedle', 'witthall'], ['witthall', 2, 'steinbruch'], ['witthall', 3, 'haus'], ['witthall', 6, 'schaeferei'],
    ['siedle', 'halmerau'], ['halmerau', 2, 'kornfeld'], ['halmerau', 0, 'fischerei'], ['auto'],
    ['tannhorn', 5, 'lager'], ['tannhorn', 9, 'haus'], ['tannhorn', 1, 'fischerei'], ['halmerau', 3, 'haus'], ['halmerau', 4, 'haus'], ['halmerau', 5, 'haus'],
    ['auf', 'halmerau', 4], ['halmerau', 6, 'baeckerei'], ['auf', 'halmerau', 5], ['auf', 'tannhorn', 9],
    ['witthall', 7, 'schaeferei'], ['tannhorn', 6, 'holzfaeller'], ['tannhorn', 7, 'haus'], ['auf', 'halmerau', 3], ['halmerau', 7, 'haus'], ['auf', 'tannhorn', 7],
    ['tannhorn', 8, 'haus'], ['halmerau', 8, 'baeckerei'], ['halmerau', 9, 'kornfeld'], ['schiff'], ['tannhorn', 12, 'haus'], ['tannhorn', 11, 'leuchtturm'],
  ];
  if (meisterei) plan.splice(plan.findIndex((p) => p[0] === 'tannhorn' && p[2] === 'lager') + 1, 0, ['meisterei', 'tannhorn']);
  const marken = [];
  let k = 0;
  while (k < plan.length && s.t < 7200) {
    const [a, b, c] = plan[k];
    let fertig = false;
    if (a === 'schiff') fertig = M.vergroessereSchiff(s).ok;
    else if (a === 'meisterei') fertig = M.baueMeisterei(s, b).ok;
    else if (a === 'auto') fertig = M.setzeAuto(s, true).ok;
    else if (a === 'auf') fertig = M.werteAuf(s, b, c).ok;
    else if (a === 'siedle') {
      if (s.schiff.ort === b) fertig = M.siedle(s).ok;
      else if (s.schiff.ort === 'tannhorn' && s.inseln.tannhorn.lager.holz >= 19) { M.lade(s, 'holz', 18 - s.schiff.ladung.holz); M.lade(s, 'fisch', 6); M.segle(s, b); }
      else if (s.schiff.ort && s.schiff.ort !== 'tannhorn') M.segle(s, 'tannhorn');
    } else {
      fertig = M.baue(s, a, b, c).ok;
      if (!fertig && !s.schiff.auto && s.schiff.ort) { // von Hand Holz und Stein nachfahren
        if (s.schiff.ort === a) { for (const g of ['holz', 'stein', 'fisch']) M.lade(s, g, -99); if (a !== 'tannhorn' && !M.baubar(s, a, b, c).ok) M.segle(s, 'tannhorn'); }
        else if (s.schiff.ort === 'tannhorn' && s.inseln.tannhorn.lager.holz >= 12) { M.lade(s, 'holz', 14); M.lade(s, 'fisch', 8); M.segle(s, a); }
        else if (s.schiff.ort !== 'tannhorn') M.segle(s, 'tannhorn');
      }
    }
    if (fertig) { marken.push(`${(s.t / 60).toFixed(1)} min ${plan[k].join(' ')}`); k++; } else M.tick(s, 0.2);
  }
  if (protokoll) console.log(marken.join('\n'), '\nhängt an', plan[k], JSON.stringify(s.inseln, null, 0));
  return s;
}
test('Inseln: der Leuchtturm ist in vernünftiger Zeit erreichbar', async () => {
  for (const [saat, meisterei] of [[1], [7], [42], [1, true], [7, true], [42, true]]) {
    const s = await spiele(saat, !!process.env.INSELN_PROTOKOLL && saat === 1, meisterei);
    if (process.env.INSELN_PROTOKOLL) console.log(`Saat ${saat}${meisterei ? ' mit Hafenmeisterei' : ''}: ${(s.gewonnen / 60).toFixed(1)} min`);
    assert.ok(s.gewonnen, 'nicht gewonnen');
    assert.ok(s.gewonnen > 10 * 60 && s.gewonnen < 50 * 60, `Dauer ${s.gewonnen / 60} min`);
    for (const i of Object.values(s.inseln)) for (const n of Object.values(i.lager)) assert.ok(n >= 0 && Number.isFinite(n));
  }
});
