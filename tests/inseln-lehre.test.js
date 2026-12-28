const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const hole = (d) => import(pathToFileURL(path.join(__dirname, '../inseln/js', d)).href);
const kopie = (x) => JSON.parse(JSON.stringify(x));
const anfang = () => ({ ansicht: 'karte', blatt: null, tempo: 1, zielwahl: false, hilfe: true });

// Tippt wie jemand, der nur dem Rahmen folgt, bis Kapitel `bis` geschafft ist. Gibt Tipps und Spielzeit zurück.
function folge(M, L, s, bis = 3, o = anfang()) {
  let tipps = 0, sek = 0;
  const saetze = new Set();
  for (let runde = 0; runde < 20000; runde++) {
    if (o.ansicht === 'tannhorn') s.lehre.offen = true;
    const l = L.lehre(s, o);
    if (l.fertig) { if (s.lehre.kapitel >= bis) return { tipps, sek, saetze }; s.lehre = { kapitel: s.lehre.kapitel + 1, offen: true }; continue; }
    saetze.add(l.satz);
    const [a, x, y] = l.ziel.split(':');
    assert.ok(l.satz || a === 'zu' || l.warten, `Schritt ${l.nr} ohne Satz`);
    if (l.warten && a !== 'tempo') { M.tick(s, 0.2); sek += 0.2; assert.ok(o.tempo, 'wartet bei stehender Zeit'); continue; }
    tipps++;
    const sch = s.schiff, wahl = o.zielwahl;
    if (!['schiff', 'insel'].includes(a)) o.zielwahl = false;
    if (o.blatt) assert.ok(['zu', 'baue', 'abriss', 'lade', 'allesraus', 'auto'].includes(a), `${a} liegt unter dem Fenster`);
    if (a === 'insel') { assert.equal(o.ansicht, 'karte'); if (wahl && sch.ort && sch.ort !== x) assert.ok(M.segle(s, x).ok); else o.ansicht = x; o.zielwahl = false; }
    else if (a === 'geh') o.ansicht = x;
    else if (a === 'platz') o.blatt = { art: 'platz', insel: o.ansicht, n: +x };
    else if (a === 'zu') o.blatt = null;
    else if (a === 'tempo') o.tempo = { 1: 3, 3: 0, 0: 1 }[o.tempo];
    else if (a === 'baue') { assert.ok(M.baue(s, o.blatt.insel, +x, y).ok); o.blatt = null; }
    else if (a === 'abriss') { assert.ok(M.reisseAb(s, o.blatt.insel, +x).ok); o.blatt = null; }
    else if (a === 'schiff') { assert.ok(o.ansicht === 'karte' && sch.ort); o.zielwahl = !wahl; }
    else if (a === 'ladeblatt') { assert.ok(sch.ort && (o.ansicht === 'karte' || o.ansicht === sch.ort)); o.blatt = { art: 'laden' }; }
    else if (a === 'lade') assert.ok(M.lade(s, x, +y), 'Tipp ohne Wirkung');
    else if (a === 'allesraus') for (const g in sch.ladung) M.lade(s, g, -999);
    else if (a === 'siedle') { assert.equal(o.ansicht, sch.ort); assert.ok(M.siedle(s).ok); }
    else if (a === 'fahrplan') { assert.equal(o.ansicht, 'karte'); o.blatt = { art: 'fahrplan' }; }
    else if (a === 'auto') { assert.ok(M.setzeAuto(s, true).ok); o.blatt = null; }
    else assert.fail(`unbekanntes Ziel ${l.ziel}`);
    assert.ok(tipps < 300, `dreht sich im Kreis: ${l.ziel}`);
  }
  assert.fail(`hängt fest: ${JSON.stringify(L.lehre(s, o))}`);
}

test('Führung: wer nur dem Rahmen folgt, schafft alle drei Kapitel', async () => {
  const M = await hole('modell.js'), L = await hole('lehre.js'), s = M.neu(7, true);
  const eins = folge(M, L, s, 1);
  assert.ok(eins.tipps <= 10); assert.equal(s.auftrag, 3);
  const alle = folge(M, L, s, 3);
  if (process.env.INSELN_PROTOKOLL) console.log(eins, alle);
  M.tick(s, 0.1);
  assert.equal(s.auftrag, 9); assert.ok(s.schiff.auto);
  assert.ok(alle.sek < 420, `${alle.sek} s`);
  for (const t of [...eins.saetze, ...alle.saetze]) assert.ok(t.length <= 72, `zu lang: ${t}`);
});

test('Führung: man kommt auch nach Umwegen an', async () => {
  const M = await hole('modell.js'), L = await hole('lehre.js');
  const spiel = (f, o) => { const s = M.neu(7, true); f?.(s); folge(M, L, s, 3, { ...anfang(), ...o }); assert.ok(s.schiff.auto); };
  spiel((s) => { M.baue(s, 'tannhorn', 0, 'haus'); M.baue(s, 'tannhorn', 1, 'haus'); });
  spiel((s) => { for (const n of [2, 3, 4, 5]) M.baue(s, 'tannhorn', n, 'haus'); }, { blatt: { art: 'menue' }, tempo: 0 });
  spiel(null, { zielwahl: true });
  spiel(null, { ansicht: 'halmerau', blatt: { art: 'platz', insel: 'tannhorn', n: 12 }, tempo: 3 });
  spiel((s) => { s.inseln.tannhorn.lager.holz = 500; for (let n = 0; n < 13; n++) M.baue(s, 'tannhorn', n, 'haus'); s.inseln.tannhorn.lager.holz = 0; });
  spiel((s) => { M.lade(s, 'holz', 10); M.segle(s, 'witthall'); }); // zu wenig Holz dabei
  spiel((s) => { M.lade(s, 'holz', 10); s.schiff.ort = 'halmerau'; M.siedle(s); s.schiff.ort = 'witthall'; }); // Halmerau zuerst, leeres Schiff
  spiel((s) => { M.lade(s, 'fisch', 10); s.inseln.tannhorn.lager.holz = 60; M.lade(s, 'holz', 14); s.lehre = { kapitel: 2, offen: true }; }); // Schiff schon voll
  spiel((s) => { s.inseln.tannhorn.lager.holz = 60; M.lade(s, 'holz', 24); s.lehre = { kapitel: 2, offen: true }; });
  spiel((s) => { M.lade(s, 'holz', 12); s.schiff.ort = 'witthall'; M.siedle(s); s.inseln.witthall.lager.holz = 0; s.lehre = { kapitel: 2, offen: true }; }); // Kontor ohne Holz für den Steinbruch
});

test('Führung: bis zum Ende von Kapitel 2 wartet der Kalender', async () => {
  const M = await hole('modell.js'), s = M.neu(7, true), lauf = (sek) => { for (let k = 0; k < sek * 5; k++) M.tick(s, 0.2); };
  s.lehre = { kapitel: 2, offen: true }; lauf(400);
  assert.equal(M.jahreszeit(s), 0); assert.equal(s.sturm, 0); assert.equal(s.wind, M.neu().wind);
  s.lehre = { kapitel: 3, offen: true }; lauf(80);
  assert.equal(M.jahreszeit(s), 1);
});

test('Führung: bei der Probe hilft Gesche erst auf Nachfrage', async () => {
  const M = await hole('modell.js'), L = await hole('lehre.js'), s = M.neu(7, true);
  folge(M, L, s, 2); s.lehre = { kapitel: 3, offen: true };
  s.inseln.witthall.lager.holz = s.inseln.witthall.lager.stein = 20; M.baue(s, 'witthall', 7, 'schaeferei');
  const still = L.lehre(s, { ...anfang(), hilfe: false }), laut = L.lehre(s, anfang());
  assert.ok(still.probe && still.satz && still.ziel === ''); assert.ok(laut.satz !== still.satz);
});

test('Führung: Ausschalten und Spielstände', async () => {
  const M = await hole('modell.js'), L = await hole('lehre.js'), s = M.neu(7, true);
  s.lehre.offen = true;
  assert.deepEqual(M.wandle(kopie(s)).lehre, { kapitel: 1, offen: true });
  assert.equal(M.wandle({ ...kopie(s), auftrag: 9 }).lehre, null, 'wer weiter ist, wird nicht zurückgeholt');
  s.lehre = null;
  assert.equal(M.wandle(kopie(s)).lehre, null);
  assert.equal(L.lehre(s, anfang()), null);
  const alt = kopie(M.neu()); delete alt.lehre; alt.auftrag = 1;
  assert.equal(M.wandle(alt).lehre, null, 'laufende alte Spiele bekommen keine Führung');
  const drueben = M.neu(7, true); drueben.inseln.witthall.besiedelt = true;
  assert.deepEqual(L.lehre(drueben, anfang()), { fertig: true });
});
