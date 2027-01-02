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

test('jede Art bringt genau die geplanten Ernten und 1,6 bis 2,4 Münzen je Tag, Tropen vor dem Heizen 3 bis 3,8', async () => {
  const R = await laden();
  for (const [k, a] of Object.entries(R.ARTEN)) {
    const g = R.neuerGarten(), s = k + '000', warm = a.gruppe === 'Tropen'; g.samen = { [s]: 1 }; g.geld = 9999;
    if (warm) { g.orangerie = { rest: 0 }; g.orte[0] = [2.8, -1.95]; }
    assert.ok(R.pflanzen(g, 0, 0, s));
    let tage = 0, ernten = 0;
    while (g.beete[0][0]) { R.giessen(g, 0, 0); R.nacht(g); tage++; ernten += R.ernten(g, 0, 0); assert.ok(tage < 60); }
    assert.equal(ernten, a.weitere + 1, a.name);
    const gewinn = (ernten * a.erloes - a.saat) / tage;
    assert.ok(warm ? gewinn >= 3 && gewinn <= 3.8 : gewinn >= 1.55 && gewinn <= 2.45, `${a.name}: ${gewinn}`);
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

test('Überraschungstütchen bringt nur Sorten, die der Shop nicht führt', async () => {
  const R = await laden(), g = R.neuerGarten(); g.samen = {}; g.geld = 1000;
  assert.ok(R.bestellen(g, { tuete: 100 })); assert.equal(g.geld, 200); R.nacht(g);
  const l = R.auspacken(g); assert.equal(R.anzahl(g.samen), 100); assert.equal(g.besitz.tuete, undefined);
  for (const k in g.samen) { R.lies(k); assert.ok(!R.HANDEL.includes(k), k); }
  assert.equal(l.reduce((s, [, n]) => s + n, 0), 100); assert.equal(R.selten(() => 0).slice(0, 2), 'to');
});

test('Dünger kostet Kompost und lässt ein gegossenes Beet zwei Tage wachsen', async () => {
  const R = await laden(), g = R.neuerGarten();
  assert.equal(R.bestellen(g, { duenger: 2 }, 5), false); assert.equal(R.kompostpreis({ duenger: 2, ra010: 4 }), 6);
  assert.ok(R.bestellen(g, { duenger: 2 }, 6)); assert.equal(g.geld, 30); R.nacht(g); R.auspacken(g); assert.equal(g.material.duenger, 2);
  assert.equal(R.duengen(g, 0), false);
  R.pflanzen(g, 0, 0, 'to010'); R.pflanzen(g, 1, 0, 'ra010');
  assert.ok(R.duengen(g, 0)); assert.equal(R.duengen(g, 0), false); assert.equal(g.material.duenger, 1);
  R.nacht(g); assert.equal(g.beete[0][0].tage, 0); assert.deepEqual(g.geduengt, [0]);
  R.giessen(g, 0, 0); R.giessen(g, 1, 0); R.nacht(g);
  assert.equal(g.beete[0][0].tage, 2); assert.equal(g.beete[1][0].tage, 1); assert.deepEqual(g.geduengt, []);
  g.beete[0][0].tage = 4; R.duengen(g, 0); R.giessen(g, 0, 0); R.nacht(g); assert.equal(g.beete[0][0].tage, 5);
});

test('vier abgeerntete Pflanzen ergeben einen Kompost, der Rest zählt weiter', async () => {
  const R = await laden(), g = R.neuerGarten();
  for (let i = 0; i < 6; i++) g.beete[0][i] = { k: 'ra010', tage: 2, nass: false, welk: false, ernten: 0 };
  g.beete[0][6] = { k: 'to010', tage: 5, nass: false, welk: false, ernten: 0 };
  R.ernteBeet(g, 0); assert.equal(R.kompostieren(g), 1); assert.equal(g.gruen, 2); assert.equal(R.kompostieren(g), 0);
});

test('Preise: gute Schere lieferbar, Technik kostet drei- bis vierstellig', async () => {
  const R = await laden(), g = R.neuerGarten(); g.geld = 45;
  assert.ok(R.bestellen(g, { schere: 1 })); R.nacht(g); R.auspacken(g); assert.ok(g.besitz.schere);
  const technik = Object.values(R.WAREN).filter(w => w.rubrik === 3); assert.ok(technik.every(w => w.preis >= 600 && !w.bald));
});

test('ein Tipp erntet nur diese Pflanze, der Erntekorb das ganze Beet', async () => {
  const R = await import('../garten/js/regeln.js'), g = R.neuerGarten(), p = k => ({ k, tage: 9, nass: false, welk: false, ernten: 0 });
  for (let i = 0; i < 4; i++) g.beete[0][i] = p('da411');
  assert.equal(R.ernten(g, 0, 1), 1); assert.equal(g.beete[0].filter(q => q).length, 3); assert.equal(R.ernten(g, 0, 1), 0); assert.equal(R.ernteBeet(g, 0), 3); assert.equal(g.ernte.da411, 4);
});

test('Beet leeren: alle Pflanzen sind weg, und es gibt nichts dafür', async () => {
  const R = await laden(), g = R.neuerGarten(); g.samen.ra010 = 12;
  for (let i = 0; i < 4; i++) R.pflanzen(g, 4, i, 'ra010');
  R.pflanzen(g, 5, 0, 'ra010'); g.beete[4][0].tage = 99; g.beete[4][1].tage = 99; g.beete[4][1].reift = 1;
  const { beete, ...vorher } = structuredClone(g);
  assert.equal(R.leeren(g, 4), 4); assert.ok(g.beete[4].every(p => p === null)); assert.equal(g.beete[4].length, R.PLAETZE);
  const { beete: danach, ...rest } = structuredClone(g); assert.deepEqual(rest, vorher); assert.deepEqual(danach[5], beete[5]);
  assert.equal(R.leeren(g, 4), 0); assert.ok(R.pflanzen(g, 4, 0, 'ra010'));
});
