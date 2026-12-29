// Prüft die Saatgutdaten des Gewächshausspiels (garten/). Die Grafik wird im Browser geprüft.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const ordner = path.join(__dirname, '..', 'garten');
const laden = () => import('../garten/js/sorten.js');

test('jede Sorte lässt sich lesen und benennen, keine kommt doppelt vor', async () => {
  const { ARTEN, alleSorten, lies, beschreibe } = await laden();
  const alle = Object.keys(ARTEN).flatMap(alleSorten);
  assert.equal(new Set(alle).size, alle.length);
  assert.equal(new Set(alle.map(beschreibe)).size, alle.length);
  for (const k of alle) { assert.equal(k.length, 5); assert.equal(lies(k).k, k); }
  assert.ok(alle.length >= 366);
});

test('bestehende Kennungen behalten ihre Bedeutung', async () => {
  const { beschreibe } = await laden();
  assert.equal(beschreibe('to010'), 'Tomate, rot, mittel, rund');
  assert.equal(beschreibe('to121'), 'Tomate, gelb, groß, länglich');
  assert.equal(beschreibe('da312'), 'Dahlie, rot, mittel, Kaktus');
});

test('unbekannte Kennung wird abgelehnt', async () => {
  const { lies } = await laden();
  for (const k of ['xx000', 'to900', 'to030', 'to009']) assert.throws(() => lies(k));
});

test('Größenbudget: der ganze Ordner bleibt unter 3 MB', () => {
  const groesse = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) =>
    e.name === 'node_modules' ? n : n + (e.isDirectory() ? groesse(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
  assert.ok(groesse(ordner) < 3 * 1024 * 1024);
});

test('zu jedem Geräusch und jeder Hintergrundschleife liegt eine Datei bereit', async () => {
  const { LAUT, SCHLEIFEN } = await import('../garten/js/ton.js');
  const namen = [...Object.keys(LAUT), ...Object.keys(SCHLEIFEN)];
  const da = fs.readdirSync(path.join(ordner, 'ton')).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4));
  assert.deepEqual(da.sort(), namen.sort());
});
