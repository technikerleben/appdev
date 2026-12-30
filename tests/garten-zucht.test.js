// Prüft Kreuzen, Samen ziehen und Samenbuch (garten/js/zucht.js, regeln.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/sorten.js')), ...(await import('../garten/js/zucht.js')) });
const wuerfel = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const reifePflanze = (k, tage = 9) => ({ k, tage, nass: false, welk: false, ernten: 0 });

test('jede Farbmischung nennt nur Farben der Art und ergibt eine dritte Farbe', async () => {
  const Z = await laden();
  for (const [art, liste] of Object.entries(Z.MISCH)) {
    const farben = Z.ARTEN[art].farben.map(f => f[0]);
    for (const zeile of liste.split(',')) {
      const l = zeile.split(/[+=]/).map(n => farben.indexOf(n));
      assert.ok(l.length === 3 && !l.includes(-1) && new Set(l).size === 3, `${art}: ${zeile}`);
      assert.equal(Z.mischfarbe(art, l[0], l[1]), l[2]); assert.equal(Z.mischfarbe(art, l[1], l[0]), l[2]);
    }
  }
  assert.equal(Z.mischfarbe('mg', 0, 1), -1);
});

test('Nachwuchs ist immer eine gültige Sorte derselben Art', async () => {
  const Z = await laden(), w = wuerfel(7);
  for (const art of Object.keys(Z.ARTEN)) {
    const l = Z.alleSorten(art);
    for (let i = 0; i < 300; i++) { const k = Z.kind(l[w() * l.length | 0], l[w() * l.length | 0], w); assert.ok(l.includes(k), k); }
  }
});

test('kreuzen geht nur mit zwei Sorten einer Art und dreimal am Tag', async () => {
  const Z = await laden(), g = Z.neuerGarten();
  assert.equal(Z.kreuzen(g, 'to010', 'ra010'), false); assert.equal(Z.kreuzen(g, 'to010', 'to010'), false);
  for (let i = 0; i < Z.JE_TAG; i++) assert.ok(Z.kreuzen(g, 'to010', 'to110'));
  assert.equal(Z.kreuzen(g, 'to010', 'to110'), false); assert.ok(Z.hinderung(g));
  const vorher = Z.anzahl(g.samen), r = Z.nacht(g, wuerfel(3));
  assert.equal(r.kreuz.length, 3); assert.equal(Z.anzahl(g.samen), vorher + 3); assert.deepEqual(g.kreuz, []); assert.equal(Z.hinderung(g), '');
});

test('partner und paare finden nur reife Pflanzen derselben Art und anderer Sorte, auch in anderen Beeten', async () => {
  const Z = await laden(), g = Z.neuerGarten();
  assert.deepEqual(Z.paare(g), []);
  g.beete[0][0] = reifePflanze('to010'); g.beete[0][1] = reifePflanze('to010'); g.beete[1][0] = reifePflanze('ra010'); g.beete[2][3] = reifePflanze('to110', 1);
  assert.deepEqual(Z.paare(g), []); assert.deepEqual(Z.partner(g, 'to010'), []);
  g.beete[2][3].tage = 9;
  assert.deepEqual(Z.paare(g), ['to']); assert.deepEqual(Z.partner(g, 'to010'), [2]); assert.deepEqual(Z.partner(g, 'to110'), [0]); assert.deepEqual(Z.partner(g, 'ra010'), []);
});

test('nach drei Kreuzungen ohne neue Sorte kommt sicher eine, bis die Art vollständig ist', async () => {
  const Z = await laden();
  for (const art of ['to', 'mg', 'er']) {
    const g = Z.neuerGarten(), w = wuerfel(11), alle = Z.alleSorten(art), [a, b] = Z.HANDEL.filter(k => k.startsWith(art));
    g.buch = { [a]: {}, [b]: {} }; const geld = g.geld; let leer = 0, n = 0;
    while (Object.keys(g.buch).length < alle.length) {
      Z.kreuzen(g, a, b); const [q] = Z.reifen(g, w); leer = q.neu ? 0 : leer + 1; assert.ok(leer <= Z.GEDULD); assert.ok(++n < 400);
    }
    assert.equal(g.geld, geld + (alle.length - 2) * Z.LOHN);
    Z.kreuzen(g, a, b); assert.equal(Z.reifen(g, w)[0].neu, false); assert.equal(g.geld, geld + (alle.length - 2) * Z.LOHN);
  }
});

test('Samen ziehen: Pflanze übersteht die Ernte, gibt nach zwei Nächten zwei Samen und macht Platz', async () => {
  const Z = await laden(), g = Z.neuerGarten(); g.samen = {};
  g.beete[0][0] = reifePflanze('da312'); g.beete[0][1] = reifePflanze('da411'); g.beete[0][2] = { ...reifePflanze('da411'), tage: 1 };
  assert.equal(Z.ausreifen(g, 0, 2), false); assert.equal(Z.ausreifen(g, 0, 3), false); assert.ok(Z.ausreifen(g, 0, 0));
  assert.equal(Z.ernten(g, 0, 0), 0); assert.equal(Z.ernteBeet(g, 0), 1); assert.ok(g.beete[0][0]);
  assert.deepEqual(Z.nacht(g).samen, []); assert.deepEqual(Z.nacht(g).samen, ['da312']);
  assert.equal(g.samen.da312, 2); assert.equal(g.beete[0][0], null); assert.ok(g.beete[0][2]);
});

test('Ausreifen lässt sich zurücknehmen', async () => {
  const Z = await laden(), g = Z.neuerGarten(); g.beete[0][0] = reifePflanze('ra010');
  assert.ok(Z.ausreifen(g, 0, 0)); assert.equal(Z.ausreifen(g, 0, 0), false); assert.equal(Z.ernten(g, 0, 0), 1);
});

test('Samenbuch: Besitz steht darin, Tütchen bringen keinen Lohn, Namen werden gesäubert', async () => {
  const Z = await laden(), g = Z.neuerGarten(); g.samen = { ra010: 1 }; g.beete[0][0] = reifePflanze('to521'); g.kiste = { mo310: 2 };
  Z.buchen(g); assert.deepEqual(Object.keys(g.buch).sort(), ['mo310', 'ra010', 'to521']);
  const geld = g.geld; g.paket = { tuete: 1 }; Z.auspacken(g, () => 0); assert.equal(Object.keys(g.buch).length, 4); assert.equal(g.geld, geld);
  Z.benenne(g, 'to521', '  <b>Omas   "Beste"</b> '); assert.equal(g.buch.to521.n, 'bOmas Beste/b');
  Z.benenne(g, 'to521', ' '); assert.equal(g.buch.to521.n, undefined);
  Z.benenne(g, 'ra010', 'Rudi'); assert.equal(g.buch.ra010.n, undefined);
});
