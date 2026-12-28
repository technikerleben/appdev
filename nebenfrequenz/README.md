# Nebenfrequenz · NF 72

Ein Radiohörspiel in einem Zimmer unter zwei Monden. [Radio öffnen](https://appdev-pi.vercel.app/nebenfrequenz/)

Die statische Seite läuft ohne Anmeldung und ohne Sprachdienst. Für einen lokalen Test im Stammordner von appdev `python -m http.server 8000` starten und [das Radio](http://localhost:8000/nebenfrequenz/) öffnen. Der Pfad unter /nebenfrequenz/ bleibt auch bei Weiterleitungen ohne abschließenden Schrägstrich erhalten.

## Bedienung

- Netz schaltet den Ton ein und aus. Die Programme teilen sich eine Uhr und laufen beim Senderwechsel weiter. Beim Ausschalten pausiert die Uhr.
- Auf der Skala tippen oder ziehen. Die Drehknöpfe reagieren auf horizontales und vertikales Ziehen, Mausrad und Pfeiltasten. Umschalt- und Pfeiltaste starten zusammen den Suchlauf.
- CC schaltet Untertitel zu. Das Frequenzbuch speichert pro Frequenz eine Notiz. Um eine Notiz zu löschen, den Eintrag bearbeiten und leer speichern.
- Der Browser merkt sich Frequenz, Lautstärke, Untertitel und Notizen lokal. Die Handlung beginnt nach dem Neuladen von vorn. Die Empfangszeit richtet sich nach der Uhr des Geräts.

## Tonstudio

Die Stimmen sind lokal mit Piper 1.9.2 erzeugt. Die Modellkarten für [Kerstin medium](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/kerstin/medium/MODEL_CARD) und [Thorsten high](https://huggingface.co/rhasspy/piper-voices/blob/main/de/de_DE/thorsten/high/MODEL_CARD) nennen jeweils CC0 für den deutschen Datensatz. Kerstin basiert auf der Stimme von Cori Samuel aus [Hi-Fi TTS](https://www.openslr.org/109/). Es werden nur die fertigen MP3-Dateien ausgespielt. Musik und Geräusche sind synthetisiert. Das Zimmer ist KI-generiert.

Für eine neue Mischung in `nebenfrequenz/produktion` mit Python 3.12 und FFmpeg samt libmp3lame arbeiten.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python stimmen.py
python sprechen.py
python mix.py
```

Die Regie in `scripts.py` kombiniert Sprecherkürzel, Längenfaktor und Text mit Pausen in Sekunden und Musikmarken. Vor einer Neuproduktion nach Textänderungen die betroffenen WAV-Dateien in `cuts` entfernen, bei neuen Zeilen alle Schnitte der Sendung ab der ersten Änderung. Die Sprachsynthese erzeugt bei jedem Durchlauf kleine Variationen. `mix.py` aktualisiert die MP3-Dateien und die zugehörigen Untertitel in `texte.js` gemeinsam. Lokale Modelle und Rohaufnahmen bleiben außerhalb von Git.

## Optionale Originalgeräusche für die nächste Mischung

Alle Szenen sind bereits vertont. Für mehr räumliche Tiefe sind zwei Aufnahmen besonders interessant. Bitte separat und ohne Musik erzeugen. WAV, falls verfügbar.

**watt-brandung.wav · 30 Sekunden · Loop**

> Single continuous field recording from knee height on an empty North Sea mudflat at night. Shallow, uneven wavelets lap against a half-submerged wooden post close to the microphone. A soft rolling surf line far away, light offshore wind, one faint creak. Restrained and realistic. No voices, birds, telephone, rain, music or dramatic effects. Seamless loop, steady level, no fade.

**watt-telefon.wav · 3 Sekunden · einmalig**

> One short burst of a real 1970s West German desk telephone with twin metal bells and a mechanical clapper. First a tiny relay click, then exactly one second of fast alternating metallic strikes, followed by the natural dying resonance and silence. Recorded dry, close and isolated, no room reverb, no second ring, no dial tone, no other sounds.

Die getrennten Spuren erlauben, die Klingelzeitpunkte in der Mischung beizubehalten. An ihnen hängt eine Reaktion im Hörspiel.
