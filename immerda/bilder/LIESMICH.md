# Platzhalter durch eigene Bilder ersetzen

1. Bild in diesen Ordner legen, am besten als WebP.
2. In `../js/bilder.js` unter dem Schlüssel aus den Tabellen eintragen, zum Beispiel `'figur/gerda': 'bilder/gerda.webp',`.

Jedes Bild lässt sich einzeln tauschen. Was nicht eingetragen ist, bleibt Platzhalter.

- **Raumbilder** füllen die ganze Bühne. Position ist der Abstand von links und oben in denselben Pixeln. Für scharfe Bilder in doppelter Größe erzeugen.
- **Figuren und Dinge** brauchen einen durchsichtigen Hintergrund. Sie werden in ihr Feld eingepasst und stehen unten mittig.
- **Schon auf dem Raumbild zu sehen?** Dann beim Ding `''` eintragen. Es bleibt anklickbar, wird aber nicht noch einmal gezeichnet. Was verschwinden oder sich verändern kann, braucht ein eigenes Bild oder bleibt Platzhalter.
- **Nur für ein Zimmer?** Schlüssel mit dem Zimmer davor, zum Beispiel `kueche/t_flur`. Er gilt vor `ding/t_flur`.
- **Flächen für Schrift** (Kalender, Zettel, Packungen) im Bild leer lassen. Das Spiel beschriftet sie (`AUFDRUCK` in `../js/kunst.js`).
- **Kommissarin** heißt `figur/jetzt`. Sie steht in Zimmern mit einem Platz `ich` in `../js/raeume.js`.
- **Köpfe** für Sprechblasen heißen `kopf/name` (Hochformat 3:4): jetzt, kuckuck, mammut, gerda, leopold, uwe, lola, nils, ilvy.
- **Gegenstände** in der Tasche heißen `icon/name` (quadratisch): kurbel (Kurbel), scheibe (Detektivscheibe), kartoffel (Rohe Kartoffel), klinke (Kalte Türklinke), muesli (Kommunenmüsli), glas (Puddingglas), probe (Glas mit Pfützenwasser), eis_k (Eis aus der Küche), eis_h (Eis aus dem Herrenzimmer), eis_d (Eis von draußen), zeiger (Brieföffner), pendel (Pendel), schluessel (Aufziehschlüssel), skizze_o (Skizze: obere Hälften), skizze_u (Skizze: untere Hälften), stab (Triangelstab), fackel (Bühnenfackel), platte (Probeplatte), glocke (Glocke ohne Klöppel), glocke_ok (Korks Dienstglocke), flieger (Papierflieger), ball (Nils’ Ball), handschuh (Roter Topfhandschuh), ideenbrief (Brief der Muse), brief (Brief „Für Uwe“).
- **Stil:** Comic, dicke Tuschelinien, Rasterpunkte im Schatten, alles krumm und windschief.

## Flur (keine Zeit)

Raumbild `raum/flur`, 2600 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/kuckuck` | Kuckucksuhr | 50, 90 | 110 × 190 |
| `ding/t_kueche` | Tür mit Bullauge | 190, 130 | 180 × 330 |
| `ding/aufzug` | Speiseaufzug | 400, 230 | 110 × 140 |
| `ding/t_herren` | Eichentür | 540, 120 | 190 × 340 |
| `ding/tapete` | Tapete, später Tür nach Draußen | 760, 100 | 250 × 360 |
| `ding/standuhr` | Standuhr | 1050, 80 | 130 × 400 |
| `ding/t_wohn` | Tür mit Perlenvorhang | 1240, 130 | 180 × 330 |
| `ding/kork` | Valentin Kork | 900, 480 | 330 × 90 |
| `ding/pfuetze` | Pfütze | 1260, 510 | 170 × 60 |
| `ding/t_musik` | Tür mit Klingelzügen | 1470, 120 | 260 × 340 |
| `ding/t_kind` | Tür mit Aufklebern | 1780, 150 | 170 × 310 |
| `ding/ahnen` | Sechs Bilderrahmen | 1980, 150 | 210 × 230 |
| `ding/t_labor` | Tür ohne Griff | 2220, 120 | 170 × 340 |
| `ding/t_kammer` | Kleine Tür | 2430, 240 | 130 × 220 |

## Küche (Sonntag, 14.9.1958)

Raumbild `raum/kueche`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 34, 100 | 155 × 485 |
| `ding/kalender` | Kalender | 196, 220 | 56 × 102 |
| `ding/kuehl` | Kühlschrank | 206, 346 | 124 × 196 |
| `ding/hochzeit` | Hochzeitsfoto | 280, 172 | 90 × 122 |
| `ding/haken` | Haken | 386, 221 | 122 × 92 |
| `ding/herd` | Topf auf dem Herd | 366, 322 | 134 × 218 |
| `figur/gerda` | Gerda | 616, 170 | 145 × 370 |
| `ding/muehle` | Kaffeemühle | 890, 332 | 80 × 100 |
| `ding/pudding` | Puddingpackung | 763, 318 | 46 × 66 |
| `ding/glas` | Puddingglas | 824, 345 | 55 × 70 |
| `ding/zettel` | Einkaufszettel | 884, 428 | 54 × 50 |

## Herrenzimmer (1893)

Raumbild `raum/herren`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 20, 140 | 130 × 340 |
| `ding/visite` | Visitenkarten | 165, 380 | 85 × 60 |
| `ding/spieluhr` | Spieluhr | 170, 270 | 100 × 100 |
| `ding/kamin` | Kamin mit Findling | 290, 200 | 220 × 290 |
| `figur/leopold` | Leopold | 510, 160 | 190 × 380 |
| `ding/post` | Briefe und Brieföffner | 700, 310 | 120 × 60 |
| `ding/bauplan` | Bauplan | 720, 380 | 130 × 80 |
| `ding/eisschrank` | Eisschrank | 860, 250 | 120 × 240 |

## Wohnzimmer (1977)

Raumbild `raum/wohn`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 20, 150 | 130 × 330 |
| `ding/kleiderleine` | Wäscheleine | 190, 60 | 330 × 100 |
| `ding/plattenspieler` | Plattenspieler | 170, 330 | 150 × 110 |
| `ding/pass` | Ausweis | 335, 400 | 70 × 50 |
| `figur/uwe` | Uwe | 480, 160 | 180 × 380 |
| `ding/halter` | Räucherstäbchen | 690, 310 | 80 × 100 |
| `ding/muesli` | Kommunenmüsli | 790, 310 | 80 × 100 |
| `ding/katze1` | Katze | 545, 85 | 60 × 45 |
| `ding/katze2` | Katze | 920, 180 | 60 × 50 |
| `ding/katze3` | Katze | 180, 285 | 65 × 48 |
| `ding/katze4` | Katze | 395, 500 | 70 × 50 |
| `ding/katze5` | Katze | 880, 510 | 75 × 55 |
| `ding/katze6` | Katze | 420, 225 | 50 × 45 |
| `ding/katze7` | Katze | 710, 480 | 55 × 45 |

## Musikzimmer (1926)

Raumbild `raum/musik`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 20, 150 | 130 × 330 |
| `ding/triangel` | Triangel | 180, 130 | 90 × 90 |
| `ding/zauberkasten` | Verschwindekabinett | 170, 240 | 150 × 260 |
| `ding/autogramm` | Autogrammkarte | 350, 170 | 75 × 95 |
| `ding/grammophon` | Grammophon | 350, 290 | 150 × 190 |
| `figur/lola` | Lola Lametta | 530, 150 | 180 × 390 |
| `ding/fackel` | Bühnenfackel | 735, 170 | 60 × 170 |
| `ding/koffer` | Koffer | 790, 400 | 170 × 120 |

## Kinderzimmer (1989)

Raumbild `raum/kind`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 20, 160 | 130 × 320 |
| `ding/flieger` | Papierflieger | 190, 90 | 120 × 60 |
| `ding/klassenfoto` | Klassenfoto | 340, 130 | 120 × 90 |
| `ding/computer` | Heimcomputer | 330, 290 | 150 × 130 |
| `figur/nils` | Nils | 540, 260 | 150 × 280 |
| `ding/lexikon` | Lexikon der Erfindungen | 720, 350 | 120 × 80 |
| `ding/sofortbild` | Sofortbild | 860, 240 | 90 × 100 |

## Draußen (vor 16.000 Jahren)

Raumbild `raum/draussen`, 1200 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Tür zum Flur | 60, 130 | 140 × 350 |
| `ding/stuhl` | Klappstuhl | 230, 380 | 110 × 130 |
| `ding/findling` | Findling | 370, 320 | 190 × 170 |
| `ding/mammut` | Herbert | 590, 130 | 340 × 370 |
| `ding/ball` | Ball | 640, 490 | 70 × 60 |
| `ding/loch` | Tortenform und Eisloch | 390, 510 | 190 × 75 |
| `ding/eiswand` | Eis | 960, 300 | 110 × 200 |
| `ding/kraftfeld` | Unsichtbare Wand | 1090, 80 | 90 × 430 |

## Labor (2061)

Raumbild `raum/labor`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 20, 140 | 130 × 340 |
| `ding/fenster` | Fenster | 180, 90 | 210 × 150 |
| `ding/bohrkerne` | Eisbohrkerne | 180, 290 | 150 × 200 |
| `ding/geraet` | Wasservergleicher | 360, 270 | 180 × 220 |
| `figur/ilvy` | Dr. Ilvy | 580, 160 | 170 × 380 |
| `ding/leerbild` | Foto | 810, 280 | 90 × 100 |

## Hausmeisterkammer (keine Zeit)

Raumbild `raum/kammer`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 20, 180 | 130 × 300 |
| `ding/mantel` | Mantel | 190, 150 | 130 × 300 |
| `ding/tagebuch` | Tagebuch | 400, 340 | 150 × 80 |
| `ding/glocke` | Dienstglocke | 610, 300 | 100 × 110 |
| `ding/schluesselbrett` | Schlüsselbrett | 760, 160 | 150 × 120 |

`ding/t_flur` gilt für alle Zimmer zugleich.
