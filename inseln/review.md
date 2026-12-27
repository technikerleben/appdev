# Kritisches Review: Drei Küsten

Stand: 27.12.2026, Commit `e2a2be9`. Geprüft aus drei Blickwinkeln: **Spieler** am Handy, **Fehlerjäger** im Code, **Grafik** mit Blick auf echte Bilder. Alle Funde sind am laufenden Spiel oder am Spielkern nachgestellt, sofern nicht „unsicher“ dabeisteht. Getestet im simulierten Handybrowser, nicht auf einem echten Gerät.

**Entscheidung vom 27.12.2026:** Der Grafikstil ist **Pixelkunst**. Fund 1 verliert dadurch an Gewicht, der große Umbau der Zeichenfläche entfällt.

## Stand der Umsetzung

Alle 10 Funde sind umgesetzt. Der Text darunter beschreibt den Stand **vor** der Überarbeitung.

- [x] **1 Bilder:** Der Haken kann jetzt auch Inseln, Seekarte, Figuren und Waren, mehrere Einzelbilder und Jahreszeiten per Farbtausch. Schnee, Licht und Rauch liegen als eigene Schichten darüber. Das Probestück ist gemalt: Tannhorn, Kontor, beide Wohnhäuser, Fischerei, dazu die drei Karteninseln in drei Größen.
- [x] **2 Überblick:** Das Spiel startet auf der Seekarte. Sie zeigt je Insel bis zu zwei Warnungen, Einwohner und Stimmung, am Schiff Ladung und Restzeit. Warnungen führen zur Ursache und stehen klein auch an den Inselknöpfen.
- [x] **3 Fahrplan:** Eine Fahrt von Hand hält ihn an, bis man ihn wieder startet.
- [x] **4 Wind:** Gegen den Wind muss das Schiff kreuzen, und die Fahrtrichtung ist wählbar. Dreht der Wind, meldet das Spiel, wenn sich Wenden lohnt.
- [x] **5 Mangel sichtbar:** leere Schüssel über dem Haus, hängende Schultern, kalter Kamin. Geht es allen gut, gibt es Laternen und Wimpel. Die Strafe ist nicht härter geworden.
- [x] **6 Bauplätze:** Nachbarn helfen sich, und eine Insel macht sich mit dem häufigsten Betrieb einen Namen. Beides sieht man im Bild. Höhe und Aufzug zählen mehr.
- [x] **7 Tippflächen:** Bauplätze messen auf den sieben geprüften Bildschirmgrößen mindestens 45 × 56 Pixel. Passt die Insel nicht ganz ins Bild, schiebt man sie senkrecht. Quer erscheint ein Hinweis zum Drehen.
- [x] **8 Zurück-Taste:** schließt erst das Fenster.
- [x] **9 Verlorene Tipps:** Ein Knopf unter dem Finger wird nie ausgetauscht. Gemessen: 60 von 60 Tipps kamen an.
- [x] **10 Spielstand:** Alte Stände werden umgewandelt, Unlesbares wird aufgehoben, und nur der zuletzt geöffnete Tab speichert.

**Getroffene Entscheidungen, leicht zu ändern**

| Entscheidung | Wo |
|---|---|
| Rückenwind bringt höchstens 25 %, genau gegen den Wind dauert es 2,3-mal so lang. Im besten Fall ist eine Richtung rund 20 % schneller | `WIND` in `daten.js` |
| Nachbarn bringen 15 bis 25 %, Schafe wollen freie Wiese statt eines Gebäudes | `NACHBARN` in `daten.js` |
| Ruf ab drei gleichen Betrieben, plus 20 %, bei Gleichstand keiner | `RUF` in `daten.js` |
| Vom Unterhang zum Gipfel verliert ein Holzfäller jetzt rund ein Drittel statt 24 % | `TRAGEN` in `daten.js` |
| Eine Insel gilt ab 7 Gebäuden als Stadt | `ortsstufe` in `szene.js` |

**Noch offen**

- Die übrigen Gebäude, das Schiff sowie Witthall und Halmerau zeichnet weiterhin der Code. Das Review wollte erst das Probestück beurteilen lassen.
- Die blinden Flecken unten (Musik, Ziel nach dem Leuchtturm, Leerlauf) waren keine Funde und sind unverändert.
- Getestet ist im simulierten Handybrowser, nicht auf einem echten Gerät.

## Kurzurteil

Der Kern trägt: Mangel per Schiff auszugleichen funktioniert, und das Spiel ist bis zum Leuchtturm durchspielbar. Drei Dinge sollten aber vor den Bildern passieren:

1. **Der Bilderhaken muss mehr können** als einzelne Gebäude (Fund 1). Die Auflösung reicht für Pixelkunst.
2. **Es fehlt der Überblick über das ganze Reich.** Deine Idee mit der Übersichtskarte trifft die größte Lücke im Spielablauf (Fund 2).
3. **Mit dem Fahrplan endet das eigentliche Spiel zu früh** (Funde 3 und 4).

## Funde

### Wichtig

**1. Gemalte Bilder würden zu Pixelbrei, Pixelkunst passt**
`js/app.js:55` (`masse`), `js/bilder.js:20`, `js/gebaeude.js:98`

Die Szene wird auf einer sehr kleinen Leinwand gezeichnet und dann vergrößert. Auf einem Handy mit 1170 echten Pixeln Breite war sie im Test nur 270 Pixel breit, ein Haus bekommt davon 34.

*Szenario:* Ich habe ein Testbild (680 × 640) über `bilder.js` eingesetzt. Dachziegel und Fensterkreuze waren nur noch Farbklötze. Meine frühere Aussage „je Gebäude reicht eine Zeile“ stimmt also nur für Pixelgrafik.

Außerdem deckt der Haken nur Gebäude und Schiff ab. Klippen, Himmel, Seekarte, Figuren und Warenzeichen lassen sich nicht ersetzen. Ein eingesetztes Bild kennt weder Winter noch Licht noch „arbeitet gerade“, Schnee und Rauch fallen weg.

*Vorschlag:* Pixelkunst verwenden und den Haken erweitern, siehe „Weg zu echten Bildern“.

**2. Es gibt keinen Überblick**
`js/szene.js:161` (`zeichneKarte`), `js/app.js:93`

Die Seekarte zeigt Inseln, Schiff und Wind, aber weder Vorräte noch Mangel noch stillstehende Betriebe. Warnblasen sieht man nur auf der Insel, die gerade offen ist.

*Szenario:* Du baust auf Tannhorn, während auf Witthall der Fisch ausgeht. Nichts meldet das. Du merkst es erst beim Durchwischen oder wenn du oben genau die richtige Ware antippst.

*Vorschlag:* siehe „Übersichtskarte“.

**3. Der Fahrplan fährt neuen Siedlern davon**
`js/modell.js:221` (`schiffTick`), `:226` (`warte: 5`)

Läuft der Fahrplan und du schickst das Schiff zu einer unbewohnten Insel, legt es dort nach 5 Sekunden wieder ab. Im Schnelllauf sind das unter 2 Sekunden.

*Szenario:* Fahrplan zwischen Tannhorn und Witthall läuft, du segelst mit 18 Holz nach Halmerau. Bis du die Insel geöffnet hast, ist das Schiff auf dem Rückweg.

*Vorschlag:* Eine Fahrt von Hand hält den Fahrplan an, bis man ihn wieder startet.

**4. Mit Fahrplan ist der Wind bedeutungslos**
`js/modell.js:173` (`fahrzeit`)

Rücken- und Gegenwind heben sich im Rundkurs vollständig auf. Für alle Windrichtungen durchgerechnet dauert eine Runde immer 68,6 Sekunden. Nur der Sturm ändert etwas.

*Szenario:* Sobald der Fahrplan läuft, gibt es auf See nichts mehr zu entscheiden. Der Wind war aber als die Spannungsquelle gedacht.

*Vorschlag:* Gegenwind stärker bremsen, als Rückenwind schiebt, und die Fahrtrichtung wählbar machen. Alternativ schwächt der Wind einzelne Strecken so, dass sich ein anderer Weg lohnt.

### Mittel

**5. Mangel ist kaum zu sehen und kaum zu spüren**
`js/modell.js:68` (`tempoVon`), `js/szene.js:126`

Unzufriedene Betriebe laufen mit rund 62 % der normalen Leistung weiter (Holzfäller am Unterhang: 5,7 statt 9,2 Holz pro Minute). In der Szene ändert sich dabei nichts, Blasen gibt es nur bei Stillstand.

*Szenario:* Nach 10 Minuten ganz ohne Fisch steht Tannhorn da wie immer. Gemütlich heißt aber nicht folgenlos und unsichtbar.

*Vorschlag:* Nicht härter bestrafen, sondern zeigen: leere Schüssel über dem Haus, Leute mit hängenden Schultern, und umgekehrt Laternen und Feste, wenn alles da ist.

**6. Höhe und Aufzug sind schwache Entscheidungen**
`js/daten.js`, `js/modell.js` (`tragezeit`)

Vom Unterhang auf den Gipfel verliert ein Holzfäller nur 24 % (9,2 auf 7,0). Der Aufzug bringt unten 13 %, oben 36 %. Man kann fast beliebig bauen. Die im Konzept versprochene Spezialisierung der Inseln mit Boni und eigenem Aussehen fehlt ganz.

*Vorschlag:* Nachbarschaften statt Zahlen, etwa Bäckerei neben Kornfeld oder Schafe nur mit Weide daneben. Das sieht man auch im Bild.

**7. Zu kleine Tippflächen auf kleinen Handys**
`js/app.js:104`

Ein Bauplatz misst bei 390 × 700 gute 49 × 61 Pixel, bei 375 × 553 aber nur 34 × 42. Üblich sind mindestens 44. Quer gehalten bleiben 14 × 17, das ist nicht bedienbar.

*Vorschlag:* Auf niedrigen Bildschirmen zoomen und senkrecht schieben statt schrumpfen. Quer einen Hinweis zum Drehen zeigen.

**8. Die Zurück-Taste verlässt das Spiel**
`js/app.js` (keine Behandlung von `popstate`)

*Szenario:* Android, ein Fenster ist offen, man drückt Zurück, um es zu schließen, und landet auf der vorigen Seite. Der Spielstand bleibt erhalten, der Schreck auch.

*Vorschlag:* Zurück schließt erst das Fenster.

### Kleinigkeit

**9. Einzelne Tipps auf der Seekarte gehen verloren**
`js/app.js:93`

Der Countdown des Schiffs baut jede Sekunde alle Kartenknöpfe neu. Fällt das in einen Tipp, verpufft er. Gemessen: 3 von 60 kurzen Tipps, bei einem zweiten Durchgang mit längeren Tipps keiner. Der Schutz dagegen gilt bisher nur für Fenster.

**10. Der Spielstand ist empfindlich**
`js/app.js:16` (`laden`)

- Ein zweiter offener Tab überschreibt den Fortschritt des ersten.
- Enthält der Stand ein Gebäude, das der Code nicht mehr kennt, bricht das Spiel bei jedem Start mit einem Fehler ab. Das trifft euch, sobald Gebäude umbenannt oder Waren ergänzt werden.

*Vorschlag:* Vor der nächsten Erweiterung eine Umwandlung alter Stände einbauen.

## Übersichtskarte

**Empfehlung: ja, und zwar als Ausbau der Seekarte,** nicht als fünfte Ansicht. Zwei Karten nebeneinander würden verwirren, und die Leiste unten ist voll.

**Was sie auf einen Blick zeigen soll**

- Je Insel höchstens zwei Warnungen: welche Ware fehlt, wie viele Betriebe stillstehen
- Einwohner und Stimmung als kleines Zeichen neben dem Namen
- Das Schiff mit Ladung und Restzeit auf seiner Route
- Dieselben Warnungen klein an den Inselknöpfen unten, damit man sie auch ohne Karte sieht

**Was sie können soll**

- Ein Tipp auf die Insel öffnet sie sofort. Heute sind es zwei Tipps über ein Zwischenfenster.
- Ein Tipp auf eine Warnung führt direkt zur Ursache
- Schiff antippen, Ziel antippen, los
- Das Spiel startet hier, mit einem Bild, das Lust macht

**Und grafisch:** Die Karte ist der beste Ort für das erste echte Bild. Ein einziges Pixelbild mit drei Inseln bestimmt den Stil für alles Weitere. Die Inseln sollten dabei sichtbar mitwachsen, etwa in drei Stufen: unbewohnt, Dorf, Stadt.

## Weg zu echten Bildern: Pixelkunst

Pixelkunst passt zum jetzigen Aufbau und zum Vorbild der 90er. Die Szene behält ihr Raster von 216 Pixeln Breite.

**Vorgaben für alle Bilder**

- **Größe 1:1 zeichnen.** Ein Bildpixel ist ein Szenenpixel. `breite` in `bilder.js` entspricht der echten Breite der Datei, sonst verzerrt das Raster.
- **Maße:** Gebäude höchstens 34 breit und etwa 34 hoch, der Leuchtturm bis 58 hoch, Warenzeichen 12 × 12, Figuren etwa 4 × 8.
- **Eine gemeinsame Palette** von etwa 32 bis 48 Farben. Ausgangspunkt sind die Farben aus `gebaeude.js` und `szene.js`.
- **Harte Kanten:** keine Weichzeichnung, keine halbdurchsichtigen Ränder, Hintergrund ganz transparent.
- **Gleiche Sicht:** genau von vorn, Licht von links, dunkle Umrisslinie wie bisher.

**Vorsicht bei KI-Bildern:** Bildgeneratoren liefern meist nur Bilder, die nach Pixelkunst *aussehen*. Ihre „Pixel“ sind ungleich groß und haben hunderte Farbtöne. Jedes Bild muss deshalb aufs Raster verkleinert, auf die Palette gebracht und von Hand geprüft werden. Bei 34 Pixeln Breite geht dabei viel verloren, einfache Formen gewinnen.

**Schritte**

1. **Vergrößerung glätten.** Die Szene wird derzeit krumm vergrößert (im Test 4,33-fach), dadurch sind manche Pixel breiter als andere. Bei feiner Pixelkunst fällt das auf. Besser ist eine ganze Zahl, der Rest wird Himmel und Meer.
2. **Bilderhaken erweitern** um Hintergrund je Insel und Jahreszeit, Karte, Figuren und Waren, dazu mehrere Einzelbilder je Gebäude für Bewegung.
3. **Schnee, Rauch und Licht als eigene Ebenen** über das Gebäude legen. So braucht nicht jedes Haus ein Winterbild.
4. **Probestück:** nur Tannhorn mit Hintergrund, Kontor, Fischerei und Wohnhaus. Erst wenn das zusammen gut aussieht, folgt der Rest.

**Umfang:** 12 Motive (Kontor, 2 Wohnhäuser, 8 weitere Gebäude, Schiff), 3 Inselhintergründe, 1 Karte. Die Jahreszeiten der Hintergründe lassen sich durch Tausch der Palettenfarben erzeugen, wie in den Spielen von damals.

## Blinde Flecken

- **Gehört hat es noch niemand.** Musik und Klänge sind aus Code entstanden und ungeprüft. Eine endlos improvisierende Melodie kann nach 20 Minuten nerven.
- **Was kommt nach dem Leuchtturm?** Es gibt ein Ziel und danach keinen Grund weiterzuspielen. Für ein zweites Mal fehlt Abwechslung, denn Inseln und Aufträge sind immer gleich.
- **Leerlauf:** Der Testbot wartet im letzten Drittel zweimal 6 bis 7 Minuten, ohne bauen zu können. Ein Mensch spielt anders, daher unsicher, aber genau dort sollte man beim Probespielen hinschauen.

## Geprüft und in Ordnung

- Kein Festfahren: Mit null Holz und null Fisch geht es über Treibholz weiter
- Der Fahrplan räumt das Holzlager auf Tannhorn nicht leer (Verdacht nicht bestätigt)
- Eine Versorgungsfahrt samt Gründung und erstem Steinbruch braucht 11 Tipps, das ist erträglich
- Wischen, Neuladen und Abreißen funktionieren

## Vorgeschlagene Reihenfolge

1. Kleine Fehler: Funde 3, 8, 9, 10
2. Übersichtskarte mit Warnungen: Fund 2, dabei Fund 5 sichtbar machen
3. Wind und Bauplätze interessanter machen: Funde 4 und 6
4. Ganzzahlig vergrößern und dabei Fund 7 lösen, Bilderhaken erweitern, dann das Probestück in Pixelkunst: Fund 1
