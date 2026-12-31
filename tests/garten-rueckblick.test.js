// Prüft Zählwerk, Nachtrag und Rückblick im Gewächshausspiel (garten/js/rueckblick.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/regeln.js')), J: await import('../garten/js/rueckblick.js') });
const pflanze = (k, tage) => ({ k, tage, nass: false, welk: false, ernten: 0 });
const spiel = (g, tag) => ({ tag, garten: g, efeu: Array(10).fill('weg'), ganz: [1, 2, 3], haus: { sauber: [], lack: ['z', 'x'], tuer: true } });

test('Das Zählwerk stimmt mit dem Geld überein', async () => {
  const R = await laden(), g = R.neuerGarten(); g.technik.bienen = 1; g.besitz.pumpe = true;
  g.beete[0][0] = pflanze('ra010', 99); g.beete[0][1] = pflanze('ra010', 99); g.beete[0][2] = pflanze('ri010', 99);
  assert.equal(R.ernteBeet(g, 0), 3); assert.deepEqual(g.bilanz.ernte, { ra: 2, ri: 1 }); R.verkaufen(g);
  g.kreuz = [['to010', 'to110']]; g.buch = {}; R.nacht(g, () => .5); R.nacht(g, () => .5);
  const b = g.bilanz; assert.ok(b.erloes > 0 && b.honig === 40 && b.strom === 10 && b.lohn === 20);
  assert.equal(g.geld, R.STARTGELD + b.erloes + b.honig + b.lohn - b.strom);
});

test('Alte Gärten: zurückgerechnet wird nur, was nachweislich da ist', async () => {
  const R = await laden(), g = R.neuerGarten(); g.geld = 500; g.besitz = { kanne: true, scharnier: true }; g.technik.solar = 2; g.orte.push([7.5, 5]); g.beete.push([]);
  const n = R.J.nachtrag(spiel(g, 80), R.STARTGELD);
  assert.equal(n.ab, 80); assert.equal(n.vorher, 500 - 40 + 30 + 60 + 1400 + 50 + 3 * 8 + 2 * 40); assert.deepEqual(n.ernte, {});
  assert.equal(R.J.nachtrag(spiel(R.neuerGarten(), 1), R.STARTGELD).vorher, 0);
});

test('Der Nachtrag übersteigt nie, was wirklich verdient wurde', async () => {
  const R = await laden(), g = R.neuerGarten(); g.geld += 20000; const verdient = 20000;
  R.bestellen(g, { kanne: 1, tonne: 1, solar: 3, glas: 2, ra010: 20 }); const st = { ...spiel(g, 9), ganz: [], haus: { lack: [] } };
  assert.ok(R.J.nachtrag(st, R.STARTGELD).vorher <= verdient); R.nacht(g); R.auspacken(g); assert.ok(R.J.nachtrag(st, R.STARTGELD).vorher <= verdient);
});

test('Der Brunnen kommt nach 365 vollen Tagen, genau einmal', async () => {
  const R = await laden(), g = R.neuerGarten(); assert.ok(!R.J.faellig(spiel(g, 365))); assert.ok(R.J.faellig(spiel(g, 366))); assert.ok(R.J.faellig(spiel(g, 900)));
  g.besitz.brunnen = true; assert.ok(!R.J.faellig(spiel(g, 366))); assert.equal(R.WAREN.brunnen, undefined, 'er ist nicht zu kaufen');
  const r = R.J.rueckblick(spiel(g, 366)); assert.equal(r.tage, 365); assert.equal(r.gesamt, 0); assert.equal(r.liebling, null);
});

test('Geburtstagswoche: sieben Tage Schmuck, dann ist Schluss', async () => {
  const R = await laden(), g = R.neuerGarten(); assert.equal(R.J.festRest(spiel(g, 400)), 0); g.fest = 366;
  assert.deepEqual([366, 367, 372, 373, 800].map(t => R.J.festRest(spiel(g, t))), [7, 6, 1, 0, 0]);
});
