# Relaxo und der Schatz – GPS-Schnitzeljagd durch Wengern

Prototyp. Aufruf: `/schnitzeljagd/`. Kein Build.

Die Kinder laufen zu echten Orten. Ist das Handy nah genug, öffnet sich ein Rätsel. An jeder Station wartet ein wildes Pokémon (nur als Text, die Bilder sind eigene). Jede Lösung holt es ins Team und bringt eine Zahl für das Schloss an der Schatzkiste.

| Datei | Inhalt |
|---|---|
| `js/strecke.js` | Orte, Texte, Rätsel, Zahlencode. **Hier kann man am leichtesten eingreifen.** |
| `js/geo.js` | Entfernung, Richtung, Freigabe |
| `js/app.js` | Karte, GPS, Kompass, Spielablauf |
| `js/eltern.js` | Elternbereich: Orte setzen, Rätsel ändern, Link teilen |
| `sw.js` | Offline-Speicher |
| `karte/spielkarte.webp` | vereinfachte Karte für die Kinder, aus dem OSM-Ausschnitt abgeleitet |
| `karte/wengern.webp` | genauer Ausschnitt, nur beim Setzen der Stationen |

- **Zu Hause ausprobieren:** simuliert das Laufen, ein Tipp auf die Karte versetzt die Gruppe.
- **Elternbereich:** über den Startbildschirm oder den Knopf „Eltern“ im Spiel, PIN 2468 (`PIN` in `js/app.js`, nur gegen versehentliches Spicken).
- **Freigabe:** zwei GPS-Messungen nacheinander im Radius, jeweils auf 50 m oder besser genau.
- **Weitergeben:** Die geänderte Strecke steckt vollständig im geteilten Link. Es gibt keinen Server, der Standort verlässt das Handy nicht. Außerhalb des gespeicherten Ausschnitts lädt die Karte Kacheln von openstreetmap.org, der Server sieht dabei die Kartengegend.
- **GPS auf Vercel:** `vercel.json` sperrt den Standort für das ganze Repo und erlaubt ihn nur für diesen Ordner.

Karte: © OpenStreetMap-Mitwirkende (ODbL), Stand 23.12.2026. Leaflet (BSD-2), Schrift Baloo 2 (OFL).

Tests: `npm test` im Hauptordner.
