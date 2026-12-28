# Platzhalter durch eigene Bilder ersetzen

1. Bild in diesen Ordner legen, am besten als WebP.
2. In `../js/bilder.js` unter dem Schlüssel aus den Tabellen eintragen, zum Beispiel `'figur/gerda': 'bilder/gerda.webp',`.

Jedes Bild lässt sich einzeln tauschen. Was nicht eingetragen ist, bleibt Platzhalter.

- **Raumbilder** füllen die ganze Bühne. Position ist der Abstand von links und oben in denselben Pixeln. Für scharfe Bilder in doppelter Größe erzeugen.
- **Figuren und Dinge** brauchen einen durchsichtigen Hintergrund. Sie werden in ihr Feld eingepasst und stehen unten mittig.
- **Schon auf dem Raumbild zu sehen?** Dann beim Ding `''` eintragen. Es bleibt anklickbar, wird aber nicht noch einmal gezeichnet. Was verschwinden oder sich verändern kann, braucht ein eigenes Bild oder bleibt Platzhalter.
- **Nur für ein Zimmer?** Schlüssel mit dem Zimmer davor, zum Beispiel `kueche/t_flur`. Er gilt vor `ding/t_flur`.
- **Flächen für Schrift** (Kalender, Zettel, Packungen) im Bild leer lassen. Das Spiel beschriftet sie (`AUFDRUCK` in `../js/kunst.js`).
- **Zwei Zustände:** `ding/mammut2` zeigt Herbert, nachdem er aufgestanden ist, `ding/kork2` Kork ohne Hausplan, `ding/halter2` das Räucherstäbchen in der Kartoffel (`ZUSTAND` in `../js/kunst.js`).
- **Zusammengesetzt:** Die Tapete besteht aus `teil/t_draussen` (im Spiel gespiegelt, damit die Klinke passt) und `teil/tapete`, die Ahnenwand aus sechsmal `teil/rahmen`, die Skizzen aus `teil/skizze`. `teil/loch_eis` ist das weiße Eis mit dem Handschuh über dem Eisloch, bis es aufgetaut ist.
- **Kommissarin** Beim Ermitteln sieht man alle Räume aus ihrer Sicht. In Sprechblasen erscheint ihr Porträt `kopf/jetzt`. Die Ganzkörperfigur `figur/jetzt` bleibt für die Filme verfügbar.
- **Köpfe** für Sprechblasen heißen `kopf/name` (Hochformat 3:4): jetzt, kuckuck, mammut, gerda, leopold, uwe, lola, nils, ilvy.
- **Gegenstände** in der Tasche heißen `icon/name` (quadratisch): kurbel (Kurbel), scheibe (Detektivscheibe), kartoffel (Rohe Kartoffel), klinke (Kalte Türklinke), muesli (Kommunenmüsli), glas (Puddingglas), probe (Glas mit Pfützenwasser), eis_k (Eis aus der Küche), eis_h (Eis aus dem Herrenzimmer), eis_d (Eis von draußen), zeiger (Brieföffner), pendel (Pendel), schluessel (Aufziehschlüssel), skizze_o (Skizze: obere Hälften), skizze_u (Skizze: untere Hälften), stab (Triangelstab), fackel (Bühnenfackel), platte (Probeplatte), glocke (Glocke ohne Klöppel), glocke_ok (Korks Dienstglocke), flieger (Papierflieger), ball (Nils’ Ball), handschuh (Roter Topfhandschuh), ideenbrief (Brief der Muse), brief (Brief „Für Uwe“).
- **Startbild:** `titel/quer` (3:2) und `titel/hoch` (2:3, für Handys).
- **Hausplan:** `karte/plan` zeigt alle Räume, `karte/wolke1` bis `wolke4` verdecken die unbekannten, dazu `karte/nadel` und `karte/kompass`. Die Lage der Räume steht bei `karte` in `../js/ansichten.js`.
- **Stil:** Papierschnitt-Collage, alles krumm und windschief, Gelb nur für die Kommissarin.

## Flur (keine Zeit)

Raumbilder `raum/flur` und `raum/flur2`. Beide zeigen auf dieselbe Datei von 2600 × 600: links 1700 für die Nordwand, rechts 1300 für die Südwand (`FLURBILD` in `../js/kunst.js`). Die Südwand sieht man nach dem Umdrehen.

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/kuckuck` | Kuckucksuhr | 42, 88 | 142 × 180 |
| `ding/t_kueche` | Tür mit Bullauge | 196, 123 | 186 × 347 |
| `ding/aufzug` | Speiseaufzug | 388, 235 | 150 × 120 |
| `ding/t_herren` | Eichentür | 546, 113 | 208 × 357 |
| `ding/tapete` | Tapete, später Tür nach Draußen | 762, 99 | 262 × 371 |
| `ding/standuhr` | Standuhr | 1030, 72 | 185 × 408 |
| `ding/t_wohn` | Tür mit Perlenvorhang | 1236, 123 | 204 × 347 |
| `ding/kork` | Valentin Kork | 880, 458 | 330 × 123 |
| `ding/pfuetze` | Pfütze | 1255, 502 | 190 × 68 |
| `ding/t_musik` | Tür mit Klingelzügen | 1482, 107 | 196 × 363 |
| `ding/t_kind` | Tür mit Aufklebern (Südwand) | 1035, 121 | 190 × 349 |
| `ding/ahnen` | Sechs Bilderrahmen (Südwand) | 712, 150 | 236 × 225 |
| `ding/t_labor` | Tür ohne Griff (Südwand) | 412, 101 | 206 × 369 |
| `ding/t_kammer` | Kleine Tür (Südwand) | 95, 215 | 163 × 255 |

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
| `ding/muehle` | Kaffeemühle | 902, 262 | 72 × 86 |
| `ding/pudding` | Puddingpackung | 757, 277 | 60 × 66 |
| `ding/glas` | Puddingglas | 829, 284 | 56 × 60 |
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
| `ding/halter` | Räucherstäbchen | 603, 296 | 92 × 98 |
| `ding/muesli` | Kommunenmüsli | 725, 293 | 78 × 110 |
| `ding/katze1` | Katze | 790, 92 | 85 × 66 |
| `ding/katze2` | Katze | 850, 318 | 75 × 105 |
| `ding/katze3` | Katze | 215, 188 | 66 × 52 |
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
| `ding/fackel` | Bühnenfackel | 808, 4 | 84 × 166 |
| `ding/koffer` | Koffer | 740, 330 | 235 × 205 |

## Kinderzimmer (1989)

Raumbild `raum/kind`, 1000 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Zum Flur | 10, 80 | 145 × 455 |
| `ding/flieger` | Papierflieger | 160, 88 | 105 × 82 |
| `ding/klassenfoto` | Klassenfoto | 290, 78 | 175 × 170 |
| `ding/computer` | Heimcomputer | 300, 262 | 200 × 140 |
| `figur/nils` | Nils | 470, 268 | 148 × 300 |
| `ding/lexikon` | Lexikon der Erfindungen | 615, 335 | 120 × 72 |
| `ding/sofortbild` | Sofortbild | 840, 104 | 92 × 103 |

## Draußen (vor 16.000 Jahren)

Raumbild `raum/draussen`, 1200 × 600

| Schlüssel | Inhalt | Position | Größe |
| --- | --- | --- | --- |
| `ding/t_flur` | Tür zum Flur | 15, 140 | 165 × 320 |
| `ding/stuhl` | Klappstuhl | 155, 325 | 145 × 135 |
| `ding/findling` | Findling | 205, 210 | 315 × 200 |
| `ding/mammut` | Herbert | 580, 180 | 420 × 320 |
| `ding/ball` | Ball | 928, 456 | 66 × 48 |
| `ding/loch` | Tortenform und Eisloch | 310, 400 | 260 × 85 |
| `ding/eiswand` | Eis | 1010, 130 | 190 × 290 |
| `ding/kraftfeld` | Unsichtbare Wand | 985, 90 | 60 × 430 |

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
| `ding/glocke` | Dienstglocke | 636, 268 | 84 × 108 |
| `ding/schluesselbrett` | Schlüsselbrett | 820, 98 | 145 × 112 |

`ding/t_flur` gilt für alle Zimmer zugleich.
