# Drei Küsten · Inselwelt

Unter `/inseln2/` vom Projektstamm aus aufrufen. Das Hochformat-Spiel läuft ohne Build. Die Schriften kommen aus dem bestehenden Ordner `/inseln/fonts/`. Diese Variante schreibt nur in eigene LocalStorage-Schlüssel mit dem Präfix `inselwelt-2-`.

## Spielen

Tippe eine Insel an oder zoome mit zwei Fingern in die Karte hinein. Mit einem Finger verschiebst du sie. Die Namen unten zentrieren die jeweilige Insel. „Alle“ zeigt das ganze Revier, die Ladung an Bord und die Schiffssteuerung. Auf dem Desktop funktioniert auch das Mausrad.

Jede Insel hat 24 Plätze. Die vier blauen Plätze liegen am Hafen. Je weiter der Weg ins Hochland führt, desto länger dauert die Lieferung. Plätze, die am selben Weg unmittelbar aufeinander folgen, zählen als Nachbarn. In der Bauauswahl siehst du die Vorteile. Das Kontor am Anleger öffnet den Ausbau von Transport und Handel.

## Entwicklung

- `js/daten.js` enthält die Regeln, Platznummern und Nachbarschaftswege.
- `js/welt.js` ordnet die Koordinaten jeder Insel zu und berechnet die Schiffsrouten. Der Wind und die Fahrzeit folgen weiterhin den nautischen Positionen aus den Spieldaten.
- `js/szene.js` zeichnet die gemeinsame Welt mit der Grafik aus `atlas.webp`. Die Küsten werden je Insel und Jahreszeit zwischengespeichert.
- `js/app.js` verbindet Kamera, Touch-Eingabe und Dialoge mit dem Spielkern. Die letzte Partie bleibt lokal im jeweiligen Browser.
- `node --test inseln2/test.mjs` prüft Platzabstände, Nachbarn, Speichern und Schiffswege.
