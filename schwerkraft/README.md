# Schwerkraft-Testraum

Würfelraum (10 × 10 × 10 m) zum Ausprobieren von Physikrätseln im Browser, ohne Geschichte und ohne Rätselbaum. Die Schwerkraft lässt sich ausschalten, und jede der sechs Wände kann unten sein. Adresse: `/schwerkraft`.

## Aufbau

- `js/raum.js`: Maße, Wände, Texte der Stationen, Labyrinth (reine Daten)
- `js/welt.js`: Physik, Spielfigur und Stationen mit Jolt, ohne Grafik. Läuft auch in Node
- `js/szene.js`: Darstellung mit three.js, liest die Welt nur aus
- `js/spiel.js`: Steuerung, Anzeige, Ablauf
- `js/ton.js`: im Browser erzeugte Geräusche
- `lib/`: three.js und Jolt, gebaut mit `npm ci --workspaces=false && npm run bau` in `werkzeug/`

`?pruefen` an der Adresse legt `pruefstand.welt` und `pruefstand.szene` für die Konsole offen.

## Neue Station

Körper in `welt.js` mit `koerper()` oder `anWand()` anlegen, Bedingung in `pruefeStationen()` mit `dauert()` und `loese()` prüfen, Text in `STATIONEN` ergänzen. `anWand(wand, u, v, h, maße)` rechnet in Wandkoordinaten: u nach rechts, v nach oben, h in den Raum.

## Oberflächen

Erzeugt mit [Material Maker](https://github.com/RodZill4/material-maker) 1.5 (MIT). Die Wand ist ein eigenes Material (`werkzeug/wand.ptex`), Holz und Metall sind die mitgelieferten Beispiele `wooden_floor` und `metal_pattern`. Ohne Grafikkarte:

```bash
apt-get install mesa-vulkan-drivers
VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json xvfb-run -a ./material_maker.x86_64 --audio-driver Dummy \
  --export-material --target "Godot/Godot 4 ORM" --size 1024 -o ausgabe wand.ptex
```

Das Programm beendet sich danach nicht von selbst. Die PNG-Dateien wurden anschließend als JPG verkleinert.

## Prüfen

`node --test tests/schwerkraft.test.js` im Hauptordner spielt alle sechs Stationen durch. Die Sicherheitsregeln in `vercel.json` brauchen für Jolt `'wasm-unsafe-eval'`.
