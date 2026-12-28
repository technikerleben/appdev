// Führung für den Anfang: Gesche zeigt, was als Nächstes dran ist. Läuft auch in Node (siehe tests/inseln-lehre.test.js).
// Es gibt keine feste Klickfolge: Schritt und Ziel ergeben sich jedes Mal neu aus Spielstand und Ansicht.
// Wer etwas anderes baut, bekommt also einfach von dort aus den nächsten Hinweis.
import * as D from './daten.js';
import * as M from './modell.js';

const HEIMAT = 'tannhorn';
const HOLZ_ZIEL = 20; // Ende von Kapitel 1: ein voller Laderaum, mit etwas Platz für Fisch
const FRACHT = { witthall: { holz: 18, fisch: 1 }, halmerau: { holz: 15, fisch: 1 } }; // Kontor und der erste Betrieb
const name = (id) => D.INSELN[id].name;
const steht = (s, insel, typ) => s.inseln[insel].plaetze.some((b) => b?.typ === typ);
const vorrat = (s, gut) => Math.floor(s.inseln[HEIMAT].lager[gut] + 1e-6) + s.schiff.ladung[gut];
const anBord = (s, soll) => Object.entries(soll).every(([g, n]) => s.schiff.ladung[g] >= n);

// Alle Schritte bekommen den Spielstand s und die Lage o = { ansicht, blatt, tempo, zielwahl }.
// Ein Hinweis ist { satz, ziel, warten }. ziel ist das data-a des Knopfs, der den Rahmen bekommt, '' heißt: nichts zu tippen.
const hinweis = (satz, ziel, warten = false) => ({ satz, ziel, warten });
const schliessen = hinweis('', 'zu');

// ---------- Bausteine ----------
function gehe(o, insel, satz) { // Ansicht wechseln
  if (o.blatt) return schliessen;
  if (o.ansicht !== 'karte') return hinweis(satz || `Weiter geht es auf ${name(insel)}. Tipp unten drauf.`, `geh:${insel}`);
  if (o.zielwahl) return hinweis('Das Schiff bleibt noch hier. Tipp es noch einmal an.', 'schiff'); // sonst würde der nächste Tipp lossegeln
  return hinweis(satz || `Weiter geht es auf ${name(insel)}. Tipp drauf.`, `insel:${insel}`);
}
function warte(o, satz, ziel = '', lang = false) { // hier hilft nur Zeit
  if (!o.tempo) return o.blatt ? schliessen : hinweis('Die Zeit steht still. Tipp oben auf II.', 'tempo');
  if (o.blatt) return hinweis('', '', true);
  if (lang && o.tempo === 1) return hinweis(`${satz} Zu langsam? Tipp auf 1×.`, 'tempo', true);
  return hinweis(satz, ziel, true);
}
function unterwegs(s, o) {
  const sch = s.schiff, rest = Math.ceil((1 - sch.p) * sch.dauer);
  return warte(o, `Unterwegs nach ${name(sch.ziel)}, noch ${rest} s.`, '', rest > 20);
}
function fahre(s, o, nach, satz) { // Schiff antippen, Ziel antippen
  if (s.schiff.ziel) return unterwegs(s, o);
  if (o.blatt) return o.blatt.art === 'laden' ? hinweis('Fertig beladen. Mach das Fenster zu, dann geht es los.', 'zu') : schliessen;
  if (o.ansicht !== 'karte') return hinweis('Zoom ganz heraus. Tipp unten auf „Alle“.', 'geh:karte');
  return o.zielwahl ? hinweis(`Und jetzt auf ${name(nach)}. Dort steht auch, wie lange es dauert.`, `insel:${nach}`) : hinweis(satz || `Das Schiff soll nach ${name(nach)}. Tipp es an.`, 'schiff');
}
function ladeblatt(s, o, satz) { // Beladen-Fenster öffnen, geht auf der Seekarte und im Hafen
  if (o.blatt) return schliessen;
  if (o.ansicht === s.schiff.ort) return hinweis(`${satz} Tipp auf das Schiff am Kai.`, 'ladeblatt');
  if (o.ansicht !== 'karte') return hinweis(`${satz} Das geht in der Übersicht unter „Alle“.`, 'geh:karte');
  return o.zielwahl ? gehe(o, HEIMAT) : hinweis(`${satz} Tipp auf Beladen.`, 'ladeblatt');
}
function holzSammeln(s, o, n) {
  if (!steht(s, HEIMAT, 'holzfaeller')) return baue(s, o, BAU.holzfaeller);
  if (o.tempo === 1) return warte(o, `Für die Überfahrt brauchst du ${n} Holz.`, '', true);
  if (!o.blatt && o.tempo && o.ansicht !== HEIMAT) return gehe(o, HEIMAT);
  return warte(o, `Gleich reicht es für die Überfahrt: ${vorrat(s, 'holz')} von ${n} Holz.`, 'gut:holz');
}
function belade(s, o, soll) { // das Schiff liegt vor Tannhorn
  if (vorrat(s, 'holz') < soll.holz) return holzSammeln(s, o, soll.holz);
  if (vorrat(s, 'fisch') < soll.fisch) return steht(s, HEIMAT, 'fischerei') ? warte(o, 'Ohne Fisch fahren wir nicht. Gleich ist welcher da.', '', true) : baue(s, o, BAU.fischerei);
  if (o.blatt?.art !== 'laden') return ladeblatt(s, o, 'Das Schiff wird beladen.');
  const l = s.schiff.ladung, platz = M.laderaum(s) - M.geladen(s);
  const gut = l.holz < soll.holz ? 'holz' : 'fisch', tipps = Math.ceil((soll.holz - l.holz) / 5);
  if (platz) return hinweis(gut === 'holz' ? `Holz für das Kontor und den ersten Betrieb. ${tipps > 1 ? `Noch ${tipps} Tipps.` : 'Noch ein Tipp.'}` : 'Und einmal Fisch, sonst knurren drüben die Mägen.', `lade:${gut}:5`);
  return gut === 'fisch' && l.holz >= soll.holz + 5 ? hinweis('Der Laderaum ist voll. Ein bisschen Holz bleibt hier.', 'lade:holz:-5') : hinweis('Der Laderaum ist voll. Räum ihn erst aus.', 'allesraus');
}
function bringe(s, o, nach, soll) { // Fracht von Tannhorn holen und hinbringen
  if (s.schiff.ziel) return unterwegs(s, o);
  if (anBord(s, soll)) return fahre(s, o, nach);
  return s.schiff.ort === HEIMAT ? belade(s, o, soll) : fahre(s, o, HEIMAT, 'Erst Holz holen, das gibt es auf Tannhorn. Tipp aufs Schiff.');
}
function versorge(s, o, insel, kosten) { // fehlende Ware für einen Bau auf einer Insel
  const lager = s.inseln[insel].lager;
  if (lager.holz + 1e-6 < kosten.holz) {
    if (s.schiff.ort !== insel || !s.schiff.ladung.holz) return bringe(s, o, insel, { holz: 10, fisch: 1 });
    return o.blatt?.art === 'laden' ? hinweis('Alles, was du hier brauchst, kommt an Land.', 'allesraus') : ladeblatt(s, o, 'Das Holz ist noch an Bord.');
  }
  if (insel === 'witthall' && !steht(s, insel, 'steinbruch')) return baue(s, o, BAU.steinbruch);
  if (!o.blatt && o.tempo && o.ansicht !== insel) return gehe(o, insel);
  return warte(o, `Der Steinbruch liefert schon: ${Math.floor(lager.stein + 1e-6)} von ${kosten.stein} Stein.`, 'gut:stein', true);
}
function baue(s, o, x) { // Bauplatz antippen, Gebäude wählen
  const insel = x.insel, i = s.inseln[insel], kosten = D.GEBAEUDE[x.typ].kosten, frei = x.plaetze.find((n) => !i.plaetze[n]), b = o.blatt;
  if (b?.art === 'platz' && b.insel === insel) {
    if (M.baubar(s, insel, b.n, x.typ).ok) return hinweis(x.wahl, `baue:${b.n}:${x.typ}`);
    if (frei === undefined && x.plaetze.includes(b.n)) return hinweis('Abreißen kostet nichts, das Material kommt zurück.', `abriss:${b.n}`);
  }
  const arm = !M.reicht(i.lager, kosten);
  if (arm && insel !== HEIMAT && frei !== undefined) return versorge(s, o, insel, kosten);
  if (b) return schliessen;
  if (o.ansicht !== insel) return gehe(o, insel);
  if (frei === undefined) return hinweis(`Kein Platz mehr für ${x.wen}. Reiß dafür etwas ab.`, `platz:${x.plaetze[0]}`);
  if (arm) return warte(o, steht(s, insel, 'holzfaeller') ? 'Dafür fehlt noch Holz. Der Holzfäller ist schon dabei.' : 'Dafür fehlt Holz. Warte kurz, das Meer schwemmt welches an.', 'gut:holz');
  return hinweis(x.satz, `platz:${frei}`);
}

// ---------- Die Schritte ----------
// plaetze: Reihenfolge, in der freie Bauplätze vorgeschlagen werden
const BAU = {
  fischerei: { insel: HEIMAT, typ: 'fischerei', wen: 'die Fischerei', plaetze: [0, 1],
    satz: 'Vier Leute, alle hungrig. Tipp auf den freien Platz am Hafen.', wahl: 'Nimm die Fischerei. Rechts steht, was sie kostet.' },
  holzfaeller: { insel: HEIMAT, typ: 'holzfaeller', wen: 'den Holzfäller', plaetze: [3, 4, 2, 5, 6, 7, 8, 9, 10, 11, 12],
    satz: 'Jetzt Holz. Weiter unten trägt es sich kürzer.', wahl: 'Den Holzfäller. Darunter steht, wie weit es zum Hafen ist.' },
  haus: { insel: HEIMAT, typ: 'haus', wen: 'ein Haus', plaetze: [2, 5, 4, 3, 6, 7, 8, 9, 10, 11, 12, 1, 0],
    satz: 'Alle vier haben zu tun. Für mehr Hände brauchst du ein Haus.', wahl: 'Ein Wohnhaus. Leute ziehen ein, solange es Fisch gibt.' },
  steinbruch: { insel: 'witthall', typ: 'steinbruch', wen: 'den Steinbruch', plaetze: [3, 4, 2, 5, 6, 7, 8, 9, 10, 11, 12],
    satz: 'Hier wächst kein Baum. Gut, dass du Holz dabeihast.', wahl: 'Den Steinbruch. Den gibt es nur auf Witthall.' },
  schaeferei: { insel: 'witthall', typ: 'schaeferei', wen: 'die Schäferei', plaetze: [7, 8, 11, 6, 9, 10, 12],
    satz: 'Ein Stall braucht Holz und Stein. Schafe mögen es weit oben.', wahl: 'Die Schäferei. Freie Plätze daneben sind ihre Weide.' },
  kornfeld: { insel: 'halmerau', typ: 'kornfeld', wen: 'das Kornfeld', plaetze: [3, 4, 2, 5, 7, 8, 6, 9],
    satz: 'Schwerer Boden, gutes Korn. Such dem Feld einen Platz.', wahl: 'Das Kornfeld. Im Winter ruht es, also Vorrat anlegen.' },
};
// Bevor Gesche einen Abriss empfiehlt, prüft sie auch alle zusätzlichen Plätze.
for (const x of Object.values(BAU)) D.PLAETZE.forEach(([e], n) => {
  if (!x.plaetze.includes(n) && D.GEBAEUDE[x.typ].stufen.includes(e)) x.plaetze.push(n);
});
const bauschritt = (typ, titel, mehr) => ({ titel, mehr, fertig: (s) => steht(s, BAU[typ].insel, typ), zeig: (s, o) => baue(s, o, BAU[typ]) });
const gruende = (s, o, insel) => {
  if (s.schiff.ort !== insel || !M.reicht(s.schiff.ladung, D.KOSTEN.siedeln)) return bringe(s, o, insel, FRACHT[insel]);
  return o.ansicht === insel && !o.blatt ? hinweis(`Zehn Holz, und ${name(insel)} gehört dazu.`, 'siedle') : gehe(o, insel, o.ansicht === 'karte' ? 'Angekommen. Tipp auf die Insel.' : '');
};

export const KAPITEL = {
  1: { schritte: [
    { titel: 'Insel öffnen', fertig: (s) => s.lehre.offen, zeig: (s, o) => gehe(o, HEIMAT, o.ansicht === 'karte' ? 'Das da oben ist Tannhorn. Tipp drauf.' : ''),
      mehr: 'Tippe eine Insel an, um dort zu bauen. Ziehe die Karte mit einem Finger und zoome mit zwei Fingern. „Alle“ zeigt wieder alle drei Inseln.' },
    bauschritt('fischerei', 'Fischerei bauen', 'Pluszeichen zeigen freie Bauplätze. Eine Fischerei geht nur unten am Hafen, denn sie braucht Wasser.'),
    bauschritt('holzfaeller', 'Holzfäller bauen', 'Jede Ware wird zu Fuß zum Hafen getragen. Je höher der Betrieb steht, desto länger dauert das.'),
    bauschritt('haus', 'Wohnhaus bauen', 'Fischerei und Holzfäller brauchen je zwei Leute. Mit dem Wohnhaus kommen vier dazu, genug für zwei weitere Betriebe.'),
    { titel: 'Holz sammeln', fertig: (s) => vorrat(s, 'holz') >= HOLZ_ZIEL, zeig: (s, o) => holzSammeln(s, o, HOLZ_ZIEL),
      mehr: `Oben stehen die Waren der Insel. Ein Pfeil nach oben heißt, der Vorrat wächst. Für die erste Überfahrt brauchst du ${HOLZ_ZIEL} Holz.` },
  ], schluss: (s) => s.inseln.witthall.besiedelt, // wer schon übersetzt, braucht das Kapitel nicht mehr
  ende: { titel: 'Tannhorn läuft', text: ['Fisch, Holz und ein Dach über dem Kopf. Mehr gibt die Insel nicht her, der Stein liegt drüben auf Witthall.', 'Zeit für die erste Überfahrt.'], weiter: 'Weiter zu Kapitel 2' } },

  2: { schritte: [
    { titel: 'Schiff beladen', fertig: (s) => s.inseln.witthall.besiedelt || [s.schiff.ort, s.schiff.ziel].includes('witthall') || anBord(s, FRACHT.witthall), zeig: (s, o) => bringe(s, o, 'witthall', FRACHT.witthall),
      mehr: 'Ins Schiff passen 24 Einheiten, jeder Tipp bewegt 5. Auf Witthall kostet das Kontor 10 Holz und der Steinbruch 8. Beides musst du mitbringen.' },
    { titel: 'Nach Witthall segeln', fertig: (s) => s.inseln.witthall.besiedelt || s.schiff.ort === 'witthall', zeig: (s, o) => fahre(s, o, 'witthall'),
      mehr: 'Auf der Seekarte tippst du erst das Schiff an, dann das Ziel. Am Ziel steht, wie lange es dauert und wie der Wind steht.' },
    { titel: 'Kontor gründen', fertig: (s) => s.inseln.witthall.besiedelt, zeig: (s, o) => gruende(s, o, 'witthall'),
      mehr: 'Eine neue Insel kostet 10 Holz von Bord. Der Rest der Ladung kommt gleich an Land.' },
    bauschritt('steinbruch', 'Steinbruch bauen', 'Jede Insel gibt nur bestimmte Waren her. Stein gibt es auf Witthall, dafür kein Holz.'),
    { titel: 'Heimfahren', fertig: (s) => s.schiff.ort === HEIMAT, zeig: (s, o) => fahre(s, o, HEIMAT, 'Jetzt heim, neues Holz holen. Tipp aufs Schiff.'),
      mehr: 'Gegen den Wind muss das Schiff kreuzen und braucht viel länger als mit ihm. Der Pfeil oben rechts zeigt, wohin der Wind weht.' },
  ], ende: { titel: 'Zwei Küsten', text: ['Hin mit dem Wind, zurück dagegen: Den Unterschied hast du gemerkt. Er entscheidet später, wie herum das Schiff am besten fährt.', 'Ab jetzt laufen die Jahreszeiten. Der Wind dreht, und irgendwann wird es Winter.'], weiter: 'Weiter zu Kapitel 3' } },

  3: { schritte: [
    bauschritt('schaeferei', 'Schäferei bauen', 'Die Schäferei steht auf Witthall, am Oberhang oder Gipfel. Sie kostet 6 Holz und 4 Stein, also Ware von zwei Inseln.'),
    { titel: 'Halmerau besiedeln', probe: 'Jetzt Halmerau. Das kannst du schon, ich schau nur zu.', fertig: (s) => s.inseln.halmerau.besiedelt, zeig: (s, o) => gruende(s, o, 'halmerau'),
      mehr: 'Es geht wie bei Witthall: vor Tannhorn beladen, hinsegeln, Kontor gründen. Nimm 15 Holz mit, 10 fürs Kontor und 5 fürs Kornfeld, dazu etwas Fisch. Kommst du nicht weiter, zeige ich es dir nach einer halben Minute.' },
    bauschritt('kornfeld', 'Kornfeld bauen', 'Korn wächst nur auf Halmerau und nur bis zum Winter. Später backt die Bäckerei daraus Brot.'),
    { titel: 'Fahrplan starten', fertig: (s) => s.schiff.auto, mehr: 'Mit Fahrplan fährt das Schiff von allein im Kreis. „Holt“ heißt, hier wird geladen. „Bringt“ heißt, hier wird abgeladen. Der Vorschlag passt für den Anfang.',
      zeig: (s, o) => {
        if (o.blatt?.art === 'fahrplan') return hinweis('Der Vorschlag taugt für den Anfang. Unten geht es los.', 'auto');
        if (o.blatt) return schliessen;
        if (o.ansicht !== 'karte') return hinweis('Schluss mit Schleppen. Tipp unten auf „Alle“.', 'geh:karte');
        return o.zielwahl ? gehe(o, HEIMAT) : hinweis('Das Schiff kann auch allein fahren. Tipp auf Fahrplan.', 'fahrplan');
      } },
  ], ende: { titel: 'Drei Küsten', text: ['Das Schiff fährt, die Inseln versorgen sich. Jetzt kommst du ohne mich zurecht.', 'Zwei Dinge noch: Nach Halmerau bringt das Schiff nur etwas Fisch, bau dort bald eine eigene Fischerei. Und was als Nächstes ansteht, steht immer unten in der Leiste.'], weiter: 'Weiterspielen' } },
};

// Liefert null ohne Führung, { fertig: true } am Kapitelende, sonst { kapitel, nr, von, titel, mehr, probe, satz, ziel, warten }.
// Bei einem Schritt mit probe zeigt Gesche erst dann etwas, wenn o.hilfe gesetzt ist.
export function lehre(s, o) {
  const k = KAPITEL[s.lehre?.kapitel];
  if (!k) return null;
  const n = k.schluss?.(s) ? -1 : k.schritte.findIndex((x) => !x.fertig(s));
  if (n < 0) return { fertig: true };
  const x = k.schritte[n], h = x.zeig(s, { blatt: null, tempo: 1, zielwahl: false, ...o });
  return { kapitel: s.lehre.kapitel, nr: n + 1, von: k.schritte.length, titel: x.titel, mehr: x.mehr, probe: !!x.probe, ...h, ...(x.probe && !o.hilfe ? { satz: o.blatt ? '' : x.probe, ziel: '' } : {}) };
}
