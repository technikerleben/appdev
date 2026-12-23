const test = require('node:test');
const assert = require('node:assert');
const lade = async () => ({ ...(await import('../schnitzeljagd/js/geo.js')), ...(await import('../schnitzeljagd/js/strecke.js')) });

test('Schnitzeljagd: Entfernung und Richtung stimmen', async () => {
  const m = await lade(), a = { lat: 51.4, lon: 7.34 };
  assert.ok(Math.abs(m.entfernung(a, { lat: 51.401, lon: 7.34 }) - 111.2) < .5);
  assert.ok(Math.abs(m.entfernung(a, { lat: 51.4, lon: 7.341 }) - 69.4) < .5);
  assert.ok(Math.abs(m.richtung(a, { lat: 51.4, lon: 7.341 }) - 90) < .1);
  assert.ok(Math.abs(m.richtung(a, { lat: 51.399, lon: 7.34 }) - 180) < .1);
});

test('Schnitzeljagd: ein einzelner Ausreißer schaltet nichts frei', async () => {
  const m = await lade();
  let t = m.zaehleTreffer(0, 10, 20, 8); assert.strictEqual(t, 1);
  t = m.zaehleTreffer(t, 60, 20, 8); assert.strictEqual(t, 0);
  assert.strictEqual(m.zaehleTreffer(1, 5, 20, 120), 0);
  assert.strictEqual(m.zaehleTreffer(1, 19, 20, 8), 2);
});

test('Schnitzeljagd: Beispielstrecke ist gültig, liegt auf der Karte und hat Abstand', async () => {
  const m = await lade(), s = m.STANDARD, [[sued, west], [nord, ost]] = m.KARTE.grenzen;
  assert.deepStrictEqual(m.pruefe(s), []);
  const orte = [...s.stationen, s.finale];
  orte.forEach((o, i) => {
    assert.ok(o.lat > sued && o.lat < nord && o.lon > west && o.lon < ost, o.ort);
    if (i) assert.ok(m.entfernung(orte[i - 1], o) > orte[i - 1].radius + o.radius, o.ort);
  });
});

test('Schnitzeljagd: Antworten werden nachsichtig verglichen', async () => {
  const m = await lade(), s = m.STANDARD.stationen;
  assert.ok(m.richtig(s[0], ' Sechs '));
  assert.ok(!m.richtig(s[0], ''));
  assert.ok(m.richtig(s[2], ' GARADOS! '));
  assert.ok(m.richtig(s[1], [...s[1].loesungen]));
  assert.ok(!m.richtig(s[1], [...s[1].loesungen].reverse()));
  assert.strictEqual([...'ZTALPLEIPS'].reverse().join(''), 'SPIELPLATZ');
});

test('Schnitzeljagd: Strecke übersteht den Weg durch den Link, Unsinn nicht', async () => {
  const m = await lade();
  assert.deepStrictEqual(m.entpacke(m.packe(m.STANDARD)), m.STANDARD);
  assert.ok(m.pruefe({ ...m.STANDARD, code: '12' }).length);
  assert.ok(m.pruefe({ version: 1 }).length);
  assert.ok(m.pruefe(null).length);
});

test('Schnitzeljagd: Offline-Liste nennt nur vorhandene Dateien', () => {
  const fs = require('node:fs'), t = fs.readFileSync('schnitzeljagd/sw.js', 'utf8');
  for (const [, d] of t.match(/DATEIEN = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)) assert.ok(fs.existsSync('schnitzeljagd/' + d), d);
});

test('Schnitzeljagd: alte Strecken behalten ihre Orte und bekommen neue Texte', async () => {
  const m = await lade(), alt = structuredClone(m.STANDARD);
  alt.titel = 'Klappers Schatz'; alt.code = '1111'; alt.stationen[0].lat = 51.4; delete alt.stationen[0].pokemon;
  const neu = m.erneuere(alt);
  assert.strictEqual(neu.stationen[0].lat, 51.4);
  assert.strictEqual(neu.code, '1111');
  assert.strictEqual(neu.stationen[0].pokemon, 'Palimpalim');
  assert.strictEqual(m.erneuere(null), null);
});
