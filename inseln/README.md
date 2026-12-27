# Drei Küsten

Ein gemütliches Aufbauspiel fürs Handy im Hochformat, mit einem Gruß an die Aufbauspiele der 90er. Drei steile Inseln, ein Schiff, und keine Insel hat alles. Verlieren kann man nicht, Mangel kostet nur Zeit.

Aufruf: `/inseln/`. Kein Build, keine Bibliotheken.

| Datei | Inhalt |
|---|---|
| `js/daten.js` | Inseln, Waren, Gebäude, Kosten, Verbrauch. **Hier kann man am leichtesten eingreifen.** |
| `js/modell.js` | Spielkern ohne Oberfläche: Zeit, Produktion, Bewohner, Schiff, Fahrplan, Aufträge |
| `js/szene.js` | zeichnet Steilküsten, Wetter und Seekarte |
| `js/gebaeude.js` | zeichnet Häuser, Leute und Schiff aus Code |
| `js/bilder.js` | **Hier kommen Pixelbilder hinein**: Gebäude, Inseln, Seekarte, Figuren, Waren. Ohne Eintrag zeichnet der Code |
| `bilder/` | die Pixelbilder, bisher Tannhorn, Kontor, Wohnhäuser, Fischerei und die Seekarte |
| `werkzeug/` | `male.mjs` malt diese Bilder, `palette.mjs` enthält die 47 gemeinsamen Farben. Nur zum Entwickeln, nicht im Spiel |
| `js/zeichen.js` | Warenzeichen als Pixelbilder |
| `js/ton.js` | Klänge und Melodie (Web Audio) |
| `js/app.js` | Oberfläche, Eingabe, Speichern (localStorage) |

## Umfang des Prototyps

- 3 Inseln mit je 13 festen Bauplätzen auf vier Höhenstufen, 6 Waren, 9 Gebäude
- Fischer und Handwerker mit eigenen Bedürfnissen
- 1 Schiff, von Hand oder nach Fahrplan, abhängig vom Wind
- Jahreszeiten, Herbststurm, 12 Aufträge bis zum Leuchtturm

## Regeln, die man nicht sofort sieht

- **Nachbarn helfen sich,** wenn sie auf derselben Höhe direkt nebeneinander stehen: Bäckerei neben Kornfeld, Schäferei neben freier Wiese, Kornfeld neben Wohnhaus, Fischerei neben Lagerhaus, zwei Holzfäller oder zwei Steinbrüche. Werte in `NACHBARN` in `daten.js`.
- **Ruf der Insel:** Ab drei gleichen Betrieben arbeiten diese 20 % schneller, aber nur der häufigste zählt.
- **Wind:** Genau gegen den Wind muss das Schiff kreuzen und verliert viel Zeit. Mit Fahrplan ist deshalb je nach Wind mal die eine, mal die andere Richtung schneller.
- Eine Fahrt von Hand hält den Fahrplan an, bis man ihn wieder startet.
- Je höher ein Betrieb steht, desto länger trägt man die Ware zum Hafen. Der Lastenaufzug verkürzt das.
- Unzufriedene arbeiten langsamer (60 % statt 110 %), ziehen aber nie weg.
- Hat eine Insel weniger als 8 Holz, wird Treibholz angeschwemmt. So kann man sich nicht festbauen.
- Abreißen erstattet alles.

## Spielstände

`wandle()` in `modell.js` bringt alte Stände auf die heutige Fassung. Wer ein Gebäude umbenennt, trägt es dort in `UMBENANNT` ein. Es spielt immer nur der zuletzt geöffnete Tab.

## Testen

`node --test tests/inseln.test.js tests/inseln-bilder.test.js`. Der zweite Test prüft Maße, Palette und harte Kanten der Bilder. Ein Bot spielt dabei bis zum Leuchtturm. Mit `INSELN_PROTOKOLL=1` zeigt er, wann er was gebaut hat (hilfreich beim Balancieren).
