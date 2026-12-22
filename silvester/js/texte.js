// Alle Texte des Spiels an einem Ort: Sprechertexte, gesprochene Zeilen, Gegenstände.
// Aufnahmen liegen in assets/audio/stimmen/<id>.mp3. Derzeit spricht die Gerätestimme.
// Audio-Tags in eckigen Klammern (englisch) sind für ElevenLabs v3 und werden im Spiel nicht angezeigt.

// ================= Sprechertexte =================
export const NAMES = { funki: 'Funki', pk: 'Pumpernickel', me: '' };
export const LINES = {
  // --- Intro ---
  intro_1: ['funki', '[excited] Hallo! Ich bin Funki, der kleinste Funke vom großen Feuerwerk!'],
  intro_2: ['funki', '[whispers] Die Weihnachtswichtel waren hier! Sie haben unser Steuerpult sabotiert.'],
  pult_fehlt: [
    'funki',
    'Schau mal! Wir brauchen die Sicherung und den Schlüssel. Und die Hebel, Zahlen und Buchstaben müssen wieder stimmen.',
  ],
  zurueck: ['funki', 'Da bist du ja wieder! Schnell, die Zeit läuft!'],
  leerlauf: ['funki', '[whispers] Psst! Wenn du nicht weiterweißt: Tipp mich an. Ich helfe dir!'],

  intro_3: ['funki', 'Um Mitternacht soll das Feuerwerk starten. Hilfst du mir?'],
  intro_4: ['funki', 'Wenn du nicht weiterweißt, tipp mich oben rechts an. Ich helfe dir!'],
  pk_frage: ['funki', 'Pumpernickel! Gibst du uns bitte den Schlüssel zurück?'],
  jetzt: ['funki', '[shouts] Jetzt! Drück den roten Knopf!'],
  // --- Unterwegs ---
  schuppen_dunkel: ['funki', '[nervous] Hu, ist das dunkel hier. Hast du etwas zum Leuchten?'],
  kater_schlaeft: ['funki', 'Brummel schläft auf der Sicherung! Schau mal, sein Ohr zuckt. Ob er spielen möchte?'],
  kater_weg: ['funki', '[laughs] Da flitzt er seinem Spielzeug hinterher! Und da liegt die Sicherung!'],
  kater_rascheln: ['funki', '[giggles] Brummel denkt wohl, in der Schachtel sind Leckerlis! Da liegt die Sicherung!'],
  polaroid: ['funki', 'Ein Foto von den Wichteln! Guck mal genau hinter sie – wie stehen da die Hebel?'],
  wimmelbild: [
    'funki',
    'Lauter Glücksbringer! Zähl mal, wie viele Schornsteinfeger, Kleeblätter, Hufeisen und Schweinchen du findest.',
  ],
  zettel: ['funki', 'Stern, Mond, Herz, Blume. Wo hast du solche Raketen schon gesehen?'],
  fernglas_raketen: ['funki', 'Da sind die Raketen! Unter jeder steht ein Buchstabe.'],
  muetze: ['funki', '[excited] Da! Eine Wichtelmütze! Der kleine Wichtel rennt zur großen Tanne am Waldrand!'],

  // --- Fortschritt am Pult ---
  ok_sicherung: ['funki', '[happy] Die Sicherung sitzt! Das Pult summt schon.'],
  ok_hebel: ['funki', 'Klack, klack, klack! Die Hebel stehen richtig!'],
  ok_code: ['funki', '[happy] Der Code stimmt! Gut gezählt!'],
  ok_buchstaben: ['funki', 'P, E, N, G – PENG! [giggles] Die Wichtel haben echt einen komischen Humor.'],
  ok_schluessel: ['funki', 'Der Schlüssel passt! Klick!'],
  noch_vier: ['funki', 'Noch vier Sachen!'],
  noch_drei: ['funki', 'Noch drei!'],
  noch_zwei: ['funki', 'Noch zwei! Wir schaffen das!'],
  noch_eins: ['funki', '[excited] Nur noch eins!'],
  falsch: ['funki', "Hmm, das war's noch nicht. Schau nochmal genau hin!"],
  alles_bereit: ['funki', '[happy] Alles repariert! Drück den roten Knopf, dann zählen wir gemeinsam runter!'],
  countdown: ['funki', '[excited] Alles bereit? Dann zählen wir zusammen runter!'],
  finale: ['funki', '[happy] Frohes neues Jahr! Das hast du super gemacht!'],

  // --- Pumpernickel ---
  pk_1: ['pk', '[giggles] Hihi, ihr sucht den Schlüssel, was? Den geb ich nicht her!'],
  pk_2: ['pk', '[pouting] Die anderen durften Kracher haben. Ich hab gar nichts, was richtig knallt!'],
  pk_wer: ['pk', 'Ich bin Pumpernickel! Der beste Wichtel der Welt. [clears throat] Und der kleinste.'],
  pk_tschuess: ['pk', 'Tschühüss! Hihi!'],
  pk_nein: ['pk', '[scoffs] Pah! Das knallt doch nicht!'],
  pk_3: ['pk', '[excited] Knallerbsen! Ich nehme nur ein paar. Die Schachtel behaltet ihr. Hier ist der Schlüssel!'],
  pk_4: ['pk', '[cheerfully] Frohes neues Jahr! Ich zeige den anderen meinen Schatz!'],
  pk_danach: ['pk', 'Peng! Peng! Hihi! Das ist das beste Silvester aller Zeiten!'],

  // --- Kleine Extras ---
  hut: ['funki', '[giggles] Der Partyhut steht dir super! Jetzt bist du bereit für Silvester.'],
  nicht_alles: [
    'funki',
    '[giggles] Übrigens: Nicht alles, was du findest, brauchst du auch für das Feuerwerk. Manches ist einfach nur für die Silvesterparty!',
  ],
  orakel: ['funki', 'Was siehst du im Wachs? Ein Wichtel? [giggles] Na, das ist ja eine Überraschung.'],

  // --- Tipps (3 Stufen je Rätsel, Stufe 3 verrät die Lösung) ---
  tipp_sicherung_1: ['funki', 'Im Schuppen ist die Ersatzsicherung. Wie könntest du Brummel zum Spielen einladen?'],
  tipp_sicherung_2: [
    'funki',
    'Brummel liebt bunte Bänder. Was kannst du an ein Band knoten, damit es über den Boden hüpft?',
  ],
  tipp_sicherung_3: [
    'funki',
    'Hol den Korken vom Regal im Bauwagen und die Luftschlange von der Werkbank im hellen Schuppen. Tippe im Inventar beide nacheinander an. Gib Brummel das Spielzeug.',
  ],
  tipp_hebel_1: ['funki', 'Die Hebel stehen falsch. Hat vielleicht jemand ein Foto gemacht, wie sie vorher standen?'],
  tipp_hebel_2: ['funki', 'Hinter dem Ofen klemmt ein Foto. Gibt es im Schuppen etwas Langes aus Metall?'],
  tipp_hebel_3: [
    'funki',
    'Im Schuppen hängt eine Kaminzange. Hol damit das Foto hinter dem Ofen hervor. Jeder Hebel hat drei Stellungen. Sie müssen oben, unten, oben stehen.',
  ],
  tipp_code_1: [
    'funki',
    'Über den großen Tasten sind Glücksbringer. Irgendwo gibt es ein Bild mit ganz vielen Glücksbringern.',
  ],
  tipp_code_2: ['funki', 'Leuchte mit der Taschenlampe in die Höhle unter der großen Tanne.'],
  tipp_code_3: [
    'funki',
    'Zähl die Glücksbringer auf dem Bild: 3 Schornsteinfeger, 5 Kleeblätter, 2 Hufeisen, 4 Schweinchen. Stelle diese Zahlen mit den vier Tasten ein.',
  ],
  tipp_buchstaben_1: ['funki', 'Auf dem Zettel und draußen auf dem Feld gibt es etwas, das gleich aussieht.'],
  tipp_buchstaben_2: [
    'funki',
    'Schau mit dem Fernglas durchs Fenster. Welcher Buchstabe steht unter dem Stern? Folge den Pfeilen auf dem Zettel.',
  ],
  tipp_buchstaben_3: ['funki', 'Drück die Buchstaben in dieser Reihenfolge: P, E, N, G.'],
  tipp_schluessel_1: ['funki', 'Ein Wichtel hat den Schlüssel. Aber wo versteckt er sich?'],
  tipp_schluessel_2: ['funki', 'Schau mal mit dem Fernglas aufs Feld. Da guckt doch eine Mütze raus!'],
  tipp_schluessel_3: [
    'funki',
    'Such mit dem Fernglas rechts neben dem Stern die rote Mütze. Öffne die Holzkiste im Bauwagen und gib Pumpernickel im Wald die Knallerbsen.',
  ],
  tipp_knopf: ['funki', 'Alles ist bereit! Geh zum Pult und drück den großen roten Knopf!'],
};

// ================= Gegenstände =================
// img = Dateiname in assets/img/objekte (ohne Endung)
export const ITEMS = {
  spielzeug: {
    name: 'Katzenspielzeug',
    emoji: '🧶',
    img: 'item_luftschlange',
    look: 'Ein Korken am bunten Band. Wenn ich daran ziehe, hüpft er wie eine kleine Maus!',
  },
  knallerbsen: {
    name: 'Knallerbsen',
    emoji: '💥',
    img: 'item_knallerbsen',
    look: 'Eine Schachtel Knallerbsen. Wenn man sie auf den Boden wirft, machen sie PENG!',
  },
  taschenlampe: {
    name: 'Taschenlampe',
    emoji: '🔦',
    img: 'item_taschenlampe',
    look: 'Eine gelbe Taschenlampe. Sie leuchtet hell. Gut für dunkle Ecken.',
  },
  fernglas: {
    name: 'Fernglas',
    emoji: '🔭',
    img: 'item_fernglas',
    look: 'Ein altes Fernglas. Damit kann man ganz weit gucken.',
  },
  luftschlange: {
    name: 'Luftschlange',
    emoji: '🎏',
    img: 'item_luftschlange',
    look: 'Eine lange Luftschlange. Da könnte ich etwas Leichtes dranbinden.',
  },
  zange: {
    name: 'Kaminzange',
    emoji: '🥢',
    img: 'item_zange',
    look: 'Eine lange Zange aus Metall. Damit holt man Sachen aus heißen Ecken, ohne sich die Finger zu verbrennen.',
  },
  polaroid: { name: 'Wichtel-Foto', emoji: '📸', img: 'polaroid', pic: 'raetsel_polaroid', line: 'polaroid' },
  wimmelbild: {
    name: 'Glücksbringer-Bild',
    emoji: '🍀',
    img: 'wimmelbild',
    pic: 'raetsel_wimmelbild',
    line: 'wimmelbild',
  },
  zettel: { name: 'Zettel', emoji: '📜', img: 'zettel', pic: 'raetsel_zettel', line: 'zettel' },
  sicherung: {
    name: 'Sicherung',
    emoji: '🔌',
    img: 'item_sicherung',
    look: 'Die Hauptsicherung! Die gehört ins Steuerpult.',
  },
  schluessel: {
    name: 'Zündschlüssel',
    emoji: '🗝️',
    img: 'item_schluessel',
    look: 'Der Zündschlüssel mit dem roten Stern. Der passt ins Schloss am Pult.',
  },
  partyhut: {
    name: 'Partyhut',
    emoji: '🥳',
    img: 'item_partyhut',
    look: 'Ein glitzernder Partyhut. Steht mir bestimmt super. Hilft aber nicht beim Feuerwerk.',
  },
  korken: {
    name: 'Sektkorken',
    emoji: '🍾',
    img: 'item_korken',
    look: 'Ein Sektkorken. Leicht und rund. Wenn ich ihn an ein Band binde, kann er hüpfen.',
  },
  wachsgiessen: {
    name: 'Wachsgieß-Set',
    emoji: '🕯️',
    img: 'item_wachsgiessen',
    look: 'Ein Löffel mit buntem Wachs. Damit kann man in die Zukunft gucken. Sagt man.',
  },
  kalender: {
    name: 'Kalender 2026',
    emoji: '📅',
    img: 'item_kalender',
    look: 'Ein Kalender von 2026. Abgelaufen. Ganz knapp.',
  },
  konfetti: {
    name: 'Konfetti',
    emoji: '🎊',
    img: 'item_konfetti',
    look: 'Eine Tüte Konfetti. Das werfen wir, wenn alles geklappt hat!',
  },
};
