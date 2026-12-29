// Prüft die Spielregeln fürs Gärtnern (garten/js/regeln.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/sorten.js')) });

test('Radieschen: pflanzen, zweimal gießen, ernten, verkaufen', async () => {
  const R = await laden(), g = R.neuerGarten();
  assert.ok(R.pflanzen(g, 4, 0, 'ra010')); assert.equal(g.samen.ra010, 3);
  assert.equal(R.pflanzen(g, 4, 0, 'ra010'), false);
  for (let i = 0; i < 2; i++) { assert.equal(R.giessen(g, 4, 0), 1); R.nacht(g); }
  assert.equal(R.ernten(g, 4, 0), 1); assert.equal(g.beete[4][0], null);
  assert.equal(R.verkaufen(g), 1); assert.equal(R.nacht(g).erloes, 7); assert.equal(g.geld, 47);
});

test('ohne Wasser wächst nichts, aber nichts stirbt', async () => {
  const R = await laden(), g = R.neuerGarten(); R.pflanzen(g, 4, 0, 'to010');
  for (let i = 0; i < 30; i++) R.nacht(g);
  const p = g.beete[4][0]; assert.equal(p.tage, 0); assert.ok(p.welk);
  R.giessen(g, 4, 0); assert.equal(p.welk, false); R.nacht(g); assert.equal(p.tage, 1);
});

test('jede Art bringt genau die geplanten Ernten und 1,6 bis 2,4 Münzen je Tag', async () => {
  const R = await laden();
  for (const [k, a] of Object.entries(R.ARTEN)) {
    const g = R.neuerGarten(), s = k + '000'; g.samen = { [s]: 1 }; R.pflanzen(g, 0, 0, s);
    let tage = 0, ernten = 0;
    while (g.beete[0][0]) { R.giessen(g, 0, 0); R.nacht(g); tage++; ernten += R.ernten(g, 0, 0); assert.ok(tage < 60); }
    assert.equal(ernten, a.weitere + 1, a.name);
    const gewinn = (ernten * a.erloes - a.saat) / tage;
    assert.ok(gewinn >= 1.55 && gewinn <= 2.45, `${a.name}: ${gewinn}`);
  }
});

test('Bestellung kommt am nächsten Tag, zu teure wird abgelehnt', async () => {
  const R = await laden(), g = R.neuerGarten();
  assert.equal(R.bestellen(g, { to010: 5 }), false); assert.equal(R.bestellen(g, { solar: 1 }), false); assert.equal(g.geld, 40);
  assert.ok(R.bestellen(g, { kanne: 1, ra010: 2 })); assert.equal(g.geld, 4); assert.equal(R.anzahl(g.paket), 0);
  assert.ok(R.nacht(g).paket); R.auspacken(g); assert.equal(g.samen.ra010, 6); assert.ok(g.besitz.kanne); assert.equal(R.anzahl(g.paket), 0);
});

test('kleine Kanne reicht für 6, große fürs ganze Beet', async () => {
  const R = await laden(), g = R.neuerGarten(); g.samen = { ra010: 10 };
  for (let i = 0; i < 10; i++) R.pflanzen(g, 0, i, 'ra010');
  assert.equal(R.giessen(g, 0, 0), 6); assert.equal(R.giessen(g, 0, 0), 4); R.nacht(g);
  g.besitz.kanne = true; assert.equal(R.giessen(g, 0, 0), 10);
});

test('wer nichts mehr hat, bekommt zwei Samen', async () => {
  const R = await laden(), g = R.neuerGarten(); g.geld = 0; g.samen = {};
  assert.ok(R.nacht(g).geschenk); R.auspacken(g); assert.equal(g.samen.ra010, 2);
});

test('der Versandhandel führt nur gültige Sorten', async () => {
  const R = await laden(); assert.equal(new Set(R.HANDEL).size, R.HANDEL.length); R.HANDEL.forEach(R.lies);
});

test('der Erntekorb nimmt alles Reife im Beet, Unreifes bleibt', async () => {
  const R = await laden(), g = R.neuerGarten(), p = (k, tage) => ({ k, tage, nass: false, welk: false, ernten: 0 });
  g.beete[2][0] = p('ra010', 2); g.beete[2][1] = p('da411', 5); g.beete[2][2] = p('to010', 5); g.beete[2][3] = p('to010', 1);
  assert.equal(R.ernteBeet(g, 2), 3); assert.deepEqual(g.ernte, { ra010: 1, da411: 1, to010: 1 });
  assert.equal(g.beete[2][0], null); assert.equal(g.beete[2][2].ernten, 1); assert.equal(g.beete[2][3].tage, 1);
  assert.equal(R.ernteBeet(g, 2), 0);
});

test('Giersch: ein Stich nimmt höchstens drei Felder im selben Fleck', async () => {
  const R = await laden(), l = R.GIERSCH.map(() => 0);
  const w = R.gierschGraben(l, 0); assert.equal(w[0], 0); assert.ok(w.length <= 3);
  assert.deepEqual(l.slice(6), R.GIERSCH.slice(6).map(() => 0));
});

test('Giersch kehrt nur auf Nachbarfelder zurück, ein geräumter Fleck bleibt frei', async () => {
  const R = await laden(), l = R.GIERSCH.map(() => 0);
  l[0] = -1; assert.deepEqual(R.gierschNacht(l, 3), []); assert.deepEqual(R.gierschNacht(l, 4), [0]); assert.equal(l[0], 0);
  for (let i = 0; i < 6; i++) l[i] = -1;
  for (let t = 2; t < 40; t++) R.gierschNacht(l, t);
  assert.ok(l.slice(0, 6).every(z => z === -1)); assert.equal(l.length, R.GIERSCH.length);
  l[R.MESSERFELD] = -1; assert.deepEqual(R.gierschNacht(l, 4, R.MESSERFELD), []);
});

test('Fensterglas wird gezählt, heiles Glas bringt je Stück eine Münze mehr', async () => {
  const R = await laden(), g = R.neuerGarten();
  assert.ok(R.bestellen(g, { glas: 3 })); assert.equal(g.geld, 16); R.nacht(g); R.auspacken(g);
  assert.equal(g.material.glas, 3); assert.equal(g.besitz.glas, undefined);
  g.kiste = { ra010: 2 }; const vorher = R.kistenwert(g); g.heil = true; assert.equal(R.kistenwert(g), vorher + 2);
});
