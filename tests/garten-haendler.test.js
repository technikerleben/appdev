// Prüft den Raritätenhändler (garten/js/haendler.js) und seine Raritäten ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/sorten.js')), ...(await import('../garten/js/zucht.js')), ...(await import('../garten/js/haendler.js')) });
const wuerfel = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

test('kommt erst, wenn mehr als 1000 Münzen da sind, dann alle 5 bis 15 Tage, auch ohne Geld', async () => {
  const H = await laden(), g = H.neuerGarten(), w = wuerfel(5); g.geld = 1000;
  for (let i = 0; i < 20; i++) assert.equal(H.nacht(g, w).haendler, false);
  g.kiste = { ra010: 1 }; assert.equal(H.nacht(g, w).haendler, true); assert.equal(g.haendler.ware.length, 3);
  g.geld = 0; const pausen = []; let n = 0;
  for (let i = 0; i < 3000; i++) { n++; if (H.nacht(g, w).haendler) { pausen.push(n); n = 0; } else assert.deepEqual(g.haendler.ware, []); }
  assert.equal(Math.min(...pausen), 5); assert.equal(Math.max(...pausen), 15); assert.equal(new Set(pausen).size, 11);
});

test('alter Spielstand: Ein teures Gerät zeigt, dass die 1000 Münzen schon da waren', async () => {
  const H = await laden(), g = H.neuerGarten(); g.geld = 50; g.besitz.schlauch = true; assert.equal(H.nacht(g).haendler, true);
  const h = H.neuerGarten(); h.geld = 50; h.besitz.tonne = true; assert.equal(H.nacht(h).haendler, false);
});

test('drei Raritäten aus drei Bereichen, Fehlendes zuerst, am Ende gibt es trotzdem immer etwas', async () => {
  const H = await laden(), g = H.neuerGarten(), w = wuerfel(9), arten = new Set(); g.geld = 1e6;
  for (let i = 0; i < 400; i++) {
    const l = H.auslage(g, w); assert.equal(new Set(l.map(k => H.lies(k).art.gruppe)).size, 3);
    for (const k of l) { assert.ok(H.istRar(k)); const a = k.slice(0, 2), offen = H.raritaeten(a).some(q => !g.buch[q]); if (offen) assert.ok(!g.buch[k]); arten.add(a); g.buch[k] = {}; }
  }
  assert.equal(arten.size, Object.keys(H.RAR).length);
  assert.ok(Object.keys(H.RAR).flatMap(H.raritaeten).every(k => g.buch[k]));
});

test('kaufen: zwei Samen sofort, jede Sorte einmal, nie auf Schulden, nur solange er da ist', async () => {
  const H = await laden(), g = H.neuerGarten(); g.geld = 2000; H.nacht(g); const [a, b, c] = g.haendler.ware, p = H.rarpreis(a), geld = g.geld;
  assert.ok(H.kaufen(g, a)); assert.equal(g.geld, geld - p); assert.equal(g.samen[a], 2); assert.ok(g.buch[a]); assert.equal(H.kaufen(g, a), false);
  g.geld = H.rarpreis(b) - 1; assert.equal(H.kaufen(g, b), false); assert.ok(H.hatWare(g)); g.geld = 2000; H.kaufen(g, b); H.kaufen(g, c); assert.equal(H.hatWare(g), false);
  H.nacht(g); assert.deepEqual(g.haendler.ware, []); assert.equal(H.kaufen(g, a), false);
});

test('Raritäten gibt es nirgends sonst: nicht im Tütchen, nicht als Sorte des Tages, nicht aus gewöhnlichen Eltern', async () => {
  const H = await laden(), w = wuerfel(3);
  for (const a in H.RAR) { assert.ok(H.ARTEN[a], a); assert.ok(H.ARTEN[a].farben.length <= H.RARFARBE); assert.ok(!H.ARTEN[a].farben.some(f => f[0] === H.RAR[a][0]), a); }
  for (let i = 0; i < 4000; i++) assert.ok(!H.istRar(H.selten(w)));
  const g = H.neuerGarten(); for (const k of H.alleSorten('mg')) g.buch[k] = {};
  for (let i = 0; i < 300; i++) { g.kreuz = [['mg010', 'mg110']]; assert.ok(!H.istRar(H.reifen(g, w)[0].k)); }
});

test('mit einer Rarität als Elternteil lassen sich alle ihre Größen und Formen züchten', async () => {
  const H = await laden(), g = H.neuerGarten(), w = wuerfel(4); g.buch = { mo010: {}, mo810: {} };
  let n = 0; while (!H.raritaeten('mo').every(k => g.buch[k])) { g.kreuz = [['mo010', 'mo810']]; H.reifen(g, w); assert.ok(++n < 400); }
  assert.equal(H.beschreibe('mo810'), 'Mohn, himmelblau, mittel, einfach');
});
