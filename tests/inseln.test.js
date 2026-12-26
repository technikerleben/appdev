const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const lade = () => import(pathToFileURL(path.join(__dirname, '../inseln/js/modell.js')).href);
const laeuft = (M, s, sek) => { for (let k = 0; k < sek * 5; k++) M.tick(s, 0.2); };

test('Inseln: keine Insel bekommt, was sie nicht hergibt', async () => {
  const M = await lade(), s = M.neu();
  assert.equal(M.baubar(s, 'tannhorn', 2, 'steinbruch').ok, false);
  assert.equal(M.baubar(s, 'tannhorn', 2, 'fischerei').ok, false);
  assert.equal(M.baubar(s, 'tannhorn', 0, 'fischerei').ok, true);
  assert.equal(M.baubar(s, 'witthall', 2, 'steinbruch').ok, false);
});

test('Inseln: Abriss erstattet alles, Verladen verliert nichts', async () => {
  const M = await lade(), s = M.neu();
  M.baue(s, 'tannhorn', 0, 'fischerei'); M.reisseAb(s, 'tannhorn', 0);
  assert.equal(s.inseln.tannhorn.lager.holz, 28);
  assert.equal(M.lade(s, 'holz', 50), 24);
  assert.equal(M.lade(s, 'holz', -50), -24);
  assert.equal(s.inseln.tannhorn.lager.holz, 28);
});

test('Inseln: wer alles verbaut, kommt durch Treibholz weiter', async () => {
  const M = await lade(), s = M.neu();
  s.inseln.tannhorn.lager.holz = 0; s.inseln.tannhorn.lager.fisch = 0;
  laeuft(M, s, 60);
  assert.ok(s.inseln.tannhorn.lager.holz >= 4);
  assert.equal(M.lage(s, 'tannhorn').fischer, 4);
});

test('Inseln: Aufzug verkürzt den Weg, Rückenwind die Fahrt', async () => {
  const M = await lade(), s = M.neu();
  assert.ok(M.tragezeit({ aufzug: true }, 3) < M.tragezeit({ aufzug: false }, 3));
  s.wind = Math.atan2(74, 102);
  assert.ok(M.fahrzeit(s, 'tannhorn', 'witthall').sek < M.fahrzeit(s, 'witthall', 'tannhorn').sek);
});

// Ein geduldiger Bot spielt bis zum Leuchtturm
async function spiele(saat, protokoll) {
  const M = await lade(), s = M.neu(saat);
  const plan = [
    ['tannhorn', 0, 'fischerei'], ['tannhorn', 2, 'holzfaeller'], ['tannhorn', 3, 'haus'], ['tannhorn', 4, 'holzfaeller'],
    ['siedle', 'witthall'], ['witthall', 2, 'steinbruch'], ['witthall', 3, 'haus'], ['witthall', 6, 'schaeferei'],
    ['siedle', 'halmerau'], ['halmerau', 2, 'kornfeld'], ['halmerau', 0, 'fischerei'], ['auto'],
    ['tannhorn', 5, 'lager'], ['tannhorn', 9, 'haus'], ['tannhorn', 1, 'fischerei'], ['halmerau', 3, 'haus'], ['halmerau', 4, 'haus'], ['halmerau', 5, 'haus'],
    ['auf', 'halmerau', 4], ['halmerau', 6, 'baeckerei'], ['auf', 'halmerau', 5], ['auf', 'tannhorn', 9],
    ['witthall', 7, 'schaeferei'], ['tannhorn', 6, 'holzfaeller'], ['tannhorn', 7, 'haus'], ['auf', 'halmerau', 3], ['halmerau', 7, 'haus'], ['auf', 'tannhorn', 7],
    ['tannhorn', 8, 'haus'], ['halmerau', 8, 'baeckerei'], ['halmerau', 9, 'kornfeld'], ['schiff'], ['tannhorn', 12, 'haus'], ['tannhorn', 11, 'leuchtturm'],
  ];
  const marken = [];
  let k = 0;
  while (k < plan.length && s.t < 7200) {
    const [a, b, c] = plan[k];
    let fertig = false;
    if (a === 'schiff') fertig = M.vergroessereSchiff(s).ok;
    else if (a === 'auto') fertig = M.setzeAuto(s, true).ok;
    else if (a === 'auf') fertig = M.werteAuf(s, b, c).ok;
    else if (a === 'siedle') {
      if (s.schiff.ort === b) fertig = M.siedle(s).ok;
      else if (s.schiff.ort === 'tannhorn' && s.inseln.tannhorn.lager.holz >= 19) { M.lade(s, 'holz', 18 - s.schiff.ladung.holz); M.lade(s, 'fisch', 6); M.segle(s, b); }
      else if (s.schiff.ort && s.schiff.ort !== 'tannhorn') M.segle(s, 'tannhorn');
    } else {
      fertig = M.baue(s, a, b, c).ok;
      if (!fertig && !s.schiff.auto && s.schiff.ort) { // von Hand Holz und Stein nachfahren
        if (s.schiff.ort === a) { for (const g of ['holz', 'stein', 'fisch']) M.lade(s, g, -99); if (a !== 'tannhorn' && !M.baubar(s, a, b, c).ok) M.segle(s, 'tannhorn'); }
        else if (s.schiff.ort === 'tannhorn' && s.inseln.tannhorn.lager.holz >= 12) { M.lade(s, 'holz', 14); M.lade(s, 'fisch', 8); M.segle(s, a); }
        else if (s.schiff.ort !== 'tannhorn') M.segle(s, 'tannhorn');
      }
    }
    if (fertig) { marken.push(`${(s.t / 60).toFixed(1)} min ${plan[k].join(' ')}`); k++; } else M.tick(s, 0.2);
  }
  if (protokoll) console.log(marken.join('\n'), '\nhängt an', plan[k], JSON.stringify(s.inseln, null, 0));
  return s;
}
test('Inseln: der Leuchtturm ist in vernünftiger Zeit erreichbar', async () => {
  for (const saat of [1, 7, 42]) {
    const s = await spiele(saat, !!process.env.INSELN_PROTOKOLL && saat === 1);
    assert.ok(s.gewonnen, 'nicht gewonnen');
    assert.ok(s.gewonnen > 10 * 60 && s.gewonnen < 50 * 60, `Dauer ${s.gewonnen / 60} min`);
    for (const i of Object.values(s.inseln)) for (const n of Object.values(i.lager)) assert.ok(n >= 0 && Number.isFinite(n));
  }
});
