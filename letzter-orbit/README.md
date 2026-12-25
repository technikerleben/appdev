# Letzter Orbit

Kapitel I „Fremder Boden“ ist ein eigenständiges, deutschsprachiges Point-and-Click-Adventure. Das Kapitel beginnt nach der Landung auf Kharon IV und endet mit dem ersten Funkkontakt. Der weitere Weg zum Hangar und der Flug in den Orbit sind noch offen.

Vom Stammverzeichnis des Repositorys mit einem statischen HTTP-Server starten, beispielsweise mit `python3 -m http.server 8000`. Dann [das Spiel](http://localhost:8000/letzter-orbit/) öffnen. Kein Build, keine externen Ressourcen.

## Bedienung

- Auf den Boden klicken oder tippen, um zu laufen. Objekte haben eine Standardaktion. Ein Verb oder einen Gegenstand auswählen, um eine andere Aktion zu versuchen.
- Zum Kombinieren beide Gegenstände nacheinander im Inventar wählen. „Schau an“ funktioniert auch im Inventar.
- Das Auge zeigt interaktive Stellen. ARI bietet Ziel, Anzugdiagnose und Hinweise. Über die seitlichen Pfeile oder per Wischgeste lässt sich die Landschaft verschieben.
- Über die Sauerstoffanzeige oder die Taste A öffnet sich das Anzugdisplay. Die Karte wächst beim Erkunden. Das Logbuch merkt sich Entdeckungen, Reparaturen und Entscheidungen.
- Eine neue Umgebungsmessung kostet 15 % Akku. Wiederholungen sind kostenlos. Kapsel 03 lädt den Akku beim Betreten. Die Messreihe ist optional und lässt sich auch nach dem ersten Funkkontakt abschließen.
- Die Sprechblase oben aktiviert die deutsche Sprachausgabe des Browsers. Der Lautsprecher schaltet Umgebungsgeräusche und Effekte getrennt davon. Die Texte bleiben lesbar.
- Im Bordmenü stehen Steuerung und Neustart. Der aktuelle Stand wird im lokalen Browserspeicher unter `letzter-orbit.1` gesichert.

## Aufbau

- `game.js` verwaltet Fortschritt, Szenen, Laufziele, Interaktionen, Geräusche und Speicherung.
- `systems.js` enthält Anzugdisplay, Umgebungsmessungen, Logbuch, Kartenansicht und Dialoge mit ARI.
- `terrain.js` bestimmt die begehbaren Flächen, die Hindernisse und die kürzeste Verbindung über die sichtbaren Eckpunkte.
- `voice.js` nutzt die Web Speech API und bevorzugt Geräte-Stimmen. Stimmenangebot und Netzwerkbedarf hängen vom Browser und vom Betriebssystem ab.
- `graphics.js` zeichnet die Figur, die Inventarobjekte und die Umgebungsanimationen. Die logischen Szenenkoordinaten reichen von (0, 0) bis (480, 200).
- `art/` enthält drei eigens generierte Panoramen, den Vordergrund, den mehrteiligen Raumanzug und eine eigens gestaltete Pixelschrift.
- `game.css` enthält die responsive Bedienoberfläche.
