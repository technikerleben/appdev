# Wichtel-Alarm um Mitternacht

Ein kleines Silvester-Point-and-Click-Adventure (10–15 Minuten) für Familien, spielbar ab dem Vorschulalter.
Die Wichtel haben das Steuerpult des Höhenfeuerwerks sabotiert: Sicherung, Hebel, Code, Buchstaben und Schlüssel.
Abgeleitet aus [der-leere-baum](https://github.com/technikerleben/der-leere-baum). Läuft als statische Seite unter `/silvester/`.

## Ordner

```text
index.html             Startseite (feste Basis /silvester/)
css/style.css          Gestaltung
js/game.js             Spiellogik, Orte, Klickflächen, Rätsel
js/texte.js            Sprechertexte, Tipps, Gegenstände
js/audio.js            Musik („Auld Lang Syne“) und Geräusche aus dem Browser, Wiedergabe der Stimmen
js/feuerwerk.js        Feuerwerk mit „2027“ (Ersatz, solange kein Video da ist)
js/snow.js             Schneefall (three.js, lokal in js/vendor)
assets/img/bg/         Hintergründe (1672×941)
assets/img/figuren/    Funki, Pumpernickel, Brummel
assets/img/objekte/    Gegenstände und Glücksbringer-Kacheln
assets/img/raetsel/    Rätselbilder in Großansicht
assets/audio/stimmen/  Sprachaufnahmen (Dateiname = Zeilen-ID in js/texte.js)
assets/video/          Videos (vid_intro.mp4, vid_feuerwerk.mp4)
tools/playtest.py      automatischer Durchlauf (python3 tools/playtest.py [mobil])
```

## Lösung

1. Sicherung: Knallerbsen (Baumstumpf im Wald) → Schuppen mit Taschenlampe ausleuchten → Knallerbsen auf Kater Brummel
2. Hebel: Foto unter dem Pult mit der Luftschlange angeln → oben, unten, oben
3. Code: Taschenlampe in die Wichtelhöhle → Glücksbringer-Bild → 3, 5, 2, 4
4. Buchstaben: Zettel an der Wand + Fernglas am Fenster → P, E, N, G
5. Schlüssel: Mütze im Fernglas antippen → Pumpernickel an der Tanne → Knallerbsen geben

## Medien ergänzen

Dateien unter ihrem Namen in den passenden Ordner legen (`.webp`, `.png` oder `.jpg`). Fehlt ein Bild, zeigt das Spiel einen Platzhalter.
Fehlt eine Sprachaufnahme, spricht die Gerätestimme. Neue Videos zusätzlich in `VIDEOS` oben in `js/game.js` eintragen.

## Adressen-Parameter

- `?von=Oma%20und%20Opa` ändert die Unterzeile im Abspann
- `?gruss=Prosit%20Neujahr!` ändert die Überschrift im Abspann
- `?debug` zeigt die Klickflächen
