# Kommissarin Jetzt und das Haus Immerda – kritisches Review

**28. Dezember 2026 · Geometrie, Anordnung von Objekten und Schrift · Geprüfter Spielstand [4fb77bf](https://github.com/technikerleben/appdev/commit/4fb77bf) · Enthält Rätsellösungen**

> **Nachtrag, 28. Dezember 2026:** Alle zehn Befunde sind nach diesem Review bearbeitet. Der Text und die Zeilennummern unten beschreiben den geprüften alten Stand. Noch unter der Zielgröße bleiben im Querformat „A bis Zisch“ und das Zahlenschloss an der Kammertür mit je 8,5 px. Der Lexikontitel ist Zierde, das Schloss hat ein eigenes Fenster mit großen Ziffern. „Montag“ und „Pudding“ liegen dort mit gut 10 px knapp darunter.

## Urteil

**Die Räume wirken wie aus einem Guss, das Handy im Querformat ist die schwache Stelle.** Türen und Möbel stehen auf dem Boden, die Figuren passen im Maßstab zueinander, alle sieben Katzen sind zu sehen. Im Querformat bleiben für das Bild aber nur 274 von 390 Pixeln Höhe. Viele Aufschriften sind dann nicht mehr lesbar, und in mehreren Rätseln liegt die Bedienung unterhalb des sichtbaren Bereichs.

**Ein Fehler betrifft ein Rätsel selbst.** Die halben Ziffern auf den beiden Steinen sind so platziert, dass sie wie ganze Ziffern aussehen. Das würde ich zuerst ändern.

Geprüft habe ich aus drei Blickwinkeln: Jemand spielt ungeduldig am Handy, jemand beurteilt das Bild, jemand braucht große Schrift und große Tippflächen.

| Bereich | Hochformat | Querformat | Desktop |
| --- | --- | --- | --- |
| Objekte im Raum | gut | gut | gut |
| Schrift im Raum | meist lesbar, ab 10 px | oft unlesbar, ab 5,5 px | gut, ab 11 px |
| Tippflächen | überwiegend groß genug | 25 Flächen unter 44 px | unkritisch |
| Rätselfenster | gut, Ausnahmen in 4 und 7 | Bild und Bedienung oft getrennt | gut |

Die Einstufungen sind meine Einschätzung, die Zahlen sind gemessen.

### Was tatsächlich getestet wurde

- Alle neun Räume im Anfangszustand und in einem späten Zustand, dazu Titel, Karte und 22 Fenster. Die Räume habe ich in 900 px Höhe einzeln angesehen.
- Vier Bildschirmgrößen in Chromium: 390 × 844, 360 × 640, 844 × 390 und 1280 × 720. Schriftgrößen, Tippflächen und Fensterhöhen sind im Browser gemessen. Alle Angaben in px sind CSS-Pixel.
- Verdeckung: Je Objekt 144 Punkte, an denen geprüft wurde, welches Objekt den Tipp erhält.
- Die späten Zustände habe ich direkt gesetzt. Am selben Spielstand liefen zuvor drei automatische Durchläufe mit [tests/durchlauf.cjs](tests/durchlauf.cjs) bis zum Ende.

**Grenze:** Es war kein echtes Handy dabei. Adressleiste, Daumen und Sonnenlicht machen die Befunde 2 und 3 eher schlimmer.

## Befunde nach Priorität

### 1. Wichtig · Halbe Ziffern sehen wie ganze aus

**Ort:** Herrenzimmer und Draußen, [js/kunst.js](js/kunst.js) Zeilen 217 und 227.

Laut Text schauen am Kamin die unteren Hälften „unter dem Sims“ hervor, und beim Findling steckt die untere Hälfte im Boden. Im Bild stehen beide Reihen frei auf dem Stein, mit Abstand zu Sims und Schnee. Eine Schnittkante fehlt. Am Kamin liest man dadurch „2014“. Außerdem ragt die 2 links über den Findling hinaus auf den Nachbarstein, während rechts viel Platz bleibt.

**So geht es schief:** Jemand sieht am Kamin vier Ziffern und steht vor einem Schloss mit vier Rädern. 2014 wird eingestellt, die Antwort lautet „Das Schloss rührt sich nicht.“ Dass eine Hälfte fehlt, sagt nur der Text beim Ansehen. Das Bild zeigt es nicht.

![Links Kamin, rechts Findling](review/steinziffern.webp)

**Änderung und Abnahme.** Am Kamin die Reihe nach rechts auf die Steinmitte setzen und direkt an der Unterkante des Simses beginnen lassen. Am Findling die Reihe bis an den Schnee herunterziehen und eine Schneekante davorlegen. Fertig ist es, wenn jemand ohne Vorwissen beide Bilder sieht und sagt, dass etwas verdeckt ist.

### 2. Wichtig · Im Querformat liegen Bild und Bedienung nicht zusammen im Fenster

**Ort:** Fenster „Skizzen“, „Detektivscheibe“, „Nils’ Sofortbild“, „Die sechs Rahmen“, [js/ansichten.js](js/ansichten.js) Zeilen 44, 50, 56 und 67.

Das Fenster zeigt bei 844 × 390 höchstens 360 px. Von der Oberkante des Bildes bis zur Unterkante der Bedienung werden mehr gebraucht:

| Fenster | nötig | sichtbar |
| --- | ---: | ---: |
| Die sechs Rahmen | 467 px | 360 px |
| Skizzen | 456 px | 360 px |
| Nils’ Sofortbild | 412 px | 360 px |
| Detektivscheibe | 384 px | 360 px |

Beim Öffnen fehlen Regler, Knöpfe oder Fotos. Ein Hinweis, dass es weiter unten weitergeht, ist nicht da.

**So geht es schief:** Bei den Skizzen scrollt man zum Regler. Dabei verschwindet der obere Teil der Ziffern, die man gerade zusammenschieben will. Bei den Rahmen wechselt man zwischen Fotos unten und Rahmen oben hin und her.

![Skizzen im Querformat, ganz nach unten gescrollt](review/skizzen-quer.webp)

**Änderung und Abnahme.** Bei niedrigem Bildschirm das Bild links und die Bedienung rechts anordnen und die Bildhöhe an die Fensterhöhe binden. Abgenommen ist es, wenn alle vier Fenster bei 844 × 390 ohne Scrollen lösbar sind.

### 3. Wichtig · Räume werden im Querformat zu klein

**Ort:** alle Räume außer dem Flur, [style.css](style.css) Zeilen 22 und 78.

Kopfleiste und Tasche nehmen 116 px weg. Ein Raum ist danach etwa 457 × 274 px groß, links und rechts bleibt fast die halbe Breite leer. Die Schrift schrumpft mit: „A bis Zisch“ auf 5,5 px, „Montag“ am Koffer auf 5,9 px, „Sonntag“ am Kalender auf 6,8 px, der Einkaufszettel auf 7,8 px. Auch Ziele werden klein: Pass 31 × 23 px, eine Katze 34 × 27 px, das Glas in der Küche 29 × 31 px.

**So geht es schief:** In der Küche stehen Puddingpackung, Glas und Kaffeemühle nebeneinander. Mit dem Daumen trifft man leicht das falsche Teil, und den Kalender mit dem Wochentag kann man nicht lesen.

**Änderung und Abnahme.** Im Querformat Kopfleiste und Tasche als schmale Spalten in die leeren Seiten legen. Die Bühne könnte dann fast die ganze Höhe nutzen und wäre rund 40 Prozent größer. Kleine Dinge bekommen eine unsichtbare Tippfläche von mindestens 44 × 44 px, soweit die Nachbarn Platz lassen. Zielwert für Schrift mit Hinweis: 11 px.

### 4. Mittel · Beim Buchchiffre scrollt der Code weg

**Ort:** Fenster „Buchchiffre“, [js/ansichten.js](js/ansichten.js) Zeile 63.

Die Zahlenpaare stehen oben, die fünf Tagebuchseiten darunter. Bei 390 × 844 sind fünf von zehn gesuchten Wörtern nicht gleichzeitig mit dem Code zu sehen, im Querformat neun von zehn. Die Reihenfolge springt zudem zwischen den Seiten.

**So geht es schief:** Für 5/22 muss man bis zum 22. Wort auf Seite 5 zählen. Der Code ist dabei nicht mehr im Bild, also scrollt man zurück, um nachzusehen, und zählt neu.

**Änderung und Abnahme.** Die Codezeile und den bisher entschlüsselten Text oben festhalten. Bei jedem der zehn Wörter muss das aktuelle Zahlenpaar sichtbar bleiben.

### 5. Mittel · Raumnamen auf der Karte sind zu klein

**Ort:** „Korks Hausplan“, [js/ansichten.js](js/ansichten.js) ab Zeile 76.

Im Hochformat sind die Raumnamen etwa 8 px groß, die Jahreszahlen 5 px. Im Querformat sind es gut 9 und 6 px. „Draußen“ liest sich in der Titelschrift zudem wie „Drauben“, weil deren ß einem B gleicht. Das gilt auch für die Kopfzeile. Die Knöpfe unter der Karte fangen das Problem im Hochformat auf. Im Querformat liegen sie beim Öffnen außerhalb des Fensters.

**So geht es schief:** Jemand will die Jahre der Räume vergleichen, etwa für die sechs Rahmen, und muss dafür jeden Raum einzeln betreten.

**Änderung und Abnahme.** Auf kleinen Bildschirmen die Jahreszahl von der Karte in die Knöpfe verlegen und den Namen auf dem Schild vergrößern. „Draussen“ als Schreibweise in der Titelschrift löst das ß. Zielwert: Namen ab 11 px bei 390 px Breite.

### 6. Mittel · Rechte Visitenkarte öffnet den Kamin

**Ort:** Herrenzimmer, [js/raeume.js](js/raeume.js) Zeilen 18 und 19.

Das Rechteck des Kamins beginnt bei x = 240 und liegt über dem der Visitenkarten, das bis x = 264 reicht. Die rechte Karte liegt zwischen 225 und 263, also gehört ihre größere Hälfte zum Kamin. Insgesamt reagieren nur 65 Prozent der Kartenfläche richtig. Das gilt in jeder Bildschirmgröße.

**So geht es schief:** Ein Tipp mitten auf die rechte Karte trifft den Kamin. Wer die anderen Karten nicht probiert, hält sie für Dekoration und verpasst den Hinweis auf Leopolds Verlobung.

**Änderung und Abnahme.** Die Visitenkarten in der Liste hinter Kamin und Spieluhr setzen, damit sie oben liegen. Ein Tipp auf die Mitte jeder der drei Karten muss die Visitenkarten treffen.

### 7. Mittel · „Schließen“ ragt aus dem Fenster

**Ort:** „Wasservergleicher“ bei 360 px Breite, [style.css](style.css) Zeile 40.

Die lange Überschrift bricht nicht um und schiebt den Knopf 21 px über den Rand. Das Fenster lässt sich dadurch auch seitlich verschieben. Bei 390 px passt es knapp.

**So geht es schief:** Auf einem schmalen Handy ist „Schließen“ abgeschnitten, und beim Tippen auf die Eisproben rutscht der Inhalt zur Seite.

![Links Lexikon (Befund 8), rechts Wasservergleicher bei 360 px](review/schrift-und-knopf.webp)

**Änderung und Abnahme.** Überschriften in Fenstern schrumpfen oder trennen lassen, der Knopf behält seine Breite. Kein Fenster darf bei 360 px breiter sein als sein Rahmen.

### 8. Kleinigkeit · „A bis Zisch“ läuft über den Buchrücken

**Ort:** Kinderzimmer, [js/kunst.js](js/kunst.js) Zeile 226.

Die Schrift ist zu weit rechts. „CH“ steht auf dem hellen Buchschnitt, fast in derselben Farbe. Auf den Rücken passt links noch die Breite von mehreren Buchstaben.

**So geht es schief:** Man liest „A bis Zis“ und der Witz geht verloren.

**Änderung und Abnahme.** Etwa 16 Einheiten nach links rücken. Alle Buchstaben müssen auf dem dunklen Rücken stehen.

### 9. Kleinigkeit · Nur die Kommissarin hat einen Bodenschatten

**Ort:** Küche, Herrenzimmer, Wohnzimmer, Kinderzimmer und Labor, [js/kunst.js](js/kunst.js) Zeile 241.

Unter ihren Schuhen liegt ein dunkles Oval. Gerda, Leopold, Uwe, Nils, Dr. Ilvy und die Katzen haben keines.

**So geht es schief:** In der Küche stehen die Kommissarin und Gerda nebeneinander. Die eine steht auf dem Boden, die andere wirkt aufgeklebt.

**Änderung und Abnahme.** Dasselbe Oval unter alle stehenden Figuren und die Bodenkatzen legen. Lola steht im Lichtkegel und braucht keines.

### 10. Kleinigkeit · Herberts Schwanz steckt in der unsichtbaren Wand

**Ort:** Draußen, [js/kunst.js](js/kunst.js) Zeile 137 und [js/raeume.js](js/raeume.js) Zeile 36.

Die weißen Linien laufen quer über die Schwanzquaste, vor und nach dem Füttern. Die Quaste reicht bis x = 1000, die Wand beginnt bei 965.

**So geht es schief:** Die Wand soll undurchdringlich sein, das Mammut ragt aber hindurch. Ein Tipp auf den Schwanz meldet die Wand.

**Änderung und Abnahme.** Die Wand etwa 40 Einheiten nach rechts rücken, vor das Eis. Dazu muss die Klickfläche des Eises weiterhin gut zu treffen sein.

## Geprüft und verworfen

- **Pfeil über der Kaffeemühle.** Meine erste Messung zeigte den rechten Scrollpfeil über der Mühle. Er verschwindet, sobald der Raum am Ende angekommen ist. Die Mühle ist frei.
- **Uwe vor der Wäscheleine.** Er verdeckt zwei Sockenpaare zur Hälfte. Alle sieben Paare bleiben zählbar, und kein Rätsel hängt an den Farben.

## Blinde Flecken

Ich kenne die Lösungen und kann nicht beurteilen, was jemand beim ersten Blick übersieht. Befund 1 sollte deshalb eine Person ohne Vorwissen gegenprüfen. Nicht untersucht sind Tablets, Safari und Bildschirme mit vergrößerter Systemschrift. Auch Sprechblasen und Auswahlmenüs habe ich nicht für jedes Objekt einzeln auf Verdeckung geprüft. Rätsellogik, Texte und Ton waren nicht Teil dieses Reviews.
