# Kommissarin Jetzt und das Haus Immerda

Ein skurriler Krimi als Escape-Spiel im Browser: ein Haus, neun Orte, jedes Zimmer eine andere Zeit. Spielbarer Prototyp mit allen 14 Rätseln und fünf Ausgängen. Die Bilder sind gezeichnete Platzhalter.

**Spielen:** https://appdev-pi.vercel.app/immerda/

## Bedienung

- Dinge antippen und eine Handlung wählen. Türen öffnen sich direkt.
- Gegenstand in der Tasche antippen, dann das Ziel im Raum oder einen zweiten Gegenstand.
- In den Räumen verrät nichts, was anklickbar ist: kein Rahmen, kein anderer Mauszeiger, kein Namensschildchen. Wer festhängt, findet auf „Leicht“ im Menü „Anklickbares kurz zeigen“, auf „Schwer“ gibt es das nicht. Vollbild gibt es auf dem Startbild und als Knopf oben in der Leiste. Die Karte gibt es, sobald Kork untersucht wurde.
- Der Flur hat zwei Seiten wie auf dem Hausplan. „Umdrehen“ zeigt die andere Wand.
- Das Notizbuch enthält eigene Notizen, wörtlich Gehörtes und eine Verdachtstafel.
- Der Kuckuck im Flur gibt zu begonnenen Rätseln drei Tipps.
- **Leicht:** Der zweite falsche Verdacht beendet den Fall. **Schwer:** schon der erste. Danach beginnt alles von vorn.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `js/logik.js` | Regeln, Rätsellösungen, Beweise, Spielstand |
| `js/handlung.js` | Was beim Ansehen, Nehmen, Benutzen und Verbinden passiert |
| `js/texte.js` | Gespräche, Gegenstände, Tipps, Enden |
| `js/raeume.js` | Lage aller Dinge in den Räumen |
| `js/ansichten.js` | Nahaufnahmen, Karte, Notizbuch, Verdacht |
| `js/spiel.js` | Bühne, Sprechblasen, Tasche, Speichern |
| `js/kunst.js`, `js/bilder.js` | Platzhalter und ihr Austausch, siehe [bilder/LIESMICH.md](bilder/LIESMICH.md) |
| `js/ton.js` | Im Browser erzeugte Geräusche |

## Prüfen

```sh
node --test tests/immerda.test.js
node immerda/tests/durchlauf.cjs desktop
```

Der erste Test löst den Fall in 60 gewürfelten Reihenfolgen. Der zweite spielt ihn mit Playwright über die Oberfläche durch, auch mit `hoch` oder `quer` als Handy.

Schriften: Bangers und Comic Neue, im Vorspann zusätzlich Caveat Bold (SIL Open Font License 1.1; siehe `fonts/caveat-OFL.txt`).

## Vorspann

Beim ersten Start eines neuen Falls spielt `video/intro.mp4` (40 Sekunden, 720p/Web-Fassung) mit den originalen Papiergrafiken, deutscher Sprache und eingebrannten Untertiteln. Er beachtet die Ton-Einstellung, ist per Schaltfläche oder Escape überspringbar und wird beim Fortsetzen nicht wiederholt. Bei Lade- oder Wiedergabefehlern erscheinen die ursprünglichen Dialoge. Der Film verändert keine Rätsel, Beweise oder Gegenstände.

Die Kameraanimation ist reproduzierbar: `cd immerda && node video/render_stage.mjs && python video/render_intro.py` (Node, Inkscape, Python/Pillow, FFmpeg, FontTools mit Brotli für die Ziffern aus der eingebauten Bangers-Schrift; Python-Pfad bei Bedarf über `PYTHON_FONTTOOLS` setzen). Eine optionale fertige Tonmischung kann mit `--audio datei.wav` angegeben werden. Die Sprachzeilen entstehen lokal mit Piper (getestet mit `piper-tts==1.9.2`) und den öffentlichen Modellen aus [rhasspy/piper-voices auf Hugging Face](https://huggingface.co/rhasspy/piper-voices): [Kerstin medium](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/kerstin/medium) für Henrike Jetzt und [Thorsten Emotional medium](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten_emotional/medium) (amused, Sprecher 0) für den Kuckuck. Die vier WAVs erzeugt `python video/synth_intro.py MODELLORDNER WAVORDNER` (jeweils .onnx und .onnx.json in den Modellordner laden). Die generierten Sprach- und Effektstems sowie Modellgewichte werden nicht im Repository gespeichert. Die Tonmischung mit dem bisherigen Effektstem erstellt `python video/mix_intro.py EFFEKTE.wav WAVORDNER/narration.wav WAVORDNER/henrike.wav WAVORDNER/kuckuck.wav WAVORDNER/discovery.wav mix.wav` (zusätzlich NumPy). Die Web-Fassung wird aus dem gerenderten Film mit FFmpeg auf 1280 × 720 skaliert.

`node --test immerda/tests/intro.test.mjs` prüft das Schließen, Überspringen, die Ton-Einstellung und den Dialog-Fallback.
