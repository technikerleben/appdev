# Letzter Orbit

Ein deutschsprachiges Point-and-Click-Adventure auf Kharon IV.

- Kapitel I „Fremder Boden“ beginnt nach der Notlandung und endet mit dem ersten Funkkontakt.
- Kapitel II „Der vierte Takt“ beginnt rechts am Funkrelais auf der Hochebene. Seile dich zur Kapsel 07 ab, birg die Daten des Flugschreibers und folge dem ansteigenden Wracksteg zum offenen Hangartor. Bringe dort die Landefähre wieder ans Netz. Das Kapitel endet mit der Berechnung des Startfensters. Die Rettung der Crew und der Start sind noch offen.
- Ein alter Spielstand bleibt gültig. Beim ersten Abstieg wird zusätzlich ein Kontrollpunkt für „Kapitel neu starten“ angelegt. „Ganzes Spiel neu starten“ löscht nach Bestätigung auch Kapitel I.

Vom Stammverzeichnis des Repositorys mit einem statischen HTTP-Server starten, beispielsweise mit `python3 -m http.server 8000`. Dann [das Spiel](http://localhost:8000/letzter-orbit/) öffnen. Kein Build, keine externen Ressourcen.

## Bedienung

- Auf den Boden klicken oder tippen, um zu laufen. Objekte haben eine Standardaktion. Ein Verb oder einen Gegenstand auswählen, um eine andere Aktion zu versuchen.
- Zum Kombinieren beide Gegenstände nacheinander im Inventar wählen. „Schau an“ funktioniert auch im Inventar.
- Das Auge zeigt interaktive Stellen. ARI bietet Ziel, Anzugdiagnose und Hinweise. Über die seitlichen Pfeile oder per Wischgeste lässt sich die Landschaft verschieben.
- Über die Sauerstoffanzeige oder die Taste A öffnet sich das Anzugdisplay. Die Karte wächst beim Erkunden. Das Logbuch merkt sich Entdeckungen, Reparaturen und Entscheidungen.
- Eine neue Umgebungsmessung kostet 15 % Akku. Wiederholungen sind kostenlos. Kapsel 03 lädt den Akku beim Betreten. Die drei Messungen aus Kapitel I sind optional. Eine Warnung an Sieben oder die Aufzeichnung des Signals hilft beim Flugschreiber. In der Schlucht und im Hangar gibt es je eine weitere lokale Messung.
- Der Aufstieg von der Absturzstelle kostet 8 % Sauerstoff, das Seil in die Silberschlucht 12 % und der Wracksteg zum Hangartor 6 % je vollständiger Überquerung. Reserveflaschen an Kapsel 07 füllen Luft und Akku auf. Es gibt keinen Echtzeit-Countdown.
- Die Sprechblase oben aktiviert die deutsche Sprachausgabe des Browsers. Der Lautsprecher schaltet Umgebungsgeräusche und Effekte getrennt davon. Die Texte bleiben lesbar.
- Im Bordmenü stehen Steuerung und Neustart. Der aktuelle Stand wird im lokalen Browserspeicher unter `letzter-orbit.1` gesichert.

## Aufbau

- `game.js` verwaltet Fortschritt, Szenen, Laufziele, Interaktionen, Geräusche und Speicherung.
- `chapter.js` ergänzt die Schauplätze, den Funkverkehr und die Reparaturrätsel des zweiten Kapitels.
- `systems.js` enthält Anzugdisplay, Umgebungsmessungen, Logbuch, Kartenansicht und Dialoge mit ARI.
- `terrain.js` bestimmt die begehbaren Flächen, die Hindernisse und die kürzeste Verbindung über die sichtbaren Eckpunkte.
- `voice.js` nutzt die Web Speech API und bevorzugt Geräte-Stimmen. Stimmenangebot und Netzwerkbedarf hängen vom Browser und vom Betriebssystem ab.
- `graphics.js` zeichnet die Figur, die Inventarobjekte und die Umgebungsanimationen. Die logischen Szenenkoordinaten reichen von (0, 0) bis (480, 200).
- `art/` enthält sechs eigens generierte Panoramen, den Vordergrund, den mehrteiligen Raumanzug und eine eigens gestaltete Pixelschrift.
- `game.css` enthält die responsive Bedienoberfläche.

## Entwurf für Kapitel III

Der [interaktive Rätselbaum](kapitel-3/) enthält die Lösungen und einen Wegeplan. Er läuft unabhängig vom Spiel. Beim Neuladen beginnt die Simulation von vorn. Die Daten in `kapitel-3/plan.js` beschreiben Voraussetzungen, Gegenstände, Hinweise und Reaktionen auf Fehlversuche.

Mit `node kapitel-3/pruefen.cjs` lassen sich alle erreichbaren Kombinationen abgeschlossener Stationen auf Sackgassen, fehlende Gegenstände und das Limit von sechs Inventarplätzen prüfen. Das ist ein Test des Entwurfs. Die neuen Räume sind noch nicht im Spiel.
