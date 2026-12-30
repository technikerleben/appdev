# Mahābala begehbar

Begehbare 3D-Karte der Welt aus Christophs Roman *Mahābala*. Ein Arbeitswerkzeug für den Autor beim Weiterschreiben, nicht für Leserinnen und Leser. Sie verrät die ganze Handlung und trägt deshalb `noindex`. Den Manuskripttext selbst nicht ins Repo legen.

## Grundsätze

- Maßgeblich ist Manuskript 1. Es liegt im Claude-Projekt „Mahabala“, nicht hier. Was der Text nicht sagt, ist angenommen und steht beim Ort unter `offen`.
- Gedämpft realistischer Stil, alles wird live gerendert. Keine Bilddateien: Texturen entstehen im Canvas, der Himmel im Shader.
- Keine Menschen und keine Silhouetten. Nur Spuren: ein Koffer, ein Helm, zwei Becher.
- Kein Mond, keine Tiere im Ozean, kein Militärvokabular.

## Aufbau

Kein Build-Schritt. `lib/three.js` ist ein fertiges Bündel von three.js 0.187.0 (MIT).

- `js/start.js`: Ortswechsel, Marken, Karten, Zeitschalter, Bildschleife
- `js/orte.js`: alle Texte. `ORTE` je Ort (`zeiten`, `handlung`, `offen`), `DINGE` für die hellen Punkte
- `js/orbit.js`, `js/sturm.js`, `js/aussen.js`: Planet, Abstieg, Sāgara von außen
- `js/innen.js`: Zentraler Hof, Unterkunft C-17 und die Helfer für Innenräume
- `js/kai.js`: der Kai von außen, Schleusenraum, Außenring drei, Regelungsring, Regelungsraum, Sicherungsraum
- `js/sagara.js`: Gang zum Laborring, Labor 4, Halle 4, Depot, Anleger, Raum ohne Fenster, Plateaukante, Anjalis Tauchbasis
- `js/klang.js`: erzeugter Ton

Ein Ort ist eine Funktion `(renderer) => {sz, cam, belichtung, marken, ziehen, lauf(dt,t), gang?, boden?, stelle?(z), start?()}`. Neue Orte in `start.js` unter `bauen`, `KLANG` und `GRUPPEN` eintragen und in `orte.js` beschreiben.

## Fallstricke

- Glas und andere durchsichtige Flächen brauchen `depthWrite:false`.
- Schatten werden nur nach Orts- und Zeitwechsel neu gerechnet (`shadowMap.needsUpdate`).
- Inhaltsrichtlinie der Seite: keine fremden Server, kein Inline-Skript. Schriften liegen in `schrift/`.
- Relative Pfade hängen an `<base href="/mahabala/">`.

## Stand

Fertig: Orbit, Abstieg, Sāgara mit acht Innenräumen, Plateaukante, Anjalis Tauchbasis, der Kai mit fünf Räumen.
Offen in Sāgara: Sitzungsraum der Kommission, Verbindungsgang mit eingeschlagener Scheibe, in der Tauchbasis Schacht und zweite Schleuse.
Danach: TerraNova, die ganze Kugel mit allen Kolonien, die Erde.
