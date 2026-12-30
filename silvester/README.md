# Wichtel-Alarm um Mitternacht

Ein Silvesterabenteuer für Familien. Funki möchte das Feuerwerk starten, aber die Wichtel haben das Steuerpult verstellt. Die Uhr rückt mit den fünf Reparaturen vor. Beim Suchen gibt es kein Zeitlimit.

**Spielen:** https://silvester-wichtel.vercel.app

Dahinter steht das Vercel-Projekt `silvester-wichtel` mit dem Stammordner `silvester/`. Live ist, was auf `main` liegt. `silvester/vercel.json` leitet dort die Pfade aus `<base href="/silvester/">` um, beides gehört zusammen. Die alte Adresse `appdev-pi.vercel.app/silvester` bleibt erreichbar. Spielstände gelten je Adresse und ziehen nicht mit um.

Das Spiel ist eine statische Seite unter `/silvester/`. Zum lokalen Spielen im Wurzelverzeichnis des Repos `python3 -m http.server 8000` starten und [das Spiel](http://localhost:8000/silvester/) im Browser öffnen. Die Gestaltung basiert auf [Der leere Baum](https://github.com/technikerleben/der-leere-baum).

## Änderungen ausprobieren und zurücknehmen

Auf dem Titelbildschirm rechts oben **Spieloptionen** öffnen. Im laufenden Spiel zuerst die Seite neu laden. Nach **Übernehmen** mit **Weiterspielen** fortsetzen. Die Auswahl gilt für diesen Browser und bleibt auch nach einer neuen Partie erhalten. Bei gesperrtem Browserspeicher gilt sie nur für diese Sitzung.

- Einzelne Häkchen schalten die jeweilige Erweiterung ein oder aus. Geschichte, Countdown und Schlussbild lassen sich unabhängig kombinieren.
- **Wie bisher** deaktiviert alle zwölf Erweiterungen. Die Korrekturen am Lösungswort und die Regel für die Knallerbsen bleiben erhalten.
- **Langes Feuerwerk (24 Sekunden)** zeigt Stern, Mond, Herz und Blume vor dem bisherigen Feuerwerk mit der Jahreszahl. Ohne Häkchen läuft die ursprüngliche zehnsekündige Fassung.
- **Empfohlen** aktiviert alles außer den Leuchtpunkten. Der Entdeckermodus ist für Kinder gedacht, die beim Finden kleiner Gegenstände Hilfe brauchen.
- **Abbrechen** verwirft die Auswahl. **Neu beginnen** löscht dagegen den Spielstand.

Die Optionen liegen unter `wichtel-alarm-optionen-v1`, getrennt vom Spielstand. Die Vorgaben für alle Browser ohne eigene Auswahl stehen in `js/options.js`. Der Git-Zweig [silvester-vor-erweiterungen-460004c](https://github.com/technikerleben/appdev/tree/silvester-vor-erweiterungen-460004c/silvester) sichert den vollständigen Ausgangsstand. Für eine technische Rücknahme nur die betroffenen Dateien im Ordner `silvester/` wiederherstellen, damit andere Projekte unverändert bleiben.

## Bedienung

- Tippe auf ein Objekt und wähle eine Aktion. Wähle im Inventar einen Gegenstand und danach sein Ziel im Bild oder einen zweiten Gegenstand. Ein erneuter Tipp auf den gewählten Gegenstand hebt die Auswahl auf.
- Mit „Ansehen“ öffnest du Hinweise. Vergrößere und verschiebe die Bilder. Im Wimmelbild kannst du Fundstellen markieren und durch einen weiteren Tipp wieder entfernen. Wähle für jeden Glücksbringer das passende Symbol. Die farbigen Markierungen bleiben gespeichert. Am Pult lassen sich Foto, Wimmelbild und Zettel anheften, beim Blick durchs Fernglas der Zettel. Ein Tipp auf das angeheftete Bild nimmt es ab.
- Auf kleinen Bildschirmen öffnet der erste Tipp auf das Buchstabenfeld eine größere Tastatur. Jeder Tipp auf eine der vier Tasten blättert zum nächsten Buchstaben.
- Ein Tipp während einer Sprechblase springt zum nächsten Satz. Funki oben rechts gibt zum aktuellen Rätsel bis zu drei Tipps. Vor der Auflösung fragt er nach. Die fünf Kontrollleuchten führen zum jeweiligen Rätselhinweis. Der runde Pfeil neben Funki wiederholt den letzten Satz oder einen bereits gehörten Tipp. Die Tippstufe bleibt dabei gleich.
- Das Spiel speichert lokal im Browser. „Weiterspielen“ lädt den letzten sicheren Stand. Nach einer Unterbrechung im Countdown kann man ihn erneut starten. „Neu beginnen“ löscht den Spielstand.

## Aufbau

| Datei | Aufgabe |
| --- | --- |
| `js/options.js`, `css/options.css` | Spieloptionen am Titelbild und Dialog zum Wiederholen |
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

Funki und Pumpernickel sprechen mit in ElevenLabs (Eleven v3) aufgenommenen Stimmen. Die vier Sammelaufnahmen wurden an den Pausen automatisch in die einzelnen Zeilen geschnitten und auf etwa −16 LUFS angeglichen. Beim Countdown sprechen sie abwechselnd, ab drei gemeinsam. Der Ton richtet sich nach dem Takt der angezeigten Zahlen. Fehlende Aufnahmen ersetzt nach Möglichkeit eine einzelne Browserstimme. Die MP3-Dateien liegen unter `assets/audio/stimmen/<Zeilen-ID>.mp3`. Die Vorlagen einschließlich der dynamisch ausgewählten Tipps stehen in `LINES` in `js/texte.js`. Alle übrigen Kommentare und die Vorlesefunktion für die Antwortauswahl verwenden weiterhin die Browserstimme.

In `js/speech.js` ist `VOICE_MODE` auf `hybrid` gesetzt. Wenn eine Aufnahme fehlt oder nicht rechtzeitig lädt, springt die Browserstimme ein. Die Modi `tts` und `audio` stehen für reine Browserstimmen bzw. reine Aufnahmen bei den Dialogen zur Verfügung. Beim Spielen ist keine Verbindung zu einem Sprachdienst für die MP3s erforderlich.

### Ersatzstimmen mit Piper erzeugen

Die früheren Piper-Aufnahmen liegen in der Git-Geschichte. Für einzelne neue Zeilen ohne ElevenLabs funktioniert weiterhin das Skript.

Die Modelle stammen aus [rhasspy/piper-voices auf Hugging Face](https://huggingface.co/rhasspy/piper-voices). Die Modellkarten nennen CC0 als Lizenz der jeweiligen Trainingsdatensätze. Die Tonhöhe und das Sprechtempo sind für die Figuren angepasst.

- Funki spricht mit [Kerstin medium](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/kerstin/medium).
- Pumpernickel spricht mit [Thorsten high](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/high).

Für neue Zeilen genügen Node.js, Python mit `piper-tts==1.9.2`, FFmpeg mit libmp3lame und die beiden Modelle samt ihren gleichnamigen `.onnx.json`-Dateien in einem gemeinsamen lokalen Ordner. Aus dem Ordner `silvester` beispielsweise `python3 tools/stimmen.py /pfad/zu/modellen intro_1 pk_3` ausführen. Ohne Zeilen-IDs erzeugt das Skript alle Aufnahmen neu. Eigene Aufnahmen können die einzelnen MP3s direkt ersetzen.

Die Bilder liegen unter `assets/img/`. Für die Hebel, die Mütze und den Zettel zählt auch die Position der Bilddetails. Nach einem Austausch die Ausschnitte in `css/art.css` und `js/pictures.js` prüfen. Beim Start lädt das Spiel nur die gewählte Fassung des Feuerwerks. [Feuerwerk-2027.mp4](assets/video/Feuerwerk-2027.mp4) enthält 14 Sekunden neue Partikelanimation vor dem bisherigen [vid_feuerwerk.mp4](assets/video/vid_feuerwerk.mp4). Das neue Video lässt sich einzeln mit Ton abspielen. Die Geräusche sind aus der vorhandenen Feuerwerksaufnahme geschnitten und zeitlich an die Explosionen angepasst.

Im Spiel bleibt das Video stummgeschaltet. Web Audio spielt je nach Fassung `assets/audio/sfx/feuerwerk_lang.mp3` oder `feuerwerk.mp3` über den Geräuschkanal ab und setzt nach einer Ladepause an der aktuellen Videoposition wieder ein. Bei einem Videofehler übernimmt das gezeichnete Ersatzfeuerwerk für 24 beziehungsweise 15 Sekunden.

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
4. **Buchstaben** – Nimm den Zettel und schaue mit dem Fernglas durchs Fenster. Lies die Schilder in der Reihenfolge Stern, Mond, Herz, Blume. Das ergibt PENG. Jede Taste blättert durch A, E, G, N, P und U.
5. **Schlüssel** – Tippe im Fernglas rechts neben dem Stern die rote Mütze an. Öffne die Holzkiste im Bauwagen und gib Pumpernickel im Wald ein paar Knallerbsen. Die Schachtel bleibt im Inventar. Stecke den Schlüssel ins Zündschloss.

Mit aktivierter Option „Geheimnisse und Funkis Scherze“ findest du das Familienfoto in der Metallkiste links auf dem Regal im Bauwagen. „Umdrehen“ zeigt den Wunschzettel. Das Foto für die Hebel liegt weiterhin hinter dem Ofen.

Drücke den roten Knopf einmal zum Start des Countdowns und beim Signal erneut für das Feuerwerk.

</details>
