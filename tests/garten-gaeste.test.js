// Prüft die Regeln der Gäste (garten/js/gaeste.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/sorten.js')), ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/gaeste.js')) });
const wuerfel = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const farbe = (G, a, n) => G.kennung(a, G.ARTEN[a].farben.findIndex(f => f[0] === n), 1, 0);
const SELTEN = { admiral: ['hb', 'aprikose'], apollo: ['ko', 'weinrot'], trauermantel: ['bb', 'weiß'], schiller: ['mo', 'violett'], totenkopf: ['au', 'rosa'] };

test('21 Gäste, davon 14 Falter: 8 an normalen Pflanzen, 6 nur an eigenen Kreuzungen', async () => {
  const G = await laden(), f = G.GAESTE.filter(a => a.falter);
  assert.equal(G.GAESTE.length, 21); assert.equal(new Set(G.GAESTE.map(a => a.id)).size, 21);
  assert.equal(f.length, 14); assert.equal(f.filter(a => a.selten).length, 6);
  for (const a of G.GAESTE) { assert.ok(a.passt ? !a.ort : a.ort && a.da, a.id); for (const t of [a.text, a.mag]) { assert.match(t, /[.]$/); assert.doesNotMatch(t, /[–—"]/); } }
  for (const a of f.filter(a => !a.selten)) assert.ok(G.HANDEL.some(k => a.passt(k, G.neuerGarten())), a.id);
});

test('Seltene Falter kommen nie zu gekauften Sorten, nur zu selbst gekreuzten', async () => {
  const G = await laden();
  for (const a of G.GAESTE.filter(a => a.selten)) assert.equal(G.imHandel(a), false, a.id);
  for (const [id, [a, n]] of Object.entries(SELTEN)) {
    const k = farbe(G, a, n); assert.match(k, /^..\d/, id);
    const g = G.neuerGarten(); g.buch[k] = {}; assert.equal(G.GAST[id].passt(k, g), false, id);
    g.buch[k] = { e: [k, k] }; assert.equal(G.GAST[id].passt(k, g), true, id);
  }
  const r = G.raritaeten('da')[0], g = G.neuerGarten(); g.buch[r] = {}; assert.equal(!!G.GAST.himmel.passt(r, g), false);
  g.buch[r] = { e: [r, r] }; assert.equal(!!G.GAST.himmel.passt(r, g), true);
});

test('Ein seltener Falter kommt spätestens in der dritten Nacht', async () => {
  const G = await laden();
  for (const [id, [a, n]] of Object.entries(SELTEN)) for (const z of [.01, .99]) {
    const g = G.neuerGarten(), k = farbe(G, a, n); g.buch[k] = { e: [k, k] };
    let da = 0; for (let t = 1; t <= 3 && !da; t++) if (G.gaesteMorgen(g, [[0, 0, k]], () => z).neu.includes(id)) da = t;
    assert.ok(da, id);
  }
});

test('Gemeinsam in der Nacht: Wer abends reif war und stehen bleibt, lockt, wer fehlt, nicht', async () => {
  const G = await laden(), g = G.neuerGarten(); g.beete[0][0] = { k: 'ra010', tage: 9, nass: true, welk: false, ernten: 0 };
  assert.deepEqual(G.nacht(g, wuerfel(3)).gaeste.neu, ['weissling']); assert.deepEqual(G.heute(g), [['weissling', 0, 0]]);
  const h = G.neuerGarten(); assert.deepEqual(G.nacht(h, wuerfel(3)).gaeste.neu, []);
});

test('Vor dem Freilegen kommt niemand, danach gleich am nächsten Morgen', async () => {
  const G = await laden(), g = G.neuerGarten(), w = wuerfel(4); g.beete[0][0] = { k: 'to010', tage: 9, nass: true, welk: false, ernten: 0 }; g.besitz.teich = 1;
  for (let i = 0; i < 6; i++) { g.beete[0][0].nass = true; assert.deepEqual(G.nacht(g, w, 0, false).gaeste.neu, []); assert.deepEqual(G.heute(g), []); }
  g.beete[0][0].nass = true; assert.equal(G.nacht(g, w, 0, true).gaeste.neu.length, 1);
});

test('Wer nicht angetippt wurde, kommt am nächsten Tag wieder', async () => {
  const G = await laden(), g = G.neuerGarten(), w = wuerfel(5), s = [[0, 0, 'ra010'], [0, 1, 'da110'], [0, 2, 'ko010'], [0, 3, 'to010']];
  const a = G.gaesteMorgen(g, s, w).neu; assert.equal(a.length, 1);
  for (let i = 0; i < 5; i++) assert.deepEqual(G.gaesteMorgen(g, s, w).neu, a);
  assert.equal(G.eintragen(g, a[0], 7, w), true); assert.equal(G.eintragen(g, a[0], 8, w), false); assert.equal(G.zahl(g), 1);
});

test('Nach drei Besuchen zieht ein Gast ein und kommt auch ohne seine Pflanze', async () => {
  const G = await laden(), g = G.neuerGarten(), w = wuerfel(9), s = [[0, 0, 'ra010']]; G.gaesteMorgen(g, s, w); G.eintragen(g, 'weissling', 1, w);
  let ein = 0; for (let i = 0; i < 40; i++) ein += G.gaesteMorgen(g, s, w).eingezogen.length;
  assert.equal(ein, 1); assert.ok(G.wohnt(g, 'weissling'));
  let da = 0; for (let i = 0; i < 40; i++) { G.gaesteMorgen(g, [], w); da += G.heute(g).length; } assert.ok(da > 10 && da < 40, da);
});

test('Gäste kommen mit Abstand, und es sind nie zu viele', async () => {
  const G = await laden(), alle = ['to010', 'pa011', 'so010', 'ra010', 'ko010', 'da110', 'mg010', 'mh010', 'ri010', 'sl010', 'la010'].map((k, i) => [i >> 2, i & 3, k]);
  for (const s of [1, 2, 3, 4, 5]) {
    const g = G.neuerGarten(), w = wuerfel(s * 77); Object.assign(g.besitz, { teich: 1, futterhaus: 1, komposter: 1, laterne: 1 }); let bei20 = 0, voll = 0;
    for (let t = 1; t <= 120; t++) {
      for (const id of G.gaesteMorgen(g, alle, w).neu) G.eintragen(g, id, t, w);
      const l = G.heute(g), n = l.filter(h => G.GAST[h[0]].nacht).length; assert.ok(n <= 2 && l.length - n <= 4);
      const p = l.filter(h => h.length > 1).map(h => h[1] + '/' + h[2]); assert.equal(new Set(p).size, p.length);
      if (t === 20) bei20 = G.zahl(g); if (!voll && G.zahl(g) === 15) voll = t;
    }
    assert.ok(bei20 >= 4 && bei20 <= 7, `Tag 20: ${bei20}`); assert.ok(voll > 40 && voll < 100, `alle 15: Tag ${voll}`);
  }
});

test('Alte Spielstände ohne Gäste laufen weiter', async () => {
  const G = await laden(), g = G.neuerGarten(); delete g.gaeste; assert.equal(G.zahl(g), 0); assert.deepEqual(G.heute(g), []);
  const h = G.neuerGarten(); delete h.gaeste; G.nacht(h, wuerfel(2)); assert.ok(Array.isArray(h.gaeste.heute));
});

test('Eine schon bekannte Sorte merkt sich ihre Eltern, sobald man sie selbst kreuzt', async () => {
  const G = await laden(), Z = await import('../garten/js/zucht.js'); let ok = false;
  for (let s = 1; s < 200 && !ok; s++) {
    const g = G.neuerGarten(), w = wuerfel(s), k = 'to010'; for (const q of G.alleSorten('to')) g.buch[q] ??= {};
    g.beete[0][0] = { k, tage: 99, nass: false, welk: false, ernten: 0 }; g.beete[0][1] = { k: 'to110', tage: 99, nass: false, welk: false, ernten: 0 };
    assert.equal(Z.kreuzen(g, k, 'to110'), true); for (let i = 0; i < 6; i++) G.nacht(g, w);
    ok = Object.values(g.buch).some(b => b?.e);
  }
  assert.ok(ok);
});
