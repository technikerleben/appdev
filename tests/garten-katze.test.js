// Prüft die Sprüche der Katze im Gewächshausspiel (garten/js/katze.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');

test('Genau 100 verschiedene, kurze Sprüche', async () => {
  const { SPRUECHE } = await import('../garten/js/katze.js');
  assert.equal(SPRUECHE.length, 100); assert.equal(new Set(SPRUECHE).size, 100);
  for (const s of SPRUECHE) { assert.ok(s.length <= 120, s); assert.match(s, /[.?!“]$/); assert.doesNotMatch(s, /[–—"]/); }
});

test('Kein Spruch kommt doppelt, bevor alle dran waren', async () => {
  const { SPRUECHE, spruch } = await import('../garten/js/katze.js');
  for (const z of [0, .5, .999]) {
    const g = {}, l = Array.from({ length: 200 }, () => spruch(g, () => z));
    assert.equal(new Set(l.slice(0, 100)).size, 100); assert.equal(l[99], SPRUECHE[99]); assert.equal(new Set(l.slice(100)).size, 100);
  }
});

test('Der Zähler übersteht das Speichern', async () => {
  const { spruch } = await import('../garten/js/katze.js'), g = {}; spruch(g, () => .3);
  const h = JSON.parse(JSON.stringify(g)); assert.equal(spruch(h), spruch(g));
});
