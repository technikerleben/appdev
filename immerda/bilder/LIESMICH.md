# Platzhalter durch eigene Bilder ersetzen

1. Bild in diesen Ordner legen, am besten als WebP.
2. In `../js/bilder.js` unter dem Schlüssel aus den Tabellen eintragen, zum Beispiel `'figur/gerda': 'bilder/gerda.webp',`.

Jedes Bild lässt sich einzeln tauschen. Was nicht eingetragen ist, bleibt Platzhalter.

- **Raumbilder** füllen die ganze Bühne. Position ist der Abstand von links und oben in denselben Pixeln. Für scharfe Bilder in doppelter Größe erzeugen.
- **Figuren und Dinge** brauchen einen durchsichtigen Hintergrund. Sie werden in ihr Feld eingepasst und stehen unten mittig.
- **Schon auf dem Raumbild zu sehen?** Dann beim Ding `''` eintragen. Es bleibt anklickbar, wird aber nicht noch einmal gezeichnet. Was verschwinden oder sich verändern kann, braucht ein eigenes Bild oder bleibt Platzhalter.
- **Nur für ein Zimmer?** Schlüssel mit dem Zimmer davor, zum Beispiel `kueche/t_flur`. Er gilt vor `ding/t_flur`.
- **Flächen für Schrift** (Kalender, Zettel, Packungen) im Bild leer lassen. Das Spiel beschriftet sie (`AUFDRUCK` in `../js/kunst.js`).
- **Zwei Zustände:** `ding/mammut2` zeigt Herbert, nachdem er aufgestanden ist (`ZUSTAND` in `../js/kunst.js`).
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
| `ding/kork` | Valentin Kork | 880, 458 | 330 × 123 |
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
| `ding/t_flur` | Zum Flur | 10, 80 | 150 × 455 |
| `ding/kalender` | Kalender | 162, 103 | 90 × 118 |
| `ding/kuehl` | Kühlschrank | 140, 248 | 135 × 262 |
| `ding/hochzeit` | Hochzeitsfoto | 258, 83 | 130 × 142 |
| `ding/haken` | Haken | 398, 122 | 145 × 135 |
| `ding/herd` | Topf auf dem Herd | 278, 262 | 170 × 260 |
| `figur/gerda` | Gerda | 580, 178 | 168 × 375 |
| `ding/muehle` | Kaffeemühle | 895, 262 | 80 × 100 |
| `ding/pudding` | Puddingpackung | 757, 277 | 60 × 66 |
| `ding/glas` | Puddingglas | 830, 280 | 55 × 70 |
| `ding/zettel` | Einkaufszettel | 880, 378 | 78 × 90 |

## Herrenzimmer (1893)

Raumbild `raum/herren`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 10, 75 | 150 × 460 |
| `ding/visite` | Visitenkarten | 136, 345 | 128 × 45 |
| `ding/spieluhr` | Spieluhr | 158, 285 | 92 × 62 |
| `ding/kamin` | Kamin mit Findling | 240, 140 | 275 × 370 |
| `figur/leopold` | Leopold | 438, 165 | 229 × 395 |
| `ding/post` | Briefe und Brieföffner | 655, 285 | 100 × 52 |
| `ding/bauplan` | Bauplan | 705, 338 | 90 × 108 |
| `ding/eisschrank` | Eisschrank | 810, 85 | 170 × 450 |

## Wohnzimmer (1977)

Raumbild `raum/wohn`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 15, 75 | 155 × 455 |
| `ding/kleiderleine` | Wäscheleine | 170, 65 | 585 × 165 |
| `ding/plattenspieler` | Plattenspieler | 175, 230 | 170 × 145 |
| `ding/pass` | Ausweis | 355, 325 | 60 × 42 |
| `figur/uwe` | Uwe | 420, 165 | 192 × 395 |
| `ding/halter` | Räucherstäbchen | 610, 300 | 80 × 100 |
| `ding/muesli` | Kommunenmüsli | 725, 293 | 78 × 110 |
| `ding/katze1` | Katze | 790, 92 | 85 × 66 |
| `ding/katze2` | Katze | 850, 318 | 75 × 105 |
| `ding/katze3` | Katze | 215, 180 | 66 × 52 |
| `ding/katze4` | Katze | 215, 498 | 95 × 94 |
| `ding/katze5` | Katze | 625, 445 | 80 × 56 |
| `ding/katze6` | Katze | 893, 68 | 58 × 84 |
| `ding/katze7` | Katze | 730, 505 | 100 × 89 |

## Musikzimmer (1926)

Raumbild `raum/musik`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 10, 100 | 155 × 430 |
| `ding/triangel` | Triangel | 183, 75 | 72 × 92 |
| `ding/zauberkasten` | Verschwindekabinett | 165, 178 | 158 × 345 |
| `ding/autogramm` | Autogrammkarte | 320, 85 | 160 × 170 |
| `ding/grammophon` | Grammophon | 330, 228 | 200 × 290 |
| `figur/lola` | Lola Lametta | 508, 143 | 204 × 400 |
| `ding/fackel` | Bühnenfackel | 810, 0 | 60 × 165 |
| `ding/koffer` | Koffer | 740, 330 | 235 × 205 |

## Kinderzimmer (1989)

Raumbild `raum/kind`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 10, 80 | 145 × 455 |
| `ding/flieger` | Papierflieger | 148, 108 | 120 × 60 |
| `ding/klassenfoto` | Klassenfoto | 290, 78 | 175 × 170 |
| `ding/computer` | Heimcomputer | 300, 262 | 200 × 140 |
| `figur/nils` | Nils | 470, 268 | 148 × 300 |
| `ding/lexikon` | Lexikon der Erfindungen | 615, 335 | 120 × 72 |
| `ding/sofortbild` | Sofortbild | 838, 112 | 90 × 100 |

## Draußen (vor 16.000 Jahren)

Raumbild `raum/draussen`, 1200 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Tür zum Flur | 15, 140 | 165 × 320 |
| `ding/stuhl` | Klappstuhl | 155, 325 | 145 × 135 |
| `ding/findling` | Findling | 205, 210 | 315 × 200 |
| `ding/mammut` | Herbert | 580, 180 | 420 × 320 |
| `ding/ball` | Ball | 640, 495 | 70 × 60 |
| `ding/loch` | Tortenform und Eisloch | 310, 400 | 260 × 85 |
| `ding/eiswand` | Eis | 1010, 130 | 190 × 290 |
| `ding/kraftfeld` | Unsichtbare Wand | 945, 90 | 60 × 430 |

## Labor (2061)

Raumbild `raum/labor`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 15, 95 | 155 × 430 |
| `ding/fenster` | Fenster | 150, 90 | 230 × 200 |
| `ding/bohrkerne` | Eisbohrkerne | 145, 312 | 188 × 185 |
| `ding/geraet` | Wasservergleicher | 340, 150 | 245 × 345 |
| `figur/ilvy` | Dr. Ilvy | 600, 165 | 151 × 395 |
| `ding/leerbild` | Foto | 830, 180 | 150 × 165 |

## Hausmeisterkammer (keine Zeit)

Raumbild `raum/kammer`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 10, 100 | 150 × 430 |
| `ding/mantel` | Mantel | 140, 175 | 115 × 275 |
| `ding/tagebuch` | Tagebuch | 285, 315 | 150 × 85 |
| `ding/glocke` | Dienstglocke | 630, 278 | 100 × 110 |
| `ding/schluesselbrett` | Schlüsselbrett | 820, 98 | 145 × 112 |

`ding/t_flur` gilt für alle Zimmer zugleich.
