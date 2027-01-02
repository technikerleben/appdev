// Oberfläche des Gewächshausspiels: Jedes Element, das spiel.js über $('…') anspricht, muss es in index.html oder im erzeugten Markup geben.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const lies = d => fs.readFileSync(path.join(__dirname, '..', 'garten', d), 'utf8');

test('spiel.js spricht nur Elemente an, die in index.html stehen', () => {
  const ids = new Set([...lies('index.html').matchAll(/ id="([\w-]+)"/g)].map(m => m[1]));
  const fehlt = [...new Set([...lies('js/spiel.js').matchAll(/\$\('([\w-]+)'\)/g)].map(m => m[1]))].filter(i => !ids.has(i));
  assert.deepEqual(fehlt, []);
});

test('„Mehr“ hat drei Gruppen, Obstwiese und Dorf sind anfangs verborgen', () => {
  const mehr = lies('index.html').split('<div id="mehr"')[1].split('<div id="beutel"')[0];
  assert.deepEqual([...mehr.matchAll(/<h3>(.*?)<\/h3>/g)].map(m => m[1]), ['Drinnen', 'Draußen', 'Spiel']);
  assert.match(mehr, /<section id="draussen" hidden>/);
});

test('Große Zahlen bekommen einen Punkt, eine Münze steht in der Einzahl', async () => {
  const { muenzen } = await import('../garten/js/laden.js');
  assert.equal(muenzen(18450), '18.450 Münzen'); assert.equal(muenzen(1), '1 Münze');
});
