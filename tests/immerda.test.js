const test = require('node:test');
const assert = require('node:assert');
const lade = async () => {
  const [L, H, T, R, K, B] = await Promise.all(['logik', 'handlung', 'texte', 'raeume', 'kunst', 'bilder'].map(n => import(`../immerda/js/${n}.js`)));
  return { L, H, T, R, K, B };
};
const sicht = (R, S) => R.RAEUME[R.buehne(S)].dinge.filter(d => !d[6] || d[6](S)).map(d => d[0]);

// Spielt blind: probiert in zufälliger Reihenfolge alles, was sichtbar ist.
// Richtige Rätseleingaben gibt es nur, wenn das Spiel die Nahaufnahme öffnet.
function spiele({ L, H, R, T }, saat) {
  let x = saat; const wuerfel = n => (x = (x * 48271) % 2147483647) % n;
  const S = L.neu(), offen = [];
  const auf = out => { for (const e of out) if (e.zeig) loese(e.zeig, e.x); };
  const loese = (z, wer) => {
    const g = (n, w) => { const r = L.RAETSEL[n](S, w); assert.ok(r.ok, n); auf(r.out); };
    if (z === 'klingel') { if (S.f.kurbel_drin) g('klingel', L.MELODIE); }
    if (z === 'parole') { if (L.hat(S, 'scheibe') && S.f.katzen?.length === 7) g('parole', 'mammut '); }
    if (z === 'tapete' && !S.f.tapete) g('tapete', L.TAPETENBAHN);
    if (z === 'ahnen' && S.fotos.length === 5 && !L.offen(S, 'labor')) g('ahnen', L.AHNEN);
    if (z === 'kammer' && L.hat(S, 'skizze_o') && L.hat(S, 'skizze_u') && !L.offen(S, 'kammer')) g('kammer', '2814');
    if (z === 'koffer' && !S.f.koffer && S.gefragt.includes('u6')) g('koffer', '159');
    if (z === 'platte' && !S.f.lola_alibi) g('platte', 78);
    if (z === 'spiegel' && !S.f.ilvy_alibi) g('spiegel', 1);
    if (z === 'probe' && !S.f.wasser && ['probe', 'eis_d'].every(i => S.f.laborprobe.includes(i))) g('probe', 'eis_d');
    if (z === 'buch' && !S.f.flieger) g('buch');
    if (z === 'gespraech') for (const t of T.GESPRAECH[wer].themen) if (!t.wenn || t.wenn(S)) { if (!S.gefragt.includes(t.id)) S.gefragt.push(t.id); if (t.id === 'l5') g('idee', 'filter'); }
  };
  for (let n = 0; n < 60000; n++) {
    if (S.raum === 'flur' && !wuerfel(4)) L.umdrehen(S);
    const w = wuerfel(10), dinge = sicht(R, S), d = dinge[wuerfel(dinge.length)];
    if (w < 6) { const v = L.verben(d).filter(v => v !== 'tipp'); if (v.length) auf(L.tu(S, d, v[wuerfel(v.length)])); }
    else if (w < 8 && S.inv.length) auf(L.gib(S, S.inv[wuerfel(S.inv.length)], d));
    else if (w === 8 && S.inv.length > 1) auf(L.kombiniere(S, S.inv[wuerfel(S.inv.length)], S.inv[wuerfel(S.inv.length)]));
    else if (S.inv.includes('glocke_ok')) { const z = L.kontext(S); H.SELBST.glocke_ok(S, z); }
    if (L.vollstaendig(S)) return { S, n };
  }
  return { S, n: -1 };
}

test('Immerda: Fall ist in jeder gewürfelten Reihenfolge vollständig lösbar', async () => {
  const m = await lade();
  for (let s = 1; s <= 60; s++) {
    const { S, n } = spiele(m, s * 7919);
    assert.ok(n > 0, `Startwert ${s} bleibt hängen: ${JSON.stringify(S)}`);
    assert.equal(m.L.fortschritt(S), 14);
    assert.ok(m.L.tu(S, 'standuhr', 'ansehen').some(e => e.zeig === 'abschluss'));
  }
});

test('Immerda: Jede der 14 Spuren ist für die Standuhr erforderlich', async () => {
  const { L, T } = await lade();
  const flags = ['auf_musik', 'auf_kind', 'auf_draussen', 'auf_labor', 'auf_kammer', 'gelaeutet', 'wasser',
    'handschuh', 'koffer', 'lola_alibi', 'ilvy_alibi', 'schrift', 'flieger', 'uhr'];
  assert.equal(L.ANZAHL, 14);
  assert.deepEqual(L.GRUPPEN.flatMap(([, ids]) => ids).sort(), T.TIPPS.map(t => t.id).sort());
  for (const modus of ['leicht', 'schwer']) {
    const S = L.neu(modus);
    assert.equal(L.fortschritt(S), 0);
    for (const flag of flags) S.f[flag] = true;
    const abschluss = () => L.tu(S, 'standuhr', 'ansehen').some(e => e.zeig === 'abschluss');
    for (const flag of flags) {
      S.f[flag] = false;
      assert.equal(L.fortschritt(S), 13, flag);
      assert.equal(abschluss(), false, flag);
      S.f[flag] = true;
    }
    assert.ok(abschluss());
    S.getroffen.push('uwe');
    L.vormerken(S, 'uwe');
    assert.ok(abschluss());
  }
});

test('Immerda: Der letzte durchgehende Verdacht zählt, auch nach dem Laden', async () => {
  const { L } = await lade();
  for (const modus of ['leicht', 'schwer']) {
    const S = L.neu(modus);
    assert.equal(L.vormerken(S, 'gerda'), false);
    S.getroffen.push('uwe', 'gerda');
    assert.ok(L.vormerken(S, 'gerda'));
    assert.equal(L.bilanz(S).stand, 0);
    S.f.auf_musik = true;
    assert.equal(L.vormerken(S, 'gerda'), false);
    assert.ok(L.vormerken(S, 'uwe'));
    assert.equal(L.bilanz(S).art, 'anders');
    S.f.auf_kind = true;
    assert.ok(L.vormerken(S, 'gerda'));
    S.f.auf_labor = true;
    const fortsetzung = L.lade(JSON.stringify(S));
    assert.deepEqual(fortsetzung.verlauf.map(v => v.stand), [0, 1, 2]);
    assert.deepEqual(L.bilanz(fortsetzung), { art: 'richtig', stand: 2 });
    assert.ok(L.vormerken(fortsetzung, ''));
    assert.equal(L.bilanz(fortsetzung).art, 'offen');
  }
});

test('Immerda: Alte Spielstände übernehmen Rätsel, Notizen und Inventar ohne Strafpunkte', async () => {
  const { L } = await lade(), alt = L.neu('schwer');
  delete alt.verlauf;
  alt.fehler = 1;
  alt.f = { lola_alibi: true, uhr: true, auf_musik: true };
  alt.inv.push('glas');
  alt.notizen.push({ text: 'Torte?' });
  alt.tafel.gerda2 = 1;
  const S = L.lade(JSON.stringify(alt));
  assert.equal(L.fortschritt(S), 3);
  assert.equal(S.fehler, undefined);
  assert.deepEqual(S.verlauf, []);
  for (const key of ['inv','notizen','tafel','modus']) assert.deepEqual(S[key], alt[key]);
});

test('Immerda: Verdachtstafel nennt Fragen erst nach dem passenden Hinweis', async () => {
  const { L } = await lade(), S = L.neu(), namen = () => L.fragen(S).map(i => L.FRAGEN[i]);
  assert.deepEqual(namen(), ['Hatte ein Motiv']);
  assert.deepEqual(S.getroffen, []);
  L.tu(S, 'tagebuch', 'ansehen');
  assert.deepEqual(namen(), ['Sieht die Türen', 'Hatte ein Motiv']);
  S.f.laborprobe = ['probe', 'eis_d']; L.RAETSEL.probe(S, 'eis_d');
  assert.deepEqual(namen(), L.FRAGEN);
});

test('Immerda: Falsche Eingaben öffnen nichts', async () => {
  const { L } = await lade(), S = L.neu(), vorher = JSON.stringify(S);
  for (const [n, w] of [['klingel', [1, 2, 3, 4, 5]], ['parole', 'KATZE'], ['tapete', 1], ['ahnen', ['uwe', 'nils', 'lola', 'horst', 'leopold']], ['kammer', '0000'], ['koffer', '149'], ['platte', 33], ['spiegel', 11], ['probe', 'eis_h'], ['idee', 'telefon']]) assert.equal(L.RAETSEL[n](S, w).ok, false, n);
  assert.equal(JSON.stringify(S), vorher);
});

test('Immerda: Karte verrät keine unbekannten Orte und führt nicht durch verschlossene Türen', async () => {
  const { L } = await lade(), S = L.neu();
  assert.deepEqual(Object.keys(S.orte).sort(), ['flur', 'herren', 'kueche', 'wohn']);
  for (const r of ['musik', 'kind', 'draussen', 'labor', 'kammer']) assert.equal(L.reise(S, r), false);
});

test('Immerda: Der Flur hat zwei Seiten wie auf dem Hausplan', async () => {
  const { L, R } = await lade(), S = L.neu(), tueren = () => R.RAEUME[R.buehne(S)].dinge.map(d => d[0]).filter(i => i.startsWith('t_') || i === 'tapete');
  assert.deepEqual(tueren(), ['t_kueche', 't_herren', 'tapete', 't_wohn', 't_musik']);
  L.umdrehen(S); assert.deepEqual(tueren(), ['t_kammer', 't_labor', 't_kind']);
  assert.equal(L.lade(JSON.stringify(S)).sued, true);
  L.reise(S, 'kueche'); L.reise(S, 'flur'); assert.equal(R.buehne(S), 'flur');
  S.f.auf_labor = true; S.orte.labor = 'bekannt'; L.reise(S, 'labor'); L.reise(S, 'flur'); assert.equal(R.buehne(S), 'flur2');
});

test('Immerda: Buchchiffre, Parole und Texte passen zusammen', async () => {
  const { L, H, T, R, K } = await lade();
  assert.equal(L.BUCHCODE.map(([s, w]) => L.woerter(L.TAGEBUCH[s - 1])[w - 1]).join(' '), 'Heute halte ich Die Uhr an Sie bekommt keinen Montag');
  assert.equal(L.geheim('MAMMUT'), 'THTTBA');
  const S = L.neu();
  for (const [raum, r] of Object.entries(R.RAEUME)) {
    for (const [id] of r.dinge) assert.ok(L.verben(id).length, `${id} hat keine Aktion`);
    assert.ok(!/undefined|NaN/.test(K.szene(raum, S, (i, n, a) => a)), raum);
  }
  for (const i of Object.keys(T.DINGE)) assert.ok(!/undefined|NaN/.test(K.icon(i)), i);
  for (const [i, z] of Object.entries(H.GIB)) { assert.ok(T.DINGE[i], i); for (const k of Object.keys(z)) assert.ok(H.AKTION[k], k); }
});

test('Immerda: Platzhalter lassen sich einzeln durch Bilder ersetzen', async () => {
  const { L, K, B } = await lade(), S = L.neu(), male = () => K.szene('kueche', S, (i, n, a) => `<i id="${i}">${a}</i>`);
  const vorher = { ...B.BILDER };
  for (const k of Object.keys(B.BILDER)) delete B.BILDER[k];
  Object.assign(B.BILDER, { 'raum/kueche': 'bilder/k.webp', 'figur/gerda': 'bilder/g.webp', 'ding/herd': '' });
  const s = male();
  assert.match(s, /href="bilder\/k.webp"/); assert.match(s, /href="bilder\/g.webp"/);
  assert.match(s, /id="herd"><g[^>]*><rect class="feld"/);
  for (const k of Object.keys(B.BILDER)) delete B.BILDER[k];
  assert.ok(!male().includes('<image'));
  Object.assign(B.BILDER, vorher);
  const { existsSync } = require('node:fs');
  for (const [k, d] of Object.entries(B.BILDER)) assert.ok(d === '' || existsSync(__dirname + '/../immerda/' + d), k);
  assert.ok(!male().includes('handschuh.webp')); S.f.handschuh = true; assert.ok(male().includes('handschuh.webp'));
});

test('Immerda: Beschädigte Spielstände werden verworfen, gute bleiben', async () => {
  const { L } = await lade();
  for (const t of [null, '', '{', '{"v":1}', '{"v":1,"raum":"keller"}', '{"v":2,"raum":"flur"}']) assert.equal(L.lade(t), null);
  const S = L.neu(); S.inv.push('kurbel');
  assert.deepEqual(L.lade(JSON.stringify(S)), S);
});

test('Immerda: Gerda verrät sich anfangs nicht, jede Antwort wird notiert', async () => {
  const { L, T } = await lade(), S = L.neu();
  L.reise(S, 'kueche'); S.gefragt.push('g4', 'u5');
  const sicht = () => T.GESPRAECH.gerda.themen.filter(t => !t.wenn || t.wenn(S));
  const text = () => sicht().flatMap(t => t.zeilen.map(z => z[1])).join(' ');
  assert.doesNotMatch(text(), /Standuhr|dreizehn|Bart|erwachsen|Montag/i);
  S.getroffen = ['gerda', 'leopold', 'uwe', 'lola', 'nils']; assert.match(text(), /Standuhr/);
  for (const g of Object.values(T.GESPRAECH)) for (const t of g.themen) if (t.zeilen.length) assert.ok(L.gemerkt(t.zeilen).length, t.id);
});

test('Immerda: Die Kommissarin erscheint nur als Porträt in den Dialogen der Räume', async () => {
  const { L, R, K, B } = await lade(), S = L.neu();
  for (const raum of Object.keys(R.RAEUME)) {
    const bild = K.szene(raum, S, (id, name, art) => art);
    assert.ok(!bild.includes(B.BILDER['figur/jetzt']), raum);
  }
  assert.ok(K.kopf('jetzt').includes(B.BILDER['kopf/jetzt']));
});

test('Die Durchreichen verbinden beide Jahre in jeder Reihenfolge, auch nach dem Laden', async () => {
  const { L, K } = await lade();
  for (const folge of [['kueche', 'herren'], ['herren', 'kueche']]) {
    let S = L.neu('schwer');
    for (const [i, raum] of folge.entries()) {
      assert.ok(L.reise(S, raum));
      const svg = K.szene(raum, S, (id, name, art) => art);
      assert.ok(svg.includes('bilder/durchreiche_' + raum + '.webp'));
      const out = L.tu(S, 'durchreiche', 'ansehen');
      assert.ok(out.some(e => e.ton === 'aufzug'));
      assert.match(out.find(e => e.sag).sag[1], raum === 'kueche' ? /Seil nach oben und unten/ : /Kaffeekrümel.*Vanille/);
      assert.strictEqual(out.filter(e => e.sag?.[0] === 'jetzt').length, i);
      assert.ok(L.tu(S, 'durchreiche', 'benutzen').some(e => e.sag?.[1].includes('Pudding')));
      S = L.lade(JSON.stringify(S));
    }
    assert.ok(!L.tu(S, 'durchreiche', 'ansehen').some(e => e.sag?.[0] === 'jetzt'));
    assert.strictEqual(S.gehoert.filter(g => g.text.includes('1893 nach 1958')).length, 1);
    assert.strictEqual(L.fortschritt(S), 0);
  }
});
