# Kepler 03 – Arbeitsplan für Claude und Codex

Diese Datei ist der gemeinsame Arbeitsplan für `appdev/letzter-orbit`. Lies vor dem Einstieg die Übergabe und gleiche sie mit dem aktuellen Branch ab. Halte jeden neuen Workflow-Plan hier fest. Aktualisiere die Übergabe, wenn sich der Plan ändert oder du die Arbeit abgibst. Übernimm zwischenzeitliche Änderungen des anderen Systems.

## Übergabe · 29.12.2026 · Codex

**Phase 5 läuft. Der erste spielbare Abschnitt ist integriert.** Auf Basis von `main` bei `f8a9da1` sind die beiden Bergungen, der Bewegungstest, R06 bis R07 und die zugehörige Schubentscheidung aus A03 oder B03 spielbar. Die Hauptseite verwendet weiterhin den gemeinsamen Kampagnenspeicher. Der Wracksteg-Branch bleibt separat.

- **Weg durch die Szene** – In Kapsel 03 die Lehne abstützen und die Schienen mitnehmen. Am rechten Ausstieg von 07 die Kartusche bergen. Beide Funde sind im Logbuch und am Ladehebel sichtbar. Nach Liege, Sauerstoff und Treibstoff den Hebel bedienen. Bei der Probe gibt es neun Kombinationen. Nur Schienen am Heck plus Kartusche am Lift oder Schienen auf der Rampe plus Kartusche an der Klammer erlauben die Freigabe.
- **Enna an Bord** – [Steuerung](laden.js), [Zeichnung](ladebild.js), [Darstellung](laden.css). Die [Regieprobe](planung/verladung.html) teilt den Zeichencode mit dem Spiel. Die Ladebucht hat eigene Spanten, Fenster, Anschläge und Riegel. Bei A löst Enna die Hand vor der Fahrt über die Schwelle. Bei B schließt die Klammer im Bildausschnitt. Beide Wege führen zur Nachprobe. Der [Bild- und Tonplan](bild-und-ton.md) beschreibt den ursprünglichen Entwurf.
- **Speicherregel** – `s.cargo.rails` und `ram` speichern je 0 für frei, 1 für Heck oder 2 für den Transportweg. Erst nach Ennas Zusage und Spielerbestätigung hält `path` den ausgelösten Hub fest. Der zugehörige Logeintrag und `stage: 0` gehören zur selben Momentaufnahme. Die folgenden Stufen 1 bis 3 speichern Verriegelung, Anschluss und Jochprobe. Erst der Abschluss setzt `e1`. Bestehende Stände mit `e1` ohne Wegwahl bleiben ohne nachträgliche Zuordnung spielbar. Wer die Teile vor der Verladung verpasst hat, kann sie nachholen.
- **Geprüft** – Sieben Testaufrufe für Spiel, drei Kampagnen, Kapitel III und IV, Introsteuerung und beide Tonprüfungen bestanden. In Chromium mit simulierter Touchbedienung beide Wege mit Abbruch, Pause, Rückkehr, Neuladen, Standbildern und Schubfehler geprüft. Die Oberfläche der Teilewahl bei 320 × 568, 390 × 844, 568 × 320, 844 × 390 und 1280 × 790 kontrolliert. Der separate HTML-Test beginnt am Ladehebel mit beiden Teilen und hält nur temporäre Daten. Beide Wege darin bis in den Orbit geprüft.
- **Nächster Abschnitt** – Den ersten Besuch im Hangar mit der Crew und der Diagnose verbinden. Z01 und Z02 vor der bisherigen Startzeitberechnung erreichbar machen. Die Messkurve und den Spiegel unabhängig auswerten. Den Halter selbst markieren lassen. Dann R04 mit Manschette, Winde und Joch an die vorhandene Bewegungsprobe anschließen. Für die neuen Abhängigkeiten einen getrennten Spielstand mit Rückweg in die bisherige Kampagne vorbereiten. Siehe [Rätsellogik](raetsellogik.md) und [Drehbuch](dramaturgie.md).
- **Noch offen** – Die bisherige Kampagne behält vorerst Funkmast, Verteiler, Betankung, große Flaschen an 07, bisherige Luftkosten und das Ende auf der ALBATROS. Das neue Peilglas und der Fangrahmen folgen später. Auch das Umsetzen aus der Nische auf die Liege braucht noch einen eigenen Übergang. Offene Gerätetests, Browserstimmen und Originalintro bleiben in der [Prüfliste](review.md#noch-manuell-zu-prüfen).

## Phase 5 · Erster spielbarer Abschnitt · erledigt

1. Schienen in 03 und Kartusche in 07 als Bergungsteile außerhalb des Inventars anbieten. Rückweg für alte Spielstände erhalten.
2. Am Ladehebel die undichte Leitung bei Bewegung zeigen. Beide Teile frei anlegen, prüfen und umlegen.
3. Ennas Einwilligung einholen. Die Bestätigung speichert die einmalige Auslösung und die sichere Ankunft zusammen.
4. Beide Verladungen mit Bewegung oder als Standbilder zeigen. Danach die Liege verriegeln, den Anschluss prüfen und Jona das Joch bewegen lassen.
5. Die Befestigung beim Aufstieg wieder aufgreifen. Bestehende Spielstände ab Sitzplan ohne nachträgliche Wegwahl fortsetzen.
6. Beide Wege, Unterbrechungen, Rückwege und die bestehende Kampagne prüfen.

## Gesamtplan für Kepler 03

| Phase | Ergebnis | Stand |
| --- | --- | --- |
| 1. Bestandsaufnahme | Spielbare Inhalte, Medien, Technik, Prüfstand und Entwürfe voneinander abgrenzen | Abgeschlossen |
| 2. Rätsellogik und Abhängigkeiten | Pflichtwege, Alternativen, Ressourcen, Rückwege und Sackgassen prüfen | Abgeschlossen |
| 3. Dramaturgie und Dialoge | Figurenwissen, Hinweise, Entscheidungen und Schluss auf den gewählten Rätselweg abstimmen | Abgeschlossen |
| 4. Grafiken und Animationen | Bestehende und fehlende Ansichten, Zustandsbilder, Bewegung und Ton je Szene zuordnen | Abgeschlossen |
| 5. Technische Umsetzung | Abgestimmte Änderungen in spielbaren Abschnitten umsetzen, Spielstände berücksichtigen | In Arbeit |
| 6. Spielbarkeit testen | Alternative Reihenfolgen, Geräte, Speichern und Erstspiel ohne Lösungswissen prüfen | Offen |
| 7. Kritisches Review | Befunde nach Auswirkung und Belegen ordnen | Offen |
| 8. Überarbeiten und veröffentlichen | Befunde bearbeiten, erneut testen und Veröffentlichung nach Auftrag durchführen | Offen |

Die Phasen beziehen sich auf die laufende Überarbeitung. Die folgenden Arbeitsschritte gelten jeweils für eine einzelne Änderung.

## So planen wir eine Änderung

| Schritt | Ergebnis |
| --- | --- |
| 1. Bestand prüfen | Betroffene Szene selbst aufrufen. Aktuellen Stand, Dateien und bereits begonnene Arbeiten festhalten. |
| 2. Ziel festlegen | Beschreiben, was sich für Spielende ändert und woran wir erkennen, dass es funktioniert. |
| 3. Rätselweg prüfen | Voraussetzungen, Inventar, Verbrauch und Folgen bis zur nächsten Szene verfolgen. Alternative Reihenfolgen, Rückwege und mögliche Sackgassen einbeziehen. |
| 4. Dialoge und Hinweise planen | Festlegen, was die Figur beobachten kann, was ARI erklärt und was Spielende selbst erschließen. Mit und ohne Tipps müssen dieselben Entscheidungen möglich bleiben. |
| 5. Bild und Ton planen | Benötigte Ansichten, anklickbare Bereiche, Animationen und Geräusche festlegen. Vorhandenes Material zuerst prüfen. |
| 6. Umsetzen | Eine zusammenhängende Änderung spielbar machen. Auswirkungen auf bestehende Spielstände und Kapitelübergänge prüfen. |
| 7. Testen und bewerten | Den geänderten Weg, einen Fehlversuch und das Fortsetzen nach Neuladen prüfen. Beobachtungen mit dem Ziel aus Schritt 2 vergleichen. |
| 8. Übergeben | Ergebnis, Entscheidungen mit Begründung, Testbelege, offene Punkte und den nächsten konkreten Schritt oben aktualisieren. Veröffentlichung nur nach Auftrag. |

Bei kleinen Änderungen reichen die betroffenen Schritte. Die [README](README.md) beschreibt das Spiel und seine Bedienung. Das [Review](review.md) enthält die ausführlichen Befunde und Prüfaufgaben.

## Tests passend zur Änderung

Alle Befehle im Ordner `letzter-orbit` ausführen.

| Bereich | Befehl |
| --- | --- |
| Rätselentwurf, unabhängig vom Spiel | `node planung/phase-2-pruefen.cjs` |
| Drehbuch, unabhängig vom Spiel | `node planung/phase-3-leseprobe.cjs` |
| Szenenplan und Dateien im vollständigen Checkout | `node planung/phase-4-pruefen.cjs` |
| Spielablauf und Speichern | `node tests/spiel.cjs` und `node tests/durchlauf.cjs` |
| Rätselwege und Inventar in Kapitel III | `node kapitel-3/pruefen.cjs` |
| Übergang zu Kapitel IV und Heimreise | `node kapitel-4/pruefen.cjs` |
| Intro, Tonregler und Raumklang | `node tests/intro.cjs`, `node tests/ton.cjs` und `node tests/klang.cjs` |

Vermerke für jeden ausgeführten Test das Ergebnis. Halte getrennt fest, was im Browser, auf einem echten Gerät oder mit neuen Spielenden geprüft wurde. Die Simulationen können etwa die Lesbarkeit im Hochformat und die Verständlichkeit der Sprachausgabe nicht beurteilen.

## Frühere Einzelprüfung · Wracksteg

<details>
<summary>Separater Arbeitsbranch und Ergebnisse der Touchsimulationen</summary>

- **Auftrag** – Beide Wege am Wracksteg mit und ohne Tipps prüfen. Die Rückkehr muss auch bei knapper Luft gelingen. Nach Umkehr und Neuladen muss die Leitung offen bleiben.
- **Stand** – Ausgangspunkt war `8ad19ae`. Die Korrekturen und der zusätzliche Test liegen im [Arbeitsbranch kepler-03-wracksteg-8ad19ae](https://github.com/technikerleben/appdev/tree/kepler-03-wracksteg-8ad19ae/letzter-orbit). Bei der Übergabe enthält `main` nur die aktualisierte Planung für diesen Schritt.
- **Befund** – Bei 390 × 844 Pixeln war die Reserve des Ventilwegs erst nach Scrollen zu sehen. Der Dialog kündigte den gesamten Luftabzug am anderen Ufer an. Tatsächlich kostet das Ventil sofort 32 %, jede abgeschlossene Überquerung weitere 22 %.
- **Änderung** – `game.css` zeigt beide Wege kompakter. `oxygen.js` und `README.md` erklären den Zeitpunkt der Kosten. Die Verbrauchswerte bleiben unverändert. `tests/spiel.cjs` prüft zusätzlich den erneuten Aufbruch nach Öffnen, Umkehren und Neuladen.
- **Automatisiert bestanden** – `node tests/spiel.cjs` einschließlich Verben und neuem Rückwegtest sowie `node tests/durchlauf.cjs` mit drei vollständigen Durchläufen.
- **Browser** – 12 erfolgreiche Fälle in Chromium mit simulierter Touchbedienung und separaten Spielständen. Beide Wege mit und ohne Tipps bei 390 × 844 und 844 × 390, Sperren bei 43 % und 75 %, zwei weitere Durchläufe bei 320 × 568 und 568 × 320. In acht Fenstergrößen waren bei 43 %, 76 % und 80 % alle Optionen ohne Scrollen sichtbar.
- **Ergebnis** – Für Hin- und Rückweg reichen direkt 44 %, über das Ventil 76 %. Bei beiden Grenzwerten bleiben am Hangar 22 % und bei Kapsel 07 genau 0 %. Auffüllen auf 100 % gelingt. Die offene Leitung bleibt nach dem Neuladen erhalten. Der zweite Anlauf kostet keine weiteren 32 %.
- **Offen** – Prüfung auf einem echten Smartphone und ein erster Durchlauf ohne Lösungswissen. Erst danach über höhere Luftkosten entscheiden.
</details>

## Vorlage für den nächsten Auftrag

Ersetze die Übergabe oben durch den aktuellen Stand. Übernimm offene Punkte, die weiterhin gelten.

- **Datum, System und Branch** –
- **Ziel und Abnahmekriterium** –
- **Geplante Schritte in Reihenfolge** –
- **Erledigt und betroffene Dateien** –
- **Entscheidungen und Gründe** –
- **Geprüft und Ergebnis** –
- **Offen und nächster Schritt** –
