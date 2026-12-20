// Alle Texte des Spiels an einem Ort: Sprechertexte, gesprochene Zeilen, Gegenstände.
// Aufnahmen liegen in assets/audio/stimmen/<id>.mp3. Fehlt eine Aufnahme, spricht die Gerätestimme.
// Audio-Tags in eckigen Klammern (englisch) sind für ElevenLabs v3 und werden im Spiel nicht angezeigt.

// ================= Sprechertexte =================
export const NAMES = { funki: 'Funki', pk: 'Pumpernickel', me: '' };
export const LINES = {
  // --- Intro ---
  intro_1: ['funki', '[excited] Hallo! Ich bin Funki, der kleinste Funke vom großen Feuerwerk. Und wir haben ein Problem!'],
  intro_2: ['funki', '[whispers] Die Weihnachtswichtel waren hier. Sie haben am Steuerpult Sachen geklaut und alles verstellt. [sighs] Um Mitternacht soll das Feuerwerk starten. Hilfst du mir? Wenn du nicht weiterweißt, tipp mich oben rechts an.'],
  pult_fehlt: ['funki', 'Schau mal: Die Sicherung fehlt, die Hebel stehen falsch, der Code ist neu, die Buchstaben sind weg – und der Schlüssel!'],
  zurueck: ['funki', 'Da bist du ja wieder! Schnell, die Zeit läuft!'],
  leerlauf: ['funki', '[whispers] Psst! Wenn du nicht weiterweißt: Tipp mich an. Ich helfe dir!'],

  // --- Unterwegs ---
  schuppen_dunkel: ['funki', '[nervous] Hu, ist das dunkel hier. Hast du etwas zum Leuchten?'],
  kater_schlaeft: ['funki', 'Oh nein, Kater Brummel schläft genau auf der Kiste mit der Sicherung. Wie kriegen wir den da runter?'],
  kater_weg: ['funki', '[laughs] Peng! Der ist aber schnell gerannt! Jetzt kommen wir an die Kiste.'],
  polaroid: ['funki', 'Ein Foto von den Wichteln! Guck mal genau hinter sie – wie stehen da die Hebel?'],
  wimmelbild: ['funki', 'Lauter Glücksbringer! Zähl mal, wie viele Schornsteinfeger, Kleeblätter, Hufeisen und Schweinchen du findest.'],
  zettel: ['funki', 'Ein Zettel mit Raketen: Stern, Herz, Mond, Blume. Vielleicht muss man da draußen nachsehen?'],
  fernglas_raketen: ['funki', 'Da sind die Raketen! Unter jeder steht ein Buchstabe.'],
  muetze: ['funki', '[excited] Da! Eine Wichtelmütze! Der kleine Wichtel rennt zur großen Tanne am Waldrand!'],

  brenn: ['funki', '[startled] Papier und ein heißer Ofen? Keine gute Idee! Wir brauchen etwas aus Metall.'],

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
  falsch: ['funki', 'Hmm, das war\'s noch nicht. Schau nochmal genau hin!'],
  alles_bereit: ['funki', '[happy] Alles repariert! Schnell, es ist gleich Mitternacht!'],
  countdown: ['funki', '[solemnly] Zehn, neun, acht, sieben, sechs, fünf, vier, drei, zwei, eins – [shouts] Jetzt drück den roten Knopf!'],
  finale: ['funki', '[happy] Frohes neues Jahr! Das hast du super gemacht!'],

  // --- Pumpernickel ---
  pk_1: ['pk', '[giggles] Hihi, ihr sucht den Schlüssel, was? Den geb ich nicht her!'],
  pk_2: ['pk', '[pouting] Die anderen durften Kracher haben. Ich hab gar nichts, was richtig knallt!'],
  pk_wer: ['pk', 'Ich bin Pumpernickel! Der beste Wichtel der Welt. [clears throat] Und der kleinste.'],
  pk_tschuess: ['pk', 'Tschühüss! Hihi!'],
  pk_nein: ['pk', '[scoffs] Pah! Das knallt doch nicht!'],
  pk_3: ['pk', '[excited] Knallerbsen?! Für mich? Oh, wie toll! Hier, nehmt den doofen Schlüssel.'],
  pk_4: ['pk', '[cheerfully] Frohes neues Jahr! Ich geh jetzt knallen!'],
  pk_danach: ['pk', 'Peng! Peng! Hihi! Das ist das beste Silvester aller Zeiten!'],

  // --- Kleine Extras ---
  hut: ['funki', '[giggles] Der Partyhut steht dir super! Jetzt bist du bereit für Silvester.'],
  nicht_alles: ['funki', '[giggles] Übrigens: Nicht alles, was du findest, brauchst du auch für das Feuerwerk. Manches ist einfach nur für die Silvesterparty!'],
  orakel: ['funki', 'Was siehst du im Wachs? Ein Wichtel? [giggles] Na, das ist ja eine Überraschung.'],

  // --- Tipps (3 Stufen je Rätsel, Stufe 3 verrät die Lösung) ---
  tipp_sicherung_1: ['funki', 'Die Sicherung fehlt. Vielleicht liegt eine Ersatzsicherung im Schuppen?'],
  tipp_sicherung_2: ['funki', 'Im dunklen Schuppen findest du mit der Taschenlampe den Lichtschalter. Kater Brummel liegt auf der Kiste. Katzen erschrecken sich vor lauten Geräuschen.'],
  tipp_sicherung_3: ['funki', 'Oben im Regal im Bauwagen ist eine Schachtel Knallerbsen. Wirf sie im Schuppen vor Brummel. Peng!'],
  tipp_hebel_1: ['funki', 'Die Hebel stehen falsch. Hat vielleicht jemand ein Foto gemacht, wie sie vorher standen?'],
  tipp_hebel_2: ['funki', 'Hinter dem heißen Heizofen klemmt ein Foto! Mit den Fingern geht das nicht, und Papier fängt Feuer. Du brauchst etwas Langes aus Metall.'],
  tipp_hebel_3: ['funki', 'Im Schuppen hängt eine Kaminzange. Hol damit das Foto hinter dem Ofen hervor. Jeder Hebel hat drei Stellungen. Sie müssen oben, unten, oben stehen.'],
  tipp_code_1: ['funki', 'Über den großen Tasten sind Glücksbringer. Irgendwo gibt es ein Bild mit ganz vielen Glücksbringern.'],
  tipp_code_2: ['funki', 'Ganz hinten in der Wichtelhöhle ist es dunkel. Da liegt bestimmt etwas!'],
  tipp_code_3: ['funki', 'Zähl die Glücksbringer auf dem Bild: 3 Schornsteinfeger, 5 Kleeblätter, 2 Hufeisen, 4 Schweinchen. Tippe jede Taste so oft.'],
  tipp_buchstaben_1: ['funki', 'Die Buchstabentasten links haben die Wichtel vertauscht. An der Wand klebt ein Zettel!'],
  tipp_buchstaben_2: ['funki', 'Auf dem Zettel sind Raketen: Stern, Herz, Mond, Blume. Die echten Raketen siehst du mit dem Fernglas durchs Fenster.'],
  tipp_buchstaben_3: ['funki', 'Drück die Buchstaben in dieser Reihenfolge: P, E, N, G.'],
  tipp_schluessel_1: ['funki', 'Ein Wichtel hat den Schlüssel. Aber wo versteckt er sich?'],
  tipp_schluessel_2: ['funki', 'Schau mal mit dem Fernglas aufs Feld. Da guckt doch eine Mütze raus!'],
  tipp_schluessel_3: ['funki', 'Pumpernickel sitzt an der großen Tanne. Gib ihm die Knallerbsen, dann bekommst du den Schlüssel.'],
  tipp_knopf: ['funki', 'Alles ist bereit! Geh zum Pult und drück den großen roten Knopf!'],
};

// Diese Zeilen werden gesprochen: mit Aufnahme, sonst mit der Gerätestimme.
// Die Beschreibungen der Spielfigur („me“) spricht immer die Gerätestimme, weil kleine Kinder noch nicht lesen.
export const VOICED = new Set(Object.keys(LINES));

// ================= Gegenstände =================
// img = Dateiname in assets/img/objekte (ohne Endung)
export const ITEMS = {
  knallerbsen: { name: 'Knallerbsen', emoji: '💥', img: 'item_knallerbsen', look: 'Eine Schachtel Knallerbsen. Wenn man sie auf den Boden wirft, machen sie PENG!' },
  taschenlampe: { name: 'Taschenlampe', emoji: '🔦', img: 'item_taschenlampe', look: 'Eine gelbe Taschenlampe. Sie leuchtet hell. Gut für dunkle Ecken.' },
  fernglas: { name: 'Fernglas', emoji: '🔭', img: 'item_fernglas', look: 'Ein altes Fernglas. Damit kann man ganz weit gucken.' },
  luftschlange: { name: 'Luftschlange', emoji: '🎏', img: 'item_luftschlange', look: 'Eine lange Luftschlange. Wenn man sie ausrollt, ist sie richtig lang.' },
  zange: { name: 'Kaminzange', emoji: '🥢', img: 'item_zange', look: 'Eine lange Zange aus Metall. Damit holt man Sachen aus heißen Ecken, ohne sich die Finger zu verbrennen.' },
  polaroid: { name: 'Wichtel-Foto', emoji: '📸', img: 'polaroid', pic: 'raetsel_polaroid', line: 'polaroid' },
  wimmelbild: { name: 'Glücksbringer-Bild', emoji: '🍀', img: 'wimmelbild', pic: 'raetsel_wimmelbild', line: 'wimmelbild' },
  zettel: { name: 'Raketen-Zettel', emoji: '📜', img: 'zettel', pic: 'raetsel_zettel', line: 'zettel' },
  sicherung: { name: 'Sicherung', emoji: '🔌', img: 'item_sicherung', look: 'Die Hauptsicherung! Die gehört ins Steuerpult.' },
  schluessel: { name: 'Zündschlüssel', emoji: '🗝️', img: 'item_schluessel', look: 'Der Zündschlüssel mit dem roten Stern. Der passt ins Schloss am Pult.' },
  partyhut: { name: 'Partyhut', emoji: '🥳', img: 'item_partyhut', look: 'Ein glitzernder Partyhut. Steht mir bestimmt super. Hilft aber nicht beim Feuerwerk.' },
  korken: { name: 'Sektkorken', emoji: '🍾', img: 'item_korken', look: 'Ein Sektkorken. Der hat schon geknallt. Jetzt ist er im Ruhestand.' },
  wachsgiessen: { name: 'Wachsgieß-Set', emoji: '🕯️', img: 'item_wachsgiessen', look: 'Ein Löffel mit buntem Wachs. Damit kann man in die Zukunft gucken. Sagt man.' },
  kalender: { name: 'Kalender 2026', emoji: '📅', img: 'item_kalender', look: 'Ein Kalender von 2026. Abgelaufen. Ganz knapp.' },
  konfetti: { name: 'Konfetti', emoji: '🎊', img: 'item_konfetti', look: 'Eine Tüte Konfetti. Das werfen wir, wenn alles geklappt hat!' },
};
