"use strict";
(() => {
  const E = Pest,
    {
      names,
      goods,
      items,
      buildings,
      helpers,
      colors,
      phases,
      alive,
      sum,
      free,
      loose,
      need,
      output,
      cap,
      active,
      left,
      vehicles,
      excess,
      price,
      stock,
    } = E;
  const $ = (q) => document.querySelector(q),
    app = $("#app"),
    modal = $("#dialog"),
    key = "pest.hafen.v1";
  const art = [
    "figur-arbeiter",
    "figur-haendler",
    "figur-arzt",
    "figur-priester",
    "figur-soldat",
    "karren-karte",
    "schiff-karte",
    "lagerhaus",
    "bauernhof",
    "kraeutergarten",
    "mine",
  ];
  const tokens = ["ware-nahrung", "ware-medizin", "ware-waffen", "gold"];
  const paths = {
    book: "M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21",
    arrow: "M4 12H20M13 5L20 12L13 19",
    back: "M20 12H4M11 5L4 12L11 19",
    close: "M6 6L18 18M6 18L18 6",
    menu: "M3 6H21M3 12H21M3 18H21",
    log: "M4 3H20V21H4ZM8 8H16M8 12H16M8 16H13",
    zoom: "M15 15L22 22M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M6 10H14M10 6V14",
    folk: "M15 7A3 3 0 1 1 9 7A3 3 0 1 1 15 7M6 20V17Q6 13 12 13T18 17V20ZM4 8Q1 12 5 13M20 8Q23 12 19 13M5 15Q1 15 2 20H3M19 15Q23 15 22 20H21",
    trade: "M3 8H21L16 3M21 16H3L8 21",
    buy: "M3 9H21L19 21H5ZM7 9Q7 2 12 2T17 9",
    ship: "M3 15L12 12L21 15L18 20H6ZM12 12V2L20 10H12M9 5L5 11H9Z",
    city: "M2 21H22M4 21V10L9 6L14 10V21M14 10V6L18 2L22 6V21M8 21V16H10V21M17 10H19M17 14H19",
    help: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9Q9 6 12 6T15 9Q15 11 12 12V14M12 17H12.1",
    plus: "M4 12H20M12 4V20",
    minus: "M4 12H20",
    play: "M6 3L21 12L6 21Z",
    anchor:
      "M12 7V22M7 11H17M3 14Q3 20 12 22Q21 20 21 14M1 17L3 14L6 17M18 17L21 14L23 17M15 4A3 3 0 1 1 9 4A3 3 0 1 1 15 4",
  };
  const ico = (k) =>
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[k] + '"/></svg>';
  const img = (a, c = "", alt = "") =>
    '<img draggable="false" class="pic ' + c + '" src="assets/' + a + '.png" alt="' + alt + '">';
  const shield = (h) =>
    img("wappen-" + ["hahn", "seeadler", "goldfisch", "lindwurm", "rabenfeder"][h.id], "shield");
  const esc = (x) => String(x || "").replace(/[<>"'&]/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const btn = (a, t, c = "", off = false, title = "") =>
    `<button data-a="${a}" class="${c}" ${off ? "disabled" : ""} ${title ? 'title="' + title + '" aria-label="' + title + '"' : ""}>${t}</button>`;
  const textbtn = (a, k, t, c = "") => btn(a, ico(k) + t, c);
  const amount = (a, i) => img(tokens[i], "token", goods[i] || "Gold") + "<b>" + a + "</b>";
  const info = (s) => '<p class="note">' + s + "</p>";
  const line = (a, b) => '<div class="line"><span>' + a + "</span><strong>" + b + "</strong></div>";
  const primary = (a, t, off = false) => btn(a, t, "gold full", off);
  const row = (inner) => '<div class="row">' + inner + "</div>";
  let rollback = null;
  let g,
    saved,
    count = 3,
    seats = [],
    locked = false,
    toastTimer,
    autoTimer,
    view = "title",
    state = {},
    tab = 0,
    storable = true;
  const me = () => active(g);
  function save() {
    saved = g;
    try {
      localStorage.setItem(key, JSON.stringify(g));
    } catch {
      storable = false;
    }
  }
  try {
    saved = JSON.parse(localStorage.getItem(key));
  } catch {
    storable = false;
  }
  function toast(msg) {
    clearTimeout(toastTimer);
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("visible");
    toastTimer = setTimeout(() => el.classList.remove("visible"), 2700);
  }
  function close() {
    modal.close();
    locked = false;
  }
  function panel(title, body, sub = "", fixed = false, wide = false) {
    locked = fixed;
    modal.className = wide ? "wide" : "";
    modal.innerHTML = `<header><div><small>${sub}</small><h2 id="heading">${title}</h2></div>${fixed ? "" : btn("close", ico("close"), "square", "", "Schließen")}</header><section>${body}</section><div role="alert" id="err"></div>`;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  modal.oncancel = (e) => {
    if (locked) e.preventDefault();
  };
  modal.onclick = (e) => {
    if (e.target === modal && !locked) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    }
  };
  function title() {
    clearTimeout(autoTimer);
    close();
    view = "title";
    document.body.className = "cover";
    const resume = saved && !saved.over;
    app.innerHTML = `<div class="frame"><i></i><i></i><i></i><i></i></div>
 <div class="mast"><div class="kicker"><span></span>ANNO 1348<span></span></div><h1>Pest<span>!</span></h1></div>
 <div class="start"><div class="motto">Wie viele der Deinen werden überleben?</div>
 <div class="startbuttons">${resume ? btn("resume", ico("play") + "Fortsetzen", "gold") : ""}
 ${btn("setup", resume ? "Neue Partie" : "Neue Partie " + ico("arrow"), resume ? "sea" : "gold")}
 ${textbtn("rules", "book", "Spielregeln", "sea")}</div>
 <div class="meta">${resume ? "Runde " + saved.round + " &nbsp; ◆ &nbsp; " + phases[saved.phase] : "2 – 5 Handelshäuser &nbsp; ◆ &nbsp; Lokal oder gegen den Computer"}</div></div>`;
  }
  function setup() {
    panel(
      "Wer spielt mit?",
      `<div class="choices">${[2, 3, 4, 5].map((n) => btn("count:" + n, n + " Häuser", n === count ? "chosen" : "")).join("")}</div>
 ${seats
   .slice(0, count)
   .map(
     (h, i) =>
       `<div class="seat">${btn("crest:" + i, shield(h), "crest", false, "Wappen wechseln")}<div><b>${names[h.id]}</b><input maxlength="20" value="${esc(h.label)}" data-seat="${i}" aria-label="Name für ${names[h.id]}" placeholder="Name (optional)"></div>${btn("bot:" + i, h.bot ? "Computer" : "Mensch", h.bot ? "" : "chosen")}</div>`,
   )
   .join("")}
 ${info("Ihr spielt reihum an einem Gerät. Tippt auf ein Wappen, um das Haus zu wechseln. Rechts wählt ihr Mensch oder Computer.")}
 ${saved && !saved.over ? info("Beim Start wird die bisherige Partie ersetzt.") : ""}${primary("start", "Partie starten " + ico("arrow"))}`,
      "Neue Partie",
    );
  }
  function rules() {
    panel(
      "Spielregeln",
      `<p>Führt eure Handelshäuser durch den Schwarzen Tod. Besiegt gemeinsam die Pest und rettet dabei möglichst viele eigene Leute.</p>
 ${[
   [
     "So beginnt ihr",
     "Jedes Haus hat 20 Gold, 2 Händler und 3 Arbeiter auf einem Bauernhof. Zur Startausrüstung von 4 Nahrung, 1 Medizin und 1 Waffe kommt schon die erste Ernte von 4 Nahrung. Auf dem Markt warten 2 Arbeiter je Haus. In deinem Zug darfst du beliebig oft handeln. Das Startrecht wandert jede Runde weiter.",
   ],
   [
     "Dein erster Zug",
     "Kaufe unter „Einkaufen“ einen Pferdekarren. Schicke ihn mit 4 Nahrung auf Handelsreise. In zwei Runden bringt er 8 Gold zurück. Investiere rechtzeitig in Kirche, Universität oder Kaserne und bilde Helfer aus. Ohne Helfer kann niemand die Siechpunkte senken.",
   ],
   [
     "Ernte und Lager",
     "Zuerst kehren Reisen zurück. Dann liefert jede Produktionsstätte 1 Ware plus 1 je Arbeiter, höchstens 4. Bauernhöfe liefern Nahrung, Kräutergärten Medizin, Minen Waffen. Unter „Kontor“ teilst du Leute ein. Das Kontor fasst 12 Waren, jedes mit einem Händler besetzte Lagerhaus weitere 12. Nach allen Zügen der Aufbaurunde wählt ihr aus, was verdirbt.",
   ],
   [
     "Handelsreisen und Wachstum",
     "Ein freier Händler reist mit einem Fahrzeug zwei Runden lang. Ein Karren fasst je Richtung 4, ein Schiff 12 Waren. Nahrung kostet 2 Gold, Medizin und Waffen je 3. Importe zahlst du sofort, Exporte bringen erst bei Rückkehr Gold. Je angefangene 3 Importwaren steigt der Siechstand um 1. Je 15 Gold Exporterlös mal Anzahl der Häuser entstehen ein Wohnhaus, 6 Siechpunkte und ein freier Arbeiter.",
   ],
   [
     "Kaufen und Bauen",
     items.map((s, i) => s + " " + E.costs[i]).join(" · ") +
       " Gold. Universität, Kirche und Kaserne kosten jeweils 10 Gold pro Haus, gemeinsam finanziert. Zahlt mindestens 5 Gold oder den kleineren Rest. Nach Fertigstellung könnt ihr dort Ärzte, Priester bzw. Soldaten ausbilden. Ohne eigenen Beitrag zahlt ihr doppelt.",
   ],
   [
     "Tausch und Bündnisse",
     "Im Aufbau dürft ihr Gold und Waren nach Absprache tauschen oder verschenken. Computerhäuser akzeptieren mindestens den gleichen Warenwert. Bündnisse sind nicht bindend.",
   ],
   [
     "Ab 51 Siechpunkten",
     "Steht der Zähler am Rundenende über 50, kehren alle Fahrzeuge sofort heim. In einer letzten Handelsrunde könnt ihr Leute einteilen, Waren tauschen und importieren. Jede Kombination aus freiem Händler und Fahrzeug ist einmal einsetzbar. Die Ladung kommt sofort. Danach verfällt das Gold.",
   ],
   [
     "In der Pestphase",
     "Nach der Ernte erscheinen je Haus 4 Tote. Je freiem Händler und Fahrzeug könnt ihr pro Runde 2 (Karren) oder 6 (Schiff) fortbringen. Spendet zusammen Nahrung in Höhe von Wohnhäusern × Handelshäusern ÷ 3, gerundet. Jeder Helfer handelt einmal. Ärzte geben bis zu 4 Medizin, Soldaten bis zu 4 Waffen für die Stadt aus. Jede Ware senkt den Siechstand sofort um 1. Priester senken ihn um 3. Alternativ schützt ihr euch oder greift andere an.",
   ],
   [
     "Rundenende bei Pest",
     "① Überfälle kosten je 1 Waffe. Pro Angreifer raubt jeder Soldat über der Zahl der Wachen 3 Waren, zuerst vom größten Vorrat. ② Pestwurf mit einem Würfel. Bei 1–3 stirbt eine Person, mit Arzt nur bei 1, bei Schädigung bei 1–5. ③ Alle außer Arbeitern essen 1 Nahrung. Bei Mangel folgt ein weiterer Wurf, bei 1–3 stirbt noch jemand. Zuerst sterben Händler, dann Soldaten, Priester und Ärzte. ④ Es fliehen Arbeiter entsprechend dem Wurf minus 2, mit Priester minus 4, bei Denunziation der volle Wurf. Schutz und Angriff heben sich bei Arzt und Priester auf. ⑤ Jede fehlende Nahrung der Stadt bringt 1 Siechpunkt, jeder übrige Tote 2. Die Wiese wird geleert.",
   ],
   [
     "Sieg und Niederlage",
     "Bei 100 Siechpunkten oder wenn alle Leute weg sind, verlieren alle. Bei 0 in der Pestphase endet die Partie sofort. Es gewinnt, wer die meisten Leute hat. Bei Gleichstand entscheiden zuerst die Fahrzeuge, dann die Waren. Bleibt Gleichstand, teilt ihr den Sieg.",
   ],
 ]
   .map(
     ([t, d], i) =>
       "<details " + (!i ? "open" : "") + "><summary>" + t + "</summary><p>" + d + "</p></details>",
   )
   .join("")}`,
      "Pest! · Handbuch",
    );
  }
  const pos = (x, y, w, inner, c = "") =>
    `<div class="pos ${c}" style="left:${x}%;top:${y}%;width:${w}%">${inner}</div>`;
  function track() {
    let out = "";
    for (let i = 1; i <= 100; i++) {
      const x = i <= 21 ? 0 : i <= 51 ? i - 21 : i <= 71 ? 30 : 101 - i;
      const y = i <= 21 ? 21 - i : i <= 51 ? 0 : i <= 71 ? i - 51 : 20;
      out += `<span style="grid-area:${1 + y}/${1 + x}" class="${i === 51 || i === 100 ? "red" : i % 5 === 0 ? "five" : ""} ${i === g.points ? "here" : ""}">${i}${i === g.points ? img("siechmarker") : ""}</span>`;
    }
    return '<div class="track">' + out + "</div>";
  }
  function board() {
    let map = pos(7, 89, 6, '<div class="zero">' + (g.points ? "0" : img("siechmarker")) + "</div>");
    buildings.forEach((s, i) => {
      const m = left(g, i),
        taken = g.build[i].paid,
        sprite = !m ? ["uni", "kirche", "kaserne"][i] : sum(taken) ? "baustelle" : null;
      const label =
        "<span>" +
        s +
        (sprite && m ? " · " + sum(taken) + "/" + g.h.length * 10 : "") +
        "</span><b>" +
        (m ? sum(taken) + " / " + g.h.length * 10 : "Fertig") +
        "</b>";
      map += pos(
        31 + i * 16.8,
        22,
        15.7,
        btn(
          "build:" + i,
          (sprite ? img(sprite, "piece") : ico("plus")) + label,
          "plot " + (sprite ? "built" : ""),
        ),
      );
      map += pos(
        31 + i * 16.8,
        32.2,
        12,
        taken
          .map((v, j) => '<i style="background:' + (v ? colors[g.h[j].id] : "#59422b80") + '"></i>')
          .join(""),
        "dots",
      );
    });
    for (let i = 0; i < Math.min(g.homes, 14); i++)
      map += pos(
        28 + 6.55 * (i % 7),
        38 + 8.6 * Math.floor(i / 7),
        5.5,
        img("haus-" + (1 + (i % 3)), "home") +
          (i === 13 && g.homes > 14 ? "<b>+" + (g.homes - 14) + "</b>" : ""),
      );
    map += pos(
      36,
      59,
      15,
      btn(
        !g.phase ? "shop" : "all",
        img("figur-arbeiter") + (g.phase ? "Häuser" : g.market + " frei"),
        "placard",
      ),
    );
    map += pos(
      62.5,
      59,
      18,
      btn(
        g.phase === 2 ? "aid" : "city",
        img(g.phase === 2 ? "ware-nahrung" : "haus-1") +
          (g.phase === 2 ? g.fed + " / " + need(g) : g.homes + (g.homes === 1 ? " Haus" : " Häuser")),
        "placard",
      ),
    );
    map += pos(
      89,
      22,
      20,
      btn(g.phase === 2 ? "aid" : "city", "Pestwiese" + (g.phase === 2 ? " · " + g.corpses : ""), "tag"),
    );
    for (let i = 0; i < g.corpses; i++)
      map += pos(83.25 + (i % 4) * 3.78, 30 + 6.7 * Math.floor(i / 4), 3.7, img("tuch"));
    if (g.phase === 0) {
      for (const k of [0, 1])
        for (const d of [1, 2]) {
          const sailors = g.h.filter((h) => h.trips.some((t) => t.k === k && t.due === d + g.round));
          if (!sailors.length) continue;
          map += pos(
            k ? (d === 2 ? 26 : 58) : 7.6,
            k ? 86 : d === 2 ? 29 : 54,
            13,
            btn(
              "voyages",
              img(art[5 + k]) +
                "<span>" +
                sailors.map((h) => '<i style="background:' + colors[h.id] + '"></i>').join("") +
                d +
                " R.</span>",
              "travel",
            ),
          );
        }
    }
    map += pos(
      82.5,
      88,
      31,
      btn(
        "city",
        "<strong>" +
          phases[g.phase] +
          "</strong>" +
          (g.phase === 0
            ? g.points > 50
              ? "Ausbruch am Rundenende"
              : "Ausbruch ab 51"
            : g.phase === 1
              ? "Nur noch Importe"
              : "Stadt retten bei 0"),
        "ocean",
      ),
    );
    return '<div class="board">' + track() + '<div class="map">' + map + "</div></div>";
  }
  const houseName = (h) => esc(h.label) || (h.bot ? "Computer" : "Haus " + h.name);
  function figures(h) {
    return (
      '<div class="figures">' +
      [h.workers, h.merchants, ...h.team]
        .map(
          (n, i) =>
            '<div title="' +
            items[i] +
            '">' +
            img(art[i]) +
            "<b>" +
            n +
            "</b><span>" +
            items[i] +
            "</span></div>",
        )
        .join("") +
      "</div>"
    );
  }
  function bag(h) {
    return (
      '<div class="resources">' +
      [h.gold, ...h.bag]
        .map((n, i) =>
          i === 0 && g.phase === 2
            ? ""
            : "<div>" + amount(n, (i + 3) % 4) + "<span>" + ["Gold", ...goods][i] + "</span></div>",
        )
        .join("") +
      "</div>"
    );
  }
  function prompt(h) {
    if (g.phase === 1) return "Importe kommen sofort. Nach dieser Runde verfällt das Gold.";
    if (g.phase === 2)
      return (
        sum(h.team) -
        sum(h.acted) +
        " Helfer bereit · Dein Haus braucht bis zu " +
        (alive(h) - h.workers) +
        " Nahrung."
      );
    if (!sum(h.fleet) && h.gold < 6)
      return "Du brauchst 6 Gold für einen Karren. Tausche Waren gegen Gold oder nimm im Menü deine letzte Aktion zurück.";
    if (!sum(h.fleet)) return "Kaufe einen Karren. Damit kannst du 4 Waren auf einmal exportieren.";
    if (loose(h) && sum(h.sites) * 3 > sum(h.assigned))
      return "Freie Arbeiter erhöhen deine nächste Ernte. Teile sie im Kontor ein.";
    if (g.points > 50) return "Letzte Chance, Helfer auszubilden. Am Rundenende bricht die Pest aus.";
    if (!sum(h.team) && g.points >= 24) return "Bilde Helfer aus. Nur sie können die Siechpunkte senken.";
    if (excess(h))
      return "Am Rundenende verderben " + excess(h) + " Waren. Exportiere oder besetze ein Lagerhaus.";
    if (free(h) && vehicles(h, 0) + vehicles(h, 1))
      return "Eine Handelsreise ist möglich. Der Erlös kommt in zwei Runden.";
    return "Beteilige dich am Bau der Stadt, um später günstiger Helfer auszubilden.";
  }
  function draw() {
    const h = me(),
      night = g.phase > 0;
    document.body.className = night ? "night" : "day";
    view = "game";
    const options = [
      [
        ["shop", "buy", "Einkaufen"],
        ["ship", "ship", "Handelsreise"],
        ["build", "city", "Stadtbau"],
        ["trade", "trade", "Tauschen"],
      ],
      [
        ["ship", "ship", "Importieren"],
        ["trade", "trade", "Tauschen"],
      ],
      [
        ["helpers", "folk", "Helfer"],
        ["aid", "ship", "Stadthilfe"],
      ],
    ][g.phase];
    app.innerHTML = `<nav>${btn("menu", ico("menu") + "<em>Pest!</em>", "logo", false, "Menü")}<div class="phase">Runde ${g.round}<span> · ${phases[g.phase]}</span></div>
 ${btn("city", img("siechmarker") + "<b>" + g.points + "</b><span> / 100</span>", "score", false, "Siechpunkte und Stadt")}
 <div class="navright">${btn("log", ico("log") + "<span>Chronik</span>", "", false, "Chronik")}${btn("rules", ico("book") + "<span>Regeln</span>", "", false, "Spielregeln")}</div></nav>
 <div class="layout"><div class="left"><div class="boardview">${board()}</div>
 <div class="houses">${g.h.map((o, i) => btn("house:" + i, shield(o) + "<span>" + o.name + "</span> " + ico("folk") + alive(o), o === h ? "current" : "", false, o.name + " · " + alive(o) + " Leute")).join("")}${btn("zoom", ico("zoom"), "square", false, "Spielfeld vergrößern")}</div></div>
 <aside><div class="house">${shield(h)}<div><small>${h.bot ? "Computer" : esc(h.label) || "Am Zug"}</small><h2>${h.name}</h2></div>${btn("desk", "Kontor " + ico("arrow"), "mini")}</div>
 ${bag(h)}${figures(h)}
 <div class="counts"><span>Lager <b class="${!g.phase && excess(h) ? "danger" : ""}">${sum(h.bag)} / ${cap(h)}</b></span><span>Händler frei <b>${free(h)}</b></span></div>
 <p class="hint">${h.bot ? "Das Computerhaus plant seinen Zug …" : prompt(h)}</p>
 <div class="actions">${options.map(([a, k, t]) => textbtn(a, k, t)).join("")}</div>
 ${primary("finish", "Zug beenden " + ico("arrow"), h.bot)}</aside></div>`;
  }
  function city() {
    const n = g.h.length * 15;
    panel(
      "Stadt am Hafen",
      line("Siechpunkte", g.points + " / 100") +
        line("Wohnhäuser", g.homes) +
        line("Freie Arbeiter", g.market) +
        line("Exporterlöse", g.earn + " Gold") +
        (!g.phase
          ? line("Nächstes Wohnhaus", "noch " + (n - (g.earn % n)) + " Gold") +
            info(
              "Jedes neue Wohnhaus bringt 6 Siechpunkte und einen freien Arbeiter. Ab 51 Siechpunkten bricht am Rundenende die Pest aus.",
            ) +
            primary("build", "Zu den Bauplätzen")
          : line("Nahrung der Stadt", g.fed + " / " + need(g)) +
            line("Tote auf der Wiese", g.corpses) +
            (g.phase === 2
              ? primary("aid", "Stadt versorgen")
              : info("Die Pest ist ausgebrochen. Deckt euch jetzt mit Vorräten ein."))),
      "Stadtchronik",
    );
  }
  function house(i) {
    const h = g.h[i];
    panel(
      shield(h) + h.name,
      bag(h) +
        figures(h) +
        line("Ernte", stock(output(h))) +
        line("Freie Händler", free(h)) +
        line("Arbeiter ohne Arbeit", loose(h)) +
        line("Lager", sum(h.bag) + " / " + cap(h)) +
        line("Karren · Schiffe", h.fleet.join(" · ")) +
        line("Überlebende", alive(h)) +
        (i === g.turn
          ? primary("desk", "Kontor öffnen")
          : g.phase === 0
            ? primary("trade:" + i, "Tausch anbieten")
            : "") +
        primary("all", "Alle Häuser"),
      houseName(h),
    );
  }
  function all() {
    panel(
      "Handelshäuser",
      g.h
        .map((h, i) =>
          btn(
            "house:" + i,
            shield(h) +
              "<span>" +
              h.name +
              "<small>" +
              houseName(h) +
              "</small></span>" +
              alive(h) +
              " Leute",
            "listed",
          ),
        )
        .join(""),
      "Am Tisch",
    );
  }
  function actionRow(a, pic, t, s, c = "", off = false) {
    return btn(a, img(pic) + "<span>" + t + "<small>" + s + "</small></span>" + c, "listed", off);
  }
  function tabs(list, sel, a) {
    return (
      '<div class="choices">' +
      list.map((t, i) => btn(a + ":" + i, t, i === sel ? "chosen" : "")).join("") +
      "</div>"
    );
  }
  function shop(t = 0) {
    tab = t;
    const h = me(),
      counts = [h.workers, h.merchants, ...h.team, ...h.fleet, h.stores, ...h.sites];
    const notes = [
      g.market + " auf dem Markt",
      "Für Reisen und Lager",
      ...buildings.map((b, i) =>
        left(g, i) ? b + " fehlt" : g.build[i].paid[g.turn] ? "Ausbildung" : "Doppelter Preis",
      ),
      "4 Waren · 2 Tote",
      "12 Waren · 6 Tote",
      "+12 Plätze mit Händler",
      ...goods.map((s) => s + " produzieren"),
    ];
    panel(
      "Einkaufen",
      tabs(["Handel", "Betriebe", "Leute"], t, "shop") +
        [
          [5, 6, 7, 1],
          [8, 9, 10, 0],
          [0, 1, 2, 3, 4],
        ][t]
          .map((j) =>
            actionRow(
              "buy:" + j,
              art[j],
              items[j] + " · " + counts[j],
              notes[j],
              amount(price(g, j), 3),
              price(g, j) > h.gold || (!j && !g.market) || (j >= 2 && j <= 4 && left(g, j - 2)),
            ),
          )
          .join("") +
        info("Antippen kauft sofort. Neue Leute teilst du im Kontor ein.") +
        row(
          btn("desk", "Zum Kontor") +
            btn(t === 2 ? "build" : "ship", t === 2 ? "Stadtbau" : "Handelsreise", "chosen"),
        ),
      h.name + " · " + h.gold + " Gold",
    );
  }
  function build(k) {
    const h = me(),
      n = 10 * g.h.length;
    if (k == null)
      return panel(
        "Stadtbau",
        buildings
          .map((s, i) =>
            actionRow(
              "build:" + i,
              ["uni", "kirche", "kaserne"][i],
              s,
              helpers[i] + " ausbilden",
              left(g, i) ? n - left(g, i) + " / " + n : "Fertig",
            ),
          )
          .join("") + info("Beteilige dich, um für die Ausbildung später nur den einfachen Preis zu zahlen."),
        "Gemeinsame Bauvorhaben",
      );
    const m = left(g, k),
      min = Math.min(5, m),
      max = Math.min(m, h.gold);
    panel(
      buildings[k],
      '<div class="feature">' +
        img(["uni", "kirche", "kaserne"][k]) +
        "<div><h3>" +
        (m ? "Noch " + m + " Gold" : "Fertiggestellt") +
        "</h3>" +
        helpers[k] +
        " · " +
        price(g, k + 2) +
        " Gold für dein Haus</div></div>" +
        g.h.map((o, i) => line(o.name, g.build[k].paid[i] + " Gold")).join("") +
        (!g.phase
          ? m
            ? max >= min
              ? step("Beitrag", "fund", min, max, min) + primary("pay:" + k, "Gold einzahlen")
              : info("Du brauchst mindestens " + min + " Gold.")
            : primary("shop:2", "Zur Ausbildung")
          : "") +
        btn("build", "Alle Bauplätze", "full"),
      "Stadtbau · " + h.gold + " Gold",
    );
  }

  function step(label, id, v, max, min = 0) {
    return `<div class="step"><span>${label}</span>${btn("dec:" + id, ico("minus"), "square", false, "Weniger")}<input type="number" inputmode="numeric" aria-label="Menge ${id}" id="${id}" min="${min}" max="${max}" value="${v}">${btn("inc:" + id, ico("plus"), "square", false, "Mehr")}</div>`;
  }
  const num = (id) => $("#" + id).valueAsNumber;
  const vector = (key, n = 3) => Array.from({ length: n }, (_, i) => num(key + i));
  const inputs = (key, limits, vals = []) =>
    limits
      .map((v, i) =>
        step(img(tokens[i], "token") + (goods[i] || "Gold") + " · " + v, key + i, vals[i] || 0, v),
      )
      .join("");
  function desk(t = 0) {
    const h = me();
    tab = t;
    const data = h.sites
      .map((n, i) => [i + 8, n, h.assigned[i], n * 3, loose(h)])
      .concat([[7, h.stores, h.staff, h.stores, free(h)]]);
    const work =
      info(
        "Frei sind " +
          loose(h) +
          " Arbeiter und " +
          free(h) +
          " Händler. Mit − ziehst du jemanden ab, mit + teilst du jemanden ein.",
      ) +
      data
        .map(
          ([j, n, q, m, f], i) =>
            `<div class="assign">${img(art[j])}<span>${n} × ${items[j]}<small>${i === 3 ? "Händler · +" + q * 12 + " Lagerplätze" : "Arbeiter · +" + output(h)[i] + " " + goods[i]}</small></span>${btn("less:" + i, "−", "square", !q)}<b>${q}/${m}</b>${btn("more:" + i, "+", "square", !f || q >= m)}</div>`,
        )
        .join("");
    const slots = Array.from(
      { length: Math.min(12, cap(h)) },
      (_, j) =>
        "<div>" +
        h.bag
          .map((n, i) =>
            j >= sum(h.bag.slice(0, i)) && j < sum(h.bag.slice(0, i + 1)) ? img(tokens[i]) : "",
          )
          .join("") +
        "</div>",
    ).join("");
    const storage =
      bag(h) +
      '<div class="slots">' +
      slots +
      "</div>" +
      line("Belegte Plätze", sum(h.bag) + " / " + cap(h)) +
      line("Besetzte Lagerhäuser", h.staff + " / " + h.stores) +
      info(
        "Die zwölf Fächer zeigen die ersten zwölf Waren. " +
          (!g.phase
            ? "Am Rundenende verderben aktuell " + excess(h) + " Waren."
            : "Die Vorräte bleiben erhalten."),
      ) +
      figures(h);
    const fleet =
      [0, 1]
        .map((k) =>
          actionRow(
            g.phase === 2 ? "aid" : "ship:" + k,
            art[5 + k],
            items[5 + k],
            vehicles(h, k) + " von " + h.fleet[k] + " frei",
            ico("arrow"),
          ),
        )
        .join("") +
      line("Freie Händler", free(h)) +
      tripList(h);
    panel(
      "Kontor",
      tabs(["Einteilen", "Vorräte", "Fuhrpark"], t, "desk") +
        [work, storage, fleet][t] +
        (!g.phase ? primary("shop", "Einkaufen") : ""),
      h.name + " · " + alive(h) + " Leute",
    );
  }
  function tripList(h) {
    return h.trips
      .map((t) =>
        line(
          (t.k ? "Schiff" : "Karren") + " · Runde " + t.due,
          [t.revenue ? t.revenue + " Gold" : "", sum(t.buy) ? stock(t.buy) : ""].filter(Boolean).join(", "),
        ),
      )
      .join("");
  }
  function ship(k) {
    const h = me();
    if (k == null) k = vehicles(h, 1) && !vehicles(h, 0) ? 1 : 0;
    const limit = k ? 12 : 4;
    state = { kind: "ship", k, limit };
    const ready = free(h) && vehicles(h, k);
    panel(
      g.phase ? "Letzter Import" : "Handelsreise",
      tabs(["Karren · " + vehicles(h, 0), "Schiff · " + vehicles(h, 1)], k, "ship") +
        '<div class="feature">' +
        img(art[5 + k]) +
        "<div><h3>" +
        limit +
        " Waren je Richtung</h3>" +
        free(h) +
        " Händler frei · " +
        h.gold +
        " Gold<br>Rückkehr " +
        (g.phase ? "sofort" : "in Runde " + (g.round + 2)) +
        "</div></div>" +
        (ready
          ? (g.phase ? "" : "<h3>Export</h3>" + inputs("out", h.bag)) +
            "<h3>Import</h3>" +
            inputs("in", [limit, limit, limit]) +
            info("Nahrung 2 Gold · Medizin und Waffen je 3 Gold. Importe zahlst du jetzt.") +
            '<div id="preview"></div>' +
            primary("send", g.phase ? "Jetzt importieren" : "Reise starten")
          : info(
              !free(h)
                ? "Kein Händler frei. Prüfe, ob du jemanden im Lagerhaus abziehen kannst."
                : "Kein freies Fahrzeug dieser Art.",
            ) + row(btn("desk", "Kontor") + (!g.phase ? btn("shop", "Einkaufen", "chosen") : ""))) +
        tripList(h),
      "Handel · " + h.name,
    );
    preview();
  }
  function preview() {
    if (!$("#preview")) return;
    const { kind, limit } = state;
    if (kind === "ship") {
      const a = g.phase ? [0, 0, 0] : vector("out"),
        b = vector("in");
      $("#preview").innerHTML =
        (!g.phase ? line("Ausfuhr " + sum(a) + " / " + limit, "+" + E.value(a) + " Gold") : "") +
        line(
          "Einfuhr " + sum(b) + " / " + limit,
          "−" + E.value(b) + " Gold · +" + Math.ceil(sum(b) / 3) + " Siechpunkte",
        );
    } else if (kind === "trade") {
      $("#preview").textContent =
        "Handelswert    " +
        E.value(vector("give", 4 - g.phase)) +
        " gegen " +
        E.value(vector("take", 4 - g.phase)) +
        " Gold";
    } else $("#preview").textContent = "Ausgewählt: " + sum(vector("waste")) + " / " + excess(g.h[state.i]);
  }
  function trade(i) {
    const h = me();
    if (i == null) i = (g.turn + 1) % g.h.length;
    const o = g.h[i];
    state = { kind: "trade", i };
    const limits = (x) => (g.phase ? x.bag : [...x.bag, x.gold]);
    panel(
      "Tauschen",
      row(
        g.h
          .map((x, j) =>
            x === h ? "" : btn("trade:" + j, shield(x), j === i ? "chosen" : "", false, x.name),
          )
          .join(""),
      ) +
        "<h3>" +
        h.name +
        " gibt</h3>" +
        inputs("give", limits(h)) +
        "<h3>" +
        o.name +
        " gibt</h3>" +
        inputs("take", limits(o)) +
        '<div id="preview"></div>' +
        primary("offer", "Angebot vorlegen"),
      h.name + " & " + o.name,
    );
    preview();
  }
  function offer() {
    const { i } = state,
      o = g.h[i],
      a = vector("give", 4 - g.phase),
      b = vector("take", 4 - g.phase);
    if (g.phase) {
      a.push(0);
      b.push(0);
    }
    E.trade(structuredClone(g), i, a, b);
    state = { i, a, b };
    panel(
      "Angebot an " + o.name,
      line("Du bekommst", stock(a)) +
        line("Du gibst", stock(b)) +
        info(o.bot ? "Das Computerhaus stimmt zu." : "Bitte " + houseName(o) + " um Zustimmung.") +
        row(btn("close", "Ablehnen") + btn("accept", o.bot ? "Tauschen" : "Annehmen", "gold")),
      "Tausch · " + me().name,
    );
  }
  function helpersView() {
    const h = me();
    const acts = [
      ["Heilen", "Schützen", "Schädigen"],
      ["Beten", "Trösten", "Denunzieren"],
      ["Kämpfen", "Wachen", "Überfallen"],
    ];
    panel(
      "Helfer einsetzen",
      '<div class="matrix"><b>Bereit</b><b>Stadt</b><b>Eigenes Haus</b><b>Gegner</b>' +
        acts
          .map(
            (r, j) =>
              "<div>" +
              img(art[j + 2]) +
              "<b>" +
              (h.team[j] - h.acted[j]) +
              " / " +
              h.team[j] +
              "</b></div>" +
              r.map((txt, k) => btn("deploy:" + (j * 3 + k), txt, "", h.team[j] === h.acted[j])).join(""),
          )
          .join("") +
        "</div>" +
        info(
          "Jeder Helfer handelt einmal. Hilfe für die Stadt zählt sofort. Schutz und Angriffe wirken am Rundenende.",
        ) +
        line("Eigener Schutz", h.def.join(" · ")) +
        line("Angriffe auf dich", helpers.map((_, j) => sum(h.attacks.map((a) => a[j]))).join(" · ")) +
        info("Reihenfolge: Arzt, Priester, Soldat."),
      "Pestphase · " + h.name,
    );
  }
  function deploy(code) {
    const h = me(),
      k = Math.floor(code / 3),
      col = code % 3,
      max = Math.min(4, h.bag[k || 1]);
    state = { k, col };
    const desc = [
      [
        "Je Medizin sinkt der Siechstand sofort um 1.",
        "Pest trifft dich nur bei 1.",
        "Die Pest trifft das gewählte Haus bei 1 bis 5.",
      ],
      [
        "Die Siechpunkte sinken sofort um 3.",
        "Bei der Flucht zählt der Wurf minus 4.",
        "Beim gewählten Haus fliehen Arbeiter in Höhe des vollen Wurfs.",
      ],
      [
        "Je Waffe sinkt der Siechstand sofort um 1.",
        "Eine weitere Wache verteidigt dein Lager.",
        "Kostet 1 Waffe. Jeder Soldat mehr als die Wachen raubt 3 Waren.",
      ],
    ][k][col];
    const blocked = k === 2 && col === 2 && !h.bag[2];
    panel(
      helpers[k],
      '<div class="feature">' +
        img(art[k + 2]) +
        desc +
        "</div>" +
        (col === 2
          ? blocked
            ? info("Du hast keine Waffe.")
            : g.h
                .map((o, i) => (o === h || !alive(o) ? "" : btn("use:" + i, shield(o) + o.name, "listed")))
                .join("")
          : (col === 0 && k !== 1
              ? max
                ? step(goods[k || 1], "spend", max, max, 1)
                : info("Dir fehlt die nötige Ware.")
              : "") + primary("use", "Einsetzen", !col && k !== 1 && !max)) +
        btn("helpers", "Zurück", "full"),
      "Helfer · " + ["Stadt", "Eigenes Haus", "Gegner"][col],
    );
  }
  function aid() {
    const h = me(),
      max = Math.min(h.bag[0], need(g) - g.fed);
    panel(
      "Stadthilfe",
      line("Nahrung der Stadt", g.fed + " / " + need(g)) +
        info(
          "Du hast " +
            h.bag[0] +
            " Nahrung. Dein eigenes Haus braucht bis zu " +
            (alive(h) - h.workers) +
            ".",
        ) +
        (max
          ? step("Nahrung", "food", Math.min(max, Math.max(1, h.bag[0] - alive(h) + h.workers)), max, 1) +
            primary("feed", "Nahrung spenden")
          : "") +
        "<h3>Pestwiese · " +
        g.corpses +
        " Tote</h3>" +
        info(free(h) + " freie Händler. Jeder übrige Tote bringt 2 Siechpunkte.") +
        [0, 1]
          .map((k) =>
            actionRow(
              "carry:" + k,
              k ? "schiff-karte" : "karren-tote",
              items[k + 5],
              vehicles(h, k) + " frei",
              Math.min(g.corpses, k ? 6 : 2) + " fortbringen",
              !free(h) || !vehicles(h, k) || !g.corpses,
            ),
          )
          .join("") +
        btn("desk", "Leute einteilen", "full"),
      "Pestphase · " + h.name,
    );
  }
  function storage() {
    const i = g.h.findIndex(excess),
      h = g.h[i];
    if (h.bot) {
      E.discard(g, i, Bots.trim(h));
      return g.storage ? proceed() : after(...g.from);
    }
    state = { kind: "storage", i };
    panel(
      "Lager prüfen",
      info(
        "Im Lager von " + h.name + " fehlen " + excess(h) + " Plätze. Wähle die Waren aus, die verderben.",
      ) +
        inputs("waste", h.bag, Bots.trim(h)) +
        '<div id="preview"></div>' +
        primary("discard", "Auswahl abgeben"),
      h.name + " · Rundenende",
      true,
    );
    preview();
  }
  function report(r) {
    const die = (v) =>
      '<span class="die" aria-label="Wurf ' +
      v +
      '">' +
      [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]][v]
        .map((p) => '<i style="grid-area:' + Math.ceil(p / 3) + "/" + (((p - 1) % 3) + 1) + '"></i>')
        .join("") +
      "</span>";
    return (
      r.rows
        .filter((x) => !x.skip)
        .map(
          (x) =>
            "<article><h3>" +
            x.who +
            "</h3>" +
            x.raids.join(" ") +
            line(
              die(x.pest) + " Pest (≤ " + x.limit + ")",
              x.victim ? x.victim + " gestorben" : "Kein Verlust",
            ) +
            line(
              (x.hunger ? die(x.hunger) : "") + "Essen · " + (x.eat - x.missing) + " / " + x.eat,
              x.starved ? x.starved + " gestorben" : "Kein Verlust",
            ) +
            line(die(x.flight) + " Flucht (−" + x.mod + ")", x.fled + " geflohen") +
            "</article>",
        )
        .join("") +
      info(
        "Es fehlen " +
          r.missing +
          " Nahrung. " +
          r.corpses +
          " Tote blieben zurück. Die Stadt erhält " +
          r.delta +
          " Siechpunkte.",
      )
    );
  }
  function log() {
    panel(
      "Chronik",
      g.reports
        .map((r) => "<details><summary>Würfe · Runde " + r.round + "</summary>" + report(r) + "</details>")
        .join("") +
        g.log
          .map(
            (l) =>
              '<p class="entry"><b>' +
              l.r +
              "</b><span>" +
              (l.who ? "<strong>" + l.who + "</strong> · " : "") +
              l.msg +
              "</span></p>",
          )
          .join(""),
      "Runde " + g.round,
    );
  }
  function result() {
    const ranks = g.h.slice().sort(E.compare),
      winners = ranks.filter((h) => !E.compare(h, ranks[0])),
      win = g.over === "win";
    panel(
      win ? "Die Pest ist besiegt" : "Die Stadt ist verloren",
      info(
        win
          ? winners.map((h) => h.name).join(" und ") +
              (winners.length > 1 ? " teilen sich den Sieg." : " gewinnt die Partie.")
          : g.points >= 100
            ? "Die Stadt hat 100 Siechpunkte erreicht."
            : "Es gibt keine Überlebenden.",
      ) +
        ranks
          .map(
            (h) =>
              '<div class="listed">' +
              shield(h) +
              "<span>" +
              h.name +
              "<small>" +
              sum(h.fleet) +
              " Fahrzeuge · " +
              sum(h.bag) +
              " Waren</small></span><b>" +
              alive(h) +
              " Leute</b></div>",
          )
          .join("") +
        (g.reports[0]
          ? "<details><summary>Letzte Würfe</summary>" + report(g.reports[0]) + "</details>"
          : "") +
        primary("title", "Zum Hauptmenü") +
        btn("finalLog", "Chronik lesen", "full"),
      "Spielende · Runde " + g.round,
      true,
    );
  }
  function proceed() {
    clearTimeout(autoTimer);
    save();
    draw();
    if (g.over) return result();
    if (g.storage) return storage();
    if (g.notice) {
      const n = g.notice;
      return panel(n.title, n.content + primary("next", "Weiter " + ico("arrow")), "Runde " + g.round, true);
    }
    close();
    if (me().bot) {
      autoTimer = setTimeout(() => {
        if (modal.open || view !== "game") return;
        Bots.play(g);
        if (g.over) proceed();
        else endTurn();
      }, 650);
    }
  }
  function endTurn() {
    rollback = null;
    const p = g.phase,
      r = g.round;
    E.end(g);
    if (g.storage) {
      g.from = [p, r];
      return proceed();
    }
    after(p, r);
  }
  function after(p, r) {
    delete g.from;
    if (!g.over && g.phase !== p) {
      g.notice =
        g.phase === 1
          ? {
              title: "Die Pest bricht aus",
              content: info(
                "Alle Fahrzeuge sind heimgekehrt. Jetzt könnt ihr ein letztes Mal importieren, Waren tauschen und Leute einteilen. Danach verliert Gold seinen Wert.",
              ),
            }
          : {
              title: "Die erste Pestnacht",
              content: info(
                "Alle Häuser haben ihr Gold abgegeben. Setzt Helfer ein, ernährt die Stadt und bringt Tote fort. Senkt gemeinsam die Siechpunkte auf 0, bevor sie 100 erreichen.",
              ),
            };
    } else if (!g.over && g.phase === 2 && g.round !== r)
      g.notice = { title: "Ende der Runde " + r, content: report(g.reports[0]) };
    else if (g.h.filter((o) => !o.bot && alive(o)).length > 1 && !me().bot && !g.over)
      g.notice = {
        title: me().name + " ist am Zug",
        content: '<div class="handoff">' + shield(me()) + houseName(me()) + "</div>",
      };
    proceed();
  }
  function commit(fn, show, msg) {
    const before = structuredClone(g);
    fn();
    rollback = before;
    save();
    draw();
    if (g.over) return result();
    if (show) show();
    else close();
    if (msg) {
      if (modal.open) $("#err").innerHTML = "<span>" + msg + "</span>";
      else toast(msg);
    }
  }

  function click(a, id) {
    const i = id === undefined ? undefined : Number(id);
    if (a === "close") {
      close();
      return;
    }
    if (a === "rules") return rules();
    if (a === "title") return title();
    if (a === "resume") {
      g = saved;
      return proceed();
    }
    if (a === "setup") {
      seats = names.map((name, id) => ({ id, label: "", bot: id > 0 }));
      return setup();
    }
    if (a === "crest") {
      const h = seats[i];
      const old = h.id;
      h.id = (old + 1) % 5;
      seats.find((o) => o !== h && o.id === h.id).id = old;
      return setup();
    }
    if (a === "count") {
      count = i;
      return setup();
    }
    if (a === "bot") {
      seats[i].bot = !seats[i].bot;
      return setup();
    }
    if (a === "start") {
      rollback = null;
      if (seats.slice(0, count).every((h) => h.bot)) throw Error("Wähle mindestens einen Menschen.");
      g = E.create(seats.slice(0, count));
      proceed();
      if (!storable) toast("Lokales Speichern ist deaktiviert.");
      return;
    }
    if (a === "next") {
      delete g.notice;
      return proceed();
    }
    if (a === "finalLog") {
      log();
      locked = true;
      modal.querySelector("header button").dataset.a = "backResult";
      return;
    }
    if (a === "backResult") return result();
    if (a === "undo" && rollback) {
      g = rollback;
      rollback = null;
      proceed();
      return;
    }
    if (a === "menu")
      return panel(
        "Spielmenü",
        info(
          storable
            ? "Deine Partie wird in diesem Browser automatisch gespeichert."
            : "Kein lokaler Speicher verfügbar.",
        ) +
          primary("close", "Weiterspielen") +
          (rollback ? btn("undo", "Letzte Aktion zurücknehmen", "full") : "") +
          btn("all", "Handelshäuser", "full") +
          btn("rules", "Spielregeln", "full") +
          btn("title", "Zum Hauptmenü", "full"),
        "Pest!",
      );
    if (a === "log") return log();
    if (a === "inc" || a === "dec") {
      const el = $("#" + id);
      if (a === "inc") el.stepUp();
      else el.stepDown();
      preview();
      return;
    }
    if (a === "discard") {
      E.discard(g, state.i, vector("waste"));
      return g.storage ? proceed() : after(...g.from);
    }
    if (me().bot || g.over || g.storage) return;
    if (a === "zoom")
      return panel(
        "Hafenstadt",
        '<div class="scrollboard">' +
          board() +
          "</div>" +
          info("Auf kleinen Bildschirmen kannst du den Ausschnitt verschieben."),
        "Spielbrett",
        false,
        true,
      );
    if (a === "all") return all();
    if (a === "city") return city();
    if (a === "house") return house(i);
    if (a === "shop") return shop(i);
    if (a === "buy")
      return commit(
        () => E.buy(g, i),
        () => shop(tab),
        items[i] + " gekauft.",
      );
    if (a === "build") return build(i);
    if (a === "pay")
      return commit(
        () => E.fund(g, i, num("fund")),
        () => build(i),
        "Beitrag eingezahlt.",
      );
    if (a === "desk") return desk(i);
    if (a === "more" || a === "less")
      return commit(
        () => E.assign(g, i, (i === 3 ? me().staff : me().assigned[i]) + (a === "more" ? 1 : -1)),
        () => desk(),
      );
    if (a === "voyages")
      return panel(
        "Unterwegs",
        g.h.map((o) => (o.trips.length ? "<h3>" + o.name + "</h3>" + tripList(o) : "")).join("") +
          primary("ship", "Handelsreise planen"),
        "Alle Häuser",
      );
    if (a === "ship") return ship(i);
    if (a === "send")
      return commit(
        () => E.sail(g, state.k, g.phase ? [0, 0, 0] : vector("out"), vector("in")),
        null,
        g.phase ? "Import eingetroffen." : "Reise gestartet.",
      );
    if (a === "trade") return trade(i);
    if (a === "offer") return offer();
    if (a === "accept") {
      commit(() => E.trade(g, state.i, state.a, state.b), null, "Tausch abgeschlossen.");
      rollback = null;
      return;
    }
    if (a === "aid") return aid();
    if (a === "feed") return commit(() => E.feed(g, num("food")), aid, "Nahrung gespendet.");
    if (a === "carry") return commit(() => E.carry(g, i), aid, "Fahrt abgeschlossen.");
    if (a === "helpers") return helpersView();
    if (a === "deploy") return deploy(i);
    if (a === "use")
      return commit(
        () => E.deploy(g, state.k, state.col, i, $("#spend") ? num("spend") : 0),
        helpersView,
        "Helfer eingesetzt.",
      );
    if (a === "finish") {
      if (!g.phase && !g.h.some((o) => sum(o.fleet)) && sum(g.h.map((o) => o.gold)) < 6)
        return panel(
          "Kein Handel mehr möglich",
          info(
            "Kein Haus besitzt ein Fahrzeug. Zusammen habt ihr weniger als 6 Gold für einen Karren. Damit kann die Stadt nicht weiter wachsen.",
          ) +
            (rollback ? primary("undo", "Letzte Aktion zurücknehmen") : "") +
            btn("title", "Zum Hauptmenü", "full"),
          "Aufbau",
        );
      const h = me();
      let note =
        g.phase === 2
          ? sum(h.team) -
            sum(h.acted) +
            " Helfer noch bereit. " +
            g.corpses +
            " Tote und " +
            (need(g) - g.fed) +
            " fehlende Nahrung in der Stadt."
          : g.phase
            ? "Nach der letzten Handelsrunde verfällt das Gold."
            : "Deine nächste Ernte umfasst " + stock(output(h)) + ".";
      if (!g.phase && !sum(h.fleet) && h.gold < 6)
        note += " Ohne Fahrzeug kannst du nicht exportieren. Bitte ein anderes Haus um Gold.";
      return panel(
        "Zug beenden?",
        info(note) + row(btn("close", "Zurück") + btn("end", "Bestätigen " + ico("arrow"), "gold")),
        h.name + " · Runde " + g.round,
      );
    }
    if (a === "end") endTurn();
  }
  modal.addEventListener("close", () => {
    if (view === "game" && !modal.open && !g.over && !g.storage && me().bot) proceed();
  });
  document.addEventListener("input", (e) => {
    if (e.target.dataset.seat != null) seats[+e.target.dataset.seat].label = e.target.value;
    else preview();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a]");
    if (!b || b.disabled) return;
    try {
      click(...b.dataset.a.split(":"));
    } catch (err) {
      if (modal.open) $("#err").textContent = err.message;
      else toast(err.message);
      console.warn(err);
    }
  });
  title();
})();
