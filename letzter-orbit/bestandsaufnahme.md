# Kepler 03 · Bestandsaufnahme

**29. Dezember 2026 · Phase 1 von 8 · Enthält Rätsellösungen**

Grundlage ist [`main` bei bb7636a](https://github.com/technikerleben/appdev/tree/bb7636a5cfec14a85d741fb674a23f33b130097e/letzter-orbit). Die Bestandsaufnahme beschreibt diese Fassung. Der [Arbeitsplan](claude.md) hält fest, was als Nächstes ansteht.

**Alle vier Kapitel sind bis zur Heimkehr spielbar.** Der wichtigste Unterschied zum Entwurf „Ein Flug reicht“ liegt schon im Hangar. Heute lässt sich die Seitentür zu Enna und Jona erst öffnen, wenn die MÖWE Strom hat, der Chip eingesetzt und das Startfenster berechnet ist. Im Entwurf kann die Crew früher gefunden werden. Das betrifft die Reihenfolge der Rätsel, die verfügbaren Gesprächspartner und den Kontrollpunkt für Kapitel III.

| Bereich | Bestand | Nachweis |
| --- | --- | --- |
| Spielwelt | 11 Grundszenen in I–III, 5 Zustände in IV einschließlich des erneut genutzten Cockpits und des Schlussbilds | [Orte und Rätsel](#orte-und-rätsel) |
| Rettung | 19 Stationen in III mit drei frei kombinierbaren Aufgaben für die Ladeplattform | [Kapitel III](#iii--drei-plätze-zwei-anschlüsse) |
| Ausrüstung | 14 Inventartypen am Boden, in IV zusätzlich ein Schienenpaar | [Gegenstände](#gegenstände) |
| Darstellung | 29 WebP-Dateien, 5 interaktive Nahaufnahmen, 1 Schrift, 1 Introfilm, 4 animierte Flugsequenzen | [Bild und Bewegung](#bild-und-bewegung) |
| Ton | 4 Raumschleifen, 2 Musikstücke, erzeugte Effekte und 4 Sprechrollen | [Ton und Sprache](#ton-und-sprache) |
| Prüfung | 7 Testaufrufe bestanden, darunter 3 vollständige simulierte Durchläufe | [Prüfstand](#prüfstand) |

## Orte und Rätsel

Die Tabellen nennen die Bedingungen für den Fortschritt. Wo die Reihenfolge frei ist, sind mehrere Wege möglich. Die Kennungen in Klammern erleichtern das Nachschlagen im Code und in Spielständen.

### I · Fremder Boden

| Ort | Was sich hier erledigen lässt | Was davon abhängt |
| --- | --- | --- |
| Absturzstelle (`land`) | Roten Druckschlauch mit dem Multitool lösen. Eine Fallschirmleine mitnehmen. Schubdüse optional messen. | Der Schlauch repariert den Generator. Die Leine gehört zur Antennenstütze. |
| Kapsel 03 (`pod`) | Schlauch am Generator einsetzen. Koffer öffnen, dadurch den Handschuh flicken und den Teleskopstab erhalten. Scanner direkt am Radar benutzen. | Generator und dichter Handschuh erlauben den Aufstieg mit mindestens 16 % O₂. Im Scanner steht der Funkkanal. |
| Hochebene (`ridge`) | Stab und Leine im Inventar kombinieren. Die Stütze am Mast einsetzen und auf 43,6 MHz funken. | Reparierter Mast und gespeicherter Kanal ermöglichen den Kontakt mit 07. Danach wird der Abstieg sichtbar. |

**Wichtige Unterscheidung** – Den Funkkanal vom Radar zu übernehmen ist Pflicht. Eine Umgebungsmessung in der Kapsel ist freiwillig. Dasselbe Gerät erfüllt beide Aufgaben. Die drei optionalen Messungen werden [weiter unten](#freiwillige-spuren) getrennt beschrieben.

Quellen sind [game.js](game.js), [systems.js](systems.js) und [terrain.js](terrain.js).

### II · Der vierte Takt

| Ort | Was sich hier erledigen lässt | Was davon abhängt |
| --- | --- | --- |
| Silberschlucht mit Kapsel 07 (`canyon`) | Über die Winde absteigen. Flugschreiber nach Warnung an Jona oder im vierten Takt öffnen. Chip mit dem Multitool lösen. Kupferband unabhängig davon unter der Abdeckung abschrauben. | Der Chip liefert Flugdaten, das Band erdet das Triebwerk. Der erneute Funkkontakt an 07 ist optional. Kapsel 07 hat keinen separaten Innenraum. |
| Wracksteg (`bridge`) | Direkt zum Hangar gehen oder das Ventil unter dem Steg öffnen. Umkehren ist möglich. | Bei offener Leitung füllt sich der Anzug in der Außenschleuse. Ennas eigene Flasche bleibt erforderlich. |
| Hangar (`hangar`) | Kupferband am Triebwerk befestigen. Bei 5 kW Kühlung einschalten, Druckpumpe ein- und wieder ausschalten, dann Navigation zuschalten. Chip ins Cockpit einsetzen und am Terminal die Startzeit berechnen. | Der Druck bleibt gespeichert. Erst mit Strom lässt sich der Chip einsetzen. Erst mit berechnetem Startfenster (`plotted`) wird das Handrad zur Crew bedienbar. |

Der Steg kann vor der Chipbergung betreten werden. Wer bereits am Hangar ist, darf fehlende Teile nachholen. Die 47 Minuten bis zum Startfenster sind eine Angabe in der Geschichte.

Quellen sind [chapter.js](chapter.js), [oxygen.js](oxygen.js), [switchboard.js](switchboard.js) und [kharon.js](kharon.js).

### III · Drei Plätze, zwei Anschlüsse

Der [interaktive Rätselbaum](kapitel-3/index.html) und das Spiel nutzen [dieselben 19 Stationen](kapitel-3/plan.js). Die Kennungen bezeichnen abgeschlossene Aufgaben. Zwischenschritte wie das Drehen des Kupferstücks werden separat gespeichert.

| Station | Ort | Voraussetzung und Handlung |
| --- | --- | --- |
| `s1` | Hangar | Handrad nach Berechnung des Startfensters drehen. Der Kontrollpunkt liegt vor dem Öffnen. |
| `s2` | Außenschleuse (`lock`) | Mit Enna und Jona in beliebiger Reihenfolge sprechen. Danach sind Untersuchung und Flur zugänglich. |
| `s3` | Versorgungsflur (`hall`) | Wartungsklappe am Gepäckband öffnen, Kupferstück mit dem Multitool lösen. |
| `s4` | Versorgungsflur | Bruchstücke entnehmen, Ersatz ausrichten, einsetzen und Strom prüfen. Erst jetzt öffnen sich Krankenstation und Maschinenraum und das Notfach an 07 wird nutzbar. |
| `a0` | Außenschleuse | Schon nach `s2` möglich. Enna um Erlaubnis bitten. Farbe ansehen oder Druckprobe wählen, Enna nach dem Gefühl fragen und die Bänder untersuchen. Nach allen drei Befunden die Kabelbinder mit dem Multitool lösen. |
| `a1`, `a2` | Hangar, Krankenstation (`med`) | Nach `s4` Griff unter Sitz 3 und kurze Beinschiene aus dem Schrank holen. Reihenfolge frei. |
| `a3` | Krankenstation | Griff am Fußende und Schiene am Polster montieren. Die Liege lässt sich zur Schleuse rollen. |
| `a4` | Außenschleuse → Hangar | Untersuchung und vorbereitete Liege zusammenführen. Ennas Zustimmung abwarten und sie gemeinsam zur Plattform bringen. |
| `b1`, `b2` | Krankenstation, Silberschlucht | Nach `s4` den Verteiler vom Wagen lösen und die kleine Ersatzflasche unter der Rampe von 07 holen. Reihenfolge frei. |
| `b3`, `b4` | Inventar, Hangar | Flasche und Verteiler kombinieren, das Set anschließen und den Anschluss prüfen. Das Einstecken allein genügt nicht. |
| `c1`, `c2` | Maschinenraum (`engine`), Hangar | Tankstand untersuchen und Pfeile am Heck der MÖWE ablesen. Reihenfolge frei. |
| `c3`, `c4` | Maschinenraum | Rohr III zur MÖWE und I als Rücklauf einstellen. Rohr II ist beschädigt. Test ausführen, tanken und den Hebel zurückstellen, damit sich die Schläuche lösen. |
| `e1` | Hangar | Erst nach `a4`, `b4` und `c4` fährt die Plattform hoch. Die drei Freigaben können in sechs Reihenfolgen eintreffen. |
| `e2` | Cockpit der MÖWE (`pit`) | Platz 03 von Fracht auf Rettungsliege ändern, Besatzungstest durchführen und selbst antworten. |

**Übergang zu IV** – Nach dem Besatzungstest kann die Crew noch warten. Bis zur Auswahl „Ans Steuer“ im Cockpit sind die Bodenräume und die freiwillige Pilzspur erreichbar. Die Übernahme wechselt die Steuerung und das Inventar. Die eigentliche Startfreigabe folgt später.

Quellen sind [rescue.js](rescue.js), [deck.js](deck.js), [examination.js](examination.js), [cabinet.js](cabinet.js), [liege.js](liege.js) und [tankstand.js](tankstand.js).

### IV · Kurs nach Hause

| Szene | Pflichtweg | Mögliche Abweichungen |
| --- | --- | --- |
| MÖWE, Cockpit (`pit`) | Ennas Hinweis auf die Hüfte dem mittleren Gurt zuordnen. Am Radar den mittleren Bogen auswählen. Dann den Flug starten. | Gurt und Kurs sind unabhängig. Ein abgebrochener Gurtcheck sperrt den Start auch nach dem Laden. |
| Orbit über Kharon IV (`orbit`) | Landefunk öffnen, die ebene Schleuse B wählen und die Markierungen durch Drehen ausrichten. Andocken. | A hat eine Leiter, C ist belegt. Falsche Anflüge lassen sich korrigieren. |
| ALBATROS, Schleuse B (`bay`) | Schmale Schienen aus dem Schrank holen, gelbe Enden nach links ausrichten, rechten Riegel mit dem Multitool sichern. Am Pult die Liege herüberholen. | Breite Frachtschiene und falsche Richtung führen zu Rückmeldungen. Erst nach dem Transport geht es zur Brücke. |
| ALBATROS, Brücke (`helm`) | Über Funk eine Person aus 03 und zwei aus 07 melden. Erst dann den Heimkurs starten. | Funkprotokoll, Kaffee und die Aufnahme zur Pilzspur sind optional. Rückkehr zur Schleuse ist möglich. |
| Heimkehr (`home`) | Schlussdialog und Ende. | Flugbuch und Schlussdialog bleiben abrufbar. Die Kaffeeentscheidung ändert Ennas letzten Gesprächsbeitrag. |

Die Krankenstation der ALBATROS wird im Dialog erwähnt. Begehbar ist die Krankenstation im Wrack der KEPLER. [kapitel-4/index.html](kapitel-4/index.html) leitet ins Hauptspiel weiter. Die Fluglogik steht in [flight.js](kapitel-4/flight.js), die Darstellung in [view.js](kapitel-4/view.js).

## Freiwillige Spuren

| Einstieg | Wahl | Wirkung |
| --- | --- | --- |
| Umgebung an Absturzstelle, in 03 und auf der Hochebene messen | Nach Funkkontakt und vor Entriegelung die drei Messungen vergleichen. Sieben warnen oder Muster aufzeichnen. | Warnung entriegelt das Schloss. Bei Aufzeichnung bleibt der vierte Takt zu wählen. Der Flugschreiber ist auch ohne Messreihe lösbar. |
| Nach der Chipbergung zum Sender zurückkehren | Sender abschalten. Die Pilze leuchten weiter. Bei der Klopfprobe dreimal pausieren und im vierten Takt klopfen. | Das Licht reagiert entgegengesetzt. Die Kamerawahl öffnet sich auch ohne die erste Messreihe. |
| Außenkamera | Ennas Blick zur Schlucht oder Jonas Blick nach vorn wählen. Auch ohne Wahl kann die Crew abfliegen. | Nach der Besatzungsmeldung zeigt `watch → night` die Nachtseite. Bei `forward → tape` bleibt die Klopfprobe. Ohne Wahl entfällt der Zusatz. |
| Brücke | Aufnahme sofort oder später öffnen. Kaffee für drei holen. | Der Inhalt bleibt bis zum ersten Abruf verborgen. Kaffee verändert den Epilog. Beide Entscheidungen lassen den Heimkurs offen. |

## Gegenstände

Die Schlüsselnamen stammen aus [game.js](game.js), [rescue.js](rescue.js), [equipment.js](equipment.js) und [flight.js](kapitel-4/flight.js). Zur Zählung gehören auch Kombinationen. Ein fest eingebautes Teil kann längst aus der Tasche verschwunden sein, obwohl der Prüfschritt noch aussteht.

| Gegenstand | Herkunft | Verwendung |
| --- | --- | --- |
| Multitool (`tool`) | Start | Teile lösen, Befestigungen bearbeiten, in IV den Riegel sichern. Bleibt erhalten. |
| Scanner (`scanner`) | Start | Kanal übernehmen, Umgebung messen, Klopfprobe aufzeichnen. Bleibt im Bodeninventar. |
| Druckschlauch (`hose`) | Außenwand von 03 | Sauerstoffgenerator |
| Teleskopstab (`rod`) | Werkzeugkoffer in 03 | Mit Leine kombinieren |
| Fallschirmleine (`cord`) | Fallschirm an der Absturzstelle | Mit Stab kombinieren |
| Antennenstütze (`boom`) | Stab und Leine | Funkmast |
| Speicherchip (`core`) | Flugschreiber | Flugdaten für die MÖWE |
| Kupferband (`cable`) | Unter der losen Abdeckung in der Schlucht | Triebwerk im Hangar |
| Kupferstück (`link`) | Gepäckband im Flur | Sicherungskasten |
| Haltegriff (`rail`) | Unter dem umgeklappten dritten Sitz | Fußende der Liege |
| Beinschiene (`splint`) | Schrank der Krankenstation | Polster der Liege |
| O₂-Verteiler (`reg`) | Wagen der Krankenstation | Mit Ersatzflasche kombinieren |
| Ersatzflasche (`bottle`) | Notfach unter der Rampe von 07 | Mit Verteiler kombinieren |
| Sauerstoff-Set (`pack`) | Verteiler und Flasche | Anschluss an der Plattform, danach Druck prüfen |
| Schienenpaar (`pair`, nur IV) | Schrank in Schleuse B | Transport der Liege auf der ALBATROS |

Das Flickset wird beim Öffnen des Koffers automatisch benutzt. Ventil, Hebel, Liege und Plattform werden direkt in der Szene bedient. Die großen Flaschen an 07 füllen den Anzug und den Scanner. Die kleine Flasche aus dem Notfach ist ein eigener Gegenstand für Enna.

## Figuren und Dialoge

| Rolle | Spielaufgabe und wiederkehrende Motive |
| --- | --- |
| Sanitäter aus 03 (`suit`) | Spielfigur und Erzähler in der Ich-Form. Überträgt vertraute Handgriffe auf die Technik, etwa beim Schienen des Masts. Der Beamer aus der Einführung kehrt im Epilog zurück. |
| ARI (`ari`) | Übersetzt Bordtechnik, protokolliert Messungen und bietet gestufte Hilfen. Ohne Tipps bleiben Handlung, Messvergleich und Warnungen erhalten. Die Untersuchung zeigt die Grenzen der Anzugdaten. |
| Enna (`enna`) | Kennt die MÖWE und den dritten Sitz. Ihr „Gut“ wird im Funk, bei der Untersuchung und im Cockpit aufgegriffen. Sie beschreibt Beschwerden, stimmt dem Transport zu und schlägt die Kamera zur Schlucht vor. |
| Jona (`radio`) | Besatzung von 07. Reagiert auf die Warnung, hilft an der Tür und bei der Rettung, meldet das Startfenster, prüft den Gurt und schlägt den Blick nach vorn vor. |

Die Ärztin und weitere Personen an Bord werden erwähnt. Die implementierten Sprechrollen beschränken sich auf diese vier. Dialoge sind auf die jeweiligen Szenendateien verteilt. Der Logbuchtext kann sich vom gesprochenen Wortlaut unterscheiden.

## Spielmechaniken und Speicherung

| System | Verhalten auf dem untersuchten Stand |
| --- | --- |
| Bedienung | Antippen zum Gehen und für die kontextabhängige Aktion. „Ansehen“, „Mehr“, Objektkombinationen und Abwahl mit Escape. Kameraschwenk per Wischen oder Pfeil. In IV wechseln Instrumentenleiste und Ortsinventar. |
| Tipps und Orientierung | „Ziele“ oder Leertaste, ARI und Rätselhilfen hängen vom Tippmodus ab. Karte und Logbuch wachsen mit dem Fortschritt. Im Flug öffnet die Besatzungsanzeige das Flugbuch. |
| Sauerstoff | Start bei 38 %. Hochebene 8 % je Richtung, Winde 12 %, Steg 22 %. Das Ventil kostet beim Öffnen einmalig 32 %. Grenzwerte am Steg inklusive Rückweg sind 44 % direkt und 76 % mit Ventil. Umkehren vor dem Zielufer belastet den Tank nicht zusätzlich. |
| Versorgung | Der reparierte Generator in 03 und die großen Reserveflaschen an 07 füllen den Anzug. Die offene Leitung versorgt die Außenschleuse. Für die Heimreise zählt Ennas separates Set. |
| Scanner | Start bei 65 % Akku. Neue Messungen kosten 15 %, Wiederholungen sind frei. Drei Orte in I sowie Schlucht, Steg und Hangar in II. Die Klopfprobe kostet einmalig weitere 15 %. Aufladen in 03 oder an 07. |
| Zeit | Jona meldet 31, 18 und 6 Minuten entsprechend der Anzahl der erledigten Plattformaufgaben. Es läuft kein Countdown. |
| Fortschritt | Gemeinsamer lokaler Spielstand `letzter-orbit.1` mit Sicherung `.backup`. Kapitelneustart am Abstieg, am Handrad und vor dem Flug. Unterbrochene Transporte setzen am sicheren Ausgangszustand an. |
| Konflikte | Ein veralteter Tab stoppt das Speichern. Beschädigte Daten lassen sich nach Bestätigung sichern und ersetzen. Ein alter separater Flugstand `letzter-orbit.4` wird nur bei leerem Hauptspeicherplatz übernommen. Einstellungen liegen getrennt. |

Technische Einstiegspunkte sind [index.html](index.html), [controls.js](controls.js), [settings.js](settings.js), [game.js](game.js), [systems.js](systems.js) und [game.css](game.css). Das Spiel läuft ohne Build im Browser. Die absoluten Medienpfade verwenden `/letzter-orbit/`. [vercel.json](vercel.json) enthält die Umschreibung für den Projektordner.

## Bild und Bewegung

### Dateien im untersuchten Stand

Die Namen in der Tabelle tragen jeweils die Endung `.webp`.

| Gruppe | Verzeichnis und Dateien | Zahl |
| --- | --- | ---: |
| Grundszenen I bis III | `art/` · land, pod, ridge, canyon, bridge, hangar, lock, hall, med, engine, pit | 11 |
| Figuren, Ausrüstung, Vordergrund | `art/` · suit, ausruestung, field | 3 |
| Stromverteiler | `art/` · switchboard | 1 |
| Untersuchung | `art/` · patient, exam, treated, hands | 4 |
| Sicherungskasten | `art/` · cabinet, copper | 2 |
| Liege und Tankstand | `art/` · liege, tankstand | 2 |
| Standbild für das Intro | `art/` · titel | 1 |
| Flug und ALBATROS | `kapitel-4/` · sky, shuttle, carrier, bay, helm | 5 |
| **Summe** | **24 in art und 5 in kapitel-4** | **29** |

Dazu kommen die Pixelschrift `art/orbit.woff` und der Introfilm `art/intro.mp4`. Der Film wird auf Wunsch geladen. Die [Introsteuerung](intro.js) verwaltet Tonwahl, Wiederholung, Überspringen und drei zeitabhängige Sprachzeilen.

### Interaktive Nahaufnahmen

| Ansicht | Bereits umgesetzt | Noch am Gerät zu prüfen |
| --- | --- | --- |
| Stromverteiler | Schalter, Leistungsanzeige, Überlastung, Druckspeicher | Sind die Sperren auch bei schmaler Anzeige erkennbar? |
| Ennas Bein | Unbehandeltes und behandeltes Bild, Handbewegungen, Befunde, Rückfrage | Bleiben Zehen und Bänder bei eingeblendeten Texten erreichbar? |
| Sicherungskasten | Bruchstücke, Drehung, Einsetzen und Test | Ist die Lage beider Kontakte bei Touchbedienung eindeutig? |
| Rettungsliege | Zwei Montageplätze, Tippen oder Ziehen, gespeicherter Teileinbau | Lassen sich beide Reihenfolgen nach Abbruch fortsetzen? |
| Tankstand | Zwei Ventile, drei Schaugläser, Test, Füllanimation, Hebel | Ist nach dem Tanken sichtbar, dass die Schläuche noch hängen? |

### Animationen

- [graphics.js](graphics.js) und [terrain.js](terrain.js) verbinden Laufwege, Größenanpassung, Gesten, Rauch, Lichtimpulse, Wasser und Reparaturfunken mit den gemalten Szenen. Das Spiel rechnet in 480 × 200 Szenenkoordinaten.
- [chapter.js](chapter.js), [deck.js](deck.js) und [equipment.js](equipment.js) steuern Winde, bewegliche Teile und Crew. Die leere Liege fährt 3,2 Sekunden, die besetzte 2,1 Sekunden, der Lift 3,4 Sekunden.
- [flight.js](kapitel-4/flight.js) und [view.js](kapitel-4/view.js) zeichnen den Start aus Cockpitsicht (15,8 s), das Andocken (3,7 s), den Transport (4,3 s) und die Heimreise (9,8 s). Diese Sequenzen sind überspringbar. Bei reduzierter Bewegung geht es direkt zum Folgezustand. Die Startvibration hängt vom Gerät ab.

## Ton und Sprache

| Medien | Einsatz |
| --- | --- |
| `klang/kapsel.mp3` · 14,5 s | Kapsel, Außenschleuse, Maschinenraum, Cockpit, Orbit und Brücke mit unterschiedlichen Einstellungen |
| `klang/schlucht.mp3` · 16,5 s | Silberschlucht und Wracksteg |
| `klang/hangar.mp3` · 16,5 s | Hangar, Flur und Schleuse B |
| `klang/station.mp3` · 14,5 s | Krankenstation |
| `klang/spur.mp3` · 17 s | Erfolgreiche Klopfprobe |
| `klang/heim.mp3` · 18 s | Heimflug |

Die Laufzeiten stammen aus der Audiodekodierung in Chromium. [klang.js](klang.js) lädt und mischt die Dateien. [settings.js](settings.js) erzeugt unter anderem Wind, Schritte, Signaltöne und den Triebwerksstart. Geräusche, Musik und Sprache lassen sich getrennt regeln. [voice.js](voice.js) wählt deutsche Browserstimmen nach Verfügbarkeit und passt Tonhöhe und Tempo an. Vier Rollen garantieren deshalb auf einem konkreten Gerät keine vier verschiedenen Stimmen.

## Prüfstand

**Abgleich mit dem Repository.** Der untersuchte Ordner enthält 80 Dateien mit 15.645.475 Byte. Die lokalen Kopien von 79 Dateien stimmen mit den Git-Objekten des untersuchten Commits überein. Für `art/intro.mp4` ist der Eintrag mit 6.398.026 Byte vorhanden. Der GitHub-Dateiabruf brach bei diesem Video ab. Die in der README genannten 68 Sekunden und die Wiedergabe des Films wurden deshalb nicht am Original geprüft.

**Browserprüfung.** In einem leeren Chromium-Profil funktionierten „Leise spielen“ und „Direkt spielen“ bis zur Absturzstelle. Die Pixelschrift war verfügbar. Alle 29 Bilder und 6 MP3-Dateien ließen sich dekodieren. Der Rätselbaum zeigte 19 Stationen, die Kartenansicht ließ sich öffnen und die alte Kapitel-IV-Adresse führte zum Hauptspiel. Bei diesen Schritten trat kein JavaScript-Fehler auf.

**Automatisierte Prüfung.** Alle folgenden Aufrufe liefen aus `letzter-orbit/` mit Node.js 24.24.0 erfolgreich durch.

| Aufruf | Nachweis |
| --- | --- |
| `node tests/spiel.cjs` | Bodenabschnitte, Sonderwege, Neustarts, Inventar, Speichern und Übergang zu IV. Enthält die 828 Verbprüfungen aus `tests/verben.cjs`. |
| `node tests/durchlauf.cjs` | Drei Kampagnen vom Spielstart bis zum erneuten Laden nach der Heimkehr. |
| `node kapitel-3/pruefen.cjs` | 19 Stationen, 404 erreichbare Zustände, 1.378 Übergänge, 3.437.280 Reihenfolgen, maximal 6 Inventarplätze. Keine Sackgasse im geprüften Modell abgeschlossener Stationen. |
| `node kapitel-4/pruefen.cjs` | Gurtabbruch, Cockpit, Andocken, Rettung, Neustart, alte Spielstände und reduzierte Bewegung. |
| `node tests/intro.cjs` | Tonwahl, Wiederholung, Pause, Ausstieg, Dialogzeitpunkte und Ladefehler mit simulierten Medienereignissen. |
| `node tests/ton.cjs` | Getrennte Kanäle, Stummschaltung, Vorschau und gespeicherte Einstellungen. |
| `node tests/klang.cjs` | Dateipfade, verzögerte Antworten, Ausfall einer Quelle, Raumwechsel, Absenkung bei Sprache und Unterbrechungen. |

Die acht `.cjs`-Dateien ergeben sieben eigenständige Aufrufe. `tests/verben.cjs` exportiert eine Funktion, die den vorbereiteten Spielzustand aus `tests/spiel.cjs` benötigt.

| Durchlauf | Tipps | Steg | Kamerafolge | Simulierte Klicks | Ergebnis nach Neuladen |
| --- | --- | --- | --- | ---: | --- |
| 1 | An | Direkt | Keine | 207 | Heimkehr |
| 2 | Aus | Ventil | Nachtseite | 231 | Heimkehr |
| 3 | Aus | Vorher volltanken, direkt | Klopfprobe | 229 | Heimkehr |

Die Klickzahlen enthalten gezielte Fehlversuche und Prüfaktionen. Sie messen weder die Spieldauer noch die kürzeste Lösung. Die 3.437.280 Reihenfolgen beziehen sich ausschließlich auf das Modell von Kapitel III.

**Getrennter Arbeitsstand.** Die [Korrekturen am Wracksteg](https://github.com/technikerleben/appdev/commit/6b0fa760536acc020ff76f9d7985abf423c6e739) liegen außerhalb des untersuchten `main`. Dort wurden die Kosten verständlicher erklärt und die Rückkehrwerte auf kleinen Bildschirmen sichtbar gemacht. Auf dem untersuchten Stand kündigt der Bildschirm den Abzug erst am Ufer an, obwohl das Ventil sofort 32 % kostet. Die zwölf früheren Touchsimulationen gehören zum separaten Arbeitsstand.

**Offene Nachweise.** Die [manuelle Prüfliste](review.md#noch-manuell-zu-prüfen) bleibt bestehen. Sie umfasst insbesondere einen Ersttest ohne Lösungswissen, Bedienung der Nahaufnahmen auf echten Smartphones, deutsche Gerätestimmen, Tonwechsel, tatsächliche Filmwiedergabe und die Wiederherstellung von Spielständen in echten Browser-Tabs. Über höhere Sauerstoffkosten ist noch nicht entschieden.

## Vergleich mit dem Rätselatlas

Die Seiten 1–7 des Arbeitsdokuments „Kepler-03-Raetselatlas.pdf“ beschreiben den bisherigen Rätselweg. Die Seiten 8–13 sind Entwürfe. Die folgenden Unterschiede markieren Prüfaufträge für die nächste Phase. Sie sind keine beschlossenen Änderungen.

| Thema | Auf dem untersuchten Stand spielbar | Im Entwurf „Ein Flug reicht“ vorgesehen |
| --- | --- | --- |
| Orientierung und Crew | Mast, Funkkontakt mit 07, Chip, Strom und Startfenster vor der Seitentür | Spur und Nahsignal als alternative Zugänge zur Crew, frühere Begegnung möglich |
| Fundorte | Das Notfach an 07 hängt am wiederhergestellten Flurstrom. Beide großen Reserveflaschen funktionieren. | Frühere Bergung von Teilen an beschädigten Kapseln. Die großen Flaschen fehlen. |
| Diagnose an der MÖWE | Kupferband, Stromverteilung, später Tankleitungen | Sichtbare Schadensfolge am Heck untersuchen und eine Reparatur unter Last prüfen |
| Teilewahl | Schiene für Enna, Schienenpaar erst auf der ALBATROS. Bauteile haben feste Aufgaben. | Schienenpaar und Druckkartusche auf Heck und Transport verteilen. Die Entscheidung ändert die Beobachtung beim Aufstieg. |
| Navigation | Flugschreiberchip, berechnetes Startfenster, mittlerer Radarweg und Landefunk | Alte Bahn mit Sichtungen abgleichen, Belastungsgrenze berücksichtigen, optische Annäherung |
| Ende | Andocken, Liege übernehmen, Besatzung melden, optionale Aufnahme, Kaffee und Heimflug | Schluss beim gesicherten Kontakt im Orbit. Die bisherige Brückenhandlung entfällt. |

## Anschluss an Phase 2

**Zuerst den Zugang zur Crew und den Rückweg klären.** Beide Fragen wirken sich auf mehrere Kapitel aus. Ein geändertes Bild oder ein neuer Dialog würde die zugrunde liegende Abhängigkeit noch offenlassen.

1. **Wann ist die Crew erreichbar?** Heute aktiviert `plotted` die Seitentür und damit den Kontrollpunkt für III. Für einen früheren Zugang ist zu prüfen, welche Dialoge, Werkzeuge, Räume und Speicherstände ohne berechneten Kurs funktionieren müssen.
2. **Welche Wege bleiben mit knapper Luft möglich?** Bei vollem Tank in 03 bleiben nach Aufstieg und Abseilen 80 %. Nach dem direkten Weg zum Hangar und zurück zu 07 sind es 36 %. Für einen weiteren direkten Aufbruch sind 44 % nötig. Heute kann man an 07 auffüllen oder für 20 Prozentpunkte nach 03 zurückkehren. Bei exakt 44 % vor dem ersten Überqueren bleiben dagegen nach der Rückkehr zu 07 genau 0 %. Fallen die großen Flaschen weg, muss die neue Reihenfolge auch diesen Fall abdecken oder ihn vorher ausschließen.
3. **Welche Teile werden wann verbraucht?** Für beide vorgeschlagenen Verteilungen von Schienen und Kartusche die Voraussetzungen, rückgängig machbaren Versuche und den letzten sicheren Speicherpunkt gegenüberstellen. Die kleine Sauerstoffflasche von Enna getrennt behandeln.
4. **Welche Folgen brauchen vor dem Andocken einen Platz?** Kamerawahl, Besatzungsbestätigung, Ennas Rückmeldung und der Beamer-Dialog haben ihren Abschluss heute nach dem Kontakt mit der ALBATROS. Bei kürzerem Ende für jede Folge entscheiden, ob sie vorher erscheint oder entfällt.

Das Ergebnis von Phase 2 soll für jeden Pflichtweg die Voraussetzungen, Alternativen, verbrauchten Gegenstände, Rückwege und möglichen Sackgassen ausweisen. Die Bestandsaufnahme verändert weder die Spiellogik noch die Medien.
