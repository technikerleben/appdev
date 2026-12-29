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
