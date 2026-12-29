# Das alte Gewächshaus – Arbeitsplan

Leitdokument für `appdev/garten`. **Hier stehen alle Planungen und Entscheidungen. Vor jeder Arbeit lesen, bei jeder Änderung am Spiel oder am Plan im selben Commit aktualisieren.** Der Abschnitt „Stand“ beschreibt nur, was wirklich im Ordner liegt.

## Stand · 29.12.2026

- **Spielbar:** Bauschritt 1, eine zugewachsene Ecke (`/garten/`). Efeu kappen und abziehen, Ackerwinde, Grabegabel, Tür zum nächsten Flügel, Tag und Nacht, automatisches Speichern.
- **Vorbereitet:** Saatgut mit 12 Arten und 366 Sorten, zu sehen in der Saatgutschau (`/garten/sorten`). Im Spiel selbst kann man noch nicht pflanzen.
- **Geprüft:** Spielablauf, Neuladen, Tag und Nacht, Quer- und Hochformat in Chromium mit WebGL2-Rückfall und den Sicherheitsregeln aus `vercel.json`. Saatgutdaten mit `node --test tests/garten.test.js`.
- **Nicht geprüft:** echtes iPad, echtes Smartphone, WebGPU auf echter Grafikkarte.
- **Als Nächstes:** Rückmeldung zu Bauschritt 1 abwarten (flüssig? macht das Freilegen Spaß?), dann Bauschritt 2.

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
| Ansicht | 3D, schräg von oben, mit Figur. Tippen zum Laufen und Handeln |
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

**Offen:** Welche Sorten es zu kaufen gibt und welche nur durch Kreuzen entstehen. Vorschlag: je Art zwei bis drei Grundsorten im Handel, der Rest durch Kreuzen oder als Fund.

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
| 1 | Eine zugewachsene Ecke: laufen, Efeu, Grabegabel, Licht | Spielbar, wartet auf Rückmeldung |
| 2 | Ganzer Raum mit Giersch, Kittmesser und Scheibentausch | Offen |
| 3 | Pflanzen, gießen, ernten, verkaufen | Offen, Saatgut vorbereitet |
| 4 | Fünf Spielstände mit Name und Leitidee, Sichern als Datei | Offen |
| 5 | Bauansicht mit 10 Deko-Teilen, Rückgängig über 20 Schritte | Offen |
| 6 | Regentonne und Tropfschlauch | Offen |
| 7 | Kreuzen und Samenbuch | Offen |
| 8 | Klang, Feinschliff, Test auf allen Geräten | Offen |

Version 1 ist gelungen, wenn drei Spielstände nach einer Stunde sichtbar verschieden aussehen.

## Spielregeln (Startwerte, noch zu erproben)

**Zeit:** Ein Spieltag soll 5 Minuten dauern, Schlafen springt zum nächsten Morgen. In Schritt 1 vergeht der Tag nur durch Schlafen.

**Raum:** 24 × 14 Beetfelder, rund 70 % zugewachsen, 24 Scheiben, davon 10 kaputt, Startgeld 40 Münzen. Die Ecke aus Schritt 1 misst 8 × 6 Bodenplatten.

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
- **Spielstand:** `localStorage`, Schlüssel `gewaechshaus_ecke_1`. Neue Felder in `frisch()` ergänzen, alte Spielstände müssen weiter laden.
- **Fertige Modelle:** Derzeit keine. Geprüfte freie Quellen (CC0), falls nötig: Quaternius, Kenney, KayKit. Das gekaufte „Garden Essentials Pack“ dürfte nicht in ein öffentliches Repo.

## Veröffentlichen

Änderungen auf einem Branch bauen und als Pull Request vorschlagen. Vercel erzeugt dazu eine Vorschau. Nach dem Zusammenführen in `main` ist der Stand unter `/garten/` live.
