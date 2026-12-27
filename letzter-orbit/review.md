# Kepler 03 – kritisches Review

**27. Dezember 2026 · Kapitel I bis IV · Enthält Rätsellösungen**

Diese redaktionelle Zusammenfassung hält das ursprüngliche Review und den späteren Arbeitsstand getrennt fest. Die Statusangaben gelten für die Fassung, in der diese Datei liegt. „Umgesetzt“ bezeichnet eine Änderung im Code. Der Praxistest steht noch aus.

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

## Was als Nächstes zählt

Die folgenden Vorschläge sind noch nicht umgesetzt. Vor einem fünften Kapitel sollten die vier vorhandenen Kapitel im gesamten Ablauf überzeugen.

1. **Rätsel im Zusammenhang testen.** Eine Person ohne Vorwissen spielt ohne Tipps. Bei jeder Sackgasse festhalten, was sie beobachtet hat, welche Schlussfolgerung sie gezogen hat und warum die Aktion scheiterte. Ein fehlender Hinweis und eine zu kleine Klickfläche brauchen unterschiedliche Korrekturen.
2. **Sauerstoff im Spieltest beobachten.** Verstehen Spieler vor dem Aufbruch, wie viel Luft für den Rückweg bleibt? Entscheiden sie sich bewusst für die Schleuse oder klicken sie routinemäßig auf die Reserveflaschen? Prüfen, ob Ennas Reaktion den Unterschied zwischen der Versorgung im Wrack und der Flasche für den Flug deutlich macht.
3. **Die Klopfprobe ohne Vorwissen prüfen.** Fallen die Pilze am Ufer auf? Verstehen Spieler den Zusammenhang zwischen Pause und Licht, wenn der Ton ausgeschaltet ist?
4. **Die Kamerawahl auswerten.** Ist nachvollziehbar, wofür sich Jona und Enna einsetzen? Erinnern sich Spieler auf der Brücke noch an ihre Entscheidung? Beobachten, ob sie den Mitschnitt nach dem Schließen wiederfinden.
5. **Mischung im Spiel prüfen.** Sind die Schritte auf einem Handy hörbar, ohne die Stimmen zu überdecken? Lenken die Schleifen bei längeren Rätseln ab? Prüfen, ob Musik und Stille zu den beiden Szenen passen.
6. **Gesamtdurchlauf wiederholen.** Erst nach den Praxistests neu bewerten, insbesondere Entscheidungsfreiheit, Überlebensmechaniken und Wiederspielwert.

## Abnahme

### Automatisiert

Aus dem Verzeichnis `letzter-orbit` ausführen.

```sh
node tests/spiel.cjs
node tests/intro.cjs
node tests/ton.cjs
node tests/klang.cjs
node kapitel-3/pruefen.cjs
node kapitel-4/pruefen.cjs
```

Der Rätselbaum prüft 404 Zustände mit 1.378 Übergängen und 3.437.280 möglichen Reihenfolgen in Kapitel III. Die Tests simulieren unter anderem zwei Tabs, eine beschädigte Speicherung, abgebrochene Transporte, die Gurtprüfung und den Wechsel in den Orbit. Der Rätselbaum bildet die abgeschlossenen Stationen ab. Die Bedienung innerhalb einer Station prüfen die separaten Spieltests.

### Noch manuell zu prüfen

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
