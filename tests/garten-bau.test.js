// Prüft den Baumodus im Gewächshausspiel (garten/js/bau.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/bau.js')) });

test('jedes Beet darf an seinem Anfangsplatz stehen, auch solange Giersch wuchert', async () => {
  const R = await laden(), g = R.neuerGarten(), wild = R.gierschLand(R.GIERSCH.map(() => 0)).map(([x, z]) => [x + .5, x + .5, z + .5, z + .5]);
  assert.equal(g.orte.length, g.beete.length);
  g.orte.forEach(([x, z], b) => { assert.deepEqual(R.raster(x, z), [x, z]); assert.equal(R.hindernis(g.orte, b, x, z, wild), ''); });
  assert.notEqual(g.orte[0], R.ORTE[0]);
});

test('ein leeres Beet lässt sich verschieben, ein bepflanztes nicht', async () => {
  const R = await laden(), g = R.neuerGarten();
  assert.equal(R.verschieben(g, 4, 7.6, 6.15), ''); assert.deepEqual(g.orte[4], [7.6, 6.15]);
  R.pflanzen(g, 4, 0, 'ra010');
  assert.match(R.verschieben(g, 4, 3.1, 6.15), /wächst/); assert.deepEqual(g.orte[4], [7.6, 6.15]);
  assert.equal(R.verschieben(g, 5, 7.6, 4.35), '', 'andere leere Beete bleiben beweglich');
});

test('Wände, Beete, Dinge und Wildwuchs halten ein Beet auf', async () => {
  const R = await laden(), o = R.neuerGarten().orte;
  assert.match(R.hindernis(o, 0, .7, 2.55), /Wand/); assert.match(R.hindernis(o, 0, 3.1, 9.45), /Wand/);
  assert.match(R.hindernis(o, 0, 3.1, 4.05), /Beet/); assert.match(R.hindernis(o, 5, 12.1, 4.35), /im Weg/);
  assert.match(R.hindernis(o, 0, 7.6, 1.95, [[7.5, 7.5, 1.5, 1.5]]), /wuchert/);
});

test('kein Umbau versperrt den Weg zu Beeten, Kiste und Tür', async () => {
  const R = await laden(), g = R.neuerGarten(); g.geld = 9999;
  assert.match(R.hindernis(g.orte, 0, 7.6, 9.15), /Laufweg versperrt/);
  for (let o; (o = R.freierOrt(g.orte)) && !R.bauen(g, ...o););
  const d = R.gitter(g.orte); g.orte.forEach(o => assert.ok(R.davor(d, o).length)); assert.equal(d[R.feld(8.5, 9.6)], 0);
  assert.ok(g.orte.length > 7, `${g.orte.length} Beete`); assert.ok(g.orte.length <= R.HOECHSTENS);
});

test('ein neues Beet kostet 50 Münzen und ist gleich bepflanzbar', async () => {
  const R = await laden(), g = R.neuerGarten(), o = R.freierOrt(g.orte);
  assert.match(R.bauen(g, ...o), /50/); assert.equal(g.beete.length, 6);
  g.geld = 60; assert.equal(R.bauen(g, ...o), ''); assert.equal(g.geld, 10); assert.equal(g.beete.length, 7);
  assert.ok(R.pflanzen(g, 6, 9, 'ra010')); assert.equal(R.giessen(g, 6), 1); R.nacht(g); assert.equal(g.beete[6][9].tage, 1);
});

test('ein leeres Beet lässt sich drehen und zurückdrehen, ein bepflanztes nicht', async () => {
  const R = await laden(), g = R.neuerGarten();
  assert.match(R.verschieben(g, 1, 3.1, 4.35, [], 1), /Beet/, 'zwischen zwei Nachbarn ist kein Platz'); assert.deepEqual(g.orte[1], [3.1, 4.35]);
  assert.equal(R.verschieben(g, 5, 7.6, 4.35, [], 1), ''); assert.deepEqual(g.orte[5], [7.6, 4.35, 1]);
  assert.equal(R.verschieben(g, 5, 7.6, 4.65), '', 'beim Verschieben bleibt es gedreht'); assert.deepEqual(g.orte[5], [7.6, 4.65, 1]);
  R.pflanzen(g, 5, 0, 'ra010'); assert.match(R.verschieben(g, 5, 7.6, 4.65, [], 0), /wächst/); g.beete[5][0] = null;
  assert.equal(R.verschieben(g, 5, 7.6, 4.65, [], 0), ''); assert.deepEqual(g.orte[5], [7.6, 4.65]);
});

test('gedrehte Beete halten Abstand zu Wand und Nachbarn und lassen den Laufweg frei', async () => {
  const R = await laden();
  assert.match(R.hindernis([], -1, 3.1, 1.65, [], 1), /Wand/); assert.equal(R.hindernis([], -1, 3.1, 1.95, [], 1), '');
  assert.match(R.hindernis([[4, 4.05, 1]], -1, 5.2, 4.05, [], 1), /Beet/); assert.equal(R.hindernis([[4, 4.05, 1]], -1, 5.5, 4.05, [], 1), '', 'längs dürfen sie aneinanderstoßen');
  const o = [[6.1, 4.65, 1]], d = R.gitter(o), zu = (x, z) => d[R.feld(x, z)];
  assert.equal(zu(6.1, 5.6), 1); assert.equal(zu(7.4, 4.65), 0); assert.ok(R.davor(d, o[0]).length);
  const g = R.neuerGarten(); g.geld = 9999; g.orte.length = 0;
  for (let i = 0; i < 12; i++) { const wo = []; for (let x = .1; x < 14; x += .3) for (let z = .15; z < 11; z += .3) wo.push(R.raster(x, z)); if (!wo.some(q => !R.bauen(g, ...q, [], 1))) break; }
  const e = R.gitter(g.orte); assert.ok(g.orte.length > 5); g.orte.forEach(q => assert.ok(R.davor(e, q).length)); assert.equal(e[R.feld(8.5, 9.6)], 0);
});

test('Pflanzplätze gedrehter Beete liegen auf dem Beet', async () => {
  const R = await laden();
  for (const o of [[3.1, 4.35], [3.1, 4.35, 1]]) for (const dx of [-1, 0, 1]) for (const dz of [-.27, .27]) assert.ok(R.auf(o, ...R.lokal(o, dx, dz), 1.3, .56));
  assert.ok(R.lokal([3, 4, 1], 1, 0).every((v, i) => Math.abs(v - [3, 3][i]) < 1e-9));
});
