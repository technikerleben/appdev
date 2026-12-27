const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const hole = (d) => import(pathToFileURL(path.join(__dirname, '../inseln/js', d)).href);

// Tippt wie jemand, der nur dem Rahmen folgt. Gibt die Zahl der Tipps bis zum Kapitelende zurück.
function folge(M, L, s, o = { ansicht: 'karte', blatt: null, tempo: 1 }) {
  let tipps = 0;
  for (let runde = 0; runde < 3000; runde++) {
    if (o.ansicht === 'tannhorn') s.lehre.offen = true;
    const l = L.lehre(s, o);
    if (l.fertig) return tipps;
    const [a, x, y] = l.ziel.split(':');
    assert.ok(l.satz || a === 'zu', `Schritt ${l.nr} ohne Satz`);
    if (a === 'gut') { M.tick(s, 0.2); continue; } // hier heißt es nur warten
    tipps++;
    if (a === 'insel' || a === 'geh') o.ansicht = x;
    else if (a === 'platz') o.blatt = { art: 'platz', insel: o.ansicht, n: +x };
    else if (a === 'zu') o.blatt = null;
    else if (a === 'tempo') o.tempo = { 1: 3, 3: 0, 0: 1 }[o.tempo];
    else if (a === 'baue') { assert.ok(M.baue(s, 'tannhorn', +x, y).ok); o.blatt = null; }
    else if (a === 'abriss') { assert.ok(M.reisseAb(s, 'tannhorn', +x).ok); o.blatt = null; }
    else assert.fail(`unbekanntes Ziel ${l.ziel}`);
  }
  assert.fail(`hängt fest: ${JSON.stringify(L.lehre(s, o))}`);
}

test('Führung: wer nur dem Rahmen folgt, schafft Kapitel 1', async () => {
  const M = await hole('modell.js'), L = await hole('lehre.js'), s = M.neu();
  assert.ok(folge(M, L, s) <= 10);
  assert.equal(s.auftrag, 3);
  assert.ok(s.inseln.tannhorn.lager.holz >= 20);
});

test('Führung: man kommt auch nach Umwegen an', async () => {
  const M = await hole('modell.js'), L = await hole('lehre.js');
  const hafenvoll = M.neu(); M.baue(hafenvoll, 'tannhorn', 0, 'haus'); M.baue(hafenvoll, 'tannhorn', 1, 'haus');
  folge(M, L, hafenvoll);
  const pleite = M.neu(); for (const n of [2, 3, 4, 5]) M.baue(pleite, 'tannhorn', n, 'haus');
  folge(M, L, pleite, { ansicht: 'karte', blatt: { art: 'menue' }, tempo: 0 });
  const verirrt = M.neu(); folge(M, L, verirrt, { ansicht: 'halmerau', blatt: { art: 'platz', insel: 'tannhorn', n: 12 }, tempo: 3 });
  const alles = M.neu(); alles.inseln.tannhorn.lager.holz = 500; for (let n = 0; n < 13; n++) M.baue(alles, 'tannhorn', n, 'haus');
  alles.inseln.tannhorn.lager.holz = 0; folge(M, L, alles);
});

test('Führung: Ausschalten und Spielstände', async () => {
  const M = await hole('modell.js'), L = await hole('lehre.js'), s = M.neu(), kopie = (x) => JSON.parse(JSON.stringify(x));
  s.lehre.offen = true;
  assert.deepEqual(M.wandle(kopie(s)).lehre, { kapitel: 1, offen: true });
  s.lehre = null;
  assert.equal(M.wandle(kopie(s)).lehre, null);
  assert.equal(L.lehre(s, { ansicht: 'karte' }), null);
  const alt = kopie(M.neu()); delete alt.lehre; alt.auftrag = 1;
  assert.equal(M.wandle(alt).lehre, null, 'laufende alte Spiele bekommen keine Führung');
  const drueben = M.neu(); drueben.inseln.witthall.besiedelt = true;
  assert.deepEqual(L.lehre(drueben, { ansicht: 'karte' }), { fertig: true });
});
