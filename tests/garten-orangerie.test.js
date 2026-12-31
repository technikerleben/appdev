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
  for (const [x, z] of R.PALMEN) assert.ok(!R.TROPENORTE.some(o => R.auf(o, x, z, 1.8, 1.05)) || R.TROPENORTE.every(o => R.rand(o, x, z, 1.4, .65) > .4), 'Kübel steht im Beet');
  assert.equal(d[R.feld(5.4, -4.9)], 0, 'vor der Heizung'); assert.equal(d[R.feld(3, -3.15)], 0); assert.equal(d[R.feld(8, -3.15)], 0);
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

test('Wärmepumpe: zählt immer zum Gesamtstrom, solange sie an ist, die Sonne liefert ihn, ohne Wärme ruht alles', async () => {
  const R = await laden(), g = gebaut(R), W = R.O.WAERME; let geld = g.geld;
  assert.equal(R.stromplan(g).bedarf, W, 'auch mit leeren Beeten'); assert.equal(R.nacht(g).strom, W); assert.equal(g.geld, geld - W); geld = g.geld;
  g.beete[6][0] = pflanze('zi010'); assert.equal(R.nacht(g).strom, W); assert.equal(g.geld, geld - W); assert.equal(g.beete[6][0].tage, 1);
  g.beete[6][0].nass = true; g.technik.solar = 2; assert.equal(R.nacht(g).strom, W - 2 * R.SONNE); g.technik.solar = 5; assert.equal(R.stromplan(g).kosten, 0);
  g.technik.solar = 0; g.technik.aus.waerme = true; geld = g.geld; let r = R.nacht(g); assert.equal(r.kalt, false); assert.equal(g.geld, geld); assert.equal(g.beete[6][0].tage, 2); assert.equal(g.beete[6][0].welk, false);
  g.technik.aus.waerme = false; g.beete[6][0].nass = true; g.geld = W - 1; r = R.nacht(g); assert.ok(r.kalt); assert.equal(r.still, 0); assert.equal(g.geld, W - 1); assert.equal(g.beete[6][0].tage, 2); assert.ok(g.beete[6][0].nass);
  g.technik.lampen = 1; g.technik.licht = [6]; assert.deepEqual(R.stromplan(g, 10).licht, [], 'in der Kälte bleibt das Licht aus'); assert.equal(R.stromplan(g, 99).kosten, W + 6);
});

test('Beregnungsanlage: gießt nur die Orangerie, braucht Strom und bringt jede dritte Nacht einen Tag mehr', async () => {
  const R = await laden(), arm = R.neuerGarten(); arm.geld = 9999; assert.match(R.sperre(arm, 'beregnung'), /Orangerie/); assert.equal(R.bestellen(arm, { beregnung: 1 }), false);
  const g = gebaut(R), W = R.O.WAERME, S = R.WAREN.beregnung.strom; assert.ok(R.bestellen(g, { beregnung: 1 })); R.nacht(g); R.auspacken(g);
  g.samen.ka010 = 1; assert.ok(R.pflanzen(g, 6, 0, 'ka010')); g.beete[0][0] = { ...pflanze('to010'), nass: false }; const p = g.beete[6][0]; assert.ok(p.nass);
  assert.deepEqual(R.ohneWasser(g, 6), []); assert.equal(R.ohneWasser(g, 0).length, 1); assert.equal(R.giesser(g, 6), 'die Beregnungsanlage');
  const vorher = R.naechte(g, 6, p); let n = 0; for (; !R.reif(p); n++) assert.equal(R.nacht(g).strom, W + S); assert.equal(n, vorher); assert.equal(n, 12, '15 Tage in 12 Nächten'); assert.equal(g.beete[0][0].welk, true);
  g.technik.aus.waerme = true; assert.equal(R.stromplan(g).bedarf, 0, 'ohne Wärme auch kein Regen'); g.technik.aus.waerme = false; g.technik.aus.beregnung = true; assert.equal(R.stromplan(g).bedarf, W);
});

test('Mit der Orangerie passen mehr PV-Anlagen, vorher nur vier', async () => {
  const R = await laden(), alt = R.neuerGarten(); alt.geld = 99999; assert.equal(R.bestellen(alt, { solar: 5 }), false); assert.ok(R.bestellen(alt, { solar: 4 }));
  assert.ok(R.O.beauftragen(alt, true)); assert.equal(R.bestellen(alt, { solar: R.SOLARMEHR - 3 }), false); assert.ok(R.bestellen(alt, { solar: R.SOLARMEHR - 4 }));
  assert.ok(R.SOLARMEHR * R.SONNE >= R.O.WAERME + 35, 'reicht für Wärmepumpe und die übrige Technik');
});

test('Voll bepflanzt bleibt nach dem Heizen Gewinn, eine einzelne Pflanze lohnt nicht', async () => {
  const R = await laden();
  for (const a of Object.values(R.ARTEN).filter(a => a.gruppe === 'Tropen')) {
    const jeTag = (a.erloes * (a.weitere + 1) - a.saat) / (a.tage + a.weitere * a.abstand);
    assert.ok(jeTag * 40 - R.O.WAERME > 80, a.name); assert.ok(jeTag * 10 - R.O.WAERME < 0, a.name); assert.ok(a.tage >= 10 && a.saat >= 60, a.name);
  }
});
