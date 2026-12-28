# Geräusche

Alle Klänge sind mit ElevenLabs Sound Effects v3 erzeugt (kostenloses Konto: nur privat nutzen, bei Veröffentlichung verlangt ElevenLabs die Nennung „elevenlabs.io“, sie steht nicht mehr auf dem Startbildschirm). Danach wurden sie zugeschnitten und gleich laut ausgesteuert.

- `raum_*.mp3`: leiser Raumklang je Zimmer, 10 Sekunden, läuft als Schleife.
- `klingelzug.mp3`, `spieluhr.mp3`: je ein Einzelton mit 979,9 Hz. `js/ton.js` stimmt ihn auf die fünf Tonhöhen in `TOENE`. Wer die Datei tauscht, muss `GRUND` anpassen.
- `schlag.mp3`: ein Uhrschlag. Das Spiel spielt ihn dreizehnmal.
- Alle anderen heißen wie das Ereignis im Spiel. Die Lautstärke steht in `LAUT` in `js/ton.js`.

Fehlt eine Datei, springt ein einfacher, im Browser erzeugter Klang ein.
