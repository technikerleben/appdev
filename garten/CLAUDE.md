# Das alte Gewächshaus – Arbeitsplan

Leitdokument für `appdev/garten`. **Hier stehen alle Planungen und Entscheidungen. Vor jeder Arbeit lesen, bei jeder Änderung am Spiel oder am Plan im selben Commit aktualisieren.** Der Abschnitt „Stand“ beschreibt nur, was wirklich im Ordner liegt.

## Stand · 29.12.2026

- **Spielbar:** das ganze Gewächshaus freilegen (`/garten/`): 9 Efeuwände, Bodenefeu, 4 Beete mit Ackerwinde, 2 freie Beete. Dazu Grabegabel, Tür zum nächsten Flügel, Tag und Nacht, automatisches Speichern.
- **Vorbereitet:** Saatgut mit 12 Arten und 366 Sorten, zu sehen in der Saatgutschau (`/garten/sorten`). Im Spiel selbst kann man noch nicht pflanzen.
- **Geprüft:** Spielablauf, Neuladen, Tag und Nacht, Quer- und Hochformat in Chromium mit WebGL2-Rückfall und den Sicherheitsregeln aus `vercel.json`. Saatgutdaten mit `node --test tests/garten.test.js`.
- **Rückmeldung von Christoph (29.12.):** Bauschritt 1 sieht gut aus und läuft flüssig, das Gewächshaus sollte größer sein. Umgesetzt nach zwei Referenzbildern.
- **Nicht geprüft:** ob auch das größere Haus auf iPad und Smartphone flüssig läuft (rund 350.000 statt 270.000 Dreiecke).
- **Als Nächstes:** Rest von Bauschritt 2: Giersch, Kittmesser, Scheibentausch.

## Das Spiel

Du hast eine alte Villa gekauft und erweckst ihr überwuchertes Gewächshaus zu neuem Leben. Aufbauspiel ohne Spielziel, für Erwachsene, familientauglich, nur privat genutzt.

- **Alles spielt im Gewächshaus.** „Open World“ heißt hier: kein vorgegebenes Ziel. Villa und Garten sind Kulisse.
- **Jeder Spielstand wird ein eigener Garten**, zum Beispiel Kräutergarten, Blumenzucht oder Gemüselabor.
- **Schleife:** freilegen → finden → reparieren → pflanzen → verkaufen oder kreuzen → ausbauen → nächster Flügel.
- **Kernmoment:** Der letzte Efeu geht von der Scheibe, Licht fällt herein, und dahinter liegt etwas Vergessenes.
- **Gemütlich:** kein Zeitdruck, kein Scheitern, kein Spielende. Pflanzen welken, sterben aber nicht. Bei geschlossenem Spiel steht die Zeit still.

## Entscheidungen

| Thema | Entschieden |
| --- | --- |
| Geräte | iPad quer, Smartphone quer, PC. Hochkant geht mit Hinweis |
| Ansicht | 3D, schräg von oben, mit Figur. Tippen zum Laufen und Handeln. 360° drehbar, die Wand im Weg wird ausgeblendet |
| Gewächshaus | Hauptschiff mit steilem Satteldach, Quergiebel mit Doppeltür, Ziegelsockel, Kamin, First mit Zierspitzen, gepflasterter Vorplatz mit Buchskugeln. Vorbild: zwei Fotos klassischer Glashäuser |
| Stil | „Bilderbuch“ bei Tag, „Verwunschen“ bei Nacht. Der Spieler schaltet frei um, unabhängig von den Spieltagen |
| Sortenvielfalt | Sorten unterscheiden sich durch Farbe, Größe und Form von Frucht oder Blüte. Sie sind Daten, keine Dateien |
| Größe | Der Ordner soll klein bleiben, siehe Größenbudget |
| Sprache | Keine Sprachausgabe. Klänge erzeugt der Code |
| Bibliotheken | three.js und tree.js, lokal gepackt. Keine fremden Server |

## Saatgut und Sorten

Eine Sorte ist eine Kennung aus fünf Zeichen: `to210` = Tomate, orange, mittel, rund. Aufbau: Art (2 Buchstaben), Farbe, Größe, Form.

- `js/sorten.js` enthält alle Arten und Merkmale. **Listen nur hinten ergänzen, nie umsortieren**, sonst zeigen alte Spielstände andere Sorten.
- `js/pflanze.js` baut daraus jede Pflanze aus fünf gemeinsamen Grundformen. Sieben Bauformen genügen bisher: Stab, Knolle, Rosette, Busch, Horst, Ähre und Blume.
- Alle Pflanzen einer Fläche teilen sich fünf Netze, damit das Smartphone wenig zeichnen muss.
- Neue Art mit vorhandener Bauform: eine Zeile in `ARTEN`. Neue Bauform: eine Funktion in `pflanze.js`.

| Gruppe | Arten |
| --- | --- |
| Gemüse | Tomate (63), Paprika (30), Radieschen (24), Salat (24) |
| Kräuter | Basilikum (18), Schnittlauch (18), Lavendel (24) |
| Blumen | Ringelblume (24), Dahlie (63), Kosmee (24), Sonnenblume (24), Mohn (30) |

**Offen:** Welche Sorten der Versandhandel führt und welche nur durch Kreuzen oder als Fund entstehen. Vorschlag: je Art zwei bis drei Grundsorten im Handel.

## Größenbudget

Ziel: ganzer Ordner unter 3 MB, erstes Laden unter 600 KB. `tests/garten.test.js` prüft die 3 MB.

| Teil | Größe |
| --- | --- |
| `lib/grafik.js` (three.js und tree.js) | 1.056 KB, gepackt übertragen 307 KB |
| `lib/textures` (Blatt- und Rindenbilder) | rund 70 KB |
| `schrift/` | 47 KB |
| Spielcode mit allen Sorten | siehe `js/`, zusammen unter 60 KB |

- Keine Fotos, keine 3D-Modelldateien, keine Tondateien, solange der Code dasselbe leisten kann.
- Vor jeder neuen Datei über 50 KB: Nutzen und Größe hier eintragen.

## Bauschritte

| Schritt | Ergebnis | Stand |
| --- | --- | --- |
| 1 | Eine zugewachsene Ecke: laufen, Efeu, Grabegabel, Licht | Fertig, positiv bewertet |
| 2 | Ganzer Raum mit Giersch, Kittmesser und Scheibentausch | Raum fertig, Giersch, Kittmesser und Scheiben offen |
| 3 | Pflanzen, gießen, ernten, verkaufen, Saatgut im Versandhandel bestellen | Offen, Saatgut vorbereitet |
| 4 | Fünf Spielstände mit Name und Leitidee, Sichern als Datei | Offen |
| 5 | Bauansicht mit 10 Deko-Teilen, Rückgängig über 20 Schritte | Offen |
| 6 | Regentonne und Tropfschlauch | Offen |
| 7 | Kreuzen und Samenbuch | Offen |
| 8 | Klang, Feinschliff, Test auf allen Geräten | Offen |

Version 1 ist gelungen, wenn drei Spielstände nach einer Stunde sichtbar verschieden aussehen.

## Spielregeln (Startwerte, noch zu erproben)

**Zeit:** Ein Spieltag soll 5 Minuten dauern, Schlafen springt zum nächsten Morgen. In Schritt 1 vergeht der Tag nur durch Schlafen.

**Raum:** Hauptschiff 14 × 8 Bodenplatten, Quergiebel 5 × 3. Sechs Beete für je 10 Pflanzen (5 × 2), weitere Beete kommen mit der Bauansicht. Startgeld 40 Münzen.

**Aufbau der Ansicht:** Jede Wand und Dachfläche ist ein eigenes Stück in `STUECKE` mit einer Richtung nach außen. Zeigt sie zur Kamera, wird sie samt Scheiben und Efeu zum feinen Drahtbild, und man kann dort nichts antippen. Villa und Bäume verschwinden, wenn sie im Weg stehen (`kulisse`). Neues an einer Wand immer an `STUECKE[…].voll` hängen, nicht an die Szene. Herausgezoomt sieht man das ganze Haus, nah dran folgt die Kamera der Figur. Am PC drehen auch die Pfeiltasten.

**Idee, noch nicht entschieden:** Der Kamin könnte später zu einem Ofen gehören, der das Gewächshaus heizt.

**Wildkräuter**

| Pflanze | Eigenart | Lösung |
| --- | --- | --- |
| Efeu | Hält Scheiben fest. Grün abgerissen springt das Glas, vorher warnt ein Knirschen | Unten kappen, eine Nacht trocknen lassen, abziehen |
| Ackerwinde | Kommt nach dem Abreißen in 2 Tagen wieder | Mit der Grabegabel ausheben |
| Giersch | Wächst alle 2 Tage auf ein freies Nachbarfeld, nie über seine Anfangsfläche hinaus | Ausgraben oder Wurzelsperre |

Jedes Entfernen bringt 1 Kompost. Wildwuchs dringt nie in bepflanzte Beete ein. Wilde Ecken dürfen bleiben.

**Werkzeuge:** Gartenschere und Gießkanne von Anfang an. Die Grabegabel liegt unter Efeu, das Kittmesser unter Giersch. Jedes Werkzeug liegt unter Bewuchs, den man schon entfernen kann.

**Pflanzen** (für die übrigen Arten fehlen Werte)

| Art | Saatgut | Erste Ernte | Weitere Ernten | Erlös je Ernte |
| --- | --- | --- | --- | --- |
| Basilikum | 4 | Tag 2 | 3, täglich | 3 |
| Schnittlauch | 6 | Tag 3 | 5, alle 2 Tage | 5 |
| Ringelblume | 5 | Tag 3 | – | 11 |
| Dahlie | 12 | Tag 5 | – | 24 |
| Radieschen | 3 | Tag 2 | – | 7 |
| Tomate | 10 | Tag 5 | 3, alle 2 Tage | 8 |

Der Gewinn je Feld und Tag liegt überall bei 1,6 bis 2,4 Münzen, damit keine Leitidee die bessere ist.

**Kosten:** Scheibe mit Kitt 8, Beetfeld 5, Wurzelsperre 2, Regentonne 60, Tropfschlauch für 6 Felder 90, Deko 5–30. Wer weder Geld noch Samen hat, findet morgens zwei Samentütchen vor der Tür.

**Leitideen:** Sie bestimmen nur das Startsaatgut, gesperrt wird nichts. Kräutergarten 4 Basilikum und 2 Schnittlauch, Blumenzucht 4 Ringelblumen und 1 Dahlie, Gemüselabor 4 Radieschen und 2 Tomaten, Frei je 1 Samen der sechs Arten oben.

**Kreuzen:** Nur innerhalb einer Art. Ursprünglich geplant waren bei Tomaten drei Merkmale mit je zwei Ausprägungen (rot vor gelb, rund vor länglich, hoch vor buschig). Mit den neuen Sorten muss die Vererbung für mehrere Farben und drei Größen in Schritt 7 neu festgelegt werden. Eine neu entdeckte Sorte bringt einmalig 20 Münzen.

## Versandhandel

Entschieden am 29.12.2026. Samen kauft man in einer Art Onlineshop, der zum Look des Spiels passt. **Was man heute bestellt, kommt am nächsten Tag als Paket an.**

- **Zuerst:** Saatgut. Kommt zusammen mit Bauschritt 3.
- **Später im selben Shop:** bessere Werkzeuge, Gefäße, Technologie aus dem Technik-Baum.
- **Vorschläge für die Umsetzung, noch nicht entschieden:** Aufmachung wie ein gemalter Gartenkatalog mit Reitern für Saatgut, Werkzeug, Gefäße und Technik. Das Paket steht morgens an der Doppeltür und wird durch Antippen geöffnet. Technik erscheint erst im Katalog, wenn sie im Technik-Baum frei ist. Preise der ersten sechs Arten stehen unter „Pflanzen“.
- **Aufmachung in Arbeit:** drei Entwürfe liegen Christoph vor (Gartenkatalog, Samenschrank, Onlineshop „Grünpost“ auf einem alten Tablet). Die gewählte Richtung hier festhalten.
- Bilder der Ware zeichnet `pflanze.js`, eigene Bilddateien sind nicht nötig.

## Technik-Baum

Technik wird frei, wenn man die Arbeit oft genug selbst gemacht hat. Jede Automatik lässt sich abschalten. Gestalten, Kreuzen und Pflanzenwahl bleiben Handarbeit.

| Stufe | Technik | Freischaltung | Version |
| --- | --- | --- | --- |
| 1 Handarbeit | Schere, Gießkanne, Grabegabel, Kittmesser | Start oder Fund | 1 |
| 2 Mechanik | Regentonne | 20-mal gegossen | 1 |
| 2 Mechanik | Tropfschlauch | Regentonne und 40-mal gegossen | 1 |
| 2 Mechanik | Lüftungsklappen | Alle Scheiben eines Bereichs heil | später |
| 3 Strom | Solaranlage, Akku, dann Pumpe, Klimaanlage, Pflanzenlicht | Dach repariert | später |
| 4 Automatik | Sensoren, Gieß- und Jäteroboter | Klimaanlage und Akku | später |

**Nicht in Version 1:** weitere Flügel, Außengelände, Strom, Roboter, Jahreszeiten, Schädlinge, Kundenwünsche.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html`, `js/spiel.js` | Das Spiel: Welt, Bewuchs, Figur, Licht, Regeln, Eingabe |
| `sorten.html`, `js/schau.js` | Saatgutschau zum Ansehen und Prüfen |
| `js/sorten.js` | Arten und Merkmale als Daten |
| `js/pflanze.js` | Baut Pflanzen aus einer Kennung |
| `js/zeichnen.js` | Gemeinsamer Look: Tonstufen, Pinsel, Tuschelinien, Formen |
| `js/start.js` | Meldung, falls das Spiel nicht startet |
| `lib/` | Gepackte Bibliotheken. Nicht von Hand ändern |
| `werkzeug/` | Packt `lib/` neu: `npm install`, dann `npm run bau` |

## Technische Regeln

- **Kein Build für den Spielcode.** Nur wenn `lib/grafik.js` einen neuen Namen aus three.js oder tree.js braucht: in `werkzeug/grafik.js` ergänzen und neu packen.
- **Sicherheitsregeln aus `vercel.json`:** nur eigene Dateien, keine Skripte im HTML, keine fremden Server. Bilder nur als eigene Datei oder `data:`.
- **`<base href="/garten/">`** in jeder HTML-Datei, sonst brechen die Pfade ohne Schrägstrich am Ende.
- **tree.js 1.1.0 lädt Blatt- und Rindenbilder nach.** Fehlt eines, werden Blätter zu eckigen Flächen, ohne Absturz. Bei neuen tree.js-Pflanzen auf 404 achten und das Bild in `werkzeug/bau.mjs` ergänzen.
- **Grafik:** `WebGPURenderer` mit Rückfall auf WebGL2. Ruckelt es, senkt `schonen()` erst die Schattenrate, dann die Auflösung.
- **Spielstand:** `localStorage`, Schlüssel `gewaechshaus_2`, der alte `gewaechshaus_ecke_1` wird übernommen. Neue Felder in `frisch()` ergänzen. Efeu- und Beetplätze (`PLATZ`, `BEETE`) nur hinten anhängen, sonst passen alte Spielstände nicht mehr.
- **Fertige Modelle:** Derzeit keine. Geprüfte freie Quellen (CC0), falls nötig: Quaternius, Kenney, KayKit. Das gekaufte „Garden Essentials Pack“ dürfte nicht in ein öffentliches Repo.

## Veröffentlichen

Live ist, was auf `main` liegt: `appdev-pi.vercel.app/garten`. Größere Umbauten auf einem Branch bauen, Vercel erzeugt dazu eine Vorschau. Auf `main` nur nach Auftrag von Christoph.

Spieltest ohne Zeichnen: `spiel.ren.render` durch `(s,c)=>{c.updateMatrixWorld()}` ersetzen, dann läuft das Spiel auch ohne Grafikkarte in voller Geschwindigkeit.
