"use strict";
// Warenvektoren stehen immer für Nahrung, Medizin, Waffen. Gold ist beim Tausch der vierte Wert.
const Pest = (() => {
  const names = ["Roter Hahn", "Seeadler", "Goldfisch", "Lindwurm", "Rabenfeder"];
  const colors = ["#E2572F", "#2F9FD0", "#F0B429", "#6FAE3D", "#B777CF"];
  const goods = ["Nahrung", "Medizin", "Waffen"],
    rates = [2, 3, 3];
  const buildings = ["Universität", "Kirche", "Kaserne"],
    helpers = ["Arzt", "Priester", "Soldat"];
  const items = [
    "Arbeiter",
    "Händler",
    ...helpers,
    "Pferdekarren",
    "Schiff",
    "Lagerhaus",
    "Bauernhof",
    "Kräutergarten",
    "Mine",
  ];
  const costs = [2, 5, 8, 8, 6, 6, 15, 8, 8, 8, 8],
    phases = ["Aufbau", "Letzter Handel", "Pestphase"];
  const sum = (a) => a.reduce((x, y) => x + y, 0),
    value = (a) => sum(a.map((x, i) => x * (rates[i] || 1)));
  const add = (a, b, k = 1) => a.map((x, i) => x + k * b[i]);
  const fits = (a, b) => a.every((x, i) => x <= b[i]);
  const valid = (a, n = 3) =>
    Array.isArray(a) && a.length === n && a.every((x) => Number.isSafeInteger(x) && x >= 0);
  const stock = (a) =>
    a
      .map((x, i) => (x ? x + " " + (goods[i] || "Gold") : ""))
      .filter(Boolean)
      .join(", ") || "nichts";
  const alive = (h) => h.workers + h.merchants + sum(h.team);
  const free = (h) => h.merchants - h.staff - h.trips.length - sum(h.used);
  const loose = (h) => h.workers - sum(h.assigned),
    cap = (h) => 12 * (1 + h.staff);
  const output = (h) => add(h.sites, h.assigned);
  const vehicles = (h, k) => h.fleet[k] - h.trips.filter((t) => t.k === k).length - h.used[k];
  const need = (g) => Math.round((g.homes * g.h.length) / 3);
  const active = (g) => g.h[g.turn];
  const price = (g, j, h = active(g)) =>
    j >= 2 && j <= 4 && !g.build[j - 2].paid[g.h.indexOf(h)] ? 2 * costs[j] : costs[j];
  const left = (g, k) => 10 * g.h.length - sum(g.build[k].paid);
  const check = (ok, msg = "Das ist jetzt nicht möglich.") => {
    if (!ok) throw Error(msg);
  };
  function log(g, msg, h) {
    g.log.unshift({ r: g.round, p: g.phase, msg, who: h?.name });
    g.log.length = Math.min(450, g.log.length);
  }
  function create(seats) {
    check(seats.length >= 2 && seats.length <= 5);
    const h = seats.map(({ id, bot, label }) => ({
      id,
      bot,
      name: names[id],
      label,
      workers: 3,
      merchants: 2,
      team: [0, 0, 0],
      sites: [1, 0, 0],
      assigned: [3, 0, 0],
      fleet: [0, 0],
      stores: 0,
      staff: 0,
      gold: 20,
      bag: [4, 1, 1],
      trips: [],
      used: [0, 0],
    }));
    const g = {
      h,
      phase: 0,
      round: 1,
      start: 0,
      turn: 0,
      played: 0,
      market: h.length * 2,
      points: 0,
      homes: 0,
      earn: 0,
      build: helpers.map(() => ({ paid: h.map(() => 0) })),
      corpses: 0,
      fed: 0,
      log: [],
      reports: [],
      over: null,
    };
    harvest(g);
    return g;
  }
  function harvest(g) {
    for (const h of g.h) if (alive(h)) h.bag = add(h.bag, output(h));
    log(g, "Ernte eingelagert. " + g.h[g.start].name + " beginnt.");
  }
  function checkEnd(g) {
    if (g.points >= 100 || !g.h.some(alive)) g.over = "loss";
    else if (g.phase === 2 && g.points <= 0) g.over = "win";
    if (g.over) {
      g.points = Math.min(100, Math.max(0, g.points));
      log(g, g.over === "win" ? "Die Pest ist besiegt." : "Die Pest hat die Stadt besiegt.");
    }
  }
  function compare(a, b) {
    return alive(b) - alive(a) || sum(b.fleet) - sum(a.fleet) || sum(b.bag) - sum(a.bag);
  }
  function receive(g, h, t) {
    const risk = Math.ceil(sum(t.buy) / 3);
    h.gold += t.revenue;
    h.bag = add(h.bag, t.buy);
    g.earn += t.revenue;
    g.points += risk;
    log(
      g,
      (t.k ? "Schiff" : "Karren") +
        " zurück. " +
        [
          t.revenue ? t.revenue + " Gold" : "",
          sum(t.buy) ? stock(t.buy) + " (+" + risk + " Siechpunkte)" : "",
        ]
          .filter(Boolean)
          .join(", ") +
        ".",
      h,
    );
    const n = Math.floor(g.earn / (15 * g.h.length)) - g.homes;
    if (n) {
      g.homes += n;
      g.market += n;
      g.points += n * 6;
      log(
        g,
        "Stadtwachstum um " +
          n +
          (n > 1 ? " Wohnhäuser" : " Wohnhaus") +
          " (+" +
          n * 6 +
          " Siechpunkte, +" +
          n +
          " Arbeiter).",
      );
    }
  }
  function arrive(g, all) {
    for (const h of g.h)
      h.trips = h.trips.filter((t) => {
        if (!all && t.due > g.round) return true;
        receive(g, h, t);
        return false;
      });
    checkEnd(g);
  }
  function buy(g, j) {
    const h = active(g),
      c = price(g, j);
    check(!g.phase && c <= h.gold, "Zu wenig Gold.");
    if (!j) {
      check(g.market, "Der Marktplatz ist leer.");
      g.market--;
      h.workers++;
    } else if (j === 1) h.merchants++;
    else if (j < 5) {
      check(!left(g, j - 2), "Das Gebäude ist noch nicht fertig.");
      h.team[j - 2]++;
    } else if (j < 7) h.fleet[j - 5]++;
    else if (j === 7) h.stores++;
    else h.sites[j - 8]++;
    h.gold -= c;
    log(g, items[j] + " für " + c + " Gold erworben.", h);
  }
  function fund(g, k, n) {
    const h = active(g),
      m = left(g, k);
    check(
      !g.phase && m > 0 && Number.isInteger(n) && n >= Math.min(5, m) && n <= Math.min(m, h.gold),
      "Beitrag oder Goldbestand prüfen.",
    );
    h.gold -= n;
    g.build[k].paid[g.turn] += n;
    log(g, n + " Gold für die " + buildings[k] + (n === m ? " – fertiggestellt!" : "."), h);
  }
  function assign(g, k, n) {
    const h = active(g);
    check(Number.isInteger(n));
    if (k === 3) {
      check(n >= 0 && n <= h.stores && n <= free(h) + h.staff, "Du brauchst einen freien Händler.");
      h.staff = n;
    } else {
      check(
        n >= 0 && n <= 3 * h.sites[k] && n <= loose(h) + h.assigned[k],
        "Prüfe Plätze und freie Arbeiter.",
      );
      h.assigned[k] = n;
    }
  }
  function sail(g, k, sell, buy) {
    const h = active(g),
      size = k ? 12 : 4;
    check(g.phase !== 2 && vehicles(h, k) > 0 && free(h) > 0, "Fahrzeug und Händler müssen frei sein.");
    check(valid(sell) && valid(buy) && sum(buy) + sum(sell) > 0, "Wähle mindestens eine Ware.");
    check(sum(buy) <= size && sum(sell) <= size, "Zu viel Fracht für dieses Fahrzeug.");
    check(!g.phase || !sum(sell), "Jetzt ist nur Import erlaubt.");
    check(fits(sell, h.bag) && value(buy) <= h.gold, "Waren oder Gold reichen nicht.");
    h.gold -= value(buy);
    h.bag = add(h.bag, sell, -1);
    const t = { k, due: g.round + 2, revenue: value(sell), buy };
    if (g.phase) {
      h.used[k]++;
      receive(g, h, t);
      checkEnd(g);
    } else {
      h.trips.push(t);
      log(
        g,
        (k ? "Schiff" : "Karren") +
          " unterwegs bis Runde " +
          t.due +
          ". Ausfuhr: " +
          stock(sell) +
          ". Einfuhr: " +
          stock(buy) +
          ".",
        h,
      );
    }
  }
  function trade(g, i, a, b) {
    const h = active(g),
      o = g.h[i];
    check(g.phase !== 1 || (!a[3] && !b[3]));
    check(g.phase !== 2 && o && h !== o && alive(o));
    check(valid(a, 4) && valid(b, 4) && sum(a) + sum(b) > 0, "Gib ein Angebot ein.");
    check(
      fits(a, [...h.bag, h.gold]) && fits(b, [...o.bag, o.gold]),
      "Das Angebot überschreitet die Vorräte.",
    );
    check(!o.bot || value(a) >= value(b), "Das Computerhaus fordert mindestens den gleichen Handelswert.");
    h.bag = add(add(h.bag, a, -1), b);
    o.bag = add(add(o.bag, b, -1), a);
    h.gold += b[3] - a[3];
    o.gold += a[3] - b[3];
    log(g, "Gibt " + stock(a) + " an " + o.name + " und erhält " + stock(b) + ".", h);
  }
  function deploy(g, k, col, target, n = 0) {
    const h = active(g),
      o = g.h[target];
    check(g.phase === 2 && h.acted[k] < h.team[k] && [0, 1, 2].includes(col));
    const j = k === 0 ? 1 : 2;
    if (col === 0) {
      if (k === 1) n = 3;
      else {
        check(Number.isInteger(n) && n > 0 && n <= Math.min(4, h.bag[j]), "Dir fehlen Waren.");
        h.bag[j] -= n;
      }
      g.points -= n;
      log(g, helpers[k] + " hilft der Stadt (−" + n + " Siechpunkte).", h);
    } else if (col === 1) {
      h.def[k]++;
      log(g, helpers[k] + " schützt das eigene Haus.", h);
    } else {
      check(o && o !== h && alive(o), "Wähle ein anderes Haus.");
      if (k === 2) {
        check(h.bag[2] > 0, "Ein Überfall kostet eine Waffe.");
        h.bag[2]--;
      }
      o.attacks[g.turn][k]++;
      log(g, helpers[k] + " gegen " + o.name + " eingesetzt.", h);
    }
    h.acted[k]++;
    checkEnd(g);
  }
  function feed(g, n) {
    const h = active(g);
    check(
      g.phase === 2 && Number.isInteger(n) && n > 0 && n <= Math.min(h.bag[0], need(g) - g.fed),
      "Prüfe den Bedarf der Stadt und deinen Vorrat.",
    );
    g.fed += n;
    h.bag[0] -= n;
    log(g, n + " Nahrung für die Stadt.", h);
  }
  function carry(g, k) {
    const h = active(g),
      n = Math.min(g.corpses, k ? 6 : 2);
    check(
      g.phase === 2 && n && free(h) > 0 && vehicles(h, k) > 0,
      "Du brauchst ein freies Fahrzeug und einen freien Händler.",
    );
    h.used[k]++;
    g.corpses -= n;
    log(g, n + " Tote fortgebracht.", h);
  }
  function death(h) {
    if (h.merchants) {
      h.merchants--;
      h.staff = Math.min(h.merchants, h.staff);
      return "Händler";
    }
    for (const i of [2, 1, 0])
      if (h.team[i]) {
        h.team[i]--;
        return helpers[i];
      }
    return "";
  }
  function resolve(g, die) {
    const rows = g.h.map((h) => ({ who: h.name, skip: !alive(h), raids: [] }));
    // Jeder Angreifer wird getrennt mit der gesamten Wache verglichen.
    for (const [i, h] of g.h.entries()) {
      h.used = [0, 0];
      h.attacks.forEach((v, a) => {
        if (!v[2]) return;
        const o = g.h[a],
          loot = [0, 0, 0];
        let n = Math.max(0, v[2] - h.def[2]) * 3;
        while (n-- && sum(h.bag)) {
          const j = h.bag.indexOf(Math.max(...h.bag));
          h.bag[j]--;
          o.bag[j]++;
          loot[j]++;
        }
        rows[i].raids.push(o.name + " erbeutet " + stock(loot) + ".");
      });
    }
    for (const [i, h] of g.h.entries()) {
      if (rows[i].skip) continue;
      const limit = 3 + 2 * (Number(h.attacks.some((v) => v[0])) - Number(!!h.def[0]));
      const pest = die();
      Object.assign(rows[i], { limit, pest, victim: pest <= limit ? death(h) : "" });
    }
    for (const [i, h] of g.h.entries()) {
      if (rows[i].skip) continue;
      const eat = alive(h) - h.workers,
        missing = Math.max(0, eat - h.bag[0]);
      h.bag[0] = Math.max(0, h.bag[0] - eat);
      const hunger = missing ? die() : 0;
      Object.assign(rows[i], { eat, missing, hunger, starved: hunger && hunger <= 3 ? death(h) : "" });
    }
    for (const [i, h] of g.h.entries()) {
      if (rows[i].skip) continue;
      const flight = die(),
        mod = 2 + 2 * (Number(!!h.def[1]) - Number(h.attacks.some((v) => v[1])));
      const fled = Math.min(h.workers, Math.max(0, flight - mod));
      h.workers -= fled;
      while (loose(h) < 0) h.assigned[h.assigned.lastIndexOf(Math.max(...h.assigned))]--;
      Object.assign(rows[i], { flight, fled, mod });
    }
    const missing = need(g) - g.fed,
      corpses = g.corpses,
      delta = missing + 2 * corpses;
    g.points += delta;
    g.corpses = 0;
    g.fed = 0;
    const result = { round: g.round, rows, missing, corpses, delta };
    g.reports.unshift(result);
    g.reports.length = Math.min(40, g.reports.length);
    log(g, "Stadt am Rundenende: +" + delta + " Siechpunkte.");
    checkEnd(g);
  }
  function beginPest(g) {
    for (const h of g.h) {
      h.gold = 0;
      h.used = [0, 0];
      h.acted = [0, 0, 0];
      h.def = [0, 0, 0];
      h.attacks = g.h.map(() => [0, 0, 0]);
    }
    g.corpses = 4 * g.h.length;
    harvest(g);
  }
  function excess(h) {
    return Math.max(0, sum(h.bag) - cap(h));
  }
  function discard(g, i, a) {
    const h = g.h[i];
    check(g.storage && valid(a) && fits(a, h.bag) && sum(a) === excess(h), "Wähle genau den Überschuss.");
    h.bag = add(h.bag, a, -1);
    log(g, "Verdorben: " + stock(a) + ".", h);
    if (!g.h.some(excess)) {
      g.storage = false;
      nextRound(g);
    }
  }
  function nextRound(g, die) {
    if (g.phase === 2) {
      resolve(g, die);
      if (g.over) return;
    }
    g.round++;
    g.played = 0;
    g.start = (g.start + 1) % g.h.length;
    if (!g.phase && g.points > 50) {
      g.phase = 1;
      log(g, "Ausbruch! Alle Reisen enden sofort.");
      arrive(g, true);
    } else if (!g.phase) {
      arrive(g, false);
      if (!g.over) harvest(g);
    } else {
      if (g.phase === 1) {
        g.phase = 2;
        log(g, "Die Pest ist da. Gold ist wertlos.");
      }
      while (!alive(g.h[g.start])) g.start = (g.start + 1) % g.h.length;
      beginPest(g);
    }
    g.turn = g.start;
  }
  function end(g, die = () => 1 + Math.floor(Math.random() * 6)) {
    check(!g.over && !g.storage);
    do {
      if (++g.played === g.h.length) {
        if (!g.phase && g.h.some(excess)) {
          g.storage = true;
          return;
        }
        return nextRound(g, die);
      }
      g.turn = (g.turn + 1) % g.h.length;
    } while (!alive(active(g)));
  }
  return {
    names,
    colors,
    goods,
    rates,
    buildings,
    helpers,
    items,
    costs,
    phases,
    sum,
    value,
    stock,
    alive,
    free,
    loose,
    cap,
    output,
    vehicles,
    need,
    active,
    price,
    left,
    create,
    compare,
    buy,
    fund,
    assign,
    sail,
    trade,
    deploy,
    feed,
    carry,
    excess,
    discard,
    end,
  };
})();
if (typeof module !== "undefined") module.exports = Pest;
