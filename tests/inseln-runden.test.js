const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const js = (datei) => import(pathToFileURL(path.join(__dirname, '../inseln/js', datei)).href);
const lade = async () => ({ M: await js('modell.js'), R: await js('runden.js'), D: await js('daten.js') });
const laeuft = (M, s, sek) => { for (let k = 0; k < sek * 5; k++) M.tick(s, 0.2); };
const betrieb = (typ) => ({ typ, phase: 'arbeit', p: 0, halt: '' });
const haus = (stufe) => ({ typ: 'haus', stufe, leute: stufe === 2 ? 6 : 4, p: 0 });
const voll = (s) => { for (const i of Object.values(s.inseln)) { i.besiedelt = true; for (const g in i.lager) i.lager[g] = 30; } return s; };

test('Sackgasse: der Fahrplan bringt Korn zur Bäckerei, egal auf welcher Insel, und sonst nirgendwohin', async () => {
  const { M } = await lade(), s = voll(M.neu());
  s.inseln.halmerau.plaetze[2] = betrieb('kornfeld');
  s.inseln.tannhorn.plaetze[1] = betrieb('baeckerei'); s.inseln.tannhorn.plaetze[2] = haus(2);
  s.inseln.tannhorn.lager.korn = 0; s.inseln.tannhorn.lager.brot = 0; s.inseln.witthall.lager.korn = 0;
  M.setzeAuto(s, true); laeuft(M, s, 240);
  assert.ok(s.inseln.tannhorn.lager.brot > 5); assert.equal(s.inseln.witthall.lager.korn, 0);
});

test('Sackgasse: auf Halmerau zieht auch ohne eigene Fischerei jemand ein', async () => {
  const { M } = await lade(), s = voll(M.neu());
  s.inseln.halmerau.lager.fisch = 0; s.inseln.halmerau.satt.fisch = 0; s.inseln.halmerau.plaetze[2] = { ...haus(1), leute: 1 };
  s.inseln.tannhorn.plaetze[0] = betrieb('fischerei');
  M.setzeAuto(s, true); laeuft(M, s, 240);
  assert.equal(s.inseln.halmerau.plaetze[2].leute, 4);
});

test('Runden: Spielstände von vorher laufen wie bisher weiter', async () => {
  const { M, R } = await lade(), alt = JSON.parse(JSON.stringify(M.neu())); delete alt.runde;
  const s = M.wandle(alt); assert.equal(s.runde, null); assert.equal(R.auftraege(s), M.AUFTRAEGE);
});

test('Runden: jede Saat würfelt, und der Spielstand merkt sich alles', async () => {
  const { M, R } = await lade(), arten = new Set();
  for (let k = 1; k < 40; k++) {
    const s = R.wuerfle(M.neu(k * 99)); assert.equal(new Set(s.runde.ziele).size, 2);
    arten.add(Object.values(s.inseln).map((i) => i.eigen).join() + s.runde.ziele);
    voll(s); s.schiff.auto = true; R.waehleZiel(s, s.runde.ziele[1]); laeuft(M, s, 70); assert.ok(s.runde.besuch.da);
    s.inseln.tannhorn.schub = { typ: 'fischerei', plus: 0.6, rest: 50 };
    const n = M.wandle(JSON.parse(JSON.stringify(s)));
    assert.deepEqual(n.runde, s.runde); assert.equal(n.inseln.witthall.eigen, s.inseln.witthall.eigen); assert.deepEqual(n.inseln.tannhorn.schub, s.inseln.tannhorn.schub);
  }
  assert.ok(arten.size > 25, String(arten.size));
});

test('Runden: ein Besuch rechnet genau ab, wegschicken kostet nichts', async () => {
  const { M, R, D } = await lade();
  for (const art in R.BESUCHE) for (const k of [0, 1, -1]) {
    const s = voll(R.wuerfle(M.neu(5))), i = s.inseln.tannhorn;
    i.plaetze[0] = betrieb('fischerei'); i.plaetze[2] = betrieb('holzfaeller'); i.plaetze[3] = { ...haus(1), leute: 1 };
    s.runde.besuch.da = { art, insel: 'tannhorn', ...R.BESUCHE[art](s, 'tannhorn', i), rest: 9 };
    const w = s.runde.besuch.da.wahl[k], vorher = { ...i.lager };
    assert.equal(R.antworte(s, k).ok, true); assert.equal(s.runde.besuch.da, null);
    for (const g of D.GUT_IDS) assert.equal(i.lager[g], vorher[g] - (w?.nimmt[g] || 0) + (w?.gibt?.[g] || 0), `${art} ${k} ${g}`);
    if (w?.gaeste) assert.equal(i.plaetze[3].leute, 4);
  }
});

test('Runden: jedes große Ziel lässt sich abschließen', async () => {
  const { M, R } = await lade();
  for (const ziel of ['fest', 'fahrt', 'leuchtturm']) {
    const s = voll(R.wuerfle(M.neu(3))); s.runde.ziele = [ziel, 'x']; R.waehleZiel(s, ziel);
    for (const i of Object.values(s.inseln)) { for (let n = 2; n < 8; n++) i.plaetze[n] = haus(n < 4 ? 2 : 1); for (const g in i.lager) i.lager[g] = 50; }
    assert.equal(M.baubar(s, 'tannhorn', 11, 'leuchtturm').ok, ziel === 'leuchtturm');
    if (ziel === 'fahrt') { assert.equal(R.zielReif(s, 'tannhorn').ok, false); s.schiff.ausbau = 3; assert.equal(R.zielReif(s, 'witthall').ok, false); }
    if (ziel === 'leuchtturm') M.baue(s, 'tannhorn', 11, 'leuchtturm'); else assert.equal(R.erreiche(s, 'tannhorn').ok, true);
    M.tick(s, 0.1); assert.ok(s.gewonnen); assert.equal(s.auftrag, R.auftraege(s).length);
  }
});
