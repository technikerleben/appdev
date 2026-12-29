# Kommissarin Jetzt und das Haus Immerda

Ein skurriler Krimi als Escape-Spiel im Browser: ein Haus, neun Orte, jedes Zimmer eine andere Zeit. Alle 14 Rätsel führen gemeinsam zur Auflösung an der Standuhr.

**Spielen:** https://immerda.vercel.app

Veröffentlicht und geprüft wird nur noch dort, siehe [AGENTS.md](AGENTS.md).

## Bedienung

- Dinge antippen und eine Handlung wählen. Türen öffnen sich direkt.
- Gegenstand in der Tasche antippen, dann das Ziel im Raum oder einen zweiten Gegenstand.
- In den Räumen verrät nichts, was anklickbar ist: kein Rahmen, kein anderer Mauszeiger, kein Namensschildchen. Wer festhängt, findet auf „Leicht“ im Menü „Anklickbares kurz zeigen“, auf „Schwer“ gibt es das nicht. Vollbild gibt es auf dem Startbild und als Knopf oben in der Leiste. Die Karte gibt es, sobald Kork untersucht wurde.
- Der Flur hat zwei Seiten wie auf dem Hausplan. „Umdrehen“ zeigt die andere Wand.
- Das Notizbuch enthält eigene Notizen, wörtlich Gehörtes, die Verdachtstafel und die Fallakte. Die Fallakte zählt gelöste Rätsel unabhängig von ihrer Reihenfolge.
- Auf der Verdachtstafel können Sie jederzeit eine bekannte Person vormerken, wechseln oder den Verdacht zurücknehmen. Das Spiel speichert jeden Wechsel mit dem Rätselstand. Erst die Fallbilanz verrät, seit wann Ihr letzter Verdacht bestand und ob er stimmte. Ein Irrtum oder ein leerer Eintrag hat keine Nachteile.
- **Leicht** bietet bis zu drei Kuckuck-Tipps pro begonnenem Rätsel und zeigt entdeckte offene Spuren in der Fallakte. **Schwer** bietet einen Tipp und nur den Gesamtzähler.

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
| `js/stimme.js` | Vorlesen mit der Sprachausgabe des Browsers, ab Werk aus |
| `js/ton.js` | Geräusche und Raumklänge aus `ton/`, siehe [ton/LIESMICH.md](ton/LIESMICH.md) |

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



## Belohnungsfilm

Nach allen 14 Rätseln weist der Kuckuck auf den Abschluss hin. Dazu gehören auch Lolas Platte, das Foto von Nils und Ilvy sowie der Handschriftenvergleich. Tippen Sie im Flur auf die Standuhr und wählen Sie „Fall abschließen“. Das gut zweiminütige Finale (1280 × 720, 60 FPS, H.264/AAC) läuft unabhängig vom Verdacht. Der erste Teil „Was geschehen ist“ rekonstruiert in 49 Sekunden die Türregel, die Alibis, Gerdas Motiv und den Tathergang. Anschließend folgt der 83-sekündige Film „Montag“. Die Auflösung bleibt in der Fallbilanz zum Nachlesen verfügbar. Überspringen und Escape führen ebenfalls zur Bilanz. Bei einem Ladefehler erscheint zusätzlich die Schlussgeschichte.

Die GitHub-Schnittstelle begrenzt die Dateigröße bei Uploads. Darum liegen die **exakten MP4-Bytes** als 14 Binärteile in `video/finale/`. Beim Spielende werden sie mit Ladefortschritt einmal geladen und als eine MP4 im Browser abgespielt (keine Schnitte zwischen den Teilen). Die CSP erlaubt die lokale Blob-URL nur für Immerda. Für eine eigenständige MP4 kann man die Teile ohne Neukodierung zusammensetzen:

```sh
cat immerda/video/finale/auftakt-*.bin immerda/video/finale/part-*.bin > Immerda-Finale.mp4
```

SHA-256: `a3fbae3ca0d2169b5057fff3cf74801a1beb31d80090bca7c4260aa5c26a13f8`. Der Film wird nicht beim normalen Spielstart vorgeladen.
