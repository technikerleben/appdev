import test from 'node:test';
import { statSync } from 'node:fs';
import assert from 'node:assert/strict';
import { repair, HEBEL_ZIEL, HEBEL_START, CODE_ZIEL, WORT, LEER, BUCHSTABEN, SCHILDER } from '../js/state.js';
import { ITEMS, LINES } from '../js/texte.js';
import { preferences } from '../js/options.js';
const load = (f, inv = []) => repair({ f, inv }, ITEMS);

test('Alle Gegenstände lassen sich ansehen', () => {
  for (const item of Object.values(ITEMS)) {
    assert.ok(item.name && item.img);
    assert.ok(item.look || (item.pic && LINES[item.line]), item.name);
  }
});
test('Zettel, Schilder und verfügbare Tasten ergeben dasselbe Wort', () => {
  assert.equal([3, 1, 2, 0].map((i) => SCHILDER[i]).join(''), WORT);
  assert.ok([...WORT].every((l) => BUCHSTABEN.includes(l)));
  assert.ok(BUCHSTABEN.length > WORT.length);
  assert.notEqual([...SCHILDER].reverse().join(''), WORT);
});
test('Eine falsche oder beschädigte Eingabe blockiert keinen neuen Versuch', () => {
  for (const eingabe of ['PNE G', '', 'PE', 'WXYZ', 42, null]) assert.equal(load({ eingabe }).f.eingabe, LEER);
  for (const eingabe of ['PE__', 'PNEG']) assert.equal(load({ eingabe }).f.eingabe, eingabe);
  assert.deepEqual(load({ lev: [1, 42] }).f.lev, HEBEL_START);
  assert.deepEqual(load({ code: [1, 2, 3, -1] }).f.code, [0, 0, 0, 0]);
});
test('Wenn die letzte Bestätigung fehlt, öffnet das gelöste Pult trotzdem', () => {
  const solved = load(
    { lev: HEBEL_ZIEL, code: CODE_ZIEL, eingabe: WORT, ok_schluessel: true, ok_sicherung: true, gezaehlt: true },
    ['sicherung', 'schluessel', 'knallerbsen']
  );
  assert.ok(solved.f.bereit);
  assert.equal(solved.f.gezaehlt, undefined);
  assert.deepEqual(solved.inv, ['knallerbsen']);
  assert.deepEqual(repair(solved, ITEMS), solved);
});
test('Nach dem Wichteltausch fehlt weder der Schlüssel noch gibt es ihn doppelt', () => {
  for (const inv of [[], ['schluessel'], ['schluessel', 'knallerbsen']]) {
    const restored = load({ erbsenPk: true }, inv);
    assert.deepEqual([...restored.inv].sort(), ['knallerbsen', 'schluessel']);
    assert.deepEqual(repair(restored, ITEMS).inv, restored.inv);
  }
  assert.deepEqual(load({ erbsen: true, erbsenKatze: true, katzeWeg: true }).inv, ['knallerbsen']);
});
test('Eine früher verbrannte Luftschlange ist erneut auffindbar', () => {
  const { f } = load({ luftschlange: true, luftschlangeWeg: true });
  assert.equal(f.luftschlange, false);
});
test('Altes Spielzeug wird zerlegt, eine erreichte Sicherung bleibt erreichbar', () => {
  const restored = load({ gebastelt: true, katzeRennt: true }, ['spielzeug']);
  assert.deepEqual(restored.inv, ['korken', 'luftschlange']);
  assert.ok(!restored.f.katzeWeg && !restored.f.katzeRennt);
  assert.deepEqual(repair(restored, ITEMS).inv, restored.inv);
  assert.deepEqual(load({ katzeWeg: true, mitSchachtelGelockt: true, erbsen: true }, ['spielzeug']).inv, ['knallerbsen']);
});

test('Alte Spielstände erhalten die Schachtel auch nach dem Einsetzen des Schlüssels zurück', () => {
  assert.deepEqual(load({ ok_schluessel: true }).inv, ['knallerbsen']);
  assert.deepEqual(load({ pkSchluessel: true }, ['schluessel']).inv, ['schluessel', 'knallerbsen']);
  assert.deepEqual(load({ erbsen: true }, ['knallerbsen', 'knallerbsen']).inv, ['knallerbsen']);
  assert.deepEqual(load({}).inv, []);
});
test('Funki und Pumpernickel haben für jede Zeile eine lokale Aufnahme', () => {
  for (const [id, [speaker]] of Object.entries(LINES)) {
    if (speaker === 'funki' || speaker === 'pk')
      assert.ok(statSync(new URL(`../assets/audio/stimmen/${id}.mp3`, import.meta.url)).size > 1000, id);
  }
});


test('Einzelne Optionen lassen sich unabhängig ändern und zurücksetzen', () => {
  const defaults = preferences();
  assert.equal(defaults.discover, false);
  assert.equal(defaults.ending, true);
  assert.equal(defaults.longFireworks, true);
  assert.equal(preferences({longFireworks: false}).longFireworks, false);
  assert.deepEqual(preferences({ending: false, count: 'ja', unknown: true}), {...defaults, ending: false});
  assert.deepEqual(preferences(null), defaults);
});
test('Markierungen und gehörte Tipps werden geprüft und bleiben beim Laden erhalten', () => {
  const data = load({
    marks: [[0.8, 0.3, 1], [1.01, 0.3, 0], [0, 0, 7], null],
    heard: [{chain: 'code', id: 'tipp_code_1', n: 1}, {chain: 'code', id: 'finale', n: 2}],
  });
  assert.deepEqual(data.f.marks, [[0.8, 0.3, 1]]);
  assert.deepEqual(data.f.heard, [{chain: 'code', id: 'tipp_code_1', n: 1}]);
  assert.deepEqual(repair(data, ITEMS), data);
});
test('Die Knallerbsen verraten das Lösungswort nicht', () => {
  assert.ok(!ITEMS.knallerbsen.look.toUpperCase().includes(WORT));
  for (const [id, [, text]] of Object.entries(LINES)) {
    if (id !== 'ok_buchstaben') assert.ok(!text.toUpperCase().includes(WORT), id);
  }
});
test('Countdown wechselt die Stimmen und ist am Schluss zweistimmig', () => {
  for (let n = 10; n >= 0; n--) {
    const team = n <= 3 ? ['pk', 'funki'] : [n % 2 ? 'pk' : 'funki'];
    for (const who of team) assert.equal(LINES['zahl_' + n + '_' + who][0], who);
  }
});
