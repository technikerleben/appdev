// Prüft die Vorgaben für Pixelbilder, damit auch später eingesetzte Bilder zum Rest passen
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const WURZEL = path.join(__dirname, '../inseln');
const hole = (d) => import(pathToFileURL(path.join(WURZEL, d)).href);

test('Inseln: Bilder halten Palette, Maße und harte Kanten ein', async () => {
  const { lies } = await hole('werkzeug/png.mjs'), { P } = await hole('werkzeug/palette.mjs'), erlaubt = new Set(Object.values(P));
  assert.ok(erlaubt.size <= 48, `${erlaubt.size} Farben`);
  const quelle = fs.readFileSync(path.join(WURZEL, 'js/bilder.js'), 'utf8').split('export const BILDER')[1];
  const eintraege = [...quelle.matchAll(/^ {2}'?([\w-]+)'?: \{ datei: '([^']+)'(?:, bilder: (\d+))?/gm)];
  assert.ok(eintraege.length >= 21);
  for (const [, name, datei, n = 1] of eintraege) {
    const { w, h, px } = lies(fs.readFileSync(path.join(WURZEL, datei)));
    assert.equal(w % n, 0, `${name}: Breite passt nicht zu ${n} Einzelbildern`);
    const b = w / n, max = name.startsWith('insel-') ? [216, 330] : name.startsWith('karte-') ? [92, 76] : name === 'leuchtturm' ? [38, 58] : name.startsWith('ware-') ? [12, 12] : name === 'schiff-dreimaster' ? [64, 62] : name.startsWith('schiff') ? [58, 58] : [38, 42];
    assert.ok(b <= max[0] && h <= max[1], `${name}: ${b} × ${h} ist zu groß`);
    if (name.startsWith('insel-')) assert.deepEqual([b, h], max);
    for (let i = 0; i < px.length; i += 4) {
      assert.ok(px[i + 3] === 0 || px[i + 3] === 255, `${name}: halb durchsichtiger Pixel`);
      if (px[i + 3]) { const c = `#${[0, 1, 2].map((k) => px[i + k].toString(16).padStart(2, '0')).join('')}`; if (!erlaubt.has(c)) assert.fail(`${name}: Farbe ${c} fehlt in der Palette`); }
    }
  }
});
