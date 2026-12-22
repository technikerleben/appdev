# Wichtel-Alarm um Mitternacht

Ein Silvesterabenteuer für Familien. Funki möchte das Feuerwerk starten, aber die Wichtel haben das Steuerpult verstellt. Die Uhr rückt mit den fünf Reparaturen vor. Beim Suchen gibt es kein Zeitlimit.

Das Spiel ist eine statische Seite unter `/silvester/`. Zum lokalen Spielen im Wurzelverzeichnis des Repos `python3 -m http.server 8000` starten und [das Spiel](http://localhost:8000/silvester/) im Browser öffnen. Die Gestaltung basiert auf [Der leere Baum](https://github.com/technikerleben/der-leere-baum).

## Bedienung

- Tippe auf ein Objekt und wähle eine Aktion. Wähle im Inventar einen Gegenstand und danach sein Ziel im Bild oder einen zweiten Gegenstand. Ein erneuter Tipp auf den gewählten Gegenstand hebt die Auswahl auf.
- Mit „Ansehen“ öffnest du Hinweise. Vergrößere und verschiebe die Bilder. Im Wimmelbild kannst du Fundstellen markieren und durch einen weiteren Tipp wieder entfernen. Am Pult lässt sich das Foto anheften.
- Auf kleinen Bildschirmen öffnet der erste Tipp auf das Buchstabenfeld eine größere Tastatur. Tippe einen gewählten Buchstaben erneut an, um ihn zu entfernen.
- Ein Tipp während einer Sprechblase springt zum nächsten Satz. Funki oben rechts gibt zum aktuellen Rätsel bis zu drei Tipps. Vor der Auflösung fragt er nach.
- Das Spiel speichert lokal im Browser. „Weiterspielen“ lädt den letzten sicheren Stand. Nach einer Unterbrechung im Countdown kann man ihn erneut starten. „Neu beginnen“ löscht den Spielstand.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `js/game.js` | Aktionen, Dialogablauf, Inventar, Pult und Finale |
| `js/state.js` | Spielzustand, Rätselziele und Reparatur älterer Spielstände |
| `js/scenes.js` | Hintergründe, Gegenstände und Klickflächen auf der Bühne mit 1672 × 941 Bildpunkten |
| `js/texte.js`, `js/hints.js` | Dialogzeilen, Gegenstände und situationsbezogene Hinweise |
| `js/pictures.js`, `js/art.js` | Rätselbilder, Lupe, Markierungen und bewegte Bildelemente |
| `js/speech.js`, `js/audio.js` | Sprachausgabe, Musik und Geräusche |
| `js/snow.js`, `js/feuerwerk.js` | Schneefall und gezeichnetes Ersatzfeuerwerk auf Canvas |
| `css/style.css`, `css/art.css`, `css/ui.css` | Bühne, Requisiten und Bedienoberfläche |

Der Speicher verwendet weiter den Schlüssel `wichtel-alarm-spielstand-v2` und schreibt Daten im Format 3. So bleiben bestehende Spielstände auffindbar. Während einer unvollständigen Aktion bleibt der letzte sichere Stand erhalten.

## Medien und Einstellungen

Funki und Pumpernickel sprechen mit vorproduzierten deutschen Piper-Stimmen. Die MP3-Dateien liegen unter `assets/audio/stimmen/<Zeilen-ID>.mp3`. Die Vorlagen einschließlich der dynamisch ausgewählten Tipps stehen in `LINES` in `js/texte.js`. Alle übrigen Kommentare und die Vorlesefunktion für die Antwortauswahl verwenden weiterhin die Browserstimme.

In `js/speech.js` ist `VOICE_MODE` auf `hybrid` gesetzt. Wenn eine Aufnahme fehlt oder nicht rechtzeitig lädt, springt die Browserstimme ein. Die Modi `tts` und `audio` stehen für reine Browserstimmen bzw. reine Aufnahmen bei den Dialogen zur Verfügung. Beim Spielen ist keine Verbindung zu einem Sprachdienst für die MP3s erforderlich.

### Stimmen neu erzeugen

Die Modelle stammen aus [rhasspy/piper-voices auf Hugging Face](https://huggingface.co/rhasspy/piper-voices). Die Modellkarten nennen CC0 als Lizenz der jeweiligen Trainingsdatensätze. Die Tonhöhe und das Sprechtempo sind für die Figuren angepasst.

- Funki spricht mit [Kerstin medium](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/kerstin/medium).
- Pumpernickel spricht mit [Thorsten high](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high).

Für neue Zeilen genügen Node.js, Python mit `piper-tts==1.9.2`, FFmpeg mit libmp3lame und die beiden Modelle samt ihren gleichnamigen `.onnx.json`-Dateien in einem gemeinsamen lokalen Ordner. Aus dem Ordner `silvester` beispielsweise `python3 tools/stimmen.py /pfad/zu/modellen intro_1 pk_3` ausführen. Ohne Zeilen-IDs erzeugt das Skript alle Aufnahmen neu. Eigene Aufnahmen können die einzelnen MP3s direkt ersetzen.

Die Bilder liegen unter `assets/img/`. Für die Hebel, die Mütze und den Zettel zählt auch die Position der Bilddetails. Nach einem Austausch die Ausschnitte in `css/art.css` und `js/pictures.js` prüfen. Das Finale nutzt `assets/video/vid_feuerwerk.mp4` mit eigener Tonspur unter `assets/audio/sfx/`. Bei einem Wiedergabefehler startet das gezeichnete Feuerwerk.

- `?von=Oma%20und%20Opa` ändert die Unterzeile im Abspann.
- `?gruss=Prosit%20Neujahr!` ändert die Überschrift.
- `?debug` zeigt die Klickflächen und stellt den Spielzustand als `window.__S` für Tests bereit.

## Tests

Aus dem Ordner `silvester` mit Node.js 24 sowie Python mit Playwright und Chromium ausführen. Für einen vorhandenen Browser kann die Umgebungsvariable `CHROME` auf die ausführbare Datei zeigen.

```sh
node --test tools/state.test.mjs
python3 tools/playtest.py
python3 tools/playtest.py mobil
```

Der Browserdurchlauf startet einen lokalen Server, spielt bis zur Schlusskarte und legt Screenshots unter `tools/shots/` ab. Der mobile Test tauscht zuerst mit Pumpernickel, lädt neu und verjagt dann Brummel mit einer Knallerbse. Der Desktop-Test verjagt zuerst Brummel und prüft das Neuladen während der Katzenanimation und des Countdowns.

<details>
<summary>Lösungsweg mit Spoilern</summary>

1. **Sicherung** – Nimm die Taschenlampe von der Fensterbank und öffne die Holzkiste im Bauwagen. Mach im Schuppen Licht. Wähle die Knallerbsen aus und tippe auf Brummel oder seine Kiste. Beim Knall springt er weg. Nimm die Sicherung und setze sie ins Pult ein. Die Schachtel bleibt in beiden Rätselreihenfolgen im Inventar.
2. **Hebel** – Hol die Kaminzange im Schuppen. Zieh damit das Foto hinter dem Heizofen hervor. Stelle die Hebel auf oben, unten, oben.
3. **Zahlen** – Leuchte mit der Taschenlampe in die Baumhöhle. Im Bild sind drei Schornsteinfeger, fünf Kleeblätter, zwei Hufeisen und vier Schweinchen. Stelle 3524 ein.
4. **Buchstaben** – Nimm den Zettel und schaue mit dem Fernglas durchs Fenster. Lies die Schilder in der Reihenfolge Stern, Mond, Herz, Blume. Das ergibt PENG.
5. **Schlüssel** – Tippe im Fernglas rechts neben dem Stern die rote Mütze an. Öffne die Holzkiste im Bauwagen und gib Pumpernickel im Wald ein paar Knallerbsen. Die Schachtel bleibt im Inventar. Stecke den Schlüssel ins Zündschloss.

Drücke den roten Knopf einmal zum Start des Countdowns und beim Signal erneut für das Feuerwerk.

</details>
