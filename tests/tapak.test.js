const test = require('node:test');
const assert = require('node:assert');
const lade = async () => ({ ...(await import('../tapak/js/laute.js')), ...(await import('../tapak/js/welt.js')), ...(await import('../tapak/js/geschichte.js')) });

test('Tapak: die erste Welt hält, was sie verspricht', async () => {
  const m = await lade(), g = m.erzaehle(m.ERSTE_WELT);
  const formen = o => g.doerfer[o].woerter.fluss.map(e => m.schreibe(e.form));
  assert.ok(formen('hochtal').includes('tapach'));
  const k = formen('muendung');
  assert.ok(k.indexOf('tava') >= 0 && k.indexOf('tau') > k.indexOf('tava'));
});

test('Tapak: gleicher Startwert, gleiche Geschichte', async () => {
  const m = await lade();
  assert.deepStrictEqual(m.erzaehle(42), m.erzaehle(42));
});

test('Tapak: jeder Schritt jedes Worts ist belegt', async () => {
  const m = await lade();
  for (const seed of [m.ERSTE_WELT, 2, 3, 4, 5, 6]) {
    const g = m.erzaehle(seed);
    for (const ort in m.ORTE) for (const s in g.doerfer[ort].woerter) for (const jahr of [1000, 2000]) {
      if (!m.stand(g.doerfer[ort].woerter[s], jahr)) continue;
      const kette = m.weg(g, ort, s, jahr);
      assert.ok(['ur', 'neu'].includes(kette[0].art), `${seed} ${ort} ${s}: kein Ursprung`);
      assert.deepStrictEqual(kette.at(-1).form, m.stand(g.doerfer[ort].woerter[s], jahr).form);
      for (let i = 1; i < kette.length; i++) {
        const a = kette[i-1], b = kette[i];
        assert.ok(a.jahr <= b.jahr);
        if (b.art === 'laut') assert.deepStrictEqual(m.wende(m.GESETZ[b.gesetz], a.form), b.form);
        if (b.art === 'mit') assert.deepStrictEqual(a.form, b.form);
        if (b.art === 'lehn') assert.deepStrictEqual(a.form, b.vonForm);
        assert.ok(m.sprechbar(b.form), m.schreibe(b.form));
      }
    }
  }
});
