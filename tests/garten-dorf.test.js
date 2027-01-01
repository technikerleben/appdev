// Prüft die Spenden ans Dorf im Gewächshausspiel (garten/js/dorf.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ R: await import('../garten/js/regeln.js'), D: await import('../garten/js/dorf.js') });

test('Das Anschlagbrett kommt erst, wenn einmal genug Geld da war, und dann nur einmal', async () => {
  const { R, D } = await laden(), g = R.neuerGarten();
  assert.equal(R.nacht(g).dorf.neu, false); assert.equal(D.spenden(g, 'wiese', 10), false, 'vorher nimmt niemand Spenden an');
  g.geld = 1001; assert.equal(R.nacht(g).dorf.neu, true); assert.ok(D.offen(g));
  g.geld = 5; assert.equal(R.nacht(g).dorf.neu, false); assert.ok(D.offen(g), 'es bleibt stehen');
});

test('Spenden in Raten: nie mehr als da ist und nie mehr, als der Stufe fehlt', async () => {
  const { R, D } = await laden(), g = R.neuerGarten(); g.dorf.offen = true; g.geld = 900;
  for (const n of [0, -5, 1.5, NaN, 901]) assert.equal(D.spenden(g, 'wiese', n), false);
  assert.ok(D.spenden(g, 'wiese', 700)); assert.equal(D.spenden(g, 'wiese', 101), false); assert.deepEqual([g.geld, D.stand(g, 'wiese').rest], [200, 100]);
  assert.ok(D.spenden(g, 'wiese', 100)); const s = D.stand(g, 'wiese'); assert.deepEqual([s.bezahlt, s.gebaut, s.topf, s.preis], [1, 0, 0, 1400]); assert.equal(D.gespendet(g), 800);
});

test('Je Vorhaben wird eine Stufe pro Nacht gebaut, am Ende gibt es seltene Samen', async () => {
  const { R, D } = await laden(), { istRar } = await import('../garten/js/sorten.js'), g = R.neuerGarten(); g.dorf.offen = true; g.geld = 5000; g.samen = {};
  for (const n of [800, 1400, 2300]) assert.ok(D.spenden(g, 'wiese', n)); assert.equal(D.stand(g, 'wiese').rest, 0); assert.equal(D.spenden(g, 'wiese', 1), false);
  for (const n of [1, 2, 3]) { const r = R.nacht(g).dorf; assert.deepEqual(r.gebaut, [['wiese', n - 1]]); assert.equal(D.stand(g, 'wiese').gebaut, n); assert.equal(r.samen.length, +(n === 3)); if (n === 3) { assert.ok(istRar(r.samen[0])); assert.equal(g.samen[r.samen[0]], D.DANKSAMEN); assert.ok(D.dorfText(r)); } }
  assert.deepEqual(R.nacht(g).dorf.gebaut, []); assert.deepEqual(D.neues(g), ['wiese']); D.gesehen(g, 'wiese'); assert.deepEqual(D.neues(g), []);
});

test('Alles fertig: genau ein Fest, und die Summe stimmt', async () => {
  const { R, D } = await laden(), g = R.neuerGarten(); g.dorf.offen = true; g.geld = D.GESAMT; let feste = 0;
  for (const p of D.PROJEKTE) for (const s of p.stufen) assert.ok(D.spenden(g, p.id, s[0]));
  assert.equal(g.geld, 0); assert.equal(D.GESAMT, 50000); for (let i = 0; i < 5; i++) feste += R.nacht(g).dorf.fest; assert.equal(feste, 1); assert.equal(D.gebautZahl(g), D.STUFEN); assert.equal(D.gespendet(g), D.GESAMT);
});

test('Spielstände ohne das neue Feld laufen weiter', async () => {
  const { R, D } = await laden(), g = R.neuerGarten(); delete g.dorf; assert.equal(D.offen(g), false); assert.equal(D.gespendet(g), 0); R.nacht(g); assert.equal(D.gebautZahl(g), 0);
});
