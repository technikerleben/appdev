# Geräusche

Alle Klänge sind mit ElevenLabs Sound Effects v3 erzeugt (kostenloses Konto: nur privat nutzen, bei Veröffentlichung „elevenlabs.io“ nennen). Danach wurden sie zugeschnitten und ähnlich laut ausgesteuert.

- Die Dateien heißen wie das Ereignis im Spiel. Die Lautstärke steht in `LAUT` und `SCHLEIFEN` in `js/ton.js`.
- `tag.mp3`, `nacht.mp3`: Hintergrundschleifen. Anfang und Ende überlappen um 0,15 Sekunden (`RAND` in `js/ton.js`), gespielt werden nur die 14,5 Sekunden dazwischen (`LAENGE`). Wer die Datei tauscht, muss die Überlappung wieder anlegen.

Fehlt eine Datei, springt ein im Browser erzeugter Klang ein. Der Hintergrund bleibt dann still.
