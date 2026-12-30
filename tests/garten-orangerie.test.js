// Prüft die Orangerie im Gewächshausspiel (garten/js/orangerie.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/bau.js')), ...(await import('../garten/js/sorten.js')), O: await import('../garten/js/orangerie.js') });
const pflanze = (k, tage = 0) => ({ k, tage, nass: true, welk: false, ernten: 0 });
const gebaut = R => { const g = R.neuerGarten(); g.geld = 20000; assert.ok(R.O.beauftragen(g, true)); for (let i = 0; i < R.O.BAUTAGE; i++) R.nacht(g); return g; };

test('Bestellen: erst mit reparierter Tür und genug Geld, nur einmal', async () => {
  const R = await laden(), g = R.neuerGarten();
  g.geld = 9999; assert.match(R.O.hindernis(g, true), /noch 1 Münzen/); g.geld = 10500; assert.match(R.O.hindernis(g, false), /Tür/);
  assert.equal(R.O.beauftragen(g, false), false); assert.equal(g.geld, 10500);
  assert.ok(R.O.beauftragen(g, true)); assert.equal(g.geld, 500); assert.equal(R.O.beauftragen(g, true), false);
});

test('Der Bau dauert sieben Nächte, dann stehen vier erreichbare Beete', async () => {
  const R = await laden(), g = R.neuerGarten(); g.geld = 12000; R.O.beauftragen(g, true);
  for (let i = 1; i <= 7; i++) { assert.equal(R.O.fertig(g), false); assert.equal(g.beete.length, 6); assert.equal(R.nacht(g).bau, R.O.BAUTEXT[i - 1]); }
  assert.ok(R.O.fertig(g)); assert.equal(g.beete.length, 10); assert.equal(g.orte.length, 10); assert.equal(R.nacht(g).bau, ''); assert.equal(g.beete.length, 10);
  const d = R.gitter(g.orte); g.orte.forEach((o, b) => assert.ok(R.davor(d, o).length, 'Beet ' + b));
  assert.notEqual(R.gitter(R.neuerGarten().orte)[R.feld(5.4, -1)], 0, 'vorher ist hinter der Tür kein Weg');
});

test('Im Gewächshaus bleibt der Baumodus, wie er war', async () => {
  const R = await laden(), g = gebaut(R), alt = R.neuerGarten(); g.geld = alt.geld = 9999;
  assert.deepEqual(R.freierOrt(g.orte), R.freierOrt(alt.orte)); assert.match(R.verschieben(g, 6, 7.6, 4.35), /gemauert/);
  g.orte.slice(0, 6).forEach(([x, z], b) => assert.equal(R.hindernis(g.orte, b, x, z), ''));
  let n = 0, m = 0; for (let o; (o = R.freierOrt(g.orte)) && !R.bauen(g, ...o);) n++; for (let o; (o = R.freierOrt(alt.orte)) && !R.bauen(alt, ...o);) m++;
  assert.equal(n, m); assert.ok(R.pflanzen(g, g.beete.length - 1, 0, 'ra010'));
});

test('Tropenpflanzen wachsen nur in der Orangerie, andere nur im Gewächshaus', async () => {
  const R = await laden(), g = gebaut(R); g.samen = { zi010: 2, ra010: 2 };
  assert.equal(R.pflanzen(g, 0, 0, 'zi010'), false); assert.equal(R.pflanzen(g, 6, 0, 'ra010'), false); assert.deepEqual(g.samen, { zi010: 2, ra010: 2 });
  assert.ok(R.pflanzen(g, 6, 0, 'zi010')); assert.ok(R.pflanzen(g, 0, 0, 'ra010'));
  assert.deepEqual(R.roboWahl(g, 7), ['zi010']); assert.deepEqual(R.roboWahl(g, 1), ['ra010']);
});

test('Tropensamen: erst mit fertiger Orangerie, nie als Tütchen oder Sorte des Tages', async () => {
  const R = await laden(), g = R.neuerGarten(); g.geld = 500; assert.equal(R.bestellen(g, { zi010: 1 }), false); assert.equal(g.geld, 500);
  const h = gebaut(R), geld = h.geld; assert.ok(R.bestellen(h, { oc010: 2 })); assert.equal(h.geld, geld - 180);
  for (let i = 0; i < 400; i++) assert.equal(R.O.tropisch(R.selten()), false);
});

test('Ofen: kostet nur mit Pflanzen, Sonnenstrom hilft nicht, ohne Wärme ruht alles', async () => {
  const R = await laden(), g = gebaut(R); g.technik.solar = 4; let geld = g.geld;
  assert.equal(R.nacht(g).heizung, 0); assert.equal(g.geld, geld);
  g.beete[6][0] = pflanze('zi010'); assert.equal(R.nacht(g).heizung, 40); assert.equal(g.geld, geld - 40); assert.equal(g.beete[6][0].tage, 1);
  g.technik.aus.ofen = true; geld = g.geld; let r = R.nacht(g); assert.equal(r.kalt, false); assert.equal(g.geld, geld); assert.equal(g.beete[6][0].tage, 1); assert.equal(g.beete[6][0].welk, false);
  g.technik.aus.ofen = false; g.beete[6][0].nass = true; g.geld = 39; r = R.nacht(g); assert.ok(r.kalt); assert.equal(g.geld, 39); assert.equal(g.beete[6][0].tage, 1); assert.ok(g.beete[6][0].nass);
});

test('Voll bepflanzt bleibt nach dem Heizen Gewinn, eine einzelne Pflanze lohnt nicht', async () => {
  const R = await laden();
  for (const a of Object.values(R.ARTEN).filter(a => a.gruppe === 'Tropen')) {
    const jeTag = (a.erloes * (a.weitere + 1) - a.saat) / (a.tage + a.weitere * a.abstand);
    assert.ok(jeTag * 40 - R.O.OFEN > 80, a.name); assert.ok(jeTag * 10 - R.O.OFEN < 0, a.name); assert.ok(a.tage >= 10 && a.saat >= 60, a.name);
  }
});
