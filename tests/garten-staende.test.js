// Prüft die fünf Speicherstände des Gewächshausspiels (garten/).
const test = require('node:test');
const assert = require('node:assert');
const laden = () => import('../garten/js/staende.js');
const ablage = () => { const m = new Map(); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const spiel = (tag, mehr = {}) => ({ tag, nacht: false, ton: true, hinter: true, efeu: ['weg'], garten: { geld: 1500 }, ...mehr });

test('Speicherstände liegen getrennt voneinander und vom laufenden Spiel', async () => {
  const { ANZAHL, lesen, schreiben } = await laden();
  const a = ablage(); a.setItem('gewaechshaus_2', 'läuft');
  assert.equal(ANZAHL, 5);
  for (let i = 0; i < ANZAHL; i++) assert.equal(schreiben(a, i, spiel(i + 1), 99), true);
  for (let i = 0; i < ANZAHL; i++) assert.deepEqual(lesen(a, i), { zeit: 99, st: spiel(i + 1) });
  assert.equal(a.getItem('gewaechshaus_2'), 'läuft');
  assert.equal(a.m.size, 6);
});

test('ein gespeicherter Stand ändert sich nicht mit dem laufenden Spiel', async () => {
  const { lesen, schreiben, gespeichertIn } = await laden();
  const a = ablage(), st = spiel(70);
  assert.equal(gespeichertIn(a, st), -1);
  schreiben(a, 2, st);
  assert.equal(gespeichertIn(a, st), 2);
  assert.equal(gespeichertIn(a, { ...st, ton: false, hinter: false, nacht: true }), 2);
  st.tag = 71;
  assert.equal(lesen(a, 2).st.tag, 70);
  assert.equal(gespeichertIn(a, st), -1);
});

test('leere und kaputte Fächer gelten als leer, volle Ablage meldet Fehler', async () => {
  const { lesen, schreiben } = await laden();
  const a = ablage();
  assert.equal(lesen(a, 0), null);
  for (const v of ['{', 'null', '5', '{"st":{}}']) { a.setItem('gewaechshaus_stand_1', v); assert.equal(lesen(a, 0), null); }
  assert.equal(schreiben({ setItem() { throw new Error('voll'); } }, 0, spiel(1)), false);
});

test('das laufende Spiel überschreibt nie den neueren Stand eines anderen Tabs', async () => {
  const S = await import('../garten/js/staende.js'), m = new Map(), a = { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  assert.equal(S.laufendes(a, 'x', 'eins', null), 'ok'); assert.equal(S.laufendes(a, 'x', 'zwei', 'eins'), 'ok');
  assert.equal(S.laufendes(a, 'x', 'alt', 'eins'), 'fremd'); assert.equal(m.get('x'), 'zwei');
  m.clear(); assert.equal(S.laufendes(a, 'x', 'drei', 'zwei'), 'ok');
  assert.equal(S.laufendes({ getItem: () => null, setItem() { throw new Error('voll'); } }, 'x', 'y', null), 'fehler'); assert.equal(S.laufendes(null, 'x', 'y', null), 'fehler');
});

test('Ein frisch geladener alter Stand gilt als gespeichert, bis etwas passiert', async () => {
  const { schreiben, unveraendert } = await laden();
  const m = {}, a = { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } };
  const roh = { tag: 70, efeu: [], garten: { geld: 5 } }, gefuellt = { ...roh, garten: { geld: 5, haendler: { in: null } } };
  schreiben(a, 1, roh);
  assert.equal(unveraendert(a, structuredClone(gefuellt), { roh, gefuellt }), true);
  assert.equal(unveraendert(a, { ...gefuellt, tag: 71 }, { roh, gefuellt }), false);
  assert.equal(unveraendert(a, gefuellt, null), false);
  assert.equal(unveraendert({ getItem: () => null }, gefuellt, { roh, gefuellt }), false);
});
