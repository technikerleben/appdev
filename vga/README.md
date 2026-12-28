# Asterion – Das verstummte Signal

Ein eigenständiger Point-and-Click-Prototyp mit sechs Raumschiff-Szenen.

## Aufrufen
Im bestehenden Vercel-Deployment des Repository-Roots: `/vga/` (auch `/vga`).
Kein Buildschritt, keine externe Bibliothek und kein Backend nötig. CSS und JavaScript sind getrennt und mit der bestehenden Content-Security-Policy kompatibel.

Lokal im Repository-Root z. B. `python3 -m http.server 8000`, dann http://localhost:8000/vga/.

## Spielen
Wähle Ansehen, Benutzen, Nehmen usw. und klicke oder tippe auf Objekte. Mit dem Schiffsplan kannst du den Turbolift benutzen. Der Spielstand bleibt lokal im Browser. Hinweise stehen in der Missionsübersicht.

## VGA-Technik
Die prozedural gezeichneten, originalen Hintergründe bestehen aus einem 320 × 240 großen Uint8Array mit Farbindexen. Der Renderer mappt die Indizes auf eine 256 Einträge große RGB-Palette. Die einzelnen Palettengruppen werden unabhängig zyklisch verschoben; der Hintergrundpixelpuffer wird dabei nicht verändert. Der Renderer arbeitet über ImageData. Die Figur wird als separate Pixel-Sprite-Animation gezeichnet.

Farbgruppen: 160–175 Energie, 176–191 Konsolen, 192–207 Licht, 208–223 Sterne, 224–239 Warnung, 240–255 Scanner.
Normalbetrieb ändert die Palette, ohne neue Hintergrundgrafiken zu benötigen.

Das Grafiklabor bietet Tempo, Pause, Anzeige der Hotspots, Normalbetriebs-Vorschau und JSON-Export der Szene inklusive Pixelindizes, Palette, Rotationsgruppen und Hotspot-Koordinaten.

## Erweiterung
`ART`: Funktionen zum Zeichnen der Räume.
`sceneData`: Raumname, Deck, Startposition, Hotspots und Interaktionsziele.
`handle()`: Spielzustände und Rätsel.
`cycles`: Farbrotationsgruppen.

Ausbaustufen: Gemalte indizierte Hintergrundbilder statt prozeduraler Testgrafik, vollständiger grafischer Szeneneditor, komplexere Wegfindung, sprechende Figuren und mehr Rätsel. In diesem Prototyp bewegt sich die Figur auf einer freien unteren Bodenfläche direkt zum Ziel.
