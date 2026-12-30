# Kepler 03

[Arbeitsplan und aktuelle Übergabe für Claude und Codex](claude.md)

Ein deutschsprachiges Point-and-Click-Adventure auf Kharon IV. Das [kritische Review](review.md) dokumentiert die ursprünglichen Befunde, Änderungen und offenen Aufgaben.

## Ein Flug reicht

Die neue Fassung ist über „Ein Flug reicht · eigener Spielstand“ im Startbild und im Bordmenü erreichbar. Der direkte Einstieg ist `/letzter-orbit/?flug=1`. Bei einem Deployment mit diesem Ordner als Wurzel genügt `/?flug=1`. „Zur bisherigen Kampagne“ führt zum anderen Speicherplatz zurück.

Du beginnst vor Kapsel 03 auf Kharon IV. Such die Crew, finde heraus, warum der Antrieb der MÖWE abgeschaltet hat, und bring alle drei zur ALBATROS. Im Cockpit kannst du bis zur Startbestätigung wieder aussteigen. Eine falsche Schubentscheidung führt zurück zur Flugplanung.

Die neue Fassung speichert unter `letzter-orbit.einflug.1`. Lautstärke, Stimmen und Tipps teilt sie mit der bisherigen Kampagne. Die Skripte `flug.js` und `flugbild.js` steuern die neuen Rätsel und Anzeigen. Für die drei automatisierten Wege im Projektordner `node tests/einflug.cjs` ausführen.

## Bisherige Kampagne

Beim ersten Start wählst du „Mit Spielton“ oder „Leise spielen“. Die Wahl gilt für Film, Raumgeräusche, Schritte und Musik. Stimmen schaltest du getrennt ein. Danach kann das 68 Sekunden lange Intro abgespielt oder übersprungen werden. Bei vorhandenem Spielstand startet das Spiel direkt. Das Bordmenü bietet „Intro ansehen“ an. Der Film lädt erst nach Auswahl. Die eingeblendeten Dialoge spricht optional die Browserstimme.

- Kapitel I „Fremder Boden“ beginnt nach der Notlandung und endet mit dem ersten Funkkontakt.
- Kapitel II „Der vierte Takt“ beginnt rechts am Funkrelais auf der Hochebene. Seile dich zur Kapsel 07 ab, birg die Daten des Flugschreibers und folge dem ansteigenden Wracksteg zum offenen Hangartor. Bringe dort die Landefähre wieder ans Netz. Das Kapitel endet mit der Berechnung des Startfensters.
- Nach der Bergung des Speicherchips kannst du den Sender am Flugschreiber abschalten und die Schirmpilze am Ufer untersuchen. Für die Klopfprobe braucht der Scanner einmalig 15 % Akku. Stelle die vier Takte ein und vergleiche das Licht mit dem Ziel. Du kannst später wiederkommen. Der Versuch kostet keinen Sauerstoff.
- Enna und Jona haben unterschiedliche Pläne für die Außenkamera. Wenn du dich entscheidest, findest du nach der Besatzungsmeldung auf der ALBATROS eine zusätzliche Szene am Funkgerät und einen Eintrag im Flugbuch. Das Flugbuch nennt den Inhalt erst, wenn du die Aufnahme angesehen oder angehört hast. Die Rückkehr ist auf jedem Weg möglich.
- Kapitel III „Drei Plätze, zwei Anschlüsse“ beginnt am Handrad ganz rechts im Hangar, sobald die Startzeit berechnet ist. Finde Jona und Enna und bereite die MÖWE auf den Abflug vor. ARI kennt die offenen Aufgaben. Sobald alle drei Personen erfasst sind, übernimmst du mit „Ans Steuer“ den Flug. Wenn du noch weiter erkunden möchtest, kehre dafür später ins Cockpit zurück.
- Für die Verladung brauchst du zwei Bergungsteile. Schau in Kapsel 03 unter die Rückenlehne und an Kapsel 07 rechts neben den Ausstieg. Du kannst später zurückkehren. Die Teile belegen keine Plätze im Rucksack. Am Ladehebel probierst du aus, wie du die Leitung am Heck befestigen und Enna über den Spalt bringen kannst. Bis zur Bestätigung kannst du beides umlegen.
- Kapitel IV „Kurs nach Hause“ beginnt direkt in der MÖWE. Enna beschreibt über den Bordfunk, wo ihr Gurt nachgibt. Lass Jona den passenden Verschluss sichern und wähle am Radar eine sichere Flugbahn. Erst danach gibt es die Startfreigabe. Auch die mittleren Beschriftungen „Radar“ und „Bordfunk“ lassen sich antippen. „Flug starten“ löst den Aufstieg aus der Cockpitperspektive aus. Das Cockpit vibriert, unterstützte Geräte geben zusätzlich kurze Impulse. „Überspringen“ und reduzierte Bewegung lassen die Schubentscheidung bestehen. Je nach Befestigung meldet sich Jona oder Enna. Ein Fehlversuch führt zurück ins Cockpit. Ein alter Spielstand ohne Teilewahl behält seinen bisherigen Startablauf.
- Alle vier Kapitel verwenden dieselbe Seite und einen gemeinsamen Spielstand. Nur bei leerem Speicherplatz kann ein früherer Flug aus der separaten Vorschau übernommen werden. Ein gespeichertes Spiel am Boden hat immer Vorrang. Das alte Lesezeichen führt ins Hauptspiel.
- Beim Öffnen der Seitentür entsteht ein Kontrollpunkt für Kapitel III. Mit „Kapitel neu starten“ kommst du zum Handrad zurück. Beim Transport zur Ladeplattform geht es nach einem Abbruch am letzten sicheren Ort weiter. Sobald du den Hub bestätigt hast, setzt ein Neuladen bei der Nachprobe an. Den bereits abgeschlossenen Teil der Prüfung musst du nicht wiederholen.
- Die drei Zeitansagen von Jona folgen den erledigten Aufgaben für die Ladeplattform. Die Reihenfolge ist frei. Es gibt keinen Countdown und du kannst dir beim Spielen beliebig viel Zeit lassen.
- Ein alter Spielstand bleibt gültig. Beim ersten Abstieg wird zusätzlich ein Kontrollpunkt für „Kapitel neu starten“ angelegt. „Ganzes Spiel neu starten“ löscht nach Bestätigung auch Kapitel I.

Vom Stammverzeichnis des Repositorys mit einem statischen HTTP-Server starten, beispielsweise mit `python3 -m http.server 8000`. Dann [das Spiel](http://localhost:8000/letzter-orbit/) öffnen. Kein Build, keine externen Ressourcen.

## Bedienung

- Tippe auf den Boden zum Laufen oder direkt auf ein Objekt. Die Aktion passt sich dem Zustand an. Über „Ansehen“ untersuchst du Gegenstände. Unter „Mehr“ kannst du in I–III auch ungewöhnliche Aktionen ausprobieren.
- Tippe zum Kombinieren zuerst auf ein Inventarteil und danach auf das zweite Teil oder ein Ziel. Ein erneuter Tipp auf denselben Gegenstand oder Escape hebt die Auswahl auf.
- Im Bordmenü oben rechts kannst du jederzeit zwischen „Mit Tipps“ (Standard) und „Ohne Tipps“ wechseln. Beim ersten Start findest du diese Auswahl unter „Ton & Tipps“.
- Mit Tipps zeigen „Ziele“ oder die Leertaste erreichbare Objekte. ARI bietet gestufte Hinweise. Ohne Tipps entfallen die Markierungen, die Zielliste und ARIs Rätselhilfe auch im Scanner und in Untermenüs. Storydialoge, eigene Untersuchungen und Gespräche mit der Crew bleiben erhalten. Seitliche Pfeile und Wischgesten verschieben die Landschaft.
- Geräusche, Musik und Sprachausgabe haben eigene Schalter und Lautstärkeregler. Die Geräusche sind beim ersten Besuch aus. Mit dem Lautsprecher schaltest du Schritte und Raumklang ein. Beim Sprechen senkt das Spiel Musik, Wind und Raumklang ab. Nach der Klopfprobe und beim Heimflug erklingen kurze Musikstücke. Die Einstellungen gelten für alle vier Kapitel und bleiben im Browser unabhängig vom Spielstand gespeichert.
- Im Cockpit und Orbit nehmen die Instrumente den Platz des Inventars ein. In Schleuse B und auf der Brücke funktionieren Ansehen, Ziele und Inventar wieder wie am Boden. Das Flugbuch öffnet sich über die Besatzungsanzeige.
- Über die Sauerstoffanzeige oder die Taste A öffnet sich das Anzugdisplay. Die Karte wächst beim Erkunden. Das Logbuch merkt sich Entdeckungen, Reparaturen und Entscheidungen.
- Eine neue Umgebungsmessung kostet 15 % Akku. Wiederholungen sind kostenlos. Kapsel 03 lädt den Akku beim Betreten. Die drei Messungen aus Kapitel I sind optional. Eine Warnung an Sieben oder die Aufzeichnung des Signals hilft beim Flugschreiber. Der Vergleich der drei Messungen steht mit und ohne Tipps im Scanner. In der Schlucht und im Hangar gibt es je eine weitere lokale Messung.
- Zur Hochebene brauchst du 8 % Sauerstoff, in die Silberschlucht weitere 12 %. Am Wracksteg siehst du vor dem Losgehen den Verbrauch und den Rest für die Rückkehr. Der direkte Weg kostet 22 % je Richtung. Der Umweg zum Ventil kostet auf dem Hinweg insgesamt 54 %, davon 32 % beim Öffnen am Handrad unter dem Steg. Er versorgt die Außenschleuse dauerhaft mit Luft. Beim Betreten füllt sich dort dein Tank. Für den Flug braucht Enna weiterhin ihre eigene Flasche.
- Der Rückweg zu Kapsel 07 bleibt immer möglich. Dort laden die Reserveflaschen Sauerstoff und Akku auf. Auf dem Steg kannst du jederzeit umkehren. Erst beim Erreichen des anderen Ufers zählen die Kosten. Gespräche, Lesen und Rätsel kosten keine Luft. Auch ohne Tipps bleiben Warnungen aktiv.
- Die Sprechblase oben aktiviert die deutsche Sprachausgabe des Browsers. Der Lautsprecher schaltet Umgebungsgeräusche und Effekte getrennt davon. Die Texte bleiben lesbar.
- Im Bordmenü stehen Steuerung und Neustart. Der aktuelle Stand wird im lokalen Browserspeicher unter `letzter-orbit.1` gesichert. Die vorherige Fassung liegt unter `letzter-orbit.1.backup`. Bei einem Konflikt mit einem anderen Tab stoppt das Speichern im älteren Tab. „Stand neu laden“ übernimmt den gespeicherten Stand. Bei einem beschädigten Stand bietet „Spielstand reparieren“ die Sicherung oder einen Neustart an. Erst nach Bestätigung wird das Original unter `letzter-orbit.1.damaged` abgelegt und der aktive Speicherplatz neu geschrieben.

## Aufbau

- `controls.js` enthält die gemeinsamen Ziel- und Inventartasten sowie die Kameraführung aller Kapitel.
- `game.js` verwaltet Fortschritt, Szenen, Laufziele, Interaktionen und Speicherung.
- `settings.js` enthält das gemeinsame Bordmenü, die Einstellungen und die Geräuschsteuerung. Das Intro behält seinen eigenen Filmton.
- `klang.js` lädt die sechs MP3-Dateien in `klang/` bei Bedarf und nutzt denselben Audiokontext wie die Schritte und Triebwerke. Beim Raumwechsel blenden die Umgebungen ineinander über. `spur.mp3` und `heim.mp3` sind die beiden musikalischen Einsätze. Die übrigen vier Dateien sind Schleifen. Alle sechs Aufnahmen wurden für Kepler 03 erzeugt.
- `oxygen.js` berechnet die Wege am Wracksteg. Alte Spielstände auf dem Steg oder im Wrack behalten den früheren Verbrauch von 6 % je Richtung bis zur Rückkehr an Kapsel 07.
- `kharon.js` steuert den Sender, die Klopfprobe und die Kamerawahl. Das Ergebnis wird zusammen mit der Besatzungsmeldung in `kapitel-4/flight.js` ausgewertet.
- `chapter.js` ergänzt die Schauplätze, den Funkverkehr und die Reparaturrätsel des zweiten Kapitels.
- `rescue.js` steuert die Rettung, die Gespräche und den Sitzplan. `deck.js` zeichnet die Crew, die Liege und die beweglichen Teile im Schiff.
- `laden.js` steuert die Teilewahl und die Nachprobe. `ladebild.js` zeichnet die Verladung und die beiden Instrumente für den Aufstieg. Die [Regieprobe](planung/verladung.html) spielt beide Wege unabhängig vom Spielstand ab.
- `systems.js` enthält Anzugdisplay, Umgebungsmessungen, Logbuch, Kartenansicht und Dialoge mit ARI.
- `terrain.js` bestimmt die begehbaren Flächen, die Hindernisse und die kürzeste Verbindung über die sichtbaren Eckpunkte.
- `voice.js` nutzt die Web Speech API und bevorzugt Geräte-Stimmen. Stimmenangebot und Netzwerkbedarf hängen vom Browser und vom Betriebssystem ab.
- `graphics.js` zeichnet die Figur und die Umgebungsanimationen. Die logischen Szenenkoordinaten reichen von (0, 0) bis (480, 200).
- `liege.js` verwendet die Nahaufnahme `art/liege.webp` in Kapitel III. Beide Teile können per Antippen oder Ziehen montiert werden. Der erste Einbau bleibt im Spielstand erhalten. Die Fahrt zur Schleuse startet erst auf Wunsch.
- `tankstand.js` zeigt den Tankstand in Kapitel III. Beide Ventile, die drei Schaugläser und der gelbe Hebel teilen sich ihren Zustand mit dem Maschinenraum. Beim Tanken kann die Animation übersprungen werden. Die Schläuche werden erst beim Zurückdrücken des Hebels gelöst.
- `switchboard.js` zeigt den Stromverteiler der MÖWE in Kapitel II. Die drei Schalter und die Röhren im Hangar verwenden dieselben gespeicherten Zustände. Jede Zeile ist als ganze Fläche bedienbar. „ARI fragen“ erscheint nur im Spiel mit Tipps.
- `cabinet.js` steuert die Nahaufnahme des Sicherungskastens. Die Bilder `art/cabinet.webp` und `art/copper.webp` bilden Gehäuse und Einsatz. Die Bruchstücke lassen sich vor oder nach dem Besuch am Gepäckband entnehmen. Drehung und Einbau bleiben beim Laden erhalten. Bereits eingesetzte Sicherungen aus alten Spielständen lassen sich sofort prüfen.
- `examination.js` steuert Ennas Untersuchung. Die Bilder `patient.webp`, `exam.webp`, `treated.webp` und der transparente Handschuhbogen `hands.webp` liegen in `art/`. Befunde bleiben im Logbuch erhalten. Nach dem Laden steht die Figur wieder in der Schleuse.
- `equipment.js` verwaltet die transparenten Grafiken in `art/ausruestung.webp`. Gegenstände, Inventar und beide Darstellungen von Ennas Liege in Kapitel III und IV verwenden dieselbe Grafikdatei.
- `art/` enthält elf Panoramen, den Vordergrund, den mehrteiligen Raumanzug und eine eigens gestaltete Pixelschrift.
- `game.css` enthält die responsive Bedienoberfläche.

## Rätselbaum und Tests

Der [interaktive Rätselbaum](kapitel-3/) enthält die Lösungen und einen Wegeplan. Die Simulation läuft unabhängig vom Spielstand. Die Simulation fasst die Verladung im Schritt „Ennas Platz“ zusammen. Die einzelnen Bergungen, die neun Zuordnungen und der einmalige Hub werden im Spiel geprüft.

Mit `node kapitel-3/pruefen.cjs` lassen sich alle erreichbaren Kombinationen abgeschlossener Stationen auf Sackgassen, fehlende Gegenstände und das Limit von sechs Inventarplätzen prüfen.

`node tests/intro.cjs` prüft die Startauswahl, Wiedergabe, Dialogzeitpunkte und den Ausstieg bei einem Ladefehler mit simulierten Medienereignissen.

`node tests/spiel.cjs` spielt die drei Kapitel mit simulierten Klicks und vereinfachter Browserumgebung durch. Es prüft auch alternative Reihenfolgen, Neustarts und das Laden unterbrochener Fahrten. Die Darstellung und die Gerätestimmen müssen separat im Browser geprüft werden.

`node tests/ton.cjs` prüft die drei unabhängigen Tonregler, die Vorschau und gespeicherte Einstellungen mit simulierten Audiogeräten.

`node tests/klang.cjs` simuliert den Audiokontext, verzögerte Antworten, Raumwechsel, fehlende Dateien, die Absenkung bei Sprache, das Pausieren und Abbrechen von Musik. Außerdem prüft der Test die sechs Dateipfade.

`node kapitel-4/pruefen.cjs` prüft den Wechsel aus Kapitel III, die Übernahme älterer Spielstände, den Start, die Heimreise und beide Neustartoptionen.
