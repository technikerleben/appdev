// Prüft Wasser und Strom (garten/js/regeln.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = () => import('../garten/js/regeln.js');
const pflanze = (k, tage = 0) => ({ k, tage, nass: false, welk: false, ernten: 0 });
const garten = R => { const g = R.neuerGarten(); g.samen = { ra010: 9 }; g.geld = 1000; return g; };

test('Technik baut aufeinander auf, PV-Anlagen sind auf vier begrenzt', async () => {
  const R = await laden(), g = garten(R); g.geld = 20000;
  assert.equal(R.bestellen(g, { schlauch: 1 }), false); assert.equal(R.bestellen(g, { tonne: 1, pumpe: 1 }), false);
  assert.ok(R.bestellen(g, { tonne: 1, schlauch: 1, pumpe: 1, lampe: 2, solar: 3 })); assert.equal(g.geld, 20000 - 800 - 1400 - 1200 - 1200 - 2100);
  assert.equal(R.bestellen(g, { solar: 2 }), false); R.nacht(g); assert.equal(R.bestellen(g, { solar: 2 }), false); R.auspacken(g);
  assert.equal(g.technik.solar, 3); assert.equal(g.technik.lampen, 2); assert.ok(g.besitz.pumpe); assert.equal(g.besitz.solar, undefined);
  assert.equal(R.bestellen(g, { solar: 2 }), false); assert.ok(R.bestellen(g, { solar: 1 }));
});

test('der Tropfschlauch gießt seine Beete ohne Strom, mit Pumpe alle', async () => {
  const R = await laden(), g = garten(R); g.beete[1][0] = pflanze('to010'); g.beete[4][0] = pflanze('to010');
  g.paket = { schlauch: 1 }; R.auspacken(g); g.besitz.tonne = true; assert.deepEqual(g.technik.schlauch, [1, 4]); assert.ok(R.legeSchlauch(g, 4));
  assert.equal(R.nacht(g).strom, 0); assert.equal(g.beete[1][0].tage, 1); assert.ok(g.beete[1][0].nass); assert.equal(g.beete[4][0].tage, 0);
  g.besitz.pumpe = true; const geld = g.geld; assert.equal(R.nacht(g).strom, 5); assert.equal(g.geld, geld - 5);
  assert.equal(g.beete[4][0].tage, 1); assert.equal(g.beete[4][0].welk, false);
  g.technik.aus.pumpe = true; g.beete[4][0].nass = false; assert.equal(R.nacht(g).strom, 0); assert.equal(g.beete[4][0].tage, 1); assert.equal(g.beete[1][0].tage, 3);
});

test('Pflanzenlicht verdoppelt den Wuchs und zieht nur Strom, wenn etwas wächst', async () => {
  const R = await laden(), g = garten(R); g.technik.lampen = 1;
  assert.ok(R.haenge(g, 0)); assert.equal(R.haenge(g, 1), false); assert.equal(R.stromplan(g).bedarf, 0);
  g.beete[0][0] = pflanze('to010'); assert.equal(R.naechte(g, 0, g.beete[0][0]), 3); R.giessen(g, 0, 0);
  assert.equal(R.nacht(g).strom, 6); assert.equal(g.beete[0][0].tage, 2);
  assert.ok(R.haenge(g, 0)); assert.deepEqual(g.technik.licht, []);
});

test('der Erntehelfer erntet morgens Beet für Beet und lässt Samenpflanzen und ausgenommene Beete stehen', async () => {
  const R = await laden(), g = garten(R); g.besitz.helfer = true; g.technik.ohne = [1];
  g.beete[0][0] = pflanze('ra010', 1); g.beete[0][0].nass = true; g.beete[0][1] = pflanze('ra010', 2); g.beete[1][0] = pflanze('ra010', 2); g.beete[2][0] = pflanze('ra010', 2); R.ausreifen(g, 0, 1);
  const geld = g.geld, r = R.nacht(g); assert.equal(r.fahrt, 2); assert.equal(r.reif, 0); assert.equal(r.erloes, 0); assert.equal(g.geld, geld - 6);
  assert.ok(g.beete[0][0], 'steht noch, bis er davor ist'); assert.deepEqual(R.fahrtziele(g), [0, 2]);
  assert.deepEqual(R.helferErnte(g, 0), [[0, 'ra010']]); assert.deepEqual(R.fahrtziele(g), [2]); assert.deepEqual(g.kiste, { ra010: 1 }); assert.deepEqual(g.ernte, {});
  assert.equal(g.beete[0][0], null); assert.ok(g.beete[0][1]); assert.ok(g.beete[1][0]);
  const s = R.nacht(g); assert.equal(s.erloes, 14, 'Schlafen erledigt den Rest der Fahrt'); assert.equal(g.beete[2][0], null);
});

test('ohne Strom, abgeschaltet oder ohne reife Pflanzen fährt der Erntehelfer nicht', async () => {
  const R = await laden(), g = garten(R); g.besitz.helfer = true; assert.equal(R.nacht(g).fahrt, 0); assert.equal(g.technik.fahrt, false);
  g.beete[0][0] = pflanze('ra010', 2); g.geld = 0; assert.equal(R.nacht(g).fahrt, 0); g.geld = 100; g.technik.aus.helfer = true; assert.equal(R.nacht(g).fahrt, 0); assert.deepEqual(R.fahrtziele(g), []);
  g.technik.aus.helfer = false; assert.equal(R.nacht(g).fahrt, 1); g.technik.aus.helfer = true; assert.deepEqual(R.fahrtziele(g), []); R.nacht(g); assert.ok(g.beete[0][0]);
});

test('Solar deckt den Bedarf, ohne Geld steht still, was zu viel ist, und nie entstehen Schulden', async () => {
  const R = await laden(), g = garten(R); Object.assign(g.besitz, { tonne: true, schlauch: true, pumpe: true, helfer: true }); g.technik.lampen = 4;
  for (let b = 0; b < 4; b++) { R.haenge(g, b); g.beete[b][0] = pflanze('to010'); }
  assert.equal(R.stromplan(g).kosten, 35); g.technik.solar = 4; assert.equal(R.stromplan(g).kosten, 0);
  g.technik.solar = 0; g.geld = 12; const r = R.nacht(g); assert.equal(r.strom, 11); assert.equal(r.still, 4); assert.equal(g.geld, 1); assert.equal(g.beete[0][0].tage, 1);
  g.geld = 0; assert.equal(R.nacht(g).strom, 0); assert.equal(g.geld, 0);
});

test('volle Regentonne: das durstigste andere Beet wird mitgegossen', async () => {
  const R = await laden(), g = garten(R); g.beete[2][0] = pflanze('ra010'); g.beete[3][0] = pflanze('ra010'); g.beete[3][1] = pflanze('ra010');
  assert.equal(R.mitgiessen(g, 2), -1); g.besitz.tonne = true; assert.equal(R.mitgiessen(g, 2), 3); assert.ok(g.beete[3][1].nass); assert.equal(R.mitgiessen(g, 2), -1);
});

test('Der Erntehelfer lässt ausgenommene Beete stehen, bis sie wieder erlaubt sind', async () => {
  const R = await import('../garten/js/regeln.js');
  const g = R.neuerGarten(); g.besitz.helfer = true; g.geld = 100;
  const reif = () => ({ k: 'to010', tage: 99, nass: true, ernten: 0 });
  g.beete[0][0] = reif(); g.beete[1][0] = reif();
  assert.equal(R.helferDarf(g, 1), false); R.nacht(g); R.fahrtEnde(g);
  assert.ok(g.beete[1][0].tage >= 99); assert.ok(!g.beete[0][0] || g.beete[0][0].tage < 99);
  assert.equal(R.helferDarf(g, 1), true); R.nacht(g); R.fahrtEnde(g);
  assert.ok(!g.beete[1][0] || g.beete[1][0].tage < 99);
});

test('der Tropfschlauch reicht für drei Beete, alte Spielstände mit einer Nummer gelten weiter', async () => {
  const R = await laden(), g = garten(R); g.besitz.schlauch = true;
  for (const b of [0, 2, 5]) assert.ok(R.legeSchlauch(g, b)); assert.equal(R.legeSchlauch(g, 1), false);
  assert.ok(R.legeSchlauch(g, 2)); assert.ok(R.legeSchlauch(g, 1)); assert.deepEqual(g.technik.schlauch, [0, 5, 1]);
  g.technik.schlauch = 3; assert.ok(R.amSchlauch(g, 3)); assert.equal(R.amSchlauch(g, 0), false); assert.ok(R.legeSchlauch(g, 0)); assert.deepEqual(g.technik.schlauch, [3, 0]);
  g.technik.schlauch = 0; assert.ok(R.amSchlauch(g, 0)); g.technik.schlauch = null; assert.equal(R.amSchlauch(g, 0), false);
});

test('was der Schlauch nachts gießt, gilt nicht als durstig, außer der Pumpe fehlt der Strom', async () => {
  const R = await laden(), g = garten(R); Object.assign(g.besitz, { tonne: true, schlauch: true, pumpe: true });
  for (const b of [0, 1, 2]) g.beete[b][0] = pflanze('to010'); assert.equal(R.durstZahl(g), 0); assert.equal(R.mitgiessen(g, 0), -1);
  g.geld = 0; assert.equal(R.durstZahl(g), 3); g.geld = 100; g.technik.aus.pumpe = true; g.technik.schlauch = [1];
  assert.equal(R.durstZahl(g), 2); assert.equal(R.mitgiessen(g, 0), 2);
});

test('der Erntehelfer gießt, was nach dem Ernten weiterträgt, aber nichts anderes', async () => {
  const R = await laden(), g = garten(R); g.besitz.helfer = true;
  g.beete[0][0] = pflanze('to010', 5); g.beete[0][1] = pflanze('to010', 1); g.beete[1][0] = pflanze('ra010', 2);
  const r = R.nacht(g); assert.equal(r.fahrt, 2); R.fahrtEnde(g); assert.equal(r.welk, 1); assert.equal(g.beete[0][0].welk, false); assert.equal(g.beete[0][0].tage, 3); assert.ok(g.beete[0][0].nass);
  assert.ok(g.beete[0][1].welk); assert.equal(g.beete[1][0], null);
});
