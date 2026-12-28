"use strict";
// Computerhäuser benutzen dieselben Aktionen wie die Menschen am Tisch.
const Bots = (({
  active,
  sum,
  buy,
  free,
  loose,
  assign,
  vehicles,
  sail,
  left,
  fund,
  price,
  deploy,
  need,
  feed,
  carry,
  excess,
  alive,
}) => {
  function trim(h) {
    const waste = [0, 0, 0],
      bag = h.bag.slice();
    for (let n = excess(h); n > 0; n--) {
      const j = bag.indexOf(Math.max(...bag));
      waste[j]++;
      bag[j]--;
    }
    return waste;
  }
  function play(g) {
    const h = active(g),
      k = h.id % 2 ? 1 : 2,
      job = k === 1 ? 0 : 2;
    if (g.phase === 2) {
      for (const i of [1, 0, 2]) {
        while (!g.over && h.acted[i] < h.team[i]) {
          const n = i === 1 ? 3 : Math.min(4, h.bag[i || 1]);
          if (n) deploy(g, i, 0, null, n);
          else deploy(g, i, 1);
        }
      }
      if (g.over) return;
      for (const v of [1, 0]) while (vehicles(h, v) && free(h) && g.corpses) carry(g, v);
      const n = Math.min(need(g) - g.fed, Math.max(0, h.bag[0] - (alive(h) - h.workers)));
      if (n) feed(g, n);
      return;
    }
    if (g.phase === 1) {
      if (h.staff) assign(g, 3, 0);
      for (const v of [1, 0])
        while (vehicles(h, v) && free(h) && h.gold >= 2) {
          let space = Math.min(v ? 12 : 4, 3 * Math.max(0, 90 - g.points)),
            money = h.gold;
          const cargo = [0, 0, 0];
          for (const i of [1, 2, 0]) {
            const goal = i ? 4 * h.team[i === 1 ? 0 : 2] : alive(h) + 3;
            cargo[i] = Math.max(0, Math.min(space, Math.floor(money / (i ? 3 : 2)), goal - h.bag[i]));
            space -= cargo[i];
            money -= cargo[i] * (i ? 3 : 2);
          }
          if (!sum(cargo)) break;
          sail(g, v, [0, 0, 0], cargo);
          if (g.over) return;
        }
      return;
    }
    const afford = (j) => h.gold >= price(g, j);
    if (!sum(h.fleet)) {
      if (!afford(5)) return;
      buy(g, 5);
    }
    if (!h.sites[k] && afford(8 + k)) buy(g, 8 + k);
    while (g.market && h.workers < 6 && afford(0)) buy(g, 0);
    if (h.sites[k]) assign(g, k, Math.min(3, loose(h) + h.assigned[k]));
    if (sum(h.fleet) < 2 && afford(5)) buy(g, 5);
    if (!h.fleet[1] && h.gold >= 15 && g.points < 46) buy(g, 6);
    if (h.merchants < sum(h.fleet) && afford(1)) buy(g, 1);
    for (const i of [1, job, 2 - job]) {
      const m = left(g, i);
      if (m && (i !== 2 - job || g.points >= 36)) {
        const n = Math.min(m, h.gold, Math.max(5, 10 - g.build[i].paid[g.turn], g.points >= 35 ? m : 0));
        if (n >= Math.min(5, m)) fund(g, i, n);
      }
      if (!left(g, i) && afford(i + 2) && h.team[i] < (i === 1 ? 1 + (h.id % 2) : 1)) buy(g, i + 2);
    }
    if (g.points >= 36 && h.team[1] < 3 && !left(g, 1) && afford(3)) buy(g, 3);
    for (const v of [1, 0])
      while (vehicles(h, v) && free(h)) {
        let space = v ? 12 : 4;
        const cargo = [0, 0, 0];
        for (const i of [k, 3 - k, 0]) {
          const keep = g.points >= 38 ? (i ? 2 : alive(h) - h.workers) : 0;
          cargo[i] = Math.min(space, Math.max(0, h.bag[i] - keep));
          space -= cargo[i];
        }
        if (!sum(cargo)) break;
        sail(g, v, cargo, [0, 0, 0]);
      }
  }
  return { play, trim };
})(typeof module !== "undefined" ? require("./engine") : Pest);
if (typeof module !== "undefined") module.exports = Bots;
