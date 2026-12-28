# Kepler 03 – kritisches Review

**28. Dezember 2026 · Kapitel I bis IV · Geprüfter Spielstand [55d8141](https://github.com/technikerleben/appdev/commit/55d8141956255795d4bdf653eaff6eff847822aa) · Enthält Rätsellösungen**

## Urteil nach drei vollständigen Durchläufen

**Die Rettung trägt das Spiel.** Enna sagt „Gut“, obwohl etwas mit ihrem Bein nicht stimmt. Erst wer beobachtet, nachfragt und die Befestigung prüft, kann ihr helfen. Später gibt sie selbst das Zeichen zum Transport. Beim Anflug auf die ALBATROS entscheidet die Liege mit darüber, welche Schleuse infrage kommt. Genau diese Verbindung von Figur, Beobachtung und Konsequenz macht Kepler 03 eigenständig.

**Die größte verbleibende Schwäche liegt im Modus „Ohne Tipps“.** Wer alle drei Messungen macht, verliert dort eine Entscheidung. Wer sich nach Enna erkundigt, erhält ungefragt die Lösung für das Kupferband. Vor einem weiteren Kapitel würde ich diese beiden Stellen korrigieren und den Zugang zu den neuen Geräuschen und zur letzten Aufnahme verbessern.

### Neubewertung

Die Werte sind meine vorläufige Einschätzung auf einer Skala bis zehn. Sie berücksichtigen die beobachteten Spielabläufe, Texte und Rückmeldungen. Ein Ersttest ohne Lösungswissen steht noch aus.

| Bereich | Früher | Jetzt | Ausschlaggebend |
| --- | ---: | ---: | --- |
| Grundidee | 9 | 9 | Drei Menschen, zwei Anschlüsse und der beschädigte dritte Sitz bleiben ein starker Ausgangspunkt. |
| Charakterkonzept | 9 | 9 | Ennas „Gut“, Jonas Zeitmeldungen und der Beamer am Ende greifen frühere Gespräche wieder auf. |
| Technische Spiellogik | 7 | 8 | Alle drei Wege überstehen Kapitelwechsel und Neuladen. Ein abgebrochener Gurtcheck sperrt den Start auch nach der Rückkehr. |
| Bedienung | 7 | 7 | Die Nahaufnahmen geben klare Rückmeldung. Tonwahl und Wiederfinden des Mitschnitts sind unnötig schwer. Die Touchbedienung bleibt offen. |
| Rätseldesign | 6 | 8 | Die Untersuchung, der gespeicherte Pumpendruck und das umgekehrte Lichtmuster verlangen verschiedene Schlüsse. Beim Gurt steht die Lösung auf der Taste. |
| Dramaturgie | 6 | 8 | Die Funksprüche und die späte Antwort aus der Schlucht verbinden die Kapitel. Das Flugbuch kann den Höhepunkt vorwegnehmen. |
| Entscheidungsfreiheit | 4 | 6 | Reihenfolge, Ventil und Kamera verändern den Weg und einzelne Szenen. Eine frühe Wahl hängt vom Tippmodus ab. |
| Überlebensmechaniken | 4 | 6 | Die Rückwegreserve greift nachvollziehbar. Ein einziger früher Flaschenstopp reicht auf dem direkten Weg bis zum Start. |
| Wiederspielwert | 4 | 5 | Die alternative Aufnahme und kleine Dialogvarianten lohnen einen zweiten Blick. Der lange Rettungsweg bleibt ähnlich. |

### Was tatsächlich getestet wurde

[tests/durchlauf.cjs](tests/durchlauf.cjs) lädt die Skripte in der Reihenfolge von [index.html](index.html). Jeder Lauf beginnt mit leerem Speicher und nutzt die Schaltflächen und Gegenstände des Spiels. Nur das Spiel erzeugt die Speicherstände. Jeder Lauf endet nach erneutem Laden im Zustand `home` mit geretteter Enna und bestätigter Besatzung.

| Lauf | Weg und Besonderheiten | O₂ am ersten Hangarbesuch | Zurück bei 07 | Beim Wechsel ins Cockpit von IV | Eingaben insgesamt / davon III |
| --- | --- | ---: | ---: | ---: | ---: |
| A · Mit Tipps | Sieben gewarnt, direkt, beim zweiten Aufbruch nachgefüllt, keine Klopfprobe | 58 % | 36 % | 78 % | 208 / 98 |
| B · Ohne Tipps | Ventil, automatisches Nachfüllen in der Schleuse, Haltegriff zuerst, Ennas Kamera | 26 % | 78 % | 100 % | 227 / 95 |
| C · Ohne Tipps | Vor dem ersten Aufbruch vollgetankt, direkt, Sichtprüfung der Zehen, Jonas Kamera, Flugsequenzen beim Start und auf dem Heimweg übersprungen | 78 % | 56 % | 34 % | 228 / 95 |

Die Eingaben enthalten Menüs, Fehler und optionale Gespräche. Sie zeigen, wie viel Bedienung auf die Rettung entfällt. Sie messen weder Mindestklicks noch Spielzeit. Die drei Wege kombinieren mehrere Varianten. Für den Luftvergleich zählen die Überquerungen und das Nachfüllen.

- **Fehler und Rückkehr.** Falsche Funkfrequenz, Überlast am Stromverteiler, Leitungstest vor der Heckprüfung, abgebrochene Gurtprüfung trotz gespeichertem Kurs und verfrühtes Andocken ließen sich in jedem Lauf korrigieren. Kein getesteter Weg endete in einer Sackgasse.
- **Speichern.** Neu geladen wurde auf dem Steg, nach dem abgebrochenen Gurtcheck, auf der Brücke und nach dem Ende. In B und C kam der Zwischenstand der Klopfprobe hinzu. Die Messung kostete auch nach dem Laden insgesamt 15 Prozentpunkte Akku.
- **Erzählung.** Beide Aufnahmen blieben erreichbar. Ohne Klopfprobe war die Heimkehr ebenfalls möglich. Der Kaffee auf der Brücke veränderte Ennas letzten Satz. Diesen kleinen Rückbezug würde ich behalten.
- **Grenzen.** Die sieben Testprogramme liefen unter Node mit simulierten Browserfunktionen. Der Test kennt die Lösungen und wählt Objekte über ihre Kennungen oder Beschriftungen. Er bildet keine Suche im Bild und keine Fingertreffer ab. Das Intro wurde über seine Ereignisse geprüft. Die Vercel-Vorschau erforderte eine Anmeldung. Ein echter Browserdurchlauf, Geräteklang und ein unbegleiteter Erstversuch bleiben offen.

## Stand der Umsetzung

Alle fünf Befunde sind im Code umgesetzt. Der Text unter „Befunde nach Priorität“, die Bewertung und die Tabelle der Durchläufe beschreiben den Stand **vor** dieser Überarbeitung.

- [x] **1 Tippwahl:** Der Scanner bietet den Vergleich der drei Messungen in beiden Modi an, mit derselben Wahl zwischen Warnung und Aufzeichnung. Ohne Tipps nennt ARI das Öffnungsmuster nicht. Enna spricht nur noch von Funken am Heck. Den Fundort des Kupferbands nennt sie auf Nachfrage und nur mit Tipps.
- [x] **2 Spielton:** Der erste Start fragt „Mit Spielton“ oder „Leise spielen“ und nennt, was dazugehört. Die Antwort gilt für Film, Raumgeräusche, Schritte und Musik. Gespeicherte Regler bleiben unverändert, Stimmen sind getrennt. Wer die Frage mit Escape schließt, spielt leise.
- [x] **3 Flugbuch:** Vor dem ersten Öffnen steht dort „Neue Aufnahme am Funkgerät“. Danach folgt der Inhalt. Die Aufnahme lässt sich am Funkgerät und im Flugbuch erneut öffnen, auch nach dem Neuladen und nach der Heimkehr.
- [x] **4 Ventil:** Das Handrad unter dem Steg ist ein eigenes Ziel. Beim Öffnen steigt die Druckanzeige der Schleuse und Enna oder Jona meldet sich sofort. Das Öffnen kostet 32 %, die Überquerung 22 %. Zusammen sind es wie bisher 54 %. Wer nach dem Öffnen umkehrt, behält die offene Leitung.
- [x] **5 Startfreigabe:** Der Sitzplan meldet nur noch „Drei Personen erfasst“. Enna beschreibt, wo der Gurt nachgibt. Die Schaltflächen verraten die Lösung nicht mehr und zeigen „fest“ erst nach einer Prüfung. Die Startfreigabe folgt, wenn Gurte und Kurs stimmen. Ein Zwischenschritt entfällt.

**Noch offen:** Ob höhere Luftkosten sinnvoll sind, soll wie vorgeschlagen erst ein Test mit neuen Spielern zeigen. Die Prüfungen auf echten Geräten stehen unten unter „Noch manuell zu prüfen“.

## Befunde nach Priorität

### 1. Hoch · Die Tippwahl verändert die Handlung

In allen Läufen wurden Radar, Schubdüse und Pilze untersucht. Nach dem ersten Funkkontakt bietet der Scanner mit Tipps „Messungen mit ARI vergleichen“ an. Darüber lässt sich Sieben warnen oder die Aufzeichnung fortsetzen. Ohne Tipps ist die Schaltfläche bei drei von drei Messungen weg. Auch der direkte Zugang über ARI fehlt. Umgekehrt nennt Enna vor der Erdung in beiden Modi das Kupferband und dessen Fundort.

**Änderung und Abnahme.** In [systems.js](systems.js) die Auswertung als normale Scannerfunktion anbieten. Nach drei Messungen müssen beide Modi dieselbe Wahl eröffnen. In [chapter.js](chapter.js) kann Enna ohne Tipps von den Funken am Heck erzählen. Den konkreten Fundort nur auf Nachfrage mit Tipps nennen. Beide Wege vom ersten Scan bis zum Schloss erneut prüfen.

### 2. Hoch · Der erste Start verbirgt die Raumgeräusche

Mit leerem Speicher sind Musik an, Geräusche und Stimmen aus. „Filmton aus“ schaltet beim Antippen den Film hörbar. Nach Filmende bleiben Lüftung, Schritte und Wasser ausgeschaltet. Beim direkten Spielen gilt derselbe Standard. Das durchgestrichene Lautsprechersymbol betrifft die Geräusche. Musik kann trotzdem einsetzen.

**Änderung und Abnahme.** Vor dem Start „Mit Spielton“ und „Leise spielen“ als klare Wahl anbieten. Die Wirkung auf Film, Raumgeräusche und Musik nennen. Gespeicherte Einzelregler respektieren und die Sprachausgabe separat lassen. Über beide Einstiege in [intro.js](intro.js) und [settings.js](settings.js) prüfen, ob der erste Schritt und die spätere Musik der Wahl entsprechen.

### 3. Hoch · Das Flugbuch verrät die Überraschung

In Lauf B nach der Besatzungsmeldung direkt „Heimkurs vorbereiten“ wählen, neu laden und das Flugbuch öffnen. Dort steht bereits, was auf der Nachtseite geschieht. „Ansehen“ am Funkgerät meldet „Die Suche ist beendet. Endlich Ruhe.“ Wer das Gerät benutzt, bekommt die bislang ungesehene Aufnahme.

**Änderung und Abnahme.** In [kapitel-4/flight.js](kapitel-4/flight.js) die Verfügbarkeit der Aufnahme beim Senden sichern. Vor dem ersten Öffnen genügt „Neue Aufnahme am Funkgerät“. Erst danach den Inhalt ins Flugbuch übernehmen. Nach dem Neuladen müssen Bild und Ton wieder auffindbar sein. Der Heimkurs bleibt jederzeit verfügbar.

### 4. Mittel · Das Ventil hat wenig Gewicht auf dem kürzesten Rettungsweg

In A blockiert die Reserve den zweiten Aufbruch mit 36 % korrekt. In C genügt einmaliges Auffüllen vor dem ersten Aufbruch für alle drei Überquerungen. In B bleibt nach dem Umweg mit 26 % zunächst kaum Spielraum. Der Vorteil entsteht beim Eintritt in die Schleuse. Die Handlung am Ventil selbst erledigt der Klick aufs Hangartor automatisch.

**Vorschlag.** Den Nutzen auf dem Steg sichtbar machen. Beim Öffnen steigt die Druckanzeige der Schleuse und Enna meldet sich sofort. Ihre separate Flugflasche bleibt nötig. Den sicheren Rückweg in [oxygen.js](oxygen.js) beibehalten. Erst nach einem Test mit neuen Spielern über höhere Kosten entscheiden.

### 5. Mittel · Nach der Rettung häufen sich Bestätigungen

Kapitel III umfasst in diesen Läufen 95 bis 98 Eingaben. Die Nahaufnahmen tragen viel davon. Bei der Untersuchung begründen drei Befunde den Eingriff. Im Sicherungskasten müssen die Kontakte passen. Am Stromverteiler ist der stabile Druck die entscheidende Beobachtung. Beim Tankstand lohnt der Vergleich mit dem Heck. Die Liege akzeptierte beide Montagereihenfolgen.

Im Cockpit folgen dann Sitzplan, Besatzungstest, Startfreigabe und eine weitere Gurtkontrolle. „Mitte · offen“ steht sogar ohne Tipps direkt auf der richtigen Schaltfläche. Die Sperre funktioniert technisch. Dramaturgisch wirkt die schon erteilte Startfreigabe verfrüht.

**Vorschlag.** Beim Sitzplan zunächst „Drei Personen erfasst“ melden. Jona prüft die Verschlüsse, Enna beschreibt, wo der Gurt nachgibt. Erst nach dem Sichern folgt die Startfreigabe. Die zugängliche Zustandsbeschreibung der Verschlüsse und die Abbruchsicherung erhalten.

### Klang und Bild

In den vier gerenderten Szenen ist die Silberschlucht mit Wasser und leuchtenden Pilzen am klarsten vom Wrack zu unterscheiden. Die Klopfprobe nimmt genau dieses Bild wieder auf. Die vier Raumdateien liegen vor den Spielreglern bei −24,5 bis −24,3 LUFS, beide Musikstücke bei −22,5 LUFS. Alle sechs MP3s ließen sich dekodieren. Dateilautheit allein sagt wenig darüber aus, ob man die Schritte neben einer echten Browserstimme versteht. Die 14,5 bis 16,6 Sekunden langen Raumschleifen würde ich besonders beim längeren Aufenthalt am Sicherungskasten und an der Liege abhören.

---

## Archiv des ursprünglichen Reviews vom 27. Dezember 2026

Die folgenden Abschnitte halten die ursprüngliche Einschätzung und die danach umgesetzten Änderungen fest. Die aktuelle Priorisierung steht oben.

## Gesamturteil zum ursprünglichen Spiel

Die stärkste Szene steckt schon in der Ausgangslage. Der Spieler ist Sanitäter, eine Mitreisende ist verletzt und in der Fähre gibt es für drei Menschen nur zwei funktionierende Sauerstoffanschlüsse. Das gibt den Reparaturen einen persönlichen Grund. Besonders gut funktioniert, dass die Crew die Liege, die Luftversorgung und den Treibstoff in unterschiedlicher Reihenfolge vorbereiten kann.

Das Spiel lässt sich von der Notlandung bis zur Heimkehr durchspielen. Auf dem direkten Weg muss man aber selten abwägen. Eine Aktion löst oft schon das Problem, bevor man die Beobachtungen aus der Spielwelt miteinander verbinden muss. Das ist bei der Behandlung von Enna besonders schade. Außerdem könnte die Rettung fast genauso auf einem anderen Planeten stattfinden. Kharon IV verdient ein eigenes Geheimnis.

### Ursprüngliche Einschätzung

Die Werte sind eine gestalterische Einschätzung vor den Überarbeitungen. Die automatisierten Tests messen die Spiellogik und liefern keine Qualitätsnoten.

| Bereich | Wert |
| --- | ---: |
| Grundidee | 9/10 |
| Charakterkonzept | 9/10 |
| Technische Spiellogik | 7/10 |
| Bedienung | 7/10 |
| Rätseldesign | 6/10 |
| Dramaturgie | 6/10 |
| Entscheidungsfreiheit | 4/10 |
| Überlebensmechaniken | 4/10 |
| Wiederspielwert | 4/10 |

## Befunde und Bearbeitungsstand

| Priorität | Ursprünglicher Befund | Stand in dieser Fassung |
| --- | --- | --- |
| Hoch | Ennas Verband ließ sich ohne ausreichende Untersuchung lösen. | **Umgesetzt.** Der Sanitäter untersucht die Befestigung des Verbands, prüft die Zehen durch Anschauen oder einen Drucktest und fragt Enna, was sie spürt. Das Logbuch merkt sich die Befunde. |
| Hoch | Der eigene Sauerstoff beeinflusst den normalen Lösungsweg kaum. | **Umgesetzt, Balance offen.** Früher blieben beim ersten Besuch im Hangar 74 % und bei der Startfreigabe noch 62 %. Jetzt zeigt die Wegwahl an Kapsel 07 den Verbrauch und sichert den Rückweg. Der Umweg zum Ventil öffnet eine weitere Sauerstoffquelle. Enna reagiert darauf. |
| Hoch | Nach der Startfreigabe ließ sich das Cockpit von einem beliebigen Ort aus übernehmen. | **Umgesetzt.** „Ans Steuer“ setzt das Cockpit voraus. Auch ein wiederholter Abschlussdialog im Logbuch überspringt den Rückweg nicht mehr. |
| Hoch | Ein älterer Tab konnte neuere Fortschritte überschreiben. Ein beschädigter Stand oder ein alter Vorschauflug konnte den Einstieg verändern. | **Umgesetzt.** Vor dem Speichern wird der zuletzt gelesene Stand verglichen. Bei Konflikten stoppt der Tab seine Schreibzugriffe. Beschädigte Daten bleiben bis zur Bestätigung erhalten. Eine alte Flugvorschau wird nur bei leerem Hauptspeicherplatz übernommen. |
| Mittel | Im Modus „Ohne Tipps“ konnte Jona die Schaltfolge verraten. | **Umgesetzt.** Der Funkdialog berücksichtigt die Einstellung. Schalter, Leistungsanzeige und Druck geben weiterhin Rückmeldung über die eigenen Versuche. |
| Mittel | „Ansehen“ an der Tankklappe wurde für den Leitungstest nicht anerkannt. | **Umgesetzt.** Ansehen, Öffnen und Scannen liefern denselben Logbucheintrag. Das funktioniert auch vor dem ersten Besuch im Maschinenraum. |
| Mittel | Die Anordnung von Radar und Funk war widersprüchlich. Die mittleren Beschriftungen wirkten bedienbar, reagierten aber nicht. | **Umgesetzt.** Links liegt das Radar, rechts der Bordfunk. Beide Beschriftungen im mittleren Display reagieren. Der Start bleibt mittig. |
| Mittel | Schon der Beginn des Gesprächs mit Enna galt als erfolgreiche Gurtprüfung. | **Umgesetzt.** Jona meldet drei Verschlüsse. Der offene muss gesichert werden. Abbrechen oder einen bereits festen Verschluss auswählen gibt den Start nicht frei. |
| Klein | Rückmeldungen der Sprachausgabe verschwanden im Flug sofort. | **Umgesetzt.** Die gemeinsamen Bedienelemente verwenden im Flug dieselbe Anzeigezeit wie die übrigen Flugmeldungen. Die Gerätestimmen selbst sind noch zu prüfen. |

### Die fünf Nahaufnahmen

- **Ennas Untersuchung** verbindet Beobachten, Nachfragen und Handeln. Enna entscheidet vor der Fahrt mit, wann es losgeht.
- **Sicherungskasten** erfordert das Entfernen der Bruchstücke, die richtige Ausrichtung des Ersatzteils, den Einbau und die Prüfung.
- **Stromverteiler** zeigt die Grenze von fünf Kilowatt. Die Druckpumpe kann nach dem Druckaufbau abgeschaltet werden.
- **Tankstand** verbindet die Pfeile am Heck mit zwei Ventilen. Die Lichtspur zeigt beim Test den Fehler. Erst nach dem Tanken werden die Schläuche gelöst.
- **Rettungsliege** nimmt Griff und Schiene in beiden Reihenfolgen an. Das erste Teil bleibt montiert. Erst mit beiden Teilen lösen sich die Bremsen.

### Sauerstoff am Wracksteg

Bei der Ankunft an Kapsel 07 sind auf dem üblichen Weg 80 % im Tank. Wer vor dem Steg auffüllt, kann mit 100 % losgehen.

| Weg mit 80 % | Verbrauch bis zum Hangar | Im Hangar | Zurück an Kapsel 07 |
| --- | ---: | ---: | ---: |
| Direkt | 22 % | 58 % | 36 % |
| Ventil öffnen und sofort zurück | 54 % | 26 % | 4 % |
| Ventil öffnen, in der Schleuse auffüllen und zurück | 54 % | 26 % | 78 % |

Ohne Auffüllen reichen die 36 % nach dem direkten Weg für die nächste sichere Überquerung nicht mehr. Die Leitung füllt nur den Anzug. Ennas Flasche für den Flug bleibt eine eigene Aufgabe. Wer auf dem Steg umkehrt, verbraucht keine Luft und öffnet kein Ventil. Die Wahl bleibt auch beim Neuladen auf dem Steg erhalten.

### Kharon IV und die Außenkamera

**Umgesetzt.** Nach der Bergung des Chips lässt sich der Sender des Flugschreibers abschalten. Der Funk der Kapsel bleibt erreichbar. Die Pilze am Ufer leuchten weiter. Die erste Messung kostet 15 % Akku. Wer nach einem Fehlversuch weggeht, kann mit demselben Muster weitermachen.

<details>
<summary>Lösung und Folgen der Entscheidung</summary>

Die Pilze leuchten in den Pausen. Wer nur im vierten Takt klopft, erzeugt die drei Lichtimpulse des Senders. Enna möchte beim Start die Schlucht aufnehmen. Jona möchte die Trümmer vor der MÖWE im Blick behalten.

- **Ennas Vorschlag** führt nach der Besatzungsmeldung zu einer Aufnahme. Dreimal leuchtet die Schlucht. Im vierten Takt leuchtet ein Ort auf der Nachtseite, 4.000 Kilometer entfernt. Die Ursache bleibt offen.
- **Jonas Vorschlag** lässt der Crew die Tonaufnahme vom Fels. Jona und Enna sprechen darüber, was sie vielleicht verpasst haben.
- **Ohne Entscheidung** bleibt der ursprüngliche Abschluss erhalten. Der Heimkurs ist in allen drei Fällen verfügbar.

</details>

### Atmosphäre und Akustik

**Umgesetzt, Hörtest auf Geräten offen.** Vier eigene Aufnahmen unterscheiden die zentralen Orte. Beim Wechsel zwischen Schlucht und Steg läuft das Wasser weiter, wird aber leiser. Schritte auf Fels, Gitterrost und Bodenplatten klingen unterschiedlich. Die Kamera und die Klickflächen bleiben unverändert.

| Ort | Geräusch | Bewegung |
| --- | --- | --- |
| Kapsel 03 | Lüftung und leise mechanische Schläge | Ein feiner Luftstrahl am defekten Schlauch verschwindet nach der Reparatur. |
| Silberschlucht | Fließendes Wasser und Wind | Dunst steigt über dem Fluss auf. |
| Hangar | Hall und arbeitendes Metall | Staub im Gegenlicht und Spiegelungen am Boden reagieren auf die Beleuchtung. |
| Krankenstation | Luftfilter und gedämpfte Geräte | Eine Lichtspur läuft über den Monitor. |

Die Klopfprobe erhält erst nach der Lösung Musik. Ein zweites Stück begleitet den Heimflug. Beim Überspringen endet die Musik. Während der Browser spricht, werden die Hintergrundgeräusche und die Musik leiser. Beim Tabwechsel pausiert der Spielton. Die neuen Bildeffekte respektieren die Systemeinstellung für reduzierte Bewegung.

## Offene Fragen für den ersten Test ohne Vorwissen

Diese Fragen erfordern Beobachtungen an echten Geräten und mit neuen Spielern.

1. **Rätsel im Zusammenhang testen.** Eine Person ohne Vorwissen spielt ohne Tipps. Bei jeder Sackgasse festhalten, was sie beobachtet hat, welche Schlussfolgerung sie gezogen hat und warum die Aktion scheiterte. Ein fehlender Hinweis und eine zu kleine Klickfläche brauchen unterschiedliche Korrekturen.
2. **Sauerstoff im Spieltest beobachten.** Verstehen Spieler vor dem Aufbruch, wie viel Luft für den Rückweg bleibt? Entscheiden sie sich bewusst für die Schleuse oder klicken sie routinemäßig auf die Reserveflaschen? Prüfen, ob Ennas Reaktion den Unterschied zwischen der Versorgung im Wrack und der Flasche für den Flug deutlich macht.
3. **Die Klopfprobe ohne Vorwissen prüfen.** Fallen die Pilze am Ufer auf? Verstehen Spieler den Zusammenhang zwischen Pause und Licht, wenn der Ton ausgeschaltet ist?
4. **Die Kamerawahl auswerten.** Ist nachvollziehbar, wofür sich Jona und Enna einsetzen? Erinnern sich Spieler auf der Brücke noch an ihre Entscheidung? Beobachten, ob sie den Mitschnitt nach dem Schließen wiederfinden.
5. **Mischung im Spiel prüfen.** Sind die Schritte auf einem Handy hörbar, ohne die Stimmen zu überdecken? Lenken die Schleifen bei längeren Rätseln ab? Prüfen, ob Musik und Stille zu den beiden Szenen passen.
6. **Gesamtdurchlauf wiederholen.** Die vorläufigen Werte für Entscheidungsfreiheit, Überlebensmechaniken und Wiederspielwert mit den Beobachtungen abgleichen.

## Abnahme

### Automatisiert

Aus dem Verzeichnis `letzter-orbit` ausführen.

```sh
node tests/spiel.cjs
node tests/intro.cjs
node tests/ton.cjs
node tests/klang.cjs
node tests/verben.cjs
node kapitel-3/pruefen.cjs
node kapitel-4/pruefen.cjs
node tests/durchlauf.cjs
```

Der Rätselbaum prüft 404 Zustände mit 1.378 Übergängen und 3.437.280 möglichen Reihenfolgen in Kapitel III. Die Tests simulieren unter anderem zwei Tabs, eine beschädigte Speicherung, abgebrochene Transporte, die Gurtprüfung und den Wechsel in den Orbit. Der Rätselbaum bildet die abgeschlossenen Stationen ab. Die Bedienung innerhalb einer Station prüfen die separaten Spieltests.

### Ergebnis vom 28. Dezember

- [x] Alle sechs bisherigen Testprogramme und der neue Gesamtdurchlauf sind bestanden.
- [x] Alle drei Varianten der Heimkehr nach erneutem Laden geprüft.
- [x] Nach der Überarbeitung prüfen die Tests das neue Sollverhalten von Tippmodus, Tonwahl, Flugbuch, Ventil und Gurtkontrolle. Alle acht Testprogramme sind bestanden.

### Noch manuell zu prüfen

- [ ] Mit leerem Speicher beide Antworten auf die Tonfrage ausprobieren. Nach dem Film müssen der erste Schritt und die Raumgeräusche zur Wahl passen.
- [ ] Im Bordmenü die drei Tonregler einzeln testen. Während eines Gesprächs den Tab wechseln. Danach die Klopfprobe lösen und den Heimflug einmal überspringen, einmal durchlaufen lassen. Mit Kopfhörern und Handylautsprecher vergleichen.
- [ ] Die Klopfprobe mit und ohne Tipps, mit ausgeschaltetem Ton und reduzierter Bewegung ausprobieren. Auf der Brücke den Bericht schließen, neu laden und über das Funkgerät erneut öffnen.
- [ ] Am Steg beide Wege mit und ohne Tipps ausprobieren. Unterwegs umkehren, neu laden und die Rückkehr mit knappem Vorrat prüfen. Sind die Wege und die Reserve auch im Hochformat lesbar?
- [ ] Auf einem Smartphone im Quer- und Hochformat alle fünf Nahaufnahmen bedienen. Bei der Liege Tippen und Ziehen getrennt prüfen.
- [ ] Im Browser einen Testspielstand in zwei Tabs öffnen. Im ersten weiterkommen und dann im zweiten handeln. Der zweite muss warnen. Nach dem Neuladen muss der neuere Stand erhalten sein.
- [ ] Mit einem separaten Testprofil die Wiederherstellung aus einer Sicherung und den Abbruch des Dialogs prüfen.
- [ ] Nach der Startfreigabe den Hangar verlassen und über Bordmenü, ARI und Logbuch versuchen, den Flug zu starten. Erst im Cockpit darf das gelingen.
- [ ] Im Cockpit beide mittleren Beschriftungen antippen. Die Gurtprüfung abbrechen, neu laden und mit gespeichertem Kurs einen Startversuch machen. Der Start muss gesperrt bleiben.
- [ ] Eine echte deutsche Browserstimme aktivieren und deaktivieren. Im Flug müssen die Rückmeldungen lesbar bleiben.
- [ ] Vom Intro bis zur Heimkehr mit und ohne Tipps spielen. Beobachtungen, Lösungswege, unklare Rückmeldungen und Abbrüche protokollieren.
