# Kepler 03 · Rätsellogik und Abhängigkeiten

**Phase 2 von 8 · 29. Dezember 2026 · Enthält Lösungen**

Verglichen wurden das [spielbare Kepler 03](https://github.com/technikerleben/appdev/tree/a89bc71580f373c16d9a6e7c927845e4048dec99/letzter-orbit), die [Bestandsaufnahme](bestandsaufnahme.md) und der Rätselatlas vom 29. Dezember. Die Seiten 1–7 beschreiben den Bestand, Seite 8 vergleicht Ideen, Seiten 9–13 enthalten den Entwurf „Ein Flug reicht“. Alle Ergänzungen in diesem Dokument sind Vorschläge. Der Spielcode bleibt unverändert.

**Die Crew sollte beim ersten Hangarbesuch erreichbar sein.** Wer sich zuerst die MÖWE ansieht, kann den Schaden bereits erkennen. Wer zuerst Enna findet, bekommt von ihr einen Vergleichswert. Beide Reihenfolgen führen zum selben Versuch mit Jona. Erst für den abschließenden Belastungstest braucht die Crew den Kurs.

Drei Regeln halten diesen Ablauf im [geprüften Modell](#prüfergebnisse) spielbar.

1. Ohne die großen Flaschen an 07 muss die Luft bis zur nächsten sicheren Quelle in 03 reichen. Das Ventil bleibt freiwillig.
2. Schienen und Kartusche dürfen bis zum Auslösen beliebig oft umgelegt werden. Der einzige Hub legt den Rettungsweg fest.
3. Der Sanitäter kann nach dem Hub allein fehlende Daten holen. Erst der bestätigte Start beendet die Erkundung.

## Was sich am Rätselweg ändert

| Abschnitt | Heutige Voraussetzung | Vorschlag für den Entwurf | Folge für andere Rätsel |
| --- | --- | --- | --- |
| 03 und Hochebene | Generator, Handschuh, Antennenstütze, Radar und Funkkontakt öffnen den Abstieg. | Generator und Anzug als ersten Sicherungsschritt behalten. Die beschädigte Antenne begründet den fehlenden Fernfunk. Der Abstieg ist nach der Sicherung erreichbar. | Alte Bahn und Schienen schon beim ersten Besuch bergen oder später holen. Die Mastaufgabe entfällt als Pflicht. |
| 07 und Wracksteg | Chip und Kupferband sind für die Fähre nötig. Notfach erst mit Flurstrom. | Kartusche am zerstörten Ausstieg und kleine Flasche im geschützten Notfach mechanisch bergen. | Beide Funde sind unabhängig von der Crew. Ohne große Flaschen müssen die [Rückwege](#sauerstoff-und-rückwege) neu berechnet werden. |
| Zugang zur Crew | Erdung, Stromverteiler, Chip und Startfenster schalten das Handrad frei. | Schleifspur **oder** lokales Signal führen zur Wartungstür bzw. zum Riss. Beide Zugänge erreichen dieselbe Außenschleuse. | Das erste Treffen darf vor der Diagnose, vor der Stromversorgung der MÖWE und vor der Kurskorrektur stattfinden. |
| Untersuchung und Liege | Beide Gespräche, Befunde, kurze Schiene, Griff und Zustimmung. | Untersuchung und Zustimmung erhalten. Liege bis zum Rampenbruch rollen. | Enna entscheidet über den Transport. Ihr eigener Luftanschluss bleibt Pflicht. |
| Technik | Kupferband, 5-kW-Verteiler, Chip sowie Hin- und Rücklauf am Tankstand. | Fehlerfolge beobachten, Leck abdichten und die Leitung unter Bewegung abstützen. Den Treibstoff für einen Start ablesen. | Stromverteiler und Tankrätsel entfallen in dieser Modellvariante als zusätzliche Sperren. Die Flursicherung bleibt für die Fachräume erhalten. |
| Navigation | Flugschreiberchip, Startzeit, Radarweg und Landefunk. | Alte Bahn aus 03 mit zwei zeitlich getrennten Sichtungen auf der abgerissenen KEPLER-Brücke abgleichen. | Die Sichtungen geben dem späteren Lichtpunkt eine erkennbare Bewegung. Sie sind unabhängig von der Reparatur möglich. |
| Aufstieg und Ende | Gurt, Radar, Funk, Schleuse B, Transport, Besatzungsmeldung und Heimflug. | Gurt, Luke, Belastungsgrenze und Startfenster prüfen. Auf das zur Reparatur passende Warnzeichen reagieren. Optisch annähern und Antrieb abschalten. | Der Fangrahmen beendet die Rettung. Die bisherigen Szenen auf der ALBATROS bleiben im Bestand. Im Entwurf entfällt ihr Spielabschnitt. |

## Vorgeschlagener Rätselbaum

Die Pfeile zeigen notwendige Ergebnisse. Die drei Arbeitsbereiche können sich zeitlich überlappen. Das Diagramm fasst mehrere Handlungen pro Knoten zusammen.

```mermaid
flowchart TD
  B["03 gesichert"] --> Z["Spur oder Nahsignal"]
  B --> D["Spiegelbild und Messkurve"]
  B --> K["Alte Bahn und zwei Sichtungen"]
  B --> T["Schienen aus 03 und Kartusche aus 07"]
  Z --> C["Enna und Jona erreichen"]
  C --> E["Befund, Liege und eigene Luft"]
  D --> M["Halter finden und Kufe entlasten"]
  C --> F["Flur öffnen und Manschette bergen"]
  F --> P["Standtest und Bewegung mit Jona"]
  M --> P
  P --> W["Beide Aufgaben probeweise lösen"]
  E --> W
  T --> W
  W --> A["A · Heck schienen und Lift nutzen"]
  W --> H["B · Klammer schließen und Rampe überbrücken"]
  A --> R["Liege sichern und Leitung nachprüfen"]
  H --> R
  M --> S["Joch sichern und Startbahn räumen"]
  R --> L["Belastungstest mit allen drei an Bord"]
  K --> L
  S --> L
  L --> G["Gurt, Luke und Startfenster prüfen"]
  G --> O["Aufstieg und optische Annäherung"]
  O --> X["Antrieb aus und Fangrahmen geschlossen"]
```

Der Ast A oder B entsteht durch die Montage. Ausschließlich der gewählte Ast gilt. Das Erreichen der Crew setzt keine der beiden technischen Beobachtungen voraus.

### Zugang, Fundorte und Freigaben

| Ergebnis | Was vorher möglich sein muss | Was verbraucht wird und wie man zurückkommt |
| --- | --- | --- |
| 03 gesichert | Druckschlauch lösen und einsetzen, Koffer für die Anzugdichtung nutzen. | Der Schlauch bleibt eingebaut. 03 bleibt zum Auffüllen zugänglich. Das Multitool bleibt beim Sanitäter. |
| Teile und Bahndaten | In 03 die unbelastete Lehne untersuchen und den Flugspeicher lesen. In 07 Ausstieg und Notfach getrennt erkunden. | Schienenpaar, eine Druckkartusche und Ennas kleine Flasche werden jeweils einmal geborgen. Daten gehen ins Logbuch. Fehlende Funde bleiben zugänglich. |
| Zwei Sichtungen | Die freiliegende KEPLER-Brücke soll von der Hochebene aus erreichbar sein. Uhr und Peilglas funktionieren lokal. | Zwei Positionen mit verschiedenen Zeitmarken speichern. Wiederholungen ersetzen keine zweite Position. Eine Beobachtung lässt sich vorspulen. Kein Echtzeitfenster kann verpasst werden. |
| Crew erreicht | Entweder die Schleifspur bis zur Wartungstür verfolgen oder Jonas Nahsignal am Riss lokalisieren. Der passive Empfänger funktioniert auch bei leerem Scannerakku. | Ein Zugang reicht. Der zweite löst weder ein doppeltes Erstgespräch noch einen neuen Kontrollpunkt aus. Beide lassen einen Rückweg frei. |
| Untersuchung | Nach beiden Gesprächen mit Ennas Einverständnis Farbe oder Druckreaktion prüfen, das Gefühl erfragen und die einschnürenden Bänder erkennen. | Befunde bleiben bei Abbruch erhalten. Das Multitool löst die Bänder erst nach den Befunden. Die leere Liege kann vorher bereitstehen. |
| Fachräume | Wartungsklappe am Gepäckband öffnen, Kupferstück lösen, in der Sicherung ausrichten und testen. | Das Kupferstück bleibt eingebaut. Der Flur hat einen geschützten eigenen Stromkreis. Er darf keine Energie von der zu reparierenden MÖWE verlangen. |
| Liege und Luft | Griff aus einer mechanisch erreichbaren Sitzklappe, kurze Beinschiene aus der Krankenstation, Verteiler vom Wagen und kleine Flasche aus 07. | Griff und Schiene an die Liege. Flasche und Verteiler kombinieren, anschließen und prüfen. Das Set versorgt Enna auch beim Transport. Die Kartusche hat eine andere Kupplung. |
| Schadensort | Am verbogenen Tor die Bewegung des Halters sehen. Am zugänglichen Testdisplay den Druckabfall vor dem Abschalten und die weiter aktive Zelle erkennen. | Beide Beobachtungen sind nötig. Die lokale Aufzeichnung ist ohne laufenden Antrieb lesbar. Ennas Vergleichskurve ist eine Hilfe. Die falsche Zelle und das Abdecken des Flecks liefern neue Beobachtungen ohne Verbrauch. |
| Dicht im Stand | Gebrochenen Halter markieren, Kufe mit der Handwinde entlasten und die passende Manschette vom Hilfskühler holen. | Manschette montieren und mit dem Prüfbalg testen. Beim Bewegen durch Jona fällt der Druck wieder. Der Versuch kostet keinen Starttreibstoff. |
| Freie Startbahn | Joch mechanisch einrasten lassen. Erst danach die freigewordene Winde an der Dachstrebe einsetzen. | Das Joch trägt die Kufe. Für den Bewegungstest braucht es noch kurzes Prüfspiel am Joch selbst. Sonst muss der Bewegungstest vor dem Umhängen der Winde stattfinden. |
| Transport und Reparatur | Befund, fertige Liege, geprüfte Eigenversorgung, bekannter Lastfehler, beide Teile, gültige Zuordnung und Ennas Zeichen. | Erst die bestätigte Auslösung verbraucht den einzigen Hub. Montage und Folgen stehen in der [Teilewahl](#teilewahl-und-kontrollpunkte). |
| Abflug | Alle drei erfasst, Leitung hält, Startbahn frei, Kurs korrigiert, Belastungsgrenze abgelesen, Gurt und Luke gesichert. | Der Sanitäter darf vor dem Start wieder aussteigen. Ein Ausstieg öffnet die Luke und setzt die abschließende Freigabe zurück. Die Reparatur bleibt erhalten. |

### Drei Reihenfolgen als Gegenprobe

- **Crew zuerst.** Ohne Schienen und Kurs den Hangar erreichen, die Spur verfolgen, Enna untersuchen. Nach dem Gespräch ist erkennbar, wofür die kleine Flasche gebraucht wird. Die Rückkehr zu 03 und 07 bleibt möglich.
- **Fähre zuerst.** Ohne Gespräch den Fehler am Spiegel und in der Kurve belegen. Der erste notwendige Beitrag der Crew zur Lastprobe ist Jonas Bewegung am Joch. Ein früher Versuch verweist auf den fehlenden zweiten Menschen.
- **Kurs zuerst.** Speicher aus 03 und beide Sichtungen sichern, dann erst über 07 zum Hangar. Die Daten bleiben gespeichert. Wer die Sichtungen vor dem Speicher findet, kann sie später abgleichen.

## Sauerstoff und Rückwege

**Der entscheidende Unterschied ist der Ort der nächsten Luftquelle.** Auf dem aktuellen Stand genügt die Rückkehr zu 07. Ohne die großen Flaschen muss auch der Weg von 07 über die Hochebene bis 03 finanzierbar sein. Ennas Flasche ist dafür tabu.

Vier Folgen wurden im aktuellen Spiel mit simulierten Klicks vom frischen Spielstand aus durchlaufen. Alle beginnen nach dem Abseilen mit 80 %. Die letzte Spalte beschreibt jeweils die Folge einer isolierten Entfernung der großen Flaschen.

| Weg | Am Hangar | Wieder an 07 | Ohne große Flaschen |
| --- | ---: | ---: | --- |
| Direkt hin und zurück | 58 % | 36 % | Bis 03 reichen 20 %. Dort bleiben vor dem Auffüllen 16 %. |
| Einmal zusätzlich die Winde hinauf und wieder hinab, dann direkt | 34 % | 12 % | Für den Aufstieg plus Heimweg fehlen 8 Prozentpunkte. |
| Ventil öffnen, zum Hangar und sofort zurück | 26 % | 4 % | Es fehlen 16 Prozentpunkte. Die Schleuse wurde noch nicht betreten. |
| Ventil öffnen, umkehren, erneut über den Steg und zurück | 26 % | 4 % | Die Leitung bleibt offen. An 07 fehlt trotzdem die Luft zum Weitergehen. |

Im jetzigen Spiel füllen die Flaschen auf 100 % auf. **Die Sackgassen entstehen erst beim Wegfall dieser Quelle.** Auch die Akkuaufladung hängt derzeit an denselben Flaschen. Für den Entwurf bleibt 03 als Ladeort erhalten. Kein Pflichtweg setzt einen kostenpflichtigen Scan voraus.

### Vorschlag mit denselben Streckenkosten

| Regel | Bestand | Modell für den Entwurf |
| --- | ---: | ---: |
| 03 ↔ Hochebene, pro Richtung | 8 % | 8 % |
| Hochebene ↔ 07, pro Richtung | 12 % | 12 % |
| Steg, pro abgeschlossener Überquerung | 22 % | 22 % |
| Zusatzkosten beim Öffnen des Ventils | 32 % | **12 %** |
| Mindestvorrat an 07 für den direkten Weg | 44 % | **64 %** |
| Mindestvorrat an 07 mit noch geschlossenem Ventil | 76 % | **76 %** |

Der direkte Weg reserviert 22 + 22 + 12 + 8 = 64 %. Bei unveränderten Ventilkosten wären 96 % nötig. Aus 03 kommt man mit höchstens 80 % an. Das Ventil würde unerreichbar. Ein Zuschlag von 12 % bewahrt die bisherige Schwelle von 76 % und lässt bei regulären 80 % noch 4 % an 03. Der Wert ist eine überprüfte Planungsannahme. Wie knapp sich der Weg anfühlen soll, bleibt eine Frage für den Spieltest.

Die 22 % zählen erst am jeweils anderen Ufer. Nur das Öffnen des Ventils kostet sofort Luft. Wer dann umkehrt, behält die offene Leitung. Die zusätzliche Auffüllung in der Außenschleuse ist ein Vorteil. Der Hinweg muss auch dann sicher sein, wenn die Spielfigur die Crew noch nicht gefunden hat.

**Alternative ohne Änderung der 32 %.** Die Ventilaufgabe aus der Überquerung herauslösen und erst von der Hangarseite an einer gesicherten Luftquelle anbieten. Das würde eine neue räumliche Begründung und eine erneute Wegeprüfung verlangen. Im geprüften Modell gilt die 12-%-Variante.

## Teilewahl und Kontrollpunkte

### Drei Arten von Ausrüstung

| Art | Inhalt | Regel |
| --- | --- | --- |
| Tascheninventar | Multitool und Scanner, zeitweise Kupferstück, Griff, Beinschiene, Verteiler, kleine Flasche oder fertiges Set | Höchstens sechs Plätze im Modell. Das Kupferstück ist bereits eingebaut, wenn Griff, Schiene und Verteiler zugänglich werden. |
| Bergungsteile | Schienenpaar aus 03, Kartusche aus 07, Manschette vom Hilfskühler | Eigene sichtbare Ablage mit Fundort und Einbauzustand. Schienen bleiben ein Paar. Die Manschette hat einen festen Einbauort. |
| Information | Alte Bahn, Sichtungen, Fehlerverlauf, Grenzwert, optionale Aufnahme | Im Logbuch. Keine Tasche wird durch Daten belegt. |

**Warum die getrennte Ablage wichtig ist.** Wer alles früh mitnimmt, könnte gleichzeitig Multitool, Scanner, Flasche, Verteiler, Griff, Beinschiene, Schienenpaar, Kartusche und Manschette besitzen. Das sind neun Einträge. Der bisherige Höchstwert von sechs stammt aus der Prüfung des alten Kapitels III. Er ist hier ein Gestaltungsziel. Eine zweite mögliche Lösung wäre eine feste Ablage im Hangar mit jederzeitiger Rücknahme.

### Die beiden vollständigen Zuordnungen

| Handlung | Weg A | Weg B |
| --- | --- | --- |
| Schienenpaar anlegen | Halter am Heck abstützen | Beide Kufen über den Rampenspalt führen |
| Kartusche anschließen | Am Lift | An der Halteklammer am Heck |
| Vor dem Auslösen prüfen | Schienen sitzen am Rahmen. Der Lift bringt die Liege am Spalt vorbei. | Schienen liegen über dem Spalt. Der Hub schließt die Klammer. |
| Einmaliger Hub nach Ennas Zeichen | Lift hebt die Liege. Die Rampe bleibt unterbrochen. | Klammer rastet ein. Jona schiebt die Liege über die Schienen. Der Lift bleibt unten. |
| Danach | Jona kontrolliert die Markierungen am Heck im Spiegel. | Die Klammer verdeckt den Halter. Enna liest den Druck ab. |
| Im Aufstieg | Bei wandernden Markierungen Schub zurücknehmen. | Bei fallendem Druck Schub begrenzen. |

Vor der Auslösung darf jedes Teil frei, am Heck oder am Transportweg liegen. Von neun Zuordnungen sind zwei vollständig. Bei zwei Teilen am selben Ort zeigt eine Vorschau die unversorgte zweite Aufgabe. Lösen und Umlegen sind kostenlos. Eine unvollständige Probe darf weder die Kartusche leeren noch Ennas Zustimmung vorwegnehmen.

**Einziger dauerhafter Verbrauch.** Beim Bestätigen den gewählten Weg, den verbrauchten Hub und den sicheren Transportzustand gemeinsam speichern. Ein abgebrochener Film darf nie einen leeren Zylinder bei noch fehlender Transportmöglichkeit hinterlassen. Nach dem Transport die Liege verriegeln, den Anschluss erneut prüfen und die Leitung unter Bewegung beobachten. Bei einer undichten Verbindung darf nur die Befestigung nachgestellt werden.

### Vorgeschlagene Speicherpunkte

| Zeitpunkt | Nach Laden oder Abbruch |
| --- | --- |
| Erster Hangarbesuch | Gesammelte Teile, Befunde, O₂ und offene Leitung erhalten. Keine Bedingung an `plotted`. |
| Eingang zur Crew | Ein gemeinsamer Stand für beide Zugänge. Ein zweiter Fund überschreibt frühere Gespräche und Befunde nicht. |
| Vor dem Hub | Probezuordnung und verfügbare Kartusche wiederherstellen. Ändert sich der Transportweg, Enna vor der Freigabe erneut fragen. |
| Nach dem Hub | Weg A oder B festhalten. Genau eine leere Kartusche. Der Sanitäter bleibt mobil, auch wenn Enna schon gesichert ist. |
| Vor dem Start | Kurs, Belastungsgrenze, freie Startbahn, drei Personen, Gurt, Luke und gewählte Reparatur gesichert. Eine Fehlwahl kehrt zu dieser Flugplanung zurück. |
| Fangrahmen | Erst nach Abschalten im markierten Bereich endet die Rettung. Wiederaufnahme zeigt den Abschluss, ohne den Start erneut zu verbrauchen. |

Bestehende Spielstände kennen weder die neuen Fundorte noch eine Teilewahl. Für die spätere Umsetzung empfiehlt sich ein getrennter Spielstand für den Entwurf. Die bestehende Kampagne und ihre Sicherung müssen lesbar bleiben. Ein alter Sitzplan erlaubt keinen Rückschluss auf Weg A oder B.

## Aufstieg und Schluss

1. **Belastungstest.** Jona und Enna sind gesichert. Der Sanitäter nimmt wieder Platz. Die Leitung hält, das Joch ist gesichert, die Strebe ist weg. Erst jetzt müssen die korrigierten Bahndaten vorliegen. Die Crew liest die Belastungsgrenze ab. Die Prüfung verbraucht keinen der einmaligen Startvorräte.
2. **Startfenster.** Gurt und Luke in beliebiger Reihenfolge prüfen. Die steile Bahn überschreitet die Grenze. Die flachere Bahn passt bei früherem Start. Beide Verläufe bleiben vergleichbar. Die Uhr läuft während des Überlegens nicht ab.
3. **Aufstieg.** Das Warnzeichen folgt der gewählten Befestigung. Die Beobachtung muss mit und ohne Tipps erkennbar sein. Bei einer falschen Reaktion zum Stand vor dem Start zurückkehren. Die misslungene Sequenz ist ein wiederholbarer Versuch, kein zweiter Start innerhalb der Geschichte.
4. **Sichtkontakt.** Die Bewegung des Lichtpunkts mit den beiden Sichtungen abgleichen. Auch ohne Audio müssen Flugrichtung und Annäherungsbereich unterscheidbar sein.
5. **Letzte Handlung.** Erst im markierten Bereich den Antrieb abschalten. Der Fangrahmen greift den Bugring. Die zwei Schläge werden auch visuell bestätigt. Ennas letzte Frage und die knappe Antwort schließen die Geschichte vor der Schwarzblende ab.

### Was aus bisherigen Entscheidungen wird

| Bisherige Folge | Vorschlag für die kürzere Fassung |
| --- | --- |
| Drei Messungen, Warnung oder Aufzeichnung | Als freiwillige Spur führen. Das lokale Signal kann auf Jona hinweisen. Der Funk zur ALBATROS bleibt ausgefallen. |
| Kharon, Klopfprobe und Kamera | Den lokalen Sender unabhängig von der Chipbergung abschaltbar machen. Beim Blick zurück die Pilzantwort im Aufstieg zeigen, beim Blick nach vorn die gespeicherte Probe kurz im Cockpit abrufbar machen. Ohne Wahl entfällt der Zusatz. |
| Sitzplan und Besatzungsmeldung | Die drei Stimmen im Cockpit bestätigen die Besatzung vor dem Belastungstest. Die spätere Eingabe „1 und 2“ entfällt. |
| Ennas „Gut“ und Gurt | Das Motiv vom Funk in die erste Begegnung übernehmen, sofern die Crew zuvor unbekannt war. Die Frage nach dem Gurt bleibt vor dem Start. |
| Kaffee und Beamer | Kaffee an Bord der ALBATROS entfällt. Falls der Beamer-Rückbezug bleibt, passt er vor die Startfreigabe. Der letzte Austausch gehört Enna und der MÖWE. |

Die Dialogvorschläge beschreiben nur die Funktion der Szene. Wortlaut und genauer Zeitpunkt gehören in Phase 3.

## Stellen im bestehenden Code

| Stelle | Heutige Kopplung | Beim Umbau zu prüfen |
| --- | --- | --- |
| [game.js](game.js) · `nearby`, `handle` | `done` aktiviert den Abstieg. `plotted` schaltet Ziele und die Behandlung von Rettungsaktionen frei. | Zugang und Interaktion gemeinsam lösen. Ein sichtbares Handrad allein öffnet die Tür noch nicht. |
| [chapter.js](chapter.js), [oxygen.js](oxygen.js) | Flaschen füllen Luft und Akku. Das Notfach hängt an `s4`. Der Dialog kalkuliert den Weg bis 07. | Mindestvorrat, Anzeigen, Warnungen und Rückweg bis 03 gemeinsam aktualisieren. Die Ventilantwort darf keine unbekannte Crew vorwegnehmen. |
| [rescue.js](rescue.js), [plan.js](kapitel-3/plan.js) | `b2` braucht `s4`, `e1` braucht `a4`, `b4`, `c4`. Der Griff liegt hinter einer stromabhängigen Klappe. | Frühe Flasche, Montage, Joch und Lastprüfung im Plan und in den anklickbaren Zielen gleich abbilden. Die ursprünglichen Zeitmeldungen setzen ein bekanntes Startfenster voraus. |
| [systems.js](systems.js), [kharon.js](kharon.js) | Karte, Hilfen und Gesprächsstand lesen unter anderem `done` und `plotted`. `kharonReady()` verlangt den Chip oder dessen Einbau. | Tatsächliche Begegnungen, unabhängige Senderprüfung und passive Nahortung berücksichtigen. Keine veralteten Hinweise auf Flaschen oder Fernfunk. |
| [flight.js](kapitel-4/flight.js), [view.js](kapitel-4/view.js) | `seat` und `course` reichen für den Start. Landefunk und Besatzungsliste öffnen den Heimkurs. | Neue Freigaben, beide Warnzeichen, Sichtkontakt und Fangrahmen. Die Option zum Überspringen darf keine spielerische Entscheidung überspringen. |

## Prüfergebnisse

### Spielbare Fassung

Die vier relevanten Aufrufe auf dem dokumentierten Quellstand bestanden mit Node.js 24.24.0.

| Aufruf aus `letzter-orbit/` | Ergebnis |
| --- | --- |
| `node tests/spiel.cjs` | Unter anderem Sauerstoffgrenzen, Abbrüche, Neustarts, Verben und Fortschritt mit beiden Tippmodi bestanden. |
| `node kapitel-3/pruefen.cjs` | 19 Stationen, 404 Zustände, 1.378 Übergänge und 3.437.280 Reihenfolgen im bestehenden Modell. Sechs Inventarplätze in der Spitze. |
| `node kapitel-4/pruefen.cjs` | Übergang, Start, Andocken, Besatzungsmeldung, Zusatzaufnahmen, Ende und Neustart bestanden. |
| `node tests/durchlauf.cjs` | Drei Kampagnen mit 207, 231 und 229 simulierten Klicks erreichten die Heimkehr und ließen sich erneut laden. |

### Entwurf

Die [reproduzierbare Prüfung](planung/phase-2-pruefen.cjs) läuft unabhängig vom Spiel. Im Projektordner genügt `node planung/phase-2-pruefen.cjs`. Sie erzeugt alle erreichbaren Zustände der jeweiligen Teilmodelle und sucht vom Ziel rückwärts nach erreichbaren Lösungen.

| Gegenprobe | Ergebnis im Modell |
| --- | --- |
| Bestehende Wege mit Flaschen | 214 Zustände, alle mit Rückweg nach 03. |
| Nur die Flaschen entfernen | 9 von 128 Zuständen ohne Rückweg nach 03. Einschließlich der beiden am Spiel nachgestellten Restwerte 4 und 12 %. |
| 20 % extra reservieren, Ventil bei 32 % belassen | Kein Rückwegproblem, aber die Ventilroute ist vom regulären Start aus unerreichbar. |
| 20 % reservieren und Ventil auf 12 % setzen | Ohne Nachfüllen in der Schleuse 95 Zustände, mit optionalem Nachfüllen 122. In beiden Modellen bleiben 03, Hochebene, 07 und Hangar von jedem Zustand erreichbar. |
| Pflichtaufgaben bis zur Zusammenführung | 32.607 Zustände und 197.502 Übergänge. Von jedem Zustand aus sind die erforderlichen Ergebnisse erreichbar. Crew, Diagnose und Kurs können jeweils zuerst vorliegen. |
| Kartuschenfreigabe | 9 Zuordnungen × 2 Bereitschaftszustände × 2 Zustimmungszustände × 2 Füllstände. Genau 2 von 72 Kombinationen lösen den Hub aus. Beide vollständigen Zuordnungen sind vor dem Verbrauch von jeder Probemontage aus erreichbar. |
| Nach dem Hub | 14 mögliche Fortschrittsstände × 2 Reparaturwege. Alle 28 können zum Fangrahmen führen. Sperrt der Hub die Beschaffung von Bahndaten und Sichtungen, scheitern 20 dieser 28 Fälle. |

**Aussagegrenze.** Die Wegeprüfung, die abgeschlossenen Aufgaben, die Probemontage und die Flugfolge sind getrennte Modelle. Die Zahlen sind keine Zahl realer Spieldurchläufe oder Wahrscheinlichkeiten. Das Modell nimmt an, dass die neuen Räume keine zusätzlichen Luftkosten verursachen, dass alle Fundorte bis zum Start erreichbar bleiben und dass die Rückwege keine bereits erledigte Aufgabe löschen. Eine echte Speicherung, Bedienbarkeit, das Verständnis der Hinweise und das Zusammenspiel der späteren Implementierung müssen noch getestet werden.

### Abnahmekriterien für die spätere Spielfassung

- [ ] Nur mit Spur und nur mit Nahsignal jeweils die Crew ohne berechneten Kurs erreichen. Ein zweiter Zugang setzt keinen Fortschritt zurück.
- [ ] Die Diagnose vor dem Erstgespräch abschließen. Beim umgekehrten Ablauf gibt Enna einen Vergleich, ohne den Halter zu verraten.
- [ ] An 07 bei 63, 64, 75 und 76 % die Sperren prüfen. Vor und nach dem Ventil umkehren, neu laden und ohne Schleusennachfüllung nach 03 gelangen.
- [ ] Alle Gegenstände früh sammeln. Beide Zuordnungen wieder lösen und wechseln. Ohne Luftversorgung, Befund, Lastprobe oder Zustimmung bleibt die Kartusche voll.
- [ ] Vor, während und nach dem Hub laden. Stets genau eine konsistente Zuordnung vorfinden. Nach beiden Lösungen vergessene Kursdaten beschaffen können.
- [ ] Winde vor und nach dem Bewegungstest umhängen. Der Weg zum Joch bleibt nutzbar. Die Startbahn muss frei sein.
- [ ] Nach einer falschen Kurswahl oder Schubreaktion dieselbe Lösung wiederaufnehmen. Bei ausgeschaltetem Ton, reduzierter Bewegung und ohne Tipps bleibt die letzte Handlung erforderlich.
- [ ] Beide Kamerafolgen sowie den Verzicht auf die Klopfprobe prüfen. Das Spiel endet in allen Fällen am Fangrahmen.
