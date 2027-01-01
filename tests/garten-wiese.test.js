// Prüft die Streuobstwiese im Gewächshausspiel (garten/js/wiese.js, bau.js, regeln.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/bau.js')), W: await import('../garten/js/wiese.js'), J: await import('../garten/js/rueckblick.js') });
/* Baut alle Etappen bis zur Nummer n fertig */
const bis = (R, g, n) => { g.geld = 1e6; while ((g.wiese?.fertig ?? 0) < n) { assert.ok(R.W.beauftragen(g, true)); while (g.wiese.rest) R.nacht(g); } };

test('Etappen kosten Münzen, dauern Tage und kommen der Reihe nach', async () => {
  const R = await laden(), { W } = R, g = R.neuerGarten(); g.geld = 3999;
  assert.equal(W.fortschritt(g), null); assert.equal(W.beauftragen(g, true), false); g.geld = 4000; assert.equal(W.beauftragen(g, false), false, 'erst freilegen');
  assert.ok(W.beauftragen(g, true)); assert.equal(g.geld, 0); assert.equal(W.fortschritt(g), 0); assert.equal(W.offen(g), false);
  g.geld = 9999; assert.equal(W.beauftragen(g, true), false, 'eine nach der anderen');
  const texte = [R.nacht(g).wiese, R.nacht(g).wiese]; assert.ok(!W.offen(g)); texte.push(R.nacht(g).wiese);
  assert.deepEqual(texte.map(t => t.bau), W.ETAPPEN[0].nacht); assert.deepEqual(texte.map(t => t.etappe), [false, false, true]); assert.ok(W.offen(g)); assert.equal(W.platzzahl(g), 4);
  bis(R, g, 4); assert.equal(W.platzzahl(g), 12); assert.equal(W.fortschritt(g), W.BAUNAECHTE); assert.equal(W.beauftragen(g, true), false);
  assert.equal(R.nacht(g).wiese.bau, '');
});

test('Bäume: teuer, am nächsten Tag gepflanzt, nach zwei Wochen ausgewachsen, dann tragen sie immer wieder', async () => {
  const R = await laden(), { W } = R, g = R.neuerGarten(); g.geld = 1e5; assert.equal(W.baumKaufen(g, 'birne'), -1, 'ohne Wiese kein Baum');
  bis(R, g, 1); g.geld = 949; assert.equal(W.baumKaufen(g, 'birne'), -1); g.geld = 2000;
  assert.equal(W.baumKaufen(g, 'birne', 2), 2); assert.equal(W.baumKaufen(g, 'birne', 2), -1, 'besetzt'); assert.equal(W.baumKaufen(g, 'birne', 7), -1, 'Platz kommt erst später'); assert.equal(W.baumKaufen(g, 'boskoop'), 0); assert.equal(g.geld, 250);
  assert.equal(W.phase(W.baum(g, 2)), 'bestellt'); assert.deepEqual(R.nacht(g).wiese.gepflanzt, ['boskoop', 'birne']);
  const b = W.baum(g, 2); assert.equal(W.phase(b), 'jung'); let n = 0; while (!W.reif(b)) { assert.equal(W.nochNaechte(b), W.WUCHSZEIT + 7 - n); assert.equal(W.pfluecken(g, 2), 0); R.nacht(g); n++; } assert.equal(n, W.WUCHSZEIT + 7);
  const geld = g.geld; assert.equal(W.pfluecken(g, 2), 56); assert.equal(W.pfluecken(g, 2), 0); assert.equal(g.geld, geld, 'bezahlt wird über Nacht'); assert.equal(R.nacht(g).wiese.obst, 56); assert.equal(g.geld, geld + 56);
  assert.equal(W.phase(b), 'bluete'); for (let i = 0; i < 6; i++) R.nacht(g); assert.ok(W.reif(b)); R.nacht(g); assert.ok(W.reif(b), 'reifes Obst bleibt hängen');
});

test('Der alte Apfelbaum trägt sofort, und die Mostpresse bringt die Hälfte mehr', async () => {
  const R = await laden(), { W } = R, g = R.neuerGarten(); bis(R, g, 1); assert.deepEqual(W.reifeBaeume(g), [W.ALT]); assert.equal(W.pfluecken(g, W.ALT), 40);
  bis(R, g, 4); assert.equal(W.pfluecken(g, W.ALT), 60);
});

test('Bäume sind kein Geschäft für den Anfang: bezahlt frühestens nach 90 Tagen, spätestens nach 150', async () => {
  const { W } = await laden(); for (const s of Object.values(W.SORTEN)) { const tage = W.WUCHSZEIT + s.preis / s.ertrag * s.takt; assert.ok(tage > 90 && tage < 150, `${s.name} ${tage}`); }
});

test('Alles zusammen kostet rund 50.000 Münzen', async () => {
  const { W } = await laden(), summe = o => Object.values(o).reduce((a, d) => a + d.preis, 0), n = summe(W.ETAPPEN) + summe(W.SORTEN) / 8 * W.PLAETZE.length + summe(W.DINGE);
  assert.ok(n > 49000 && n < 51000, n);
});

test('Sitzplätze und Schmuck: einmal kaufen, am nächsten Morgen da', async () => {
  const R = await laden(), { W } = R, g = R.neuerGarten(); g.geld = 1e5; assert.equal(W.dingKaufen(g, 'tafel'), false); bis(R, g, 1); g.geld = 1300;
  assert.equal(W.dingKaufen(g, 'schaeferwagen'), false); assert.ok(W.dingKaufen(g, 'tafel')); assert.equal(W.dingKaufen(g, 'tafel'), false); assert.equal(g.geld, 50);
  assert.ok(W.bestellt(g, 'tafel') && !W.hat(g, 'tafel')); assert.deepEqual(R.nacht(g).wiese.geliefert, ['tafel']); assert.ok(W.hat(g, 'tafel')); assert.deepEqual(R.nacht(g).wiese.geliefert, []);
});

test('Laufwege: durch das Gartentor erreicht man alles, in jeder Ausbaustufe', async () => {
  const R = await laden(), { W } = R, da = (k, vor = true) => vor;
  const raster = g => R.gitter(g.orte, R.vorgarten(da), W.gelaende(g)), frisch = R.neuerGarten();
  assert.equal(raster(frisch)[R.feld(-4, 11)], 1, 'vorher ist dort kein Weg'); assert.equal(R.gitter(frisch.orte)[R.feld(-4, 11)], 1);
  for (const voll of [false, true]) for (let n = 1; n < 5; n++) {
    const g = R.neuerGarten(); bis(R, g, n);
    if (voll) { for (let i = 0; i < W.platzzahl(g); i++) assert.ok(W.baumKaufen(g, 'boskoop') >= 0); for (const k in W.DINGE) assert.ok(W.dingKaufen(g, k)); R.nacht(g); }
    const d = raster(g), nah = (x, z, r) => d.some((q, i) => { const [a, b] = R.ort(i); return !q && Math.hypot(a - x, b - z) < r; });
    assert.equal(d[R.feld(0, W.TOR)], 0, 'Tor'); assert.equal(d[R.feld(-.2, 14)], 1, 'Zaun');
    for (let i = 0; i < W.platzzahl(g); i++) assert.ok(nah(...W.PLAETZE[i], 1.1), `Baum ${i}, Etappe ${n}`); assert.ok(nah(...W.ALTORT, 2));
    for (const [k, v] of Object.entries(W.DINGE)) if (v.vor) assert.equal(d[R.feld(...v.vor)], 0, `${k}, Etappe ${n}, ${voll}`);
    if (n === 4) assert.equal(d[R.feld(W.LAUBE[0] + .4, W.LAUBE[1] + .4)], 0, 'in der Laube');
    /* Kein größeres Stück Wiese ist abgeschnitten */
    const f = W.gelaende(g); let zu = 0; d.forEach((q, i) => { const [x, z] = R.ort(i); if (q && x < .45 && f(x, z)) zu++; }); assert.ok(zu < 12, `${zu} Felder abgeschnitten`);
  }
});

test('Nichts steht ineinander', async () => {
  const { W } = await laden(), l = [...W.PLAETZE, W.ALTORT]; l.forEach((a, i) => l.forEach((b, j) => i < j && assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 2.3, `${a} ${b}`)));
  const zu = Object.entries(W.DINGE).flatMap(([k, v]) => v.zu.map(q => [k, q]));
  zu.forEach(([k, [a, b, c, d]], i) => { zu.forEach(([m, [e, f, g, h]], j) => i < j && k !== m && assert.ok(b <= e || f <= a || d <= g || h <= c, `${k} ${m}`)); W.PLAETZE.forEach(([x, z]) => assert.ok(!(x > a - .2 && x < b + .2 && z > c - .2 && z < d + .2), `${k} ${x}`)); });
});

test('Alte Spielstände ohne die neuen Felder laufen weiter, und die Bilanz zählt das Obst mit', async () => {
  const R = await laden(), { W } = R, g = R.neuerGarten(); delete g.wiese; delete g.bilanz.obst; R.nacht(g); assert.equal(W.gelaende(g), null); assert.equal(W.fortschritt(g), null);
  bis(R, g, 1); g.geld = 500; const vorher = g.bilanz.obst; W.pfluecken(g, W.ALT); R.nacht(g); assert.equal(g.geld, 540); assert.equal(g.bilanz.obst, vorher + 40);
  const r = R.J.rueckblick({ tag: 400, garten: g, efeu: [], ganz: [], haus: { lack: [] } }); assert.equal(r.obst, 40); assert.equal(r.gesamt, r.vorher + r.erloes + r.honig + r.obst + r.lohn);
});

test('Ist alles gebaut und gewachsen, gibt es genau eine Abschlussmeldung', async () => {
  const R = await laden(), { W } = R, g = R.neuerGarten(); bis(R, g, 4); for (let i = 0; i < 12; i++) W.baumKaufen(g, 'walnuss'); let n = 0; for (let i = 0; i < 40; i++) n += R.nacht(g).wiese.ganz; assert.equal(n, 1);
});
