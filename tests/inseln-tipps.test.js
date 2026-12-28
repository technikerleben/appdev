const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const hole = (d) => import(pathToFileURL(path.join(__dirname, '../inseln/js', d)).href);
const kopie = (x) => JSON.parse(JSON.stringify(x));
const laeuft = (M, s, sek) => { for (let k = 0; k < sek * 5; k++) M.tick(s, 0.2); };

test('Tipps: jeder passt genau dann, wenn seine Lage eintritt', async () => {
  const M = await hole('modell.js'), T = await hole('tipps.js');
  const wo = (id, s) => T.tippMit(id).wo(s), frisch = () => M.neu();
  for (const t of T.TIPPS) assert.equal(t.wo(frisch()), null, `${t.id} passt schon am Anfang`);

  let s = frisch(); s.t = 160; assert.equal(wo('herbst', s), ''); assert.equal(wo('winter', s), null);
  s.t = 230; assert.equal(wo('winter', s), ''); assert.equal(wo('herbst', s), null);

  s = frisch(); s.inseln.tannhorn.lager.fisch = 0; laeuft(M, s, 20); assert.equal(wo('warnung', s), 'geh:karte');

  s = frisch(); M.baue(s, 'tannhorn', 3, 'holzfaeller'); s.inseln.tannhorn.lager.holz = 40; laeuft(M, s, 1);
  assert.equal(wo('voll', s), 'sieh:tannhorn:3');

  s = frisch(); M.baue(s, 'tannhorn', 3, 'holzfaeller'); assert.equal(wo('nachbarn', s), 'sieh:tannhorn:2');
  M.baue(s, 'tannhorn', 2, 'holzfaeller'); assert.equal(wo('nachbarn', s), null, 'haben sich schon');
  assert.equal(wo('ruf', s), null); M.baue(s, 'tannhorn', 5, 'holzfaeller'); assert.equal(wo('ruf', s), 'sieh:tannhorn:2');

  s = frisch(); M.baue(s, 'tannhorn', 2, 'haus'); laeuft(M, s, 40); assert.equal(wo('handwerker', s), null);
  s.inseln.tannhorn.lager.wolle = 2; assert.equal(wo('handwerker', s), 'sieh:tannhorn:2');

  s = frisch(); for (const i of Object.values(s.inseln)) i.besiedelt = true;
  M.setzeAuto(s, true); if (M.rundzeit(s) < M.rundzeit(s, -1)) M.wende(s);
  assert.equal(wo('wind', s), 'fahrplan'); M.wende(s); assert.equal(wo('wind', s), null);
  assert.equal(wo('meisterei', s), null, 'kein Material');
  Object.assign(s.inseln.witthall.lager, { holz: 30, stein: 30 }); assert.equal(wo('meisterei', s), 'kontor:witthall');
  M.baueMeisterei(s, 'witthall'); M.wende(s); assert.equal(wo('meisterei', s), null); assert.equal(wo('wind', s), null, 'gewendet wird jetzt von selbst');
});

test('Tipps: einmal, höchstens einer pro Minute, nicht während der Führung', async () => {
  const M = await hole('modell.js'), T = await hole('tipps.js'), s = M.neu(7, true);
  s.t = 230; assert.equal(T.faellig(s), null, 'Führung läuft');
  s.lehre = null; s.inseln.tannhorn.lager.fisch = 0; s.inseln.tannhorn.satt.fisch = 0;
  assert.equal(T.faellig(s).id, 'winter'); T.merke(s, 'winter');
  assert.equal(T.faellig(s), null); s.t += 59; assert.equal(T.faellig(s), null);
  s.t += 2; assert.equal(T.faellig(s).id, 'warnung');
  s.tipps.an = false; assert.equal(T.faellig(s), null);
});

test('Tipps: Nachschlagen und Spielstände', async () => {
  const M = await hole('modell.js'), T = await hole('tipps.js'), s = M.neu(7, true);
  assert.equal(T.nachlesbar(s).length, 0);
  T.merke(s, 'ruf'); assert.deepEqual(T.nachlesbar(s).map((t) => t.id), ['ruf']); assert.equal(T.nochOffen(s), T.TIPPS.length - 1);
  assert.deepEqual(M.wandle(kopie(s)).tipps, s.tipps);
  s.tipps.an = false; assert.equal(T.nochOffen(s), 0);
  const alt = kopie(M.neu()); delete alt.tipps; delete alt.lehre; alt.auftrag = 5;
  assert.deepEqual(M.wandle(alt).tipps, { an: false, gesehen: [], naechster: 0 }, 'alte Spiele werden nicht mit Tipps überrascht');
  assert.deepEqual(M.wandle({ ...alt, tipps: { an: 1, gesehen: ['ruf', 'ruf', 3, 'unbekannt'], naechster: 'x' } }).tipps, { an: true, gesehen: ['ruf', 'unbekannt'], naechster: 0 });
  for (const t of T.TIPPS) assert.ok(t.titel.length <= 26, `${t.titel} passt nicht in die Leiste`);
});
