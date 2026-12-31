// Prüft den Vorgarten und die Bienen im Gewächshausspiel (garten/js/bau.js, regeln.js) ohne Grafik.
const test = require('node:test');
const assert = require('node:assert');
const laden = async () => ({ ...(await import('../garten/js/regeln.js')), ...(await import('../garten/js/bau.js')) });
const pflanze = (k, tage) => ({ k, tage, nass: false, welk: false, ernten: 0 });

test('durch die Doppeltür geht es in den Vorgarten, auch wenn dort alles steht', async () => {
  const R = await laden(), g = R.neuerGarten();
  assert.equal(R.gitter(g.orte)[R.feld(7.5, 13)], 1, 'für den Baumodus endet der Weg an der Tür');
  for (const da of [() => false, () => true]) {
    const vor = R.vorgarten(da), d = R.gitter(g.orte, vor);
    for (const [x, z] of [[7.5, 11.4], [7.5, 13], [.9, 9.6], [11.5, 13.3], [13.1, 12.5], [11.9, 10.6], [2.6, 11], [2.9, 11.9], [3, 13.2], [3.3, 14.6], [8.5, 9.6], [7.3, 13.9], [7.6, 17], [9.4, 15.8]]) assert.equal(d[R.feld(x, z)], 0, `${x}, ${z}`);
    for (const [k, v] of Object.entries(R.VORGARTEN)) for (const [x, z] of v.orte ?? (v.ort ? [v.ort] : [])) assert.equal(d[R.feld(x, z)], +(da(k) || R.KAESTEN.some(([a, b, c, e]) => x > a && x < b && z > c && z < e)), k);
    /* Neben jedem Ding kann die Figur stehen */
    for (const [k, v] of Object.entries(R.VORGARTEN)) for (const [a, b, c, e] of v.zu) assert.ok(d.some((q, i) => { const [x, z] = R.ort(i); return !q && x > a - .5 && x < b + .5 && z > c - .5 && z < e + .5; }), k);
    /* Durch die Hauswand kommt niemand, nur durch die Tür */
    for (let i = 0; i < d.length; i++) { const [x, z] = R.ort(i); if (Math.abs(z - 11) < .2) assert.ok(d[i] || Math.abs(x - 7.5) < .5 || x < 4.7 || x > 10.3, `Wand ${x}`); }
    g.orte.forEach(o => assert.ok(R.davor(d, o).every(([x, z]) => !R.draussen(x, z))));
  }
});

test('Bienenstöcke: höchstens drei, auch in alten Spielständen', async () => {
  const R = await laden(), g = R.neuerGarten(); delete g.technik.bienen; g.geld = 2000;
  assert.equal(R.stoecke(g), 0); assert.equal(R.honig(g), 0); assert.equal(R.bestellen(g, { bienen: 4 }), false);
  assert.ok(R.bestellen(g, { bienen: 2 })); assert.equal(R.bestellen(g, { bienen: 2 }), false); assert.equal(g.geld, 2000 - 2 * R.WAREN.bienen.preis);
  R.nacht(g); R.auspacken(g); assert.equal(R.stoecke(g), 2); assert.ok(R.bestellen(g, { bienen: 1 })); assert.equal(R.bestellen(g, { bienen: 1 }), false);
  assert.equal(R.WAREN.bienen.rubrik, 1, 'sie stehen beim Werkzeug');
});

test('Honig: Grundertrag, mehr mit blühenden Blumen, mit Obergrenze', async () => {
  const R = await laden(), g = R.neuerGarten(); g.technik.bienen = 1; const geld = g.geld;
  assert.equal(R.nacht(g).honig, 20); assert.equal(g.geld, geld + 20);
  g.beete[4][0] = pflanze('ri010', 3); g.beete[4][1] = pflanze('to010', 9); g.beete[4][2] = pflanze('ri010', 0); assert.equal(R.blueten(g), 1); assert.equal(R.honig(g), 30);
  for (let i = 0; i < 10; i++) g.beete[5][i] = pflanze('ri010', 3); assert.equal(R.honig(g), 80); g.technik.bienen = 2; assert.equal(R.honig(g), 150);
  g.besitz.helfer = true; g.technik.fahrt = true; assert.equal(R.nacht(g).honig, 40, 'was der Helfer erntet, blüht abends nicht mehr');
});
