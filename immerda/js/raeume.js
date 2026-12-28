// Wo in jedem Raum etwas steht. Maße in Bühnenpixeln, jede Bühne ist 600 hoch.
// [Kennung, Name, x, y, Breite, Höhe, sichtbar?]
export const RAEUME = {
  // Der Flur hat zwei Seiten wie auf dem Hausplan. Wer sich umdreht, sieht die andere Wand, deshalb steht dort die Kammer links
  flur: { breite: 1700, start: 900, dinge: [
    ['kuckuck', 'Kuckucksuhr', 42, 88, 142, 180], ['t_kueche', 'Tür mit Bullauge', 196, 123, 186, 347], ['aufzug', 'Speiseaufzug', 388, 235, 150, 120],
    ['t_herren', 'Eichentür', 546, 113, 208, 357], ['tapete', S => S.f.auf_draussen ? 'Tür nach Draußen' : S.f.tapete ? 'Tür ohne Klinke' : 'Tapete', 762, 99, 262, 371],
    ['standuhr', 'Standuhr', 1030, 72, 185, 408], ['t_wohn', 'Tür mit Perlenvorhang', 1236, 123, 204, 347], ['kork', 'Valentin Kork', 880, 458, 330, 123], ['pfuetze', 'Pfütze', 1255, 502, 190, 68],
    ['t_musik', 'Tür mit Klingelzügen', 1482, 107, 196, 363],
  ] },
  flur2: { breite: 1300, start: 500, dinge: [
    ['t_kammer', 'Kleine Tür', 95, 215, 163, 255], ['t_labor', 'Tür ohne Griff', 412, 101, 206, 369], ['ahnen', 'Sechs Bilderrahmen', 712, 150, 236, 225], ['t_kind', 'Tür mit Aufklebern', 1035, 121, 190, 349],
  ] },
  // Nach den Raumbildern in bilder/ ausgerichtet.
  kueche: { breite: 1000, dinge: [
    ['durchreiche', 'Mintgrüne Durchreiche', 463, 266, 102, 110],
    ['t_flur', 'Zum Flur', 10, 80, 150, 455], ['kalender', 'Kalender', 162, 103, 90, 118], ['kuehl', 'Kühlschrank', 140, 248, 135, 262], ['hochzeit', 'Hochzeitsfoto', 258, 83, 130, 142],
    ['haken', 'Haken', 398, 122, 145, 135], ['herd', 'Topf auf dem Herd', 278, 262, 170, 260], ['gerda', 'Gerda', 580, 178, 168, 375],
    ['muehle', 'Kaffeemühle', 902, 262, 72, 86], ['pudding', 'Puddingpackung', 757, 277, 60, 66], ['glas', 'Puddingglas', 829, 284, 56, 60, S => !S.f.glas], ['zettel', 'Einkaufszettel', 880, 378, 78, 90],
  ] },
  herren: { breite: 1000, dinge: [
    ['durchreiche', 'Durchreiche aus Eiche', 680, 144, 110, 119],
    ['t_flur', 'Zum Flur', 10, 75, 150, 460], ['kamin', 'Kamin mit Findling', 240, 140, 275, 370], ['spieluhr', 'Spieluhr', 158, 285, 92, 62],
    ['visite', 'Visitenkarten', 136, 345, 128, 45], ['leopold', 'Leopold', 438, 165, 229, 395], ['post', 'Briefe und Brieföffner', 655, 285, 100, 52], ['bauplan', 'Bauplan', 705, 338, 90, 108], ['eisschrank', 'Eisschrank', 810, 85, 170, 450],
  ] },
  wohn: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 15, 75, 155, 455], ['kleiderleine', 'Wäscheleine', 170, 65, 585, 165], ['plattenspieler', 'Plattenspieler', 175, 230, 170, 145], ['pass', 'Ausweis', 355, 325, 60, 42],
    ['uwe', 'Uwe', 420, 165, 192, 395], ['halter', 'Räucherstäbchen', 603, 296, 92, 98], ['muesli', 'Kommunenmüsli', 725, 293, 78, 110],
    ['katze1', 'Katze', 790, 92, 85, 66], ['katze2', 'Katze', 850, 318, 75, 105], ['katze3', 'Katze', 215, 188, 66, 52], ['katze4', 'Katze', 215, 498, 95, 94], ['katze5', 'Katze', 625, 445, 80, 56], ['katze6', 'Katze', 893, 68, 58, 84], ['katze7', 'Katze', 730, 505, 100, 89],
  ] },
  musik: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 10, 100, 155, 430], ['triangel', 'Triangel', 183, 75, 72, 92], ['zauberkasten', 'Verschwindekabinett', 165, 178, 158, 345], ['autogramm', 'Autogrammkarte', 320, 85, 160, 170],
    ['grammophon', 'Grammophon', 330, 228, 200, 290], ['lola', 'Lola Lametta', 508, 143, 204, 400], ['fackel', 'Bühnenfackel', 808, 4, 84, 166, S => !S.f.fackel], ['koffer', 'Koffer', 740, 330, 235, 205],
  ] },
  kind: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 10, 80, 145, 455], ['flieger', 'Papierflieger', 160, 88, 105, 82, S => !S.f.fliegerda], ['klassenfoto', 'Klassenfoto', 290, 78, 175, 170], ['computer', 'Heimcomputer', 300, 262, 200, 140],
    ['nils', 'Nils', 470, 268, 148, 300], ['lexikon', 'Lexikon der Erfindungen', 615, 335, 120, 72], ['sofortbild', 'Sofortbild', 840, 104, 92, 103, S => S.f.foto],
  ] },
  draussen: { breite: 1200, dinge: [
    ['t_flur', 'Tür zum Flur', 15, 140, 165, 320], ['findling', 'Findling', 205, 210, 315, 200], ['stuhl', 'Klappstuhl', 155, 325, 145, 135], ['mammut', 'Herbert', 580, 180, 420, 320],
    ['ball', 'Ball', 928, 456, 66, 48, S => S.f.mammut && !S.f.ball], ['loch', 'Tortenform und Eisloch', 310, 400, 260, 85], ['eiswand', 'Eis', 1010, 130, 190, 290], ['kraftfeld', 'Unsichtbare Wand', 985, 90, 60, 430],
  ] },
  labor: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 15, 95, 155, 430], ['fenster', 'Fenster', 150, 90, 230, 200], ['bohrkerne', 'Eisbohrkerne', 145, 312, 188, 185], ['geraet', 'Wasservergleicher', 340, 150, 245, 345], ['ilvy', 'Dr. Ilvy', 600, 165, 151, 395], ['leerbild', 'Foto', 830, 180, 150, 165],
  ] },
  kammer: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 10, 100, 150, 430], ['mantel', 'Mantel', 140, 175, 115, 275], ['tagebuch', 'Tagebuch', 285, 315, 150, 85], ['glocke', 'Dienstglocke', 636, 268, 84, 108, S => !S.f.glocke], ['schluesselbrett', 'Schlüsselbrett', 820, 98, 145, 112],
  ] },
};
// Welche Bühne gerade zu sehen ist
export const buehne = S => S.raum === 'flur' && S.sued ? 'flur2' : S.raum;
