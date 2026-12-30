// Prüft die Waren, die mit dem überarbeiteten Einkauf dazukamen (garten/js/regeln.js), ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/sorten.js')), ...(await import('../garten/js/zucht.js')) });
const pflanze = (k, tage = 0) => ({ k, tage, nass: true, welk: false, ernten: 0 });

test('jede Art steht mit genau zwei Sorten im Einkauf, jede Ware ist lieferbar und hat ein Bild', async () => {
  const R = await laden(), quelle = require('node:fs').readFileSync(require('node:path').join(__dirname, '../garten/js/bilder.js'), 'utf8');
  for (const a in R.ARTEN) assert.equal(R.HANDEL.filter(k => k.startsWith(a)).length, 2, a);
  for (const k in R.WAREN) { assert.equal(R.WAREN[k].bald, undefined); assert.match(quelle, new RegExp(`\\b${k}:\\[`), k); }
  assert.equal(Object.values(R.ARTEN).filter(a => a.gruppe === 'Beeren').length, 6);
});

test('Sorte des Tages: selten, wechselt über Nacht, nur die heutige ist bestellbar', async () => {
  const R = await laden(), g = R.neuerGarten(), alt = g.angebot; g.geld = 100;
  assert.ok(!R.HANDEL.includes(alt)); assert.ok(R.bestellen(g, { [alt]: 1 })); assert.equal(g.geld, 85);
  R.nacht(g, () => 0); assert.notEqual(g.angebot, alt); assert.ok(!R.HANDEL.includes(g.angebot));
  assert.equal(R.bestellen(g, { [alt]: 1 }), false); R.auspacken(g); assert.equal(g.samen[alt], 1);
});

test('Pflanzholz füllt alle freien Plätze, solange Samen da sind', async () => {
  const R = await laden(), g = R.neuerGarten(); g.samen = { ra010: 12 };
  assert.equal(R.allePflanzen(g, 0, 'ra010'), 0); g.besitz.pflanzholz = true; g.beete[0][3] = pflanze('to010');
  assert.equal(R.allePflanzen(g, 0, 'ra010'), 9); assert.equal(R.allePflanzen(g, 1, 'ra010'), 3); assert.equal(g.samen.ra010, undefined);
});

test('Bollerwagen, Komposter, Sieb und Pinsel', async () => {
  const R = await laden(), g = R.neuerGarten(); g.besitz = { wagen: true, komposter: true, sieb: true };
  g.ernte = { ra010: 2 }; assert.equal(R.nacht(g).erloes, 14); assert.deepEqual(g.ernte, {});
  g.gruen = 5; assert.equal(R.kompostieren(g), 2); assert.equal(g.gruen, 1);
  g.samen = {}; g.beete[0][0] = pflanze('ra010', 2); R.ausreifen(g, 0, 0); R.nacht(g); R.nacht(g); assert.equal(g.samen.ra010, 3);
  assert.equal(R.jeTag(g), 3); g.besitz.feinpinsel = true; for (let i = 0; i < 5; i++) assert.ok(R.kreuzen(g, 'to010', 'to110')); assert.equal(R.kreuzen(g, 'to010', 'to110'), false);
});

test('Anzuchtregal: ein Tag Vorsprung in der ersten Nacht, Strom nur mit frischer Saat', async () => {
  const R = await laden(), g = R.neuerGarten(); g.geld = 100; g.besitz.anzucht = true; g.beete[0][0] = pflanze('to010');
  assert.equal(R.naechte(g, 0, g.beete[0][0]), 4); assert.equal(R.nacht(g).strom, 4); assert.equal(g.beete[0][0].tage, 2);
  R.giessen(g, 0, 0); assert.equal(R.nacht(g).strom, 0); assert.equal(g.beete[0][0].tage, 3);
  g.beete[1][0] = pflanze('to010'); g.technik.aus.anzucht = true; assert.equal(R.nacht(g).strom, 0); assert.equal(g.beete[1][0].tage, 1);
});

test('Düngemischer düngt das vollste gegossene Beet und braucht Kompost, Sortiermaschine bringt je Stück 1 Münze', async () => {
  const R = await laden(), g = R.neuerGarten(); g.besitz.mischer = true;
  const saeen = () => { g.beete[0][0] = pflanze('to010'); g.beete[1][0] = pflanze('to010'); g.beete[1][1] = pflanze('to010'); };
  saeen(); assert.equal(R.nacht(g, Math.random, 1).kompost, 0); assert.equal(g.beete[1][0].tage, 1);
  saeen(); assert.equal(R.nacht(g, Math.random, 5).kompost, 2); assert.equal(g.beete[1][0].tage, 2); assert.equal(g.beete[0][0].tage, 1); assert.deepEqual(g.geduengt, []);
  assert.equal(R.nacht(g, Math.random, 5).kompost, 0);
  g.kiste = { ra010: 3 }; const vorher = R.kistenwert(g); g.besitz.sortierer = true; assert.equal(R.kistenwert(g), vorher + 3);
});

test('wer die Ernte abends von selbst zur Kiste bringt', async () => {
  const R = await laden(), g = R.neuerGarten(); assert.equal(R.traeger(g), '');
  g.besitz.helfer = true; assert.equal(R.traeger(g), 'helfer'); g.technik.aus.helfer = true; assert.equal(R.traeger(g), '');
  g.technik.aus.helfer = false; g.geld = 0; assert.equal(R.traeger(g), '', 'ohne Geld für Strom kommt er nicht');
  g.besitz.wagen = true; assert.equal(R.traeger(g), 'wagen');
});

for (const name of ['Ranunkel', 'Aubergine', 'Gurke']) test(`${name}: Samen gibt es immer zu kaufen`, async () => {
  const R = { ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/sorten.js')) }, g = R.neuerGarten();
  const l = R.HANDEL.filter(k => R.lies(k).art.name === name); assert.equal(l.length, 2);
  assert.ok(R.bestellen(g, { [l[0]]: 2 })); R.nacht(g); R.auspacken(g); assert.equal(g.samen[l[0]], 2); assert.ok(R.pflanzen(g, 4, 0, l[0]));
});
