import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import initJolt from '../schwerkraft/lib/jolt-physics.wasm.js';
import { baueWelt } from '../schwerkraft/js/welt.js';
import { HALB, LABYRINTH, STATIONEN, WAENDE, ort, rolle } from '../schwerkraft/js/raum.js';
import { kreuz, laenge, minus, qDreh, skalar } from '../schwerkraft/js/mathe.js';

const wasmBinary = readFileSync(new URL('../schwerkraft/lib/jolt-physics.wasm.wasm', import.meta.url));
const neueWelt = async () => baueWelt(await initJolt({ wasmBinary })); // eigener Speicher je Welt
const laufe = (w, s) => { for (let i = 0; i < s * 60; i++) w.schritt(); };
const nah = (a, b, tol = 0.05) => assert.ok(laenge(minus(a, b)) < tol, `${a.map(x => x.toFixed(2))} statt ${b.map(x => x.toFixed(2))}`);
// Blick auf einen Punkt richten, so wie es jemand mit Wischen täte
function schaueAuf(w, p) {
  const s = w.spieler; s.t = 1; s.blick = s.rahmen;
  const d = minus(p, w.auge()), l = qDreh([-s.blick[0], -s.blick[1], -s.blick[2], s.blick[3]], d);
  s.gier = Math.atan2(-l[0], -l[2]); s.nick = Math.atan2(l[1], Math.hypot(l[0], l[2]));
}
// Zu einem Punkt gehen oder schweben, bis er näher als nah ist
function geheZu(w, p, abstand = 2, sek = 12) {
  for (let i = 0; i < sek * 60; i++) { schaueAuf(w, p); if (laenge(minus(p, w.auge())) < abstand) { w.spieler.gehen = [0, 0]; return; } w.spieler.gehen = [0, 1]; w.schritt(); }
  w.spieler.gehen = [0, 0]; assert.fail(`Ziel nicht erreicht, Abstand ${laenge(minus(p, w.auge())).toFixed(2)}`);
}

test('Wände: gegenüberliegende ergeben sieben, Achsen sind rechtshändig', () => {
  for (let i = 1; i <= 6; i++) {
    assert.deepEqual(WAENDE[i].unten.map(x => x + 0), WAENDE[7 - i].unten.map(x => -x + 0));
    nah(kreuz(WAENDE[i].u, WAENDE[i].v), WAENDE[i].n, 1e-9);
    nah(qDreh(WAENDE[i].dreh, [0, 0, 1]), WAENDE[i].n, 1e-6); nah(qDreh(WAENDE[i].dreh, [1, 0, 0]), WAENDE[i].u, 1e-6);
  }
});

test('Labyrinth: lösbar und ohne Sackgasse', () => {
  const ziel = String(LABYRINTH.ziel), erreichbar = von => { const g = new Map([[String(von), 0]]), q = [von]; while (q.length) { const f = q.shift(); for (const d of 'rlou') { const n = rolle(f, d); if (!g.has(String(n))) { g.set(String(n), g.get(String(f)) + 1); q.push(n); } } } return g; };
  const felder = erreichbar(LABYRINTH.start); assert.equal(felder.get(ziel), 7);
  for (const f of felder.keys()) assert.ok(erreichbar(f.split(',').map(Number)).has(ziel), f);
});

test('Jede Wand kann unten sein: Figur steht darauf, Gegenstände liegen darauf', async () => {
  const w = await neueWelt(); laufe(w, 1);
  assert.ok(w.spieler.boden); assert.equal(w.geloest.size, 0);
  for (const nr of [5, 6, 4, 2, 3, 1]) {
    w.waehleWand(nr); laufe(w, 5); const u = WAENDE[nr].unten;
    assert.ok(w.spieler.boden, 'steht auf ' + nr); nah(qDreh(w.spieler.rahmen, [0, 1, 0]), WAENDE[nr].n, 1e-3);
    for (const k of w.koerper.filter(k => k.lose)) { assert.ok(Math.max(...k.pos.map(Math.abs)) < HALB, k.name); if (k.name !== 'gold') assert.ok(skalar(k.pos, u) > -1 && laenge(k.v) < 0.1, `${k.name} auf ${nr}: ${k.pos}`); }
  }
});

test('Schwerkraft aus: alles schwebt, Magnetstiefel halten die Figur am Boden', async () => {
  const w = await neueWelt(); laufe(w, 1); w.schalteSchwerkraft(false); laufe(w, 2);
  assert.ok(w.schwer.pos[1] > -HALB + 0.5); w.spieler.nick = 0.8; w.spieler.gehen = [0, 1]; laufe(w, 1.5); assert.ok(w.spieler.pos[1] > -3);
  const s = await neueWelt(); s.setzeStiefel(true); laufe(s, 1); s.waehleWand(6); laufe(s, 3);
  assert.ok(s.spieler.boden); assert.ok(s.spieler.pos[1] < -3.9); assert.ok(s.schwer.pos[1] > 4); s.setzeStiefel(false); laufe(s, 3); assert.ok(s.spieler.pos[1] > 3.9);
});

test('Druckplatte: nur der schwere Würfel reicht', async () => {
  const w = await neueWelt(); laufe(w, 0.5); geheZu(w, w.schwer.pos, 2); assert.equal(w.nimm(w.schwer), false, 'zu schwer');
  w.schalteSchwerkraft(false); laufe(w, 0.3); geheZu(w, w.schwer.pos, 2.2); assert.ok(w.nimm(w.schwer));
  geheZu(w, ort(5, 0, 0, 0.3), 2.3); laufe(w, 1.5); w.lasseLos(); w.waehleWand(5); laufe(w, 3);
  assert.ok(w.druck >= 1, 'Druck ' + w.druck); assert.ok(w.geloest.has('platte'));
  const k = await neueWelt(); k.waehleWand(5); k.spieler.pos = ort(5, 0, 0, 1.5); laufe(k, 3); assert.ok(!k.geloest.has('platte'));
});

test('Labyrinth: die Kugel folgt den sieben Kippungen', async () => {
  const w = await neueWelt(); laufe(w, 1); const nr = { r: 5, l: 2, o: 6, u: 1 }; let f = LABYRINTH.start;
  for (const d of 'rurorul') { w.waehleWand(nr[d]); laufe(w, 2); f = rolle(f, d); nah(w.murmel.pos, ort(3, -1.5 + (f[1] + 0.5) * 0.5, -3.2 + (f[0] + 0.5) * 0.5, 0.28), 0.12); }
  assert.ok(w.geloest.has('labyrinth'));
});

test('Schwere Schalter: fallen zurück, ohne Schwerkraft bleiben sie', async () => {
  const w = await neueWelt(); laufe(w, 0.5); geheZu(w, ort(4, 0, -2.6, 0.2), 2.2);
  assert.ok(w.bediene('schalter-oben')); laufe(w, 1); assert.equal(w.schalter[0].aussen, false);
  w.schalteSchwerkraft(false); for (const s of w.schalter) if (!s.aussen) assert.ok(w.bediene('schalter-' + s.name)); laufe(w, 1); assert.ok(w.geloest.has('schalter'));
});

test('Kasten und Korb: Hebel, Platte rutscht auf, Kugel liegt im Korb', async () => {
  const w = await neueWelt(); laufe(w, 0.5); w.waehleWand(6); laufe(w, 2); assert.ok(skalar(minus(w.riegelplatte.pos, w.riegelplatte.start[0]), WAENDE[2].v) < 0.05, 'verriegelt');
  w.waehleWand(1); laufe(w, 2); geheZu(w, w.bedienbar.riegel, 2.5); assert.ok(w.bediene('riegel')); laufe(w, 1);
  assert.ok(skalar(minus(w.riegelplatte.pos, w.riegelplatte.start[0]), WAENDE[2].v) < 0.05, 'Schwerkraft hält zu');
  w.waehleWand(6); laufe(w, 2); assert.ok(skalar(minus(w.riegelplatte.pos, w.riegelplatte.start[0]), WAENDE[2].v) > 1.4, 'offen');
  w.bediene('riegel'); w.waehleWand(5); laufe(w, 3); assert.ok(w.gold.pos[0] > 4, 'Kugel ist herausgefallen');
  w.waehleWand(6); laufe(w, 3); geheZu(w, w.gold.pos, 2.2); assert.ok(w.nimm(w.gold)); laufe(w, 0.5);
  geheZu(w, ort(6, 2, 1.8, 0.3), 1.9); laufe(w, 0.3); schaueAuf(w, ort(6, 2, 1.8, 0.7)); laufe(w, 1); w.lasseLos(); laufe(w, 2); assert.ok(w.geloest.has('korb'), String(w.gold.pos));
});

test('Schwebering: Kiste bleibt drei Sekunden in der Mitte', async () => {
  const w = await neueWelt(); laufe(w, 0.5); w.schalteSchwerkraft(false); laufe(w, 0.2); const k = w.koerper.find(k => k.name === 'kiste2');
  geheZu(w, k.pos, 1.8); assert.ok(w.nimm(k)); geheZu(w, [0, 0, 0], 2); for (let i = 0; i < 120; i++) { schaueAuf(w, [0, 0, 0]); w.schritt(); } w.lasseLos(); laufe(w, 4); assert.ok(w.geloest.has('ring'), String(k.pos));
});

test('Zwei Knöpfe: der Sturz zur anderen Wand reicht in der Zeit', async () => {
  const w = await neueWelt(); laufe(w, 0.5); geheZu(w, w.bedienbar['knopf-a'], 1.9); assert.equal(w.bediene('knopf-b'), false); assert.ok(w.bediene('knopf-a'));
  w.waehleWand(6); laufe(w, 2.5); assert.ok(w.bediene('knopf-b')); assert.ok(w.geloest.has('knoepfe'));
  const l = await neueWelt(); laufe(l, 0.5); geheZu(l, l.bedienbar['knopf-a'], 1.9); l.bediene('knopf-a'); l.waehleWand(6); laufe(l, 9); l.bediene('knopf-b'); assert.ok(!l.geloest.has('knoepfe'), 'zu spät');
});

test('Kugelspender und Zurücksetzen', async () => {
  const w = await neueWelt(); laufe(w, 0.5); geheZu(w, w.bedienbar['knopf-spender'], 2); for (let i = 0; i < 14; i++) { w.bediene('knopf-spender'); laufe(w, 0.4); }
  assert.equal(w.koerper.filter(k => k.name === 'ball').length, 10); w.waehleWand(3); laufe(w, 1); w.zurueck(); laufe(w, 1);
  assert.equal(w.koerper.filter(k => k.name === 'ball').length, 0); assert.equal(w.schwerkraft.wand, 1); assert.equal(w.geloest.size, 0); assert.ok(w.spieler.boden); nah(w.schwer.pos, w.schwer.start[0], 0.1); assert.equal(STATIONEN.length, 6);
});
