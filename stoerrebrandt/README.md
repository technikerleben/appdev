# Stoerrebrandt-Kampagne

Spielleiter-Cockpits für eine mehrteilige DSA-Kampagne. Jede Seite ist eine einzelne, in sich geschlossene HTML-Datei und läuft auch offline, wenn man sie herunterlädt.

## Inhalt

| Pfad | Teil | Stand |
|---|---|---|
| `havena/index.html` | Teil 2 – Havena | gespielt und abgeschlossen |
| `thorwal/index.html` | Teil 3 – Thorwal | elf Knoten mit Vorlesetexten, Kalender der vierzig Tage, neun Handouts fertig |
| `karte/index.html` | Teil 3 – Thorwal | interaktive 3D-Stadtkarte mit Heldenposition und Reiseweg |
| `material/` | Zusammenfassungen, Spielertexte, Bildprompts, Planung | laufend |
| `material/videos/thorwal-intro.mp4` | Thorwal-Vorspann mit Ton für das Kartenfenster | 35 Sekunden, 1080p, 11,6 MB |
| `material/pdf/` | Handouts als druckfertige A4-PDF, einzeln und gesammelt | T1–T8, T7, T7b fertig |
| `o1-…webp` bis `o8-…webp` | Teil 3 – Thorwal | Ortsbilder nach `material/Thorwal_Bildprompt_Orte.md` |
| `material/handout-bilder/` | Jedes Handout-Blatt als Bild (WebP, 160 dpi) für die Anzeige auf dem Fernseher | T1–T8, T7 Blatt I–III, T7b |
| `material/bilder/` | Figurenbögen P1 und P2 im Original, Einzelporträts ohne Namensplakette | sechs von acht Figuren, Tjalfe und Ylva fehlen noch |

Die sechs Porträts sind zusätzlich als Daten-URI in `thorwal/index.html` eingebettet, damit das Cockpit als Einzeldatei portabel bleibt. Sie erscheinen auf den Figurenkarten und in der Knoten-Seitenspalte unter „Gesichter in diesem Knoten“; ein Klick zeigt das Bild bildschirmfüllend zum Herzeigen, ohne Namen. Der Bogen P1 wurde noch mit den alten Platzhaltern „Der alte Seemann“ und „Der Kontorschreiber“ erzeugt; diese beiden Bilder sind nicht eingebunden.

Das Thorwal-Cockpit verlinkt die Handout-PDF direkt: auf jeder Handout-Karte unter „Druckfassung“, in der Seitenspalte jedes Knotens und gesammelt oben im Handout-Register. Die Links sind relativ (`../material/pdf/…`) und funktionieren nur, solange das Cockpit neben dem Materialordner liegt. Lädt man `thorwal/index.html` allein herunter, bleibt die Seite vollständig benutzbar, nur die PDF-Links laufen dann ins Leere.

## 3D-Karte Thorwal

`karte/` enthält die Karte und ihre Bibliotheken unter `karte/vendor/` (three.js r128 mit OrbitControls, MIT-Lizenz, sowie die Schriften Grenze Gotisch und Alegreya Sans, SIL OFL). Alles liegt lokal, weil die CSP dieses Pfads keine fremden Skripte und Schriften erlaubt.

Die Ortsbilder werden aus `stoerrebrandt/` geladen. Fest verknüpft sind:

| Datei | Ort |
|---|---|
| `o1-stoerrebrandt-kontor.webp` | Stoerrebrandt-Kontor (WS02) |
| `o2-hafenmeisterei-am-bodirufer.webp` | Hafenmeisterei am Bodirufer (BU02) |
| `o3-kartothek.webp` | Kartothek (WS08) |
| `o4-schule-der-hellsicht.webp` | Schule der Hellsicht (WS05) |
| `o5-swafnir-halla.webp` | Swafnir-Halla (T05) |
| `o6-folkehalla.webp` | Folkehalla (OS04) |
| `o7-gluecklicher-zechpreller.webp` | Glücklicher Zechpreller (G04) |
| `o8-werft-aril-arnesson.webp` | Werft Aril Arnesson (BU03) |

Fehlt eine Datei, zeigt die Karte den Ort ohne Bild. Weitere Bilder lassen sich in der Karte über „Bearbeiten“ → „Bilddatei“ jedem Ort zuweisen. Die Lage der Orte ist teils geschätzt (in der Karte vermerkt) und lässt sich verschieben. Der Spielstand liegt im `localStorage` unter `thorwal-karte-v1`.

Teil 1 (Grangor) liegt nicht als Cockpit vor. Teil 4 ist noch nicht geplant.

## Aufrufen

- Übersicht: `/stoerrebrandt/`
- Havena: `/stoerrebrandt/havena/`
- Thorwal: `/stoerrebrandt/thorwal/`

Das Projekt ist SSO-geschützt. Die Seiten enthalten Spielleiterwissen und sind zusätzlich per `X-Robots-Tag` von der Indexierung ausgenommen.

## Technischer Hinweis

Die Cockpits führen ihr gesamtes JavaScript inline in der HTML-Datei, damit sie als Einzeldatei weitergegeben und offline benutzt werden können. Die globale CSP des Projekts erlaubt kein Inline-Skript, deshalb enthält `vercel.json` eine auf `/stoerrebrandt/(.*)` begrenzte Ausnahme mit `script-src 'self' 'unsafe-inline'`. Alle anderen Pfade bleiben unverändert.

Wenn diese Ausnahme irgendwann stören sollte, lässt sich das Skript pro Cockpit in eine eigene `app.js` auslagern. Dann ist die Datei allerdings nicht mehr als Einzeldatei portabel.

## Daten

Notizen, Marker, Knotenfortschritt und die Heldengruppe liegen im `localStorage` des jeweiligen Browsers, getrennt pro Cockpit (`havena-cockpit-v2`, `thorwal-cockpit-v1`). Sie wandern nicht zwischen Geräten. Jedes Cockpit hat oben rechts „Sichern“ und „Laden“ für den Export als JSON.

Die Karte enthält bewusst nur Ortsnamen und Bilder, keine Abenteuerinhalte. Beschreibungen, Knoten und Kürzel stehen ausschließlich im Cockpit und im Material.

## Fernseher im Thorwal-Cockpit

Für den Spieltisch mit zweitem Bildschirm: Cockpit und Karte laufen als zwei Fenster im selben Browser, die Karte im Vollbild (F11) auf dem Fernseher. Im Cockpit oben links zeigt die Karte „Fernseher“, ob die Karte gefunden wurde. Die Knöpfe „Auf TV“ an Porträts und Handouts schicken das Bild auf die Karte, „Ausblenden“ holt die Karte zurück. Auf dem Fernseher schließt auch ein Klick oder Esc die Anzeige.

### Intro abspielen

1. Im Bereich **Fernseher** auf **Karte öffnen** klicken und das Kartenfenster auf den zweiten Bildschirm ziehen. Sobald beide Fenster verbunden sind, lädt die Karte das Intro vor.
2. **Intro abspielen** wählen. Falls der Browser den Ton blockiert, im Kartenfenster **Mit Ton starten** anklicken.
3. Im Cockpit stehen **Pause**, **Fortsetzen** und **Beenden** zur Verfügung. Am Ende des Films erscheint die Karte automatisch wieder. Auch ein Klick auf den Film oder Esc im Kartenfenster beendet die Wiedergabe. Die Kameraposition bleibt erhalten.

Die MP4 wird direkt im Kartenfenster geladen. Das Cockpit sendet Steuerbefehle und empfängt die aktuelle Spielzeit. Zum lokalen Betrieb beide Seiten über denselben lokalen Webserver öffnen.

Technisch sprechen beide Seiten über einen `BroadcastChannel` namens `stoerrebrandt-buehne`, ersatzweise über `storage`-Ereignisse. Das braucht keinen Server, funktioniert aber nur im selben Browser auf demselben Rechner und nur, wenn beide Seiten von derselben Adresse kommen (beide von Vercel oder beide vom selben lokalen Webserver).

Die Karte speichert nichts davon. Die Bilder kommen nur während der Sitzung vom Cockpit herüber und sind nach dem Neuladen weg. Die Karte enthält damit weiterhin keine Abenteuerinhalte.
