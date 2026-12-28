# Drei Küsten

Ein gemütliches Aufbauspiel fürs Handy im Hochformat, mit einem Gruß an die Aufbauspiele der 90er. Drei steile Inseln, ein Schiff, und keine Insel hat alles. Verlieren kann man nicht, Mangel kostet nur Zeit.

Aufruf: `/inseln/`. Kein Build, keine Bibliotheken.

| Datei | Inhalt |
|---|---|
| `js/daten.js` | Inseln, Waren, Gebäude, Kosten, Verbrauch. **Hier kann man am leichtesten eingreifen.** |
| `js/modell.js` | Spielkern ohne Oberfläche: Zeit, Produktion, Bewohner, Schiff, Fahrplan, Aufträge |
| `js/runden.js` | was jede Runde anders macht: Eigenheiten der Inseln, Besuch am Kai, großes Ziel zur Wahl |
| `js/lehre.js` | Führung für den Anfang: Schritte, Texte und welche Stelle den Rahmen bekommt |
| `js/tipps.js` | Gesches Tipps: Texte und wann sie passen. Jeder kommt einmal, höchstens einer pro Minute |
| `js/szene.js` | zeichnet Steilküsten, Wetter und Seekarte |
| `js/gebaeude.js` | zeichnet Häuser, Leute und Schiff aus Code |
| `js/bilder.js` | **Hier kommen Pixelbilder hinein**: Gebäude, Inseln, Seekarte, Figuren, Waren. Ohne Eintrag zeichnet der Code |
| `bilder/` | die Pixelbilder in doppelter Auflösung: Gebäude, Schiffe, Inseln, Seekarte und Warenzeichen |
| `werkzeug/` | `male.mjs` malt diese Bilder (`gebaeude`, `schiffe`, `inseln`, `karte`, `waren`), `stoffe.mjs` enthält Leinwand und Werkstoffe, `palette.mjs` die gemeinsamen Farben. Nur zum Entwickeln, nicht im Spiel |
| `js/zeichen.js` | Warenzeichen als Pixelbilder |
| `js/ton.js` | Klänge und Melodie (Web Audio) |
| `js/app.js` | Oberfläche, Eingabe, Speichern (localStorage) |

## Umfang

- 3 Inseln mit je 13 festen Bauplätzen auf vier Höhenstufen, 6 Waren, 9 Gebäude
- Fischer und Handwerker mit eigenen Bedürfnissen
- 1 Schiff in drei Ausbaustufen (Kutter, Kogge, Dreimaster), von Hand oder nach Fahrplan, abhängig vom Wind
- Hafenmeisterei: ein ausgebautes Kontor, das den Fahrplan nach Bedarf macht
- Jahreszeiten, Herbststurm, Aufträge bis zum selbst gewählten großen Ziel

## Regeln, die man nicht sofort sieht

- **Nachbarn helfen sich,** wenn sie auf derselben Höhe direkt nebeneinander stehen: Bäckerei neben Kornfeld, Schäferei neben freier Wiese, Kornfeld neben Wohnhaus, Fischerei neben Lagerhaus, zwei Holzfäller oder zwei Steinbrüche. Werte in `NACHBARN` in `daten.js`.
- **Ruf der Insel:** Ab drei gleichen Betrieben arbeiten diese 20 % schneller, aber nur der häufigste zählt.
- **Wind:** Genau gegen den Wind muss das Schiff kreuzen und verliert viel Zeit. Mit Fahrplan ist deshalb je nach Wind mal die eine, mal die andere Richtung schneller.
- **Hafenmeisterei:** Eine genügt für alle Inseln. Sie lädt zuerst, was irgendwo in den nächsten 4 Minuten knapp wird, und füllt erst dann Vorräte auf. Dafür geben Inseln auch vom eigenen Vorrat ab. Dreht der Wind, wendet das Schiff von selbst. Im Fahrplan lässt sich auf die Tabelle von Hand zurückschalten. Regeln in `bedarf()` und `haltNachBedarf()` in `modell.js`, Werte in `MEISTEREI` und `SCHIFFE` in `daten.js`.
- **Zutaten:** Korn bringt der Fahrplan nur auf Inseln, auf denen eine Bäckerei steht.
- Eine Fahrt von Hand hält den Fahrplan an, bis man ihn wieder startet.
- Je höher ein Betrieb steht, desto länger trägt man die Ware zum Hafen. Der Lastenaufzug verkürzt das.
- Unzufriedene arbeiten langsamer (60 % statt 110 %), ziehen aber nie weg.
- Hat eine Insel weniger als 8 Holz, wird Treibholz angeschwemmt. So kann man sich nicht festbauen.
- Abreißen erstattet alles.

## Runden, die anders laufen

Jedes neue Spiel würfelt neu (`wuerfle()` in `runden.js`). Dort stehen auch alle Texte und Werte.

- **Eigenheiten:** Jede Insel bekommt eine von dreien, zum Beispiel Heringsjahr oder Sonnenhang. Sie ändert, welche Betriebe sich lohnen.
- **Besuch am Kai:** Nach der Führung und ab zwei besiedelten Inseln kommt alle zwei bis drei Minuten jemand mit einem Handel. Ablehnen kostet nichts.
- **Großes Ziel:** Nach dem Fahrplan wählt man eines von zwei ausgelosten Zielen: Leuchtturm, Inselfest oder weite Fahrt. Danach kommen passende Etappen.

Spielstände von vorher haben `s.runde = null` und behalten den Leuchtturm als Ziel.

## Spielstände

`wandle()` in `modell.js` bringt alte Stände auf die heutige Fassung. Seit Fassung 3 steht die Schiffsstufe in `schiff.ausbau` (vorher `gross`). Wer ein Gebäude umbenennt, trägt es dort in `UMBENANNT` ein. Es spielt immer nur der zuletzt geöffnete Tab.

## Führung für den Anfang

Neue Spiele fragen „Zeig mir alles“ oder „Ich kenne mich aus“. Der Stand liegt in `s.lehre` (`null` = aus). Der nächste Hinweis wird immer aus Spielstand und Ansicht berechnet, es gibt keine feste Klickfolge. Drei Kapitel reichen bis zum laufenden Fahrplan. Bis zum Ende von Kapitel 2 steht der Kalender still (`kalenderWartet` in `modell.js`), deshalb kommen Sturm und Winter erst danach. Bei Halmerau schaut Gesche nur zu und hilft nach 30 Sekunden Stillstand.

Nach der Führung melden sich Tipps in der Auftragsleiste, sobald sie passen (`TIPPS` in `tipps.js`, Stand in `s.tipps`). Abschalten und Nachschlagen geht im Menü. Wer „Ich kenne mich aus“ wählt, bekommt keine, kann aber alle nachlesen.

## Testen

`node --test tests/inseln.test.js tests/inseln-bilder.test.js tests/inseln-lehre.test.js tests/inseln-tipps.test.js tests/inseln-runden.test.js`. Der zweite Test prüft Maße, Palette und harte Kanten der Bilder. Ein Bot spielt dabei bis zum Leuchtturm. Mit `INSELN_PROTOKOLL=1` zeigt er, wann er was gebaut hat (hilfreich beim Balancieren).
