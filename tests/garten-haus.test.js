// Prüft die Regeln fürs Renovieren im Gewächshausspiel (garten/): putzen, streichen, alte Tür.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ H: await import('../garten/js/haus.js'), G: await import('../garten/js/regeln.js') });
const frei = Array(10).fill('weg'), zu = Array(10).fill('gruen');

test('jede Wand lässt sich erst putzen, dann mit einer Dose streichen, sieben Dosen reichen', async () => {
  const { H } = await laden(), h = H.neuesHaus(), m = { lack: 7 };
  for (const n in H.WAENDE) {
    for (const f of H.WAENDE[n].felder) { assert.equal(H.aufgabe(h, frei, m, n, f), 'putzen'); assert.ok(H.putzen(h, f)); assert.ok(!H.putzen(h, f)); }
    assert.equal(H.aufgabe(h, frei, m, n, H.WAENDE[n].felder[0]), 'streichen');
    assert.ok(H.streichen(h, m, n)); assert.ok(!H.streichen(h, m, n)); assert.ok(!H.offen(h, frei, n));
  }
  assert.equal(H.restPutzen(h) + H.restLack(h), 0);
  assert.equal(m.lack, undefined);
});

test('Efeu geht vor, und ohne Lack wird nicht gestrichen', async () => {
  const { H } = await laden(), h = H.neuesHaus(), halb = [...frei]; halb[8] = 'trocken';
  assert.equal(H.aufgabe(h, zu, {}, 'z', 0), 'efeu');
  H.putzen(h, 0);
  assert.equal(H.aufgabe(h, halb, { lack: 1 }, 'z', 0), 'warten');
  assert.equal(H.aufgabe(h, frei, {}, 'z', 0), 'lack');
  assert.ok(!H.streichen(h, {}, 'z'));
});

test('die Tür braucht Scharniere aus dem Einkauf und gibt ihre Samen nur einmal her', async () => {
  const { H, G } = await laden(), h = H.neuesHaus(), g = G.neuerGarten(), vorher = G.anzahl(g.samen);
  assert.equal(H.tuerReparieren(h, g), null);
  g.geld = 100; assert.ok(G.bestellen(g, { scharnier: 1, lack: 1 })); assert.equal(g.geld, 0);
  G.nacht(g); G.auspacken(g);
  assert.equal(g.material.lack, 1);
  assert.equal(H.tuerReparieren(h, g).length, H.DOSE);
  assert.ok(h.tuer && h.offen);
  assert.equal(G.anzahl(g.samen), vorher + H.DOSE);
  assert.equal(H.tuerReparieren(h, g), null);
});

test('jedes Dach gehört zu einer Wand', async () => {
  const { H } = await laden();
  for (const [d, w] of [['dn', 'z'], ['ds', 's'], ['pdw', 'pw'], ['pdo', 'po'], ['x', 'x']]) assert.equal(H.wandVon(d), w);
});

test('Lack nur für Wände, die noch rosten, und ein Hinweis auf schmutzige Reste', async () => {
  const H = await import('../garten/js/haus.js'), h = H.neuesHaus();
  assert.equal(H.lackBedarf(h), 7); assert.equal(H.lackBedarf(h, 3), 4); h.lack = ['x', 'z']; assert.equal(H.lackBedarf(h, 9), 0);
  h.sauber = [3]; assert.match(H.wandRest(h, 'x'), /Stück weiter/); h.sauber = [3, 4, 9]; assert.equal(H.wandRest(h, 'x'), '');
  h.sauber = [0, 1, 6, 7, 8]; assert.match(H.wandRest(h, 'z'), /alten Tür/);
});
