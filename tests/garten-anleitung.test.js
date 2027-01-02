// Prüft die Spielregeln im Menü des Gewächshausspiels (garten/).
const test = require('node:test');
const assert = require('node:assert');

test('jedes Kapitel hat Titel und Inhalt, nirgends fehlt ein Wert', async () => {
  const { KAPITEL } = await import('../garten/js/anleitung.js');
  assert.equal(new Set(KAPITEL.map(k => k[0])).size, KAPITEL.length);
  for (const [titel, inhalt] of KAPITEL) {
    assert.ok(titel && inhalt.length > 80, titel);
    assert.doesNotMatch(inhalt, /undefined|NaN|null|\[object/, titel);
  }
});

test('alle Pflanzen und alle lieferbaren Geräte kommen vor', async () => {
  const { KAPITEL } = await import('../garten/js/anleitung.js');
  const { ARTEN } = await import('../garten/js/sorten.js');
  const { WAREN } = await import('../garten/js/regeln.js');
  const text = KAPITEL.map(k => k[1]).join(' ');
  for (const a of Object.values(ARTEN)) assert.ok(text.includes(`<th>${a.name}</th>`), a.name);
  for (const w of Object.values(WAREN)) if (w.rubrik === 3 && !w.bald) assert.ok(text.includes(`(${w.preis.toLocaleString('de-DE')})`), w.name);
});
