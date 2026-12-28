const assert = require("node:assert/strict");
const test = require("node:test");
const E = require("./engine.js"),
  Bots = require("./bots.js");
const fresh = (n = 2) => E.create(Array.from({ length: n }, (_, id) => ({ id, bot: false })));
const finish = (g) => {
  const r = g.round;
  while (g.round === r && !g.over) {
    if (g.storage) {
      const i = g.h.findIndex(E.excess);
      E.discard(g, i, Bots.trim(g.h[i]));
    } else E.end(g, () => 4);
  }
};
const night = () => {
  const g = fresh();
  g.points = 51;
  finish(g);
  finish(g);
  return g;
};
test("Erste Ernte, Startwechsel und Verderb", () => {
  const g = fresh();
  assert.deepEqual(g.h[0].bag, [8, 1, 1]);
  assert.equal(g.market, 4);
  finish(g);
  assert.equal(g.start, 1);
  E.end(g);
  E.end(g);
  assert.ok(g.storage);
  assert.throws(() => E.discard(g, 0, [0, 0, 1]));
  E.discard(g, 0, [0, 1, 1]);
  E.discard(g, 1, [2, 0, 0]);
  assert.deepEqual(g.h[0].bag, [16, 0, 0]);
  assert.equal(g.start, 0);
});
test("Reise bindet zwei Runden, Import kostet sofort, Ausfuhr wird später vergütet", () => {
  const g = fresh(),
    h = g.h[0];
  E.buy(g, 5);
  E.sail(g, 0, [4, 0, 0], [0, 2, 2]);
  assert.equal(h.gold, 2);
  assert.equal(E.free(h), 1);
  assert.throws(() => E.sail(g, 0, [1, 0, 0], [0, 0, 0]));
  finish(g);
  assert.equal(g.points, 0);
  finish(g);
  assert.equal(h.gold, 10);
  assert.equal(g.points, 2);
  assert.deepEqual(h.bag, [12, 3, 3]);
  assert.equal(E.free(h), 2);
});
test("Gebäudepreis, Restbetrag, Beruf und Lagerarbeit", () => {
  const g = fresh();
  assert.throws(() => E.buy(g, 2));
  assert.throws(() => E.fund(g, 0, 4));
  E.fund(g, 0, 17);
  E.fund(g, 0, 3);
  assert.equal(E.price(g, 2), 8);
  E.end(g);
  assert.equal(E.price(g, 2), 16);
  E.buy(g, 7);
  E.assign(g, 3, 1);
  assert.equal(E.cap(E.active(g)), 24);
  assert.equal(E.free(E.active(g)), 1);
  assert.throws(() => E.assign(g, 3, 2));
});
test("Tausch mit und ohne Gold, Hauswachstum, Sofortrückkehr und letzte Runde", () => {
  const g = fresh(),
    h = g.h[0];
  E.trade(g, 1, [0, 1, 0, 0], [0, 0, 0, 3]);
  assert.equal(h.gold, 23);
  g.points = 50;
  finish(g);
  assert.equal(g.phase, 0);
  g.points = 51;
  g.earn = 28;
  E.buy(g, 5);
  E.sail(g, 0, [2, 0, 0], [0, 0, 0]);
  finish(g);
  assert.equal(g.phase, 1);
  assert.equal(g.points, 57);
  assert.equal(g.homes, 1);
  assert.equal(g.market, 5);
  assert.equal(g.h[1].trips.length, 0);
  assert.throws(() => E.buy(g, 0));
  assert.throws(() => E.trade(g, 1, [0, 0, 0, 1], [0, 0, 0, 0]));
  E.trade(g, 1, [1, 0, 0, 0], [0, 1, 0, 0]);
  E.end(g);
  E.sail(g, 0, [0, 0, 0], [0, 1, 0]);
  assert.equal(g.points, 58);
  assert.equal(E.free(g.h[1]), 1);
  finish(g);
  assert.equal(g.phase, 2);
  assert.equal(h.gold, 0);
  assert.equal(g.corpses, 8);
  assert.equal(E.free(g.h[1]), 2);
});
test("Gegenspiel, Überfälle, Essen, Flucht und Stadt in der vorgegebenen Reihenfolge", () => {
  const g = night(),
    [a, b] = g.h;
  a.team = [1, 1, 2];
  b.team = [1, 1, 1];
  a.bag = [0, 0, 2];
  b.bag = [10, 1, 0];
  g.homes = 3;
  for (let j = 0; j < 3; j++) E.deploy(g, j, 2, 1);
  E.deploy(g, 2, 2, 1);
  assert.throws(() => E.deploy(g, 0, 0, null, 1));
  E.end(g);
  for (let j = 0; j < 3; j++) E.deploy(g, j, 1);
  E.feed(g, 1);
  E.end(g, () => 4);
  const r = g.reports[0];
  assert.equal(r.rows[1].limit, 3);
  assert.equal(r.rows[1].fled, 2);
  assert.equal(r.rows[0].missing, 3);
  assert.equal(r.delta, 17);
  assert.equal(g.points, 68);
});
test("Fahrzeuge, Fluchtgrenze und Tod in Berufsreihenfolge", () => {
  const g = night(),
    a = g.h[0];
  a.fleet = [1, 1];
  E.carry(g, 1);
  assert.equal(g.corpses, 2);
  E.carry(g, 0);
  assert.equal(E.free(a), 0);
  a.bag = [0, 0, 0];
  a.merchants = 2;
  a.team = [1, 1, 1];
  E.end(g);
  E.end(g, () => 1);
  assert.equal(a.merchants, 0);
  assert.equal(E.free(a), 0);
  assert.deepEqual(a.team, [1, 1, 1]);
  assert.equal(g.reports[0].rows[0].fled, 0);
});
test("Sofortsieg, Niederlage bei 100, Gleichstand nach Fahrzeugen und Waren", () => {
  const g = night(),
    [a, b] = g.h;
  a.team = [0, 1, 0];
  g.points = 2;
  E.deploy(g, 1, 0);
  assert.equal(g.over, "win");
  assert.equal(g.points, 0);
  const loss = night();
  loss.points = 99;
  finish(loss);
  assert.equal(loss.over, "loss");
  assert.equal(loss.points, 100);
  b.workers++;
  assert.equal(E.compare(a, b), 0);
  a.fleet[0]++;
  assert.ok(E.compare(a, b) < 0);
  b.fleet[1]++;
  b.bag[0]++;
  assert.ok(E.compare(a, b) > 0);
});
test("Vollständige Partien mit 2 bis 5 Häusern und wiederhergestellten Spielständen", () => {
  for (let n = 2; n <= 5; n++) {
    let g = fresh(n);
    for (let turn = 0; turn < 350 && !g.over; turn++) {
      g = JSON.parse(JSON.stringify(g));
      if (g.storage) {
        const i = g.h.findIndex(E.excess);
        E.discard(g, i, Bots.trim(g.h[i]));
      } else {
        Bots.play(g);
        if (!g.over) E.end(g, () => 4);
      }
      for (const h of g.h)
        assert.ok([E.free(h), E.loose(h), h.gold, ...h.bag].every((n) => Number.isInteger(n) && n >= 0));
    }
    assert.ok(g.over);
  }
});
