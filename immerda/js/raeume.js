// Wo in jedem Raum etwas steht. Maße in Bühnenpixeln, jede Bühne ist 600 hoch.
// [Kennung, Name, x, y, Breite, Höhe, sichtbar?]
export const RAEUME = {
  flur: { breite: 2600, start: 900, dinge: [
    ['kuckuck', 'Kuckucksuhr', 50, 90, 110, 190], ['t_kueche', 'Tür mit Bullauge', 190, 130, 180, 330], ['aufzug', 'Speiseaufzug', 400, 230, 110, 140],
    ['t_herren', 'Eichentür', 540, 120, 190, 340], ['tapete', S => S.f.auf_draussen ? 'Tür nach Draußen' : S.f.tapete ? 'Tür ohne Klinke' : 'Tapete', 760, 100, 250, 360],
    ['standuhr', 'Standuhr', 1050, 80, 130, 400], ['t_wohn', 'Tür mit Perlenvorhang', 1240, 130, 180, 330], ['kork', 'Valentin Kork', 900, 480, 330, 90], ['pfuetze', 'Pfütze', 1260, 510, 170, 60],
    ['t_musik', 'Tür mit Klingelzügen', 1470, 120, 260, 340], ['t_kind', 'Tür mit Aufklebern', 1780, 150, 170, 310],
    ['ahnen', 'Sechs Bilderrahmen', 1980, 150, 210, 230], ['t_labor', 'Tür ohne Griff', 2220, 120, 170, 340], ['t_kammer', 'Kleine Tür', 2430, 240, 130, 220],
  ] },
  // Nach bilder/kueche.webp ausgerichtet. ich: Platz der Kommissarin, sobald ihr Bild eingetragen ist
  kueche: { breite: 1000, ich: [488, 190, 136, 390], dinge: [
    ['t_flur', 'Zum Flur', 34, 100, 155, 485], ['kalender', 'Kalender', 196, 220, 56, 102], ['kuehl', 'Kühlschrank', 206, 346, 124, 196], ['hochzeit', 'Hochzeitsfoto', 280, 172, 90, 122],
    ['haken', 'Haken', 386, 221, 122, 92], ['herd', 'Topf auf dem Herd', 366, 322, 134, 218], ['gerda', 'Gerda', 616, 170, 145, 370],
    ['muehle', 'Kaffeemühle', 890, 332, 80, 100], ['pudding', 'Puddingpackung', 763, 318, 46, 66], ['glas', 'Puddingglas', 824, 345, 55, 70, S => !S.f.glas], ['zettel', 'Einkaufszettel', 884, 428, 54, 50],
  ] },
  herren: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 20, 140, 130, 340], ['visite', 'Visitenkarten', 165, 380, 85, 60], ['spieluhr', 'Spieluhr', 170, 270, 100, 100],
    ['kamin', 'Kamin mit Findling', 290, 200, 220, 290], ['leopold', 'Leopold', 510, 160, 190, 380], ['post', 'Briefe und Brieföffner', 700, 310, 120, 60], ['bauplan', 'Bauplan', 720, 380, 130, 80], ['eisschrank', 'Eisschrank', 860, 250, 120, 240],
  ] },
  wohn: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 20, 150, 130, 330], ['kleiderleine', 'Wäscheleine', 190, 60, 330, 100], ['plattenspieler', 'Plattenspieler', 170, 330, 150, 110], ['pass', 'Ausweis', 335, 400, 70, 50],
    ['uwe', 'Uwe', 480, 160, 180, 380], ['halter', 'Räucherstäbchen', 690, 310, 80, 100], ['muesli', 'Kommunenmüsli', 790, 310, 80, 100],
    ['katze1', 'Katze', 545, 85, 60, 45], ['katze2', 'Katze', 920, 180, 60, 50], ['katze3', 'Katze', 180, 285, 65, 48], ['katze4', 'Katze', 395, 500, 70, 50], ['katze5', 'Katze', 880, 510, 75, 55], ['katze6', 'Katze', 420, 225, 50, 45], ['katze7', 'Katze', 710, 480, 55, 45],
  ] },
  musik: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 20, 150, 130, 330], ['triangel', 'Triangel', 180, 130, 90, 90], ['zauberkasten', 'Verschwindekabinett', 170, 240, 150, 260], ['autogramm', 'Autogrammkarte', 350, 170, 75, 95],
    ['grammophon', 'Grammophon', 350, 290, 150, 190], ['lola', 'Lola Lametta', 530, 150, 180, 390], ['fackel', 'Bühnenfackel', 735, 170, 60, 170, S => !S.f.fackel], ['koffer', 'Koffer', 790, 400, 170, 120],
  ] },
  kind: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 20, 160, 130, 320], ['flieger', 'Papierflieger', 190, 90, 120, 60, S => !S.f.fliegerda], ['klassenfoto', 'Klassenfoto', 340, 130, 120, 90], ['computer', 'Heimcomputer', 330, 290, 150, 130],
    ['nils', 'Nils', 540, 260, 150, 280], ['lexikon', 'Lexikon der Erfindungen', 720, 350, 120, 80], ['sofortbild', 'Sofortbild', 860, 240, 90, 100, S => S.f.foto],
  ] },
  draussen: { breite: 1200, dinge: [
    ['t_flur', 'Tür zum Flur', 60, 130, 140, 350], ['stuhl', 'Klappstuhl', 230, 380, 110, 130], ['findling', 'Findling', 370, 320, 190, 170], ['mammut', 'Herbert', 590, 130, 340, 370],
    ['ball', 'Ball', 640, 490, 70, 60, S => S.f.mammut && !S.f.ball], ['loch', 'Tortenform und Eisloch', 390, 510, 190, 75], ['eiswand', 'Eis', 960, 300, 110, 200], ['kraftfeld', 'Unsichtbare Wand', 1090, 80, 90, 430],
  ] },
  labor: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 20, 140, 130, 340], ['fenster', 'Fenster', 180, 90, 210, 150], ['bohrkerne', 'Eisbohrkerne', 180, 290, 150, 200], ['geraet', 'Wasservergleicher', 360, 270, 180, 220], ['ilvy', 'Dr. Ilvy', 580, 160, 170, 380], ['leerbild', 'Foto', 810, 280, 90, 100],
  ] },
  kammer: { breite: 1000, dinge: [
    ['t_flur', 'Zum Flur', 20, 180, 130, 300], ['mantel', 'Mantel', 190, 150, 130, 300], ['tagebuch', 'Tagebuch', 400, 340, 150, 80], ['glocke', 'Dienstglocke', 610, 300, 100, 110, S => !S.f.glocke], ['schluesselbrett', 'Schlüsselbrett', 760, 160, 150, 120],
  ] },
};
