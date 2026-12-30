// Prüft den Samenroboter (garten/js/regeln.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = () => import('../garten/js/regeln.js');
const pflanze = (k, tage = 0) => ({ k, tage, nass: false, welk: false, ernten: 0 });
const garten = R => { const g = R.neuerGarten(); g.samen = { ra010: 1 }; g.geld = 1000; g.besitz.saatrobo = true; return g; };

test('aus einem Samen wird ein volles Beet, das immer weiter Samen liefert', async () => {
  const R = await laden(), g = garten(R); R.stelleRobo(g, 2, 'ra010');
  assert.equal(R.nacht(g).strom, 6); assert.equal(g.beete[2].filter(p => p).length, 1);
  for (let i = 0; i < 24; i++) { R.nacht(g); assert.equal(R.durstZahl(g), 0); }
  assert.equal(g.beete[2].filter(p => p?.k === 'ra010').length, 10);
  const vorher = g.samen.ra010 || 0; for (let i = 0; i < 8; i++) R.nacht(g);
  assert.equal(g.samen.ra010 - vorher, 20); assert.deepEqual(g.ernte, {}); assert.deepEqual(g.kiste, {});
});

test('fremde Pflanzen reifen aus und geben Samen, danach gehört das Beet der neuen Sorte', async () => {
  const R = await laden(), g = garten(R); g.samen = { ra010: 20 }; g.besitz.helfer = true; g.beete[0][0] = pflanze('to210', 4);
  assert.deepEqual(R.roboWahl(g, 0), ['ra010', 'to210']); R.stelleRobo(g, 0, 'ra010');
  const r = R.nacht(g); assert.equal(r.reif, 0); assert.equal(g.beete[0][0].reift, 2);
  R.nacht(g); const s = R.nacht(g); assert.ok(s.samen.includes('to210')); assert.equal(g.samen.to210, 2); assert.equal(g.beete[0][0].k, 'ra010');
});

test('abgestellt, ohne Beet oder ohne Geld tut er nichts und kostet nichts', async () => {
  const R = await laden(), g = garten(R); assert.equal(R.stromplan(g).kosten, 0);
  R.stelleRobo(g, 1, 'ra010'); g.geld = 0; const r = R.nacht(g); assert.equal(r.still, 1); assert.equal(r.strom, 0); assert.equal(g.samen.ra010, 1);
  g.beete[1][0] = pflanze('to010'); assert.equal(R.durstZahl(g), 1); g.geld = 100; assert.equal(R.durstZahl(g), 0);
  R.stelleRobo(g, 1, ''); assert.equal(R.roboSorte(g, 1), ''); assert.equal(R.stromplan(g).kosten, 0); assert.equal(R.durstZahl(g), 1);
});

test('alte Spielstände ohne das Feld laufen weiter', async () => {
  const R = await laden(), g = garten(R); delete g.technik.saat; R.nacht(g); assert.deepEqual(R.roboBeete(g), []);
  R.stelleRobo(g, 0, 'ra010'); assert.equal(R.roboSorte(g, 0), 'ra010');
});

test('Lampe und Anzuchtregal wirken schon auf das, was er abends sät', async () => {
  const R = await laden(), g = garten(R); g.technik.lampen = 1; R.haenge(g, 0); g.besitz.anzucht = true; g.samen = { to010: 10 }; R.stelleRobo(g, 0, 'to010');
  assert.equal(R.nacht(g).strom, 16); assert.equal(g.beete[0][0].tage, 3);
});
