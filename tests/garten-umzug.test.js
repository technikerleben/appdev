// Prüft den Umzug der Spielstände des Gewächshausspiels (garten/) auf die neue Adresse.
const test = require('node:test');
const assert = require('node:assert');
const laden = () => import('../garten/js/umzug.js');
const ablage = (start = {}) => { const m = new Map(Object.entries(start)); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; };
const spiel = tag => ({ tag, efeu: ['weg'], garten: { geld: 1500, buch: { to210: 'Größe „Ü“ 🍅' } } });
const lauf = tag => JSON.stringify(spiel(tag)), stand = tag => JSON.stringify({ zeit: 1, st: spiel(tag) });

test('laufendes Spiel und Speicherstände kommen Zeichen für Zeichen an', async () => {
  const U = await laden();
  const alt = ablage({ gewaechshaus_2: lauf(72), gewaechshaus_stand_1: stand(40), gewaechshaus_stand_5: stand(69), fremd: 'bleibt weg' });
  const vorher = [...alt.m], p = U.sammeln(alt), hash = await U.packen(p);
  assert.match(hash, /^#umzug=[\w-]+$/);
  const neu = ablage();
  assert.equal(U.einziehen(neu, await U.auspacken(hash)), true);
  assert.deepEqual(Object.fromEntries(neu.m), { gewaechshaus_2: lauf(72), gewaechshaus_stand_1: stand(40), gewaechshaus_stand_5: stand(69) });
  assert.deepEqual([...alt.m], vorher);
  assert.equal(U.inhalt(p), 'der laufende Garten (Tag\u00a072) und 2 Speicherstände');
});

test('der ganz alte Spielstand zieht mit um, kaputte Fächer nicht', async () => {
  const U = await laden();
  assert.deepEqual(U.sammeln(ablage({ gewaechshaus_ecke_1: lauf(3), gewaechshaus_stand_2: '{' })), { gewaechshaus_2: lauf(3) });
  assert.equal(U.leer(U.sammeln(ablage())), true);
});

test('beschädigte oder fremde Links ergeben null', async () => {
  const U = await laden(), hash = await U.packen({ gewaechshaus_2: lauf(5) });
  for (const h of ['', '#foo', '#umzug=', '#umzug=%%%', hash.slice(0, -12), await U.packen({ gewaechshaus_2: '{}' }), await U.packen({ boese: lauf(1) })]) assert.equal(await U.auspacken(h), null, h.slice(0, 20));
});

test('scheitert das Ablegen mittendrin, bleibt der bisherige Inhalt', async () => {
  const U = await laden(), a = ablage({ gewaechshaus_2: lauf(9), gewaechshaus_stand_3: stand(8) }), vorher = Object.fromEntries(a.m);
  const setze = a.setItem; a.setItem = (k, v) => { if (v === stand(70)) throw new Error('voll'); setze(k, v); };
  assert.equal(U.einziehen(a, { gewaechshaus_2: lauf(72), gewaechshaus_stand_2: stand(70) }), false);
  assert.deepEqual(Object.fromEntries(a.m), vorher);
});
