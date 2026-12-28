// Alle Stellschrauben des Spiels. Hier kann man am leichtesten eingreifen.
export const GUETER = {
  fisch: { name: 'Fisch' }, holz: { name: 'Holz' }, stein: { name: 'Stein' },
  korn: { name: 'Korn' }, brot: { name: 'Brot' }, wolle: { name: 'Wolle' },
};
export const GUT_IDS = Object.keys(GUETER);

export const INSELN = {
  tannhorn: { name: 'Tannhorn', art: 'Waldinsel', kann: ['fisch', 'holz'], karte: [58, 66],
    text: 'Dichter Wald und volle Netze. Kein Stein, kein Acker.' },
  witthall: { name: 'Witthall', art: 'Kreideinsel', kann: ['stein', 'wolle', 'fisch'], karte: [160, 140],
    text: 'Weißer Stein, gute Weiden und Fisch vor den Klippen. Aber kein Baum.' },
  halmerau: { name: 'Halmerau', art: 'Korninsel', kann: ['korn', 'fisch'], karte: [62, 218],
    text: 'Schwerer Boden, goldene Felder. Holz und Stein müssen übers Wasser.' },
};
export const INSEL_IDS = Object.keys(INSELN);

export const STUFEN = ['Hafen', 'Unterhang', 'Oberhang', 'Gipfel'];
// Plätze entlang der vier Wege, vom Kai bis zum Höhenweg. Die IDs 0–12
// bewahren ihre Bedeutung für die Wirtschaft und die bisherigen Spielszenarien.
export const WEGE = [[13,0,1,14], [2,3,4,5,15,16,17], [6,7,8,9,18,19,20], [10,11,21,22,12,23]];
export const PLAETZE = [
  [0,143,415], [0,275,408],
  [1,62,326], [1,126,342], [1,182,304], [1,237,337],
  [2,74,249], [2,137,261], [2,180,212], [2,240,251],
  [3,101,156], [3,148,104], [3,209,127],
  [0,85,388], [0,337,387],
  [1,290,300], [1,353,320], [1,357,253],
  [2,295,216], [2,345,173], [2,299,129],
  [3,190,53], [3,245,73], [3,250,176],
];

// zeit = Arbeitszeit in Sekunden, gibt/nimmt pro Durchgang, leute = Arbeitskräfte
export const GEBAEUDE = {
  haus: { name: 'Wohnhaus', kosten: { holz: 6 }, stufen: [0, 1, 2, 3],
    text: 'Platz für 4 Fischerleute. Sie ziehen ein, solange es Fisch gibt.' },
  fischerei: { name: 'Fischerei', kosten: { holz: 6 }, stufen: [0], braucht: 'fisch',
    zeit: 14, gibt: { fisch: 3 }, leute: 2, text: 'Fängt Fisch, auf jeder Insel. Nur direkt am Wasser.' },
  holzfaeller: { name: 'Holzfäller', kosten: { holz: 4 }, stufen: [1, 2, 3], braucht: 'holz',
    zeit: 16, gibt: { holz: 3 }, leute: 2, text: 'Schlägt Holz und pflanzt nach.' },
  steinbruch: { name: 'Steinbruch', kosten: { holz: 8 }, stufen: [1, 2, 3], braucht: 'stein',
    zeit: 18, gibt: { stein: 3 }, leute: 2, text: 'Bricht Kreidestein aus der Wand.' },
  schaeferei: { name: 'Schäferei', kosten: { holz: 6, stein: 4 }, stufen: [2, 3], braucht: 'wolle',
    zeit: 18, gibt: { wolle: 2 }, leute: 2, text: 'Schafe mögen es weit oben. Gibt Wolle.' },
  kornfeld: { name: 'Kornfeld', kosten: { holz: 5 }, stufen: [1, 2], braucht: 'korn',
    zeit: 16, gibt: { korn: 3 }, leute: 2, winterruhe: true, text: 'Gibt Korn. Im Winter ruht der Acker.' },
  baeckerei: { name: 'Bäckerei', kosten: { holz: 8, stein: 10 }, stufen: [0, 1, 2],
    zeit: 13, nimmt: { korn: 2, holz: 1 }, gibt: { brot: 3 }, leute: 3, meister: true,
    text: 'Backt aus 2 Korn und 1 Holz 3 Brote. Braucht 3 Handwerker.' },
  lager: { name: 'Lagerhaus', kosten: { holz: 8, stein: 6 }, stufen: [0, 1],
    text: 'Platz für 40 weitere Einheiten von jeder Ware. Das Schiff bringt dann auch mehr.' },
  leuchtturm: { name: 'Leuchtturm', kosten: { holz: 50, stein: 50, brot: 30, wolle: 30 }, stufen: [3],
    text: 'Das große Ziel. Braucht 18 Handwerker auf allen Inseln zusammen.' },
};

// Nachbarn: Was auf derselben Höhe direkt daneben steht, hilft. 'frei' = unbebauter Platz
export const NACHBARN = {
  fischerei: { mit: 'lager', plus: 0.25, text: 'Räucherboden im Lagerhaus' },
  holzfaeller: { mit: 'holzfaeller', plus: 0.15, text: 'gemeinsamer Sägeplatz' },
  steinbruch: { mit: 'steinbruch', plus: 0.15, text: 'gemeinsamer Kran' },
  schaeferei: { mit: 'frei', plus: 0.2, text: 'freie Wiese als Weide' },
  kornfeld: { mit: 'haus', plus: 0.15, text: 'Erntehelfer von nebenan' },
  baeckerei: { mit: 'kornfeld', plus: 0.25, text: 'Korn frisch vom Feld' },
};
// Ruf der Insel: Der häufigste Betrieb gibt ihn, ab drei Stück und nur mit Vorsprung
export const RUF = { ab: 3, plus: 0.2, namen: { holzfaeller: 'Holzhafen', steinbruch: 'Steinhafen', schaeferei: 'Wollhafen', kornfeld: 'Kornkammer', baeckerei: 'Backstube' } };

export const KOSTEN = {
  siedeln: { holz: 10 }, aufwerten: { holz: 4, stein: 6 },
  aufzug: { holz: 10, stein: 12 }, meisterei: { holz: 25, stein: 25 },
};
export const HAUS_PLATZ = { 1: 4, 2: 6 };
export const KONTOR_LEUTE = 4;
// Tragezeit zum Hafen in Sekunden: fester Teil, dazu je Höhenstufe zu Fuß oder mit Aufzug
export const TRAGEN = { fest: 2, stufe: 5, aufzug: 1.2 };
export const LAGER_BASIS = 40, LAGER_PLUS = 40;
// Ausbaustufen des Schiffs. tempo teilt die Fahrzeit, kosten = Preis für den Ausbau auf diese Stufe
export const SCHIFFE = [
  { name: 'Kutter', raum: 24, tempo: 1 },
  { name: 'Kogge', raum: 48, tempo: 1, kosten: { holz: 30, stein: 20 } },
  { name: 'Dreimaster', raum: 72, tempo: 1.25, kosten: { holz: 40, stein: 30, wolle: 20 } },
];
// Fahrplan der Hafenmeisterei: So viele Minuten soll der Vorrat jeder Insel mindestens reichen, das geht vor.
// Ist eine andere Richtung um so viele Sekunden kürzer, wendet das Schiff.
export const MEISTEREI = { minuten: 4, wendenAb: 5 };
export const LEUCHTTURM_MEISTER = 18;

// Verbrauch pro Kopf und Minute
export const BEDARF = {
  fischer: { fisch: 0.5 },
  meister: { fisch: 0.25, wolle: 0.2, brot: 0.25 },
  winterholz: 0.25,
};

export const JAHRESZEITEN = ['Frühling', 'Sommer', 'Herbst', 'Winter'];
export const JAHRESZEIT_DAUER = 75;
export const WIND_BASIS = [0.4, 1.7, 3.3, 4.9]; // Richtung, in die der Wind weht

// Rückenwind schiebt etwas, genau gegen den Wind muss das Schiff kreuzen und verliert viel mehr.
// Dadurch ist eine Runde je nach Wind in der einen Richtung schneller als in der anderen.
export const WIND = { schub: 0.25, kreuzen: 1.3 };

// Korn kommt nur dorthin, wo eine Bäckerei steht (siehe abnahme() in modell.js)
export const FAHRPLAN_VORSCHLAG = {
  tannhorn: { fisch: 'holt', holz: 'holt', stein: 'bringt', korn: 'bringt', brot: 'bringt', wolle: 'bringt' },
  witthall: { fisch: 'bringt', holz: 'bringt', stein: 'holt', korn: 'bringt', brot: 'bringt', wolle: 'holt' },
  halmerau: { fisch: 'bringt', holz: 'bringt', stein: 'bringt', korn: 'holt', brot: 'holt', wolle: 'bringt' },
};
